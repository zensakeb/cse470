const mongoose = require('mongoose');

const bankSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    code: {
        type: String,
        required: true,
        unique: true,
        uppercase: true
    },
    routingNumber: {
        type: String,
        required: true
    },
    swiftCode: {
        type: String,
        required: true
    },
    color: {
        type: String,
        default: '#0066cc'
    },
    logo: {
        type: String
    },
    country: {
        type: String,
        default: 'US'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    supportedServices: [{
        type: String,
        enum: ['transfers', 'statements', 'balance_inquiry', 'bill_pay']
    }]
}, {
    timestamps: true
});

module.exports = mongoose.model('Bank', bankSchema);