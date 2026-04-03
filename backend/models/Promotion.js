const mongoose = require('mongoose');

const promotionSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        unique: true
    },
    discountPercent: {
        type: Number,
        min: 0,
        max: 100
    },
    validFrom: {
        type: Date
    },
    validTo: {
        type: Date
    },
    applicableModels: [{
        type: String
    }],
    bannerImage: {
        type: String // URL
    },
    maxUsages: {
        type: Number
    },
    usagesUsed: {
        type: Number,
        default: 0
    },
    tieredDiscounts: [{
        minPrice: Number,
        discount: Number
    }],
    type: {
        type: String,
        enum: ['percentage', 'fixed', 'buyX_getY']
    },
    qrCodeUrl: {
        type: String
    },
    analytics: {
        views: { type: Number, default: 0 },
        redemptions: { type: Number, default: 0 },
        avgOrderValue: { type: Number, default: 0 }
    },
    priority: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Promotion', promotionSchema);
