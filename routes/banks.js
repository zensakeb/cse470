const express = require('express');
const Bank = require('../models/Bank');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/banks
// @desc    Get all active banks
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const banks = await Bank.find({ isActive: true }).sort({ name: 1 });

        res.json({
            success: true,
            count: banks.length,
            data: banks
        });
    } catch (error) {
        console.error('Get banks error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching banks'
        });
    }
});

// @route   GET /api/banks/:id
// @desc    Get single bank
// @access  Private
router.get('/:id', auth, async (req, res) => {
    try {
        const bank = await Bank.findById(req.params.id);

        if (!bank) {
            return res.status(404).json({
                success: false,
                message: 'Bank not found'
            });
        }

        res.json({
            success: true,
            data: bank
        });
    } catch (error) {
        console.error('Get bank error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching bank'
        });
    }
});

// @route   POST /api/banks
// @desc    Create new bank (Admin only)
// @access  Private/Admin
router.post('/', adminAuth, async (req, res) => {
    try {
        const { name, code, routingNumber, swiftCode, color, country, supportedServices } = req.body;

        const bank = new Bank({
            name,
            code: code.toUpperCase(),
            routingNumber,
            swiftCode,
            color: color || '#0066cc',
            country: country || 'US',
            supportedServices: supportedServices || ['transfers', 'statements', 'balance_inquiry']
        });

        await bank.save();

        res.status(201).json({
            success: true,
            message: 'Bank created successfully',
            data: bank
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Bank with this name or code already exists'
            });
        }

        console.error('Create bank error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while creating bank'
        });
    }
});

// @route   PUT /api/banks/:id
// @desc    Update bank (Admin only)
// @access  Private/Admin
router.put('/:id', adminAuth, async (req, res) => {
    try {
        const bank = await Bank.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!bank) {
            return res.status(404).json({
                success: false,
                message: 'Bank not found'
            });
        }

        res.json({
            success: true,
            message: 'Bank updated successfully',
            data: bank
        });
    } catch (error) {
        console.error('Update bank error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating bank'
        });
    }
});

// @route   DELETE /api/banks/:id
// @desc    Deactivate bank (Admin only)
// @access  Private/Admin
router.delete('/:id', adminAuth, async (req, res) => {
    try {
        const bank = await Bank.findByIdAndUpdate(
            req.params.id,
            { $set: { isActive: false } },
            { new: true }
        );

        if (!bank) {
            return res.status(404).json({
                success: false,
                message: 'Bank not found'
            });
        }

        res.json({
            success: true,
            message: 'Bank deactivated successfully',
            data: bank
        });
    } catch (error) {
        console.error('Delete bank error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deactivating bank'
        });
    }
});

module.exports = router;