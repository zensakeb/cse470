const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    bankId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Bank',
        required: true
    },
    accountNumber: {
        type: String,
        required: true
    },
    accountType: {
        type: String,
        required: true,
        enum: ['savings', 'current', 'business', 'investment']
    },
    accountHolderName: {
        type: String,
        required: true
    },
    balance: {
        type: Number,
        default: 0,
        min: 0
    },
    currency: {
        type: String,
        default: 'USD'
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'frozen', 'closed'],
        default: 'active'
    },
    isDefault: {
        type: Boolean,
        default: false
    },
    nickname: {
        type: String,
        trim: true
    },
    openingDate: {
        type: Date,
        default: Date.now
    },
    lastActivity: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index for faster queries
accountSchema.index({ userId: 1, status: 1 });
accountSchema.index({ userId: 1, isDefault: 1 });

module.exports = mongoose.model('Account', accountSchema);