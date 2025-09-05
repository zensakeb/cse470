const express = require('express');
const { body, validationResult } = require('express-validator');
const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const Notification = require('../models/Notification');
const { auth } = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/transactions
// @desc    Get user transactions with filtering
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        // Build filter query
        const filter = { userId: req.user.id };

        if (req.query.accountId) {
            filter.accountId = req.query.accountId;
        }

        if (req.query.type) {
            filter.type = req.query.type;
        }

        if (req.query.category) {
            filter.category = req.query.category;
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

        if (req.query.minAmount || req.query.maxAmount) {
            filter.amount = {};
            if (req.query.minAmount) {
                filter.amount.$gte = parseFloat(req.query.minAmount);
            }
            if (req.query.maxAmount) {
                filter.amount.$lte = parseFloat(req.query.maxAmount);
            }
        }

        if (req.query.search) {
            filter.$or = [
                { description: { $regex: req.query.search, $options: 'i' } },
                { reference: { $regex: req.query.search, $options: 'i' } }
            ];
        }

        const transactions = await Transaction.find(filter)
            .populate('accountId', 'accountNumber accountType bankId')
            .populate({
                path: 'accountId',
                populate: {
                    path: 'bankId',
                    select: 'name code color'
                }
            })
            .sort({ transactionDate: -1 })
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
        console.error('Get transactions error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching transactions'
        });
    }
});

// @route   GET /api/transactions/:id
// @desc    Get single transaction
// @access  Private
router.get('/:id', auth, async (req, res) => {
    try {
        const transaction = await Transaction.findOne({
            _id: req.params.id,
            userId: req.user.id
        })
        .populate('accountId', 'accountNumber accountType bankId')
        .populate({
            path: 'accountId',
            populate: {
                path: 'bankId',
                select: 'name code color'
            }
        });

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: 'Transaction not found'
            });
        }

        res.json({
            success: true,
            data: transaction
        });
    } catch (error) {
        console.error('Get transaction error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching transaction'
        });
    }
});

// @route   POST /api/transactions
// @desc    Create new transaction (transfer)
// @access  Private
router.post('/', [auth, [
    body('fromAccountId').isMongoId().withMessage('Valid from account ID is required'),
    body('toAccountId').optional().isMongoId().withMessage('Valid to account ID required for internal transfer'),
    body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('category').optional().isIn(['food', 'transport', 'shopping', 'entertainment', 'utilities', 'healthcare', 'salary', 'investment', 'business', 'other'])
]], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation errors',
                errors: errors.array()
            });
        }

        const { fromAccountId, toAccountId, amount, description, category, notes } = req.body;

        // Verify from account belongs to user
        const fromAccount = await Account.findOne({
            _id: fromAccountId,
            userId: req.user.id,
            status: 'active'
        });

        if (!fromAccount) {
            return res.status(400).json({
                success: false,
                message: 'Invalid from account'
            });
        }

        // Check sufficient balance
        if (fromAccount.balance < amount) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient balance'
            });
        }

        // Handle internal transfer
        if (toAccountId) {
            const toAccount = await Account.findOne({
                _id: toAccountId,
                userId: req.user.id,
                status: 'active'
            });

            if (!toAccount) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid to account'
                });
            }

            // Create debit transaction for from account
            const debitTransaction = new Transaction({
                accountId: fromAccountId,
                userId: req.user.id,
                type: 'debit',
                amount,
                description: `Transfer to ${toAccount.nickname || toAccount.accountNumber}`,
                category: category || 'other',
                reference: `TXN${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
                balanceAfter: fromAccount.balance - amount,
                notes: notes || '',
                status: 'completed'
            });

            // Create credit transaction for to account
            const creditTransaction = new Transaction({
                accountId: toAccountId,
                userId: req.user.id,
                type: 'credit',
                amount,
                description: `Transfer from ${fromAccount.nickname || fromAccount.accountNumber}`,
                category: category || 'other',
                reference: `TXN${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
                balanceAfter: toAccount.balance + amount,
                notes: notes || '',
                status: 'completed'
            });

            // Update account balances
            fromAccount.balance -= amount;
            fromAccount.lastActivity = new Date();
            toAccount.balance += amount;
            toAccount.lastActivity = new Date();

            // Save all changes
            await Promise.all([
                debitTransaction.save(),
                creditTransaction.save(),
                fromAccount.save(),
                toAccount.save()
            ]);

            // Create success notification
            const notification = new Notification({
                userId: req.user.id,
                type: 'transfer_success',
                title: 'Transfer Completed',
                message: `Successfully transferred $${amount} from ${fromAccount.nickname || fromAccount.accountNumber} to ${toAccount.nickname || toAccount.accountNumber}`,
                priority: 'medium'
            });
            await notification.save();

            res.status(201).json({
                success: true,
                message: 'Transfer completed successfully',
                data: {
                    debitTransaction,
                    creditTransaction
                }
            });

        } else {
            // Handle external transfer (single debit transaction)
            const transaction = new Transaction({
                accountId: fromAccountId,
                userId: req.user.id,
                type: 'debit',
                amount,
                description,
                category: category || 'other',
                reference: `TXN${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
                balanceAfter: fromAccount.balance - amount,
                notes: notes || '',
                status: 'completed'
            });

            // Update account balance
            fromAccount.balance -= amount;
            fromAccount.lastActivity = new Date();

            await Promise.all([
                transaction.save(),
                fromAccount.save()
            ]);

            // Create success notification
            const notification = new Notification({
                userId: req.user.id,
                type: 'transfer_success',
                title: 'Transfer Completed',
                message: `Successfully transferred $${amount} from ${fromAccount.nickname || fromAccount.accountNumber}`,
                priority: 'medium'
            });
            await notification.save();

            res.status(201).json({
                success: true,
                message: 'Transaction completed successfully',
                data: transaction
            });
        }

    } catch (error) {
        console.error('Create transaction error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while creating transaction'
        });
    }
});

// @route   GET /api/transactions/summary/analytics
// @desc    Get transaction analytics
// @access  Private
router.get('/summary/analytics', auth, async (req, res) => {
    try {
        const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // Default 30 days
        const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();

        const analytics = await Transaction.aggregate([
            {
                $match: {
                    userId: req.user._id,
                    transactionDate: { $gte: startDate, $lte: endDate }
                }
            },
            {
                $group: {
                    _id: {
                        type: '$type',
                        category: '$category'
                    },
                    totalAmount: { $sum: '$amount' },
                    count: { $sum: 1 }
                }
            },
            {
                $group: {
                    _id: '$_id.type',
                    categories: {
                        $push: {
                            category: '$_id.category',
                            amount: '$totalAmount',
                            count: '$count'
                        }
                    },
                    totalAmount: { $sum: '$totalAmount' },
                    totalCount: { $sum: '$count' }
                }
            }
        ]);

        const monthlyTrend = await Transaction.aggregate([
            {
                $match: {
                    userId: req.user._id,
                    transactionDate: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) } // Last year
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$transactionDate' },
                        month: { $month: '$transactionDate' },
                        type: '$type'
                    },
                    amount: { $sum: '$amount' },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { '_id.year': 1, '_id.month': 1 }
            }
        ]);

        res.json({
            success: true,
            data: {
                analytics,
                monthlyTrend,
                period: {
                    startDate,
                    endDate
                }
            }
        });
    } catch (error) {
        console.error('Get transaction analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching analytics'
        });
    }
});

// @route   PUT /api/transactions/:id
// @desc    Update transaction (category, notes, tags)
// @access  Private
router.put('/:id', [auth, [
    body('category').optional().isIn(['food', 'transport', 'shopping', 'entertainment', 'utilities', 'healthcare', 'salary', 'investment', 'business', 'other']),
    body('notes').optional().trim(),
    body('tags').optional().isArray()
]], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation errors',
                errors: errors.array()
            });
        }

        const { category, notes, tags } = req.body;
        const updateData = {};

        if (category) updateData.category = category;
        if (notes !== undefined) updateData.notes = notes;
        if (tags) updateData.tags = tags;

        const transaction = await Transaction.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { $set: updateData },
            { new: true }
        );

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: 'Transaction not found'
            });
        }

        res.json({
            success: true,
            message: 'Transaction updated successfully',
            data: transaction
        });
    } catch (error) {
        console.error('Update transaction error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating transaction'
        });
    }
});

module.exports = router;