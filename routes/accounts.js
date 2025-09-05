const express = require('express');
const { body, validationResult } = require('express-validator');
const Account = require('../models/Account');
const Bank = require('../models/Bank');
const Transaction = require('../models/Transaction');
const { auth } = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/accounts
// @desc    Get all user accounts
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const accounts = await Account.find({ 
            userId: req.user.id,
            status: { $ne: 'closed' }
        })
        .populate('bankId', 'name code color logo')
        .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: accounts.length,
            data: accounts
        });
    } catch (error) {
        console.error('Get accounts error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching accounts'
        });
    }
});

// @route   GET /api/accounts/:id
// @desc    Get single account
// @access  Private
router.get('/:id', auth, async (req, res) => {
    try {
        const account = await Account.findOne({
            _id: req.params.id,
            userId: req.user.id
        }).populate('bankId', 'name code color logo');

        if (!account) {
            return res.status(404).json({
                success: false,
                message: 'Account not found'
            });
        }

        res.json({
            success: true,
            data: account
        });
    } catch (error) {
        console.error('Get account error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching account'
        });
    }
});

// @route   POST /api/accounts
// @desc    Add new account
// @access  Private
router.post('/', [auth, [
    body('bankId').isMongoId().withMessage('Valid bank ID is required'),
    body('accountNumber').notEmpty().withMessage('Account number is required'),
    body('accountType').isIn(['savings', 'current', 'business', 'investment']).withMessage('Valid account type is required'),
    body('accountHolderName').trim().notEmpty().withMessage('Account holder name is required'),
    body('balance').optional().isNumeric().withMessage('Balance must be a number')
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

        const { bankId, accountNumber, accountType, accountHolderName, balance, nickname } = req.body;

        // Check if bank exists
        const bank = await Bank.findById(bankId);
        if (!bank) {
            return res.status(400).json({
                success: false,
                message: 'Invalid bank selected'
            });
        }

        // Check if account already exists for this user
        const existingAccount = await Account.findOne({
            userId: req.user.id,
            bankId,
            accountNumber,
            status: { $ne: 'closed' }
        });

        if (existingAccount) {
            return res.status(400).json({
                success: false,
                message: 'Account already exists'
            });
        }

        // Create new account
        const account = new Account({
            userId: req.user.id,
            bankId,
            accountNumber,
            accountType,
            accountHolderName,
            balance: balance || 0,
            nickname: nickname || ''
        });

        await account.save();
        await account.populate('bankId', 'name code color logo');

        res.status(201).json({
            success: true,
            message: 'Account added successfully',
            data: account
        });
    } catch (error) {
        console.error('Create account error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while adding account'
        });
    }
});

// @route   PUT /api/accounts/:id
// @desc    Update account
// @access  Private
router.put('/:id', [auth, [
    body('accountHolderName').optional().trim().notEmpty().withMessage('Account holder name cannot be empty'),
    body('nickname').optional().trim(),
    body('balance').optional().isNumeric().withMessage('Balance must be a number')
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

        const account = await Account.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { 
                $set: {
                    ...req.body,
                    lastActivity: new Date()
                }
            },
            { new: true, runValidators: true }
        ).populate('bankId', 'name code color logo');

        if (!account) {
            return res.status(404).json({
                success: false,
                message: 'Account not found'
            });
        }

        res.json({
            success: true,
            message: 'Account updated successfully',
            data: account
        });
    } catch (error) {
        console.error('Update account error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating account'
        });
    }
});

// @route   DELETE /api/accounts/:id
// @desc    Close account
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const account = await Account.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { $set: { status: 'closed' } },
            { new: true }
        );

        if (!account) {
            return res.status(404).json({
                success: false,
                message: 'Account not found'
            });
        }

        res.json({
            success: true,
            message: 'Account closed successfully',
            data: account
        });
    } catch (error) {
        console.error('Close account error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while closing account'
        });
    }
});

// @route   GET /api/accounts/summary
// @desc    Get accounts summary
// @access  Private
router.get('/summary/all', auth, async (req, res) => {
    try {
        const accounts = await Account.find({ 
            userId: req.user.id,
            status: 'active'
        }).populate('bankId', 'name code color');

        const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);
        const accountsByType = accounts.reduce((acc, account) => {
            acc[account.accountType] = (acc[account.accountType] || 0) + 1;
            return acc;
        }, {});

        res.json({
            success: true,
            data: {
                totalBalance,
                totalAccounts: accounts.length,
                accountsByType,
                accounts: accounts.map(account => ({
                    id: account._id,
                    bankName: account.bankId.name,
                    bankCode: account.bankId.code,
                    bankColor: account.bankId.color,
                    accountType: account.accountType,
                    balance: account.balance,
                    currency: account.currency,
                    nickname: account.nickname,
                    maskedAccountNumber: '****' + account.accountNumber.slice(-4)
                }))
            }
        });
    } catch (error) {
        console.error('Get accounts summary error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching accounts summary'
        });
    }
});

module.exports = router;