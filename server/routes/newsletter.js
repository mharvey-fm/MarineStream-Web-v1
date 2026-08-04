const express = require('express');
const NewsletterService = require('../services/newsletterService');

const router = express.Router();

/**
 * Newsletter Routes
 * Handles all newsletter/subscription related HTTP endpoints
 */

// Initialize newsletter service with database
// Note: Database instance will be passed from main server
let newsletterService;

function initializeNewsletterService(database) {
    newsletterService = new NewsletterService(database);
}

// Subscribe to newsletter
router.post('/subscribe', async (req, res) => {
    try {
        if (!newsletterService) {
            throw new Error('Newsletter service not initialized');
        }

        const result = await newsletterService.subscribe(req.body);
        res.json(result);

    } catch (error) {
        console.error('Subscribe error:', error);
        
        if (error.message.includes('already subscribed')) {
            res.status(409).json({
                success: false,
                message: error.message
            });
        } else if (error.message.includes('required')) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
});

// Export leads for CRM integration (legacy endpoint)
router.get('/export', async (req, res) => {
    try {
        if (!newsletterService) {
            throw new Error('Newsletter service not initialized');
        }

        const format = req.query.format || 'json';
        const result = await newsletterService.exportLeads(format);
        
        if (format === 'csv') {
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename="marinestream-leads.csv"');
            res.send(result.data);
        } else {
            res.json(result);
        }

    } catch (error) {
        console.error('Export leads error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get subscription statistics
router.get('/stats', async (req, res) => {
    try {
        if (!newsletterService) {
            throw new Error('Newsletter service not initialized');
        }

        const result = await newsletterService.getSubscriptionStats();
        res.json(result);

    } catch (error) {
        console.error('Subscription stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Check if email is subscribed
router.get('/check/:email', async (req, res) => {
    try {
        if (!newsletterService) {
            throw new Error('Newsletter service not initialized');
        }

        const { email } = req.params;
        const isSubscribed = await newsletterService.isEmailSubscribed(email);
        
        res.json({
            success: true,
            email: email,
            subscribed: isSubscribed
        });

    } catch (error) {
        console.error('Email check error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Update subscriber information
router.put('/update/:email', async (req, res) => {
    try {
        if (!newsletterService) {
            throw new Error('Newsletter service not initialized');
        }

        const { email } = req.params;
        const result = await newsletterService.updateSubscriber(email, req.body);
        res.json(result);

    } catch (error) {
        console.error('Update subscriber error:', error);
        
        if (error.message.includes('not found')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
});

// Unsubscribe from newsletter
router.delete('/unsubscribe/:email', async (req, res) => {
    try {
        if (!newsletterService) {
            throw new Error('Newsletter service not initialized');
        }

        const { email } = req.params;
        const result = await newsletterService.unsubscribe(email);
        res.json(result);

    } catch (error) {
        console.error('Unsubscribe error:', error);
        
        if (error.message.includes('not found')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
});

module.exports = {
    router,
    initializeNewsletterService
};
