const cron = require('node-cron');
const Promotion = require('../models/Promotion');

// Run daily at midnight
cron.schedule('0 0 * * *', async () => {
    console.log('Running daily cron job for promotions...');
    try {
        const now = new Date();
        // Deactivate expired promos
        const result = await Promotion.updateMany(
            { isActive: true, validTo: { $lt: now } },
            { $set: { isActive: false } }
        );
        console.log(`Deactivated ${result.modifiedCount} expired promotions.`);
    } catch (err) {
        console.error('Error running cron job:', err.message);
    }
});
