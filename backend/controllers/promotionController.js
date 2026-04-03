const Promotion = require('../models/Promotion');
const QRCode = require('qrcode');

exports.listPromotions = async (req, res) => {
    try {
        const { code, applicableModel, validDate, page = 1, limit = 10 } = req.query;
        let query = { isActive: true };

        if (code) query.code = code;
        if (applicableModel) query.applicableModels = applicableModel;
        if (validDate) {
            query.validFrom = { $lte: new Date(validDate) };
            query.validTo = { $gte: new Date(validDate) };
        }

        const promotions = await Promotion.find(query)
            .sort({ priority: -1, validFrom: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        res.json(promotions);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.createPromotion = async (req, res) => {
    try {
        const { code } = req.body;
        let promotion = await Promotion.findOne({ code });
        if (promotion) {
            return res.status(400).json({ message: 'Promotion code already exists' });
        }

        const qrCodeDataUrl = await QRCode.toDataURL(code);

        promotion = new Promotion({
            ...req.body,
            qrCodeUrl: qrCodeDataUrl
        });

        await promotion.save();
        res.status(201).json(promotion);
    } catch (err) {
        console.error('Create Promotion Error:', err);
        res.status(500).json({ error: err.message });
    }
};

exports.updatePromotion = async (req, res) => {
    try {
        let promotion = await Promotion.findById(req.params.id);
        if (!promotion) return res.status(404).json({ message: 'Promotion not found' });

        promotion = await Promotion.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );

        res.json(promotion);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.deletePromotion = async (req, res) => {
    try {
        let promotion = await Promotion.findById(req.params.id);
        if (!promotion) return res.status(404).json({ message: 'Promotion not found' });

        promotion.isActive = false;
        await promotion.save();

        res.json({ message: 'Promotion disabled' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.redeemPromotion = async (req, res) => {
    try {
        const { code } = req.params;
        const { orderTotal } = req.body;

        // Convert code to upper case if applicable, but we lookup as is first
        const promotion = await Promotion.findOne({ code, isActive: true });

        if (!promotion) return res.status(404).json({ message: 'Valid promotion not found' });

        const now = new Date();
        if (promotion.validFrom && now < promotion.validFrom) return res.status(400).json({ message: 'Promotion not yet active' });
        if (promotion.validTo && now > promotion.validTo) return res.status(400).json({ message: 'Promotion expired' });
        if (promotion.maxUsages && promotion.usagesUsed >= promotion.maxUsages) return res.status(400).json({ message: 'Promotion usage limit reached' });

        let discountAmount = 0;

        if (promotion.type === 'percentage') {
            discountAmount = orderTotal * (promotion.discountPercent / 100);
        } else if (promotion.type === 'fixed') {
            discountAmount = promotion.discountPercent; // Used as fixed amount
        } else if (promotion.type === 'buyX_getY') {
            // specific logic
        }

        // Check tiered discounts
        if (promotion.tieredDiscounts && promotion.tieredDiscounts.length > 0) {
            // Find highest applicable tier
            const applicableTiers = promotion.tieredDiscounts.filter(t => orderTotal >= t.minPrice);
            if (applicableTiers.length > 0) {
                const highestTier = applicableTiers.reduce((prev, current) => (prev.minPrice > current.minPrice) ? prev : current);
                discountAmount = highestTier.discount;
            }
        }

        promotion.usagesUsed += 1;
        promotion.analytics.redemptions += 1;
        // Simple avg calculation assuming previous avgOrderValue is useful
        const prevTotal = promotion.analytics.avgOrderValue * (promotion.analytics.redemptions - 1);
        promotion.analytics.avgOrderValue = (prevTotal + orderTotal) / promotion.analytics.redemptions;

        await promotion.save();

        res.json({ discountAmount, remainingTotal: Math.max(0, orderTotal - discountAmount) });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.promoStats = async (req, res) => {
    try {
        const promotion = await Promotion.findById(req.params.id);
        if (!promotion) return res.status(404).json({ message: 'Promotion not found' });

        res.json(promotion.analytics);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.scanQr = async (req, res) => {
    try {
        const { code } = req.body;
        const promotion = await Promotion.findOne({ code });
        if (!promotion) return res.status(404).json({ message: 'Promotion not found' });

        promotion.analytics.views += 1;
        await promotion.save();

        res.json({ promotion, valid: promotion.isActive && (!promotion.validTo || new Date() <= promotion.validTo) });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.bulkCreate = async (req, res) => {
    try {
        const { promotions } = req.body; // Array of promotion objects
        if (!promotions || !Array.isArray(promotions)) {
            return res.status(400).json({ message: 'Invalid payload' });
        }

        const docs = [];
        for (const p of promotions) {
            if (p.code) {
                p.qrCodeUrl = await QRCode.toDataURL(p.code);
                docs.push(p);
            }
        }

        const inserted = await Promotion.insertMany(docs);
        res.status(201).json({ message: `${inserted.length} promotions created` });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};
