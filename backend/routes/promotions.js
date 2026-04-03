const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const promotionController = require('../controllers/promotionController');
const { auth, authorize } = require('../middleware/auth');

const validateReq = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};

// Public or All roles
router.get('/', auth, promotionController.listPromotions);
router.post('/scan', auth, promotionController.scanQr);
router.post('/redeem/:code', auth, promotionController.redeemPromotion);

// Admin / Staff
router.get('/stats/:id', auth, authorize('admin', 'staff'), promotionController.promoStats);

// Admin only
router.post(
    '/',
    auth,
    authorize('admin'),
    [
        check('code', 'Promo code is required').not().isEmpty(),
        check('discountPercent', 'Discount percent must be valid').optional().isFloat({ min: 0, max: 100 }),
        check('type', 'Type is required').isIn(['percentage', 'fixed', 'buyX_getY'])
    ],
    validateReq,
    promotionController.createPromotion
);
router.put('/:id', auth, authorize('admin'), promotionController.updatePromotion);
router.delete('/:id', auth, authorize('admin'), promotionController.deletePromotion);
router.post('/bulk-create', auth, authorize('admin'), promotionController.bulkCreate);

module.exports = router;
