const express = require('express');
const User = require('../models/User');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const Bank = require('../models/Bank');
const Notification = require('../models/Notification');
const { adminAuth } = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Private/Admin
router.get('/dashboard', adminAuth, async (req, res) => {
    try {
        const [
            totalUsers,
            activeUsers,
            totalAccounts,
            totalTransactions,
            totalBanks,
            recentUsers,
            recentTransactions,
            transactionVolume
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ isActive: true }),
            Account.countDocuments({ status: 'active' }),
            Transaction.countDocuments(),
            Bank.countDocuments({ isActive: true }),
            User.find().sort({ createdAt: -1 }).limit(5).select('-password'),
            Transaction.find()
                .populate('userId', 'name email')
                .populate('accountId', 'accountNumber bankId')
                .sort({ createdAt: -1 })
                .limit(10),
            Transaction.aggregate([
                {
                    $group: {
                        _id: {
                            year: { $year: '$createdAt' },
                            month: { $month: '$createdAt' }
                        },
                        totalAmount: { $sum: '$amount' },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { '_id.year': -1, '_id.month': -1 } },
                { $limit: 12 }
            ])
        ]);

        // Calculate total balance across all accounts
        const totalBalanceResult = await Account.aggregate([
            { $match: { status: 'active' } },
            { $group: { _id: null, totalBalance: { $sum: '$balance' } } }
        ]);

        const totalBalance = totalBalanceResult.length > 0 ? totalBalanceResult[0].totalBalance : 0;

        res.json({
            success: true,
            data: {
                stats: {
                    totalUsers,
                    activeUsers,
                    totalAccounts,
                    totalTransactions,
                    totalBanks,
                    totalBalance
                },
                recentUsers,
                recentTransactions,
                transactionVolume: transactionVolume.reverse()
            }
        });
    } catch (error) {
        console.error('Get admin dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching dashboard data'
        });
    }
});

// @route   GET /api/admin/users
// @desc    Get all users with pagination
// @access  Private/Admin
router.get('/users', adminAuth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const filter = {};
        if (req.query.search) {
            filter.$or = [
                { name: { $regex: req.query.search, $options: 'i' } },
                { email: { $regex: req.query.search, $options: 'i' } }
            ];
        }

        if (req.query.isActive !== undefined) {
            filter.isActive = req.query.isActive === 'true';
        }

        const users = await User.find(filter)
            .select('-password')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean();

        // Get account counts for each user
        const userIds = users.map(user => user._id);
        const accountCounts = await Account.aggregate([
            { $match: { userId: { $in: userIds }, status: 'active' } },
            { $group: { _id: '$userId', count: { $sum: 1 } } }
        ]);

        const accountCountMap = accountCounts.reduce((acc, item) => {
            acc[item._id.toString()] = item.count;
            return acc;
        }, {});

        // Add account counts to users
        const usersWithStats = users.map(user => ({
            ...user,
            accountCount: accountCountMap[user._id.toString()] || 0
        }));

        const totalUsers = await User.countDocuments(filter);

        res.json({
            success: true,
            data: usersWithStats,
            pagination: {
                page,
                limit,
                total: totalUsers,
                pages: Math.ceil(totalUsers / limit)
            }
        });
    } catch (error) {
        console.error('Get admin users error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching users'
        });
    }
});

// @route   GET /api/admin/transactions
// @desc    Get all transactions for admin
// @access  Private/Admin
router.get('/transactions', adminAuth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const filter = {};

        if (req.query.type) {
            filter.type = req.query.type;
        }

        if (req.query.status) {
            filter.status = req.query.status;
        }

        if (req.query.startDate || req.query.endDate) {
            filter.transactionDate = {};
            if (req.query.startDate) {
                filter.transactionDate.$gte = new Date(req.query.startDate);
            }
            if (req.query.endDate) {
                filter.transactionDate.$lte = new Date(req.query.endDate);
            }
        }

        const transactions = await Transaction.find(filter)
            .populate('userId', 'name email')
            .populate({
                path: 'accountId',
                select: 'accountNumber accountType bankId',
                populate: {
                    path: 'bankId',
                    select: 'name code'
                }
            })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalTransactions = await Transaction.countDocuments(filter);

        res.json({
            success: true,
            data: transactions,
            pagination: {
                page,
                limit,
                total: totalTransactions,
                pages: Math.ceil(totalTransactions / limit)
            }
        });
    } catch (error) {
        console.error('Get admin transactions error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching transactions'
        });
    }
});

// @route   GET /api/admin/analytics
// @desc    Get detailed analytics for admin
// @access  Private/Admin
router.get('/analytics', adminAuth, async (req, res) => {
    try {
        const timeRange = req.query.range || '30d'; // 7d, 30d, 90d, 1y

        let startDate;
        switch (timeRange) {
            case '7d':
                startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                break;
            case '90d':
                startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
                break;
            case '1y':
                startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
                break;
            default:
                startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        }

        const [
            userGrowth,
            transactionAnalytics,
            bankDistribution,
            accountTypeDistribution
        ] = await Promise.all([
            // User registration trend
            User.aggregate([
                {
                    $match: { createdAt: { $gte: startDate } }
                },
                {
                    $group: {
                        _id: {
                            year: { $year: '$createdAt' },
                            month: { $month: '$createdAt' },
                            day: { $dayOfMonth: '$createdAt' }
                        },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
            ]),

            // Transaction analytics
            Transaction.aggregate([
                {
                    $match: { createdAt: { $gte: startDate } }
                },
                {
                    $group: {
                        _id: {
                            type: '$type',
                            date: {
                                year: { $year: '$createdAt' },
                                month: { $month: '$createdAt' },
                                day: { $dayOfMonth: '$createdAt' }
                            }
                        },
                        amount: { $sum: '$amount' },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { '_id.date.year': 1, '_id.date.month': 1, '_id.date.day': 1 } }
            ]),

            // Bank account distribution
            Account.aggregate([
                {
                    $match: { status: 'active' }
                },
                {
                    $lookup: {
                        from: 'banks',
                        localField: 'bankId',
                        foreignField: '_id',
                        as: 'bank'
                    }
                },
                {
                    $group: {
                        _id: '$bank.name',
                        count: { $sum: 1 },
                        totalBalance: { $sum: '$balance' }
                    }
                },
                { $sort: { count: -1 } }
            ]),

            // Account type distribution
            Account.aggregate([
                {
                    $match: { status: 'active' }
                },
                {
                    $group: {
                        _id: '$accountType',
                        count: { $sum: 1 },
                        totalBalance: { $sum: '$balance' }
                    }
                }
            ])
        ]);

        res.json({
            success: true,
            data: {
                userGrowth,
                transactionAnalytics,
                bankDistribution,
                accountTypeDistribution,
                timeRange
            }
        });
    } catch (error) {
        console.error('Get admin analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching analytics'
        });
    }
});

// @route   PUT /api/admin/users/:id/status
// @desc    Update user status (activate/deactivate)
// @access  Private/Admin
router.put('/users/:id/status', adminAuth, async (req, res) => {
    try {
        const { isActive } = req.body;

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { $set: { isActive } },
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Create notification for user
        const notification = new Notification({
            userId: user._id,
            type: 'system_update',
            title: `Account ${isActive ? 'Activated' : 'Deactivated'}`,
            message: `Your account has been ${isActive ? 'activated' : 'deactivated'} by an administrator.`,
            priority: 'high'
        });
        await notification.save();

        res.json({
            success: true,
            message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
            data: user
        });
    } catch (error) {
        console.error('Update user status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating user status'
        });
    }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete user (soft delete by deactivating)
// @access  Private/Admin
router.delete('/users/:id', adminAuth, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Soft delete by deactivating
        user.isActive = false;
        await user.save();

        // Also deactivate all user accounts
        await Account.updateMany(
            { userId: user._id },
            { $set: { status: 'inactive' } }
        );

        res.json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting user'
        });
    }
});

module.exports = router;