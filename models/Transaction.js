const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    accountId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        required: true,
        enum: ['credit', 'debit']
    },
    amount: {
        type: Number,
        required: true,
        min: 0.01
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        enum: ['food', 'transport', 'shopping', 'entertainment', 'utilities', 'healthcare', 'salary', 'investment', 'business', 'other'],
        default: 'other'
    },
    reference: {
        type: String,
        unique: true,
        sparse: true
    },
    balanceAfter: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed', 'cancelled'],
        default: 'completed'
    },
    transactionDate: {
        type: Date,
        default: Date.now
    },
    merchant: {
        name: String,
        category: String,
        location: String
    },
    tags: [String],
    notes: {
        type: String,
        trim: true
    },
    attachments: [{
        filename: String,
        url: String,
        uploadDate: { type: Date, default: Date.now }
    }]
}, {
    timestamps: true
});

// Indexes for performance
transactionSchema.index({ userId: 1, transactionDate: -1 });
transactionSchema.index({ accountId: 1, transactionDate: -1 });
transactionSchema.index({ userId: 1, category: 1 });
transactionSchema.index({ userId: 1, type: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);