const express = require('express');
const QuoteService = require('../services/quoteService');

const router = express.Router();

/**
 * Quote Routes
 * Handles all quote-related HTTP endpoints
 */

// Initialize quote service with database
// Note: Database instance will be passed from main server
let quoteService;

function initializeQuoteService(database) {
    quoteService = new QuoteService(database);
}

// Submit a new quote request
router.post('/', async (req, res) => {
    try {
        if (!quoteService) {
            throw new Error('Quote service not initialized');
        }

        const result = await quoteService.submitQuote(req.body);
        res.json(result);

    } catch (error) {
        console.error('Quote submission error:', error);
        
        if (error.message.includes('required') || error.message.includes('Invalid')) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        } else if (error.message.includes('already exists')) {
            res.status(409).json({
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

// Get all quotes
router.get('/', async (req, res) => {
    try {
        if (!quoteService) {
            throw new Error('Quote service not initialized');
        }

        const options = {
            format: req.query.format || 'json',
            limit: req.query.limit ? parseInt(req.query.limit) : undefined,
            offset: req.query.offset ? parseInt(req.query.offset) : undefined,
            sortBy: req.query.sortBy || 'created_at',
            sortOrder: req.query.sortOrder || 'DESC'
        };

        const result = await quoteService.getAllQuotes(options);
        
        if (options.format === 'csv') {
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename="marinestream-quotes.csv"');
            res.send(result.data);
        } else {
            res.json(result);
        }

    } catch (error) {
        console.error('Get quotes error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get quote statistics
router.get('/stats', async (req, res) => {
    try {
        if (!quoteService) {
            throw new Error('Quote service not initialized');
        }

        const result = await quoteService.getQuoteStats();
        res.json(result);

    } catch (error) {
        console.error('Quote stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Generate next quote number
router.get('/generate-number', async (req, res) => {
    try {
        if (!quoteService) {
            throw new Error('Quote service not initialized');
        }

        const prefix = req.query.prefix || 'MS';
        const result = await quoteService.generateQuoteNumber(prefix);
        res.json(result);

    } catch (error) {
        console.error('Generate quote number error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get specific quote by ID
router.get('/:id', async (req, res) => {
    try {
        if (!quoteService) {
            throw new Error('Quote service not initialized');
        }

        const quoteId = parseInt(req.params.id);
        if (isNaN(quoteId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid quote ID'
            });
        }

        const result = await quoteService.getQuoteById(quoteId);
        res.json(result);

    } catch (error) {
        console.error('Get quote by ID error:', error);
        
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

// Get quote by quote number
router.get('/number/:quoteNumber', async (req, res) => {
    try {
        if (!quoteService) {
            throw new Error('Quote service not initialized');
        }

        const { quoteNumber } = req.params;
        const result = await quoteService.getQuoteByNumber(quoteNumber);
        res.json(result);

    } catch (error) {
        console.error('Get quote by number error:', error);
        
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

// Update quote status
router.put('/:id/status', async (req, res) => {
    try {
        if (!quoteService) {
            throw new Error('Quote service not initialized');
        }

        const quoteId = parseInt(req.params.id);
        if (isNaN(quoteId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid quote ID'
            });
        }

        const { status, notes } = req.body;
        const result = await quoteService.updateQuoteStatus(quoteId, status, notes);
        res.json(result);

    } catch (error) {
        console.error('Update quote status error:', error);
        
        if (error.message.includes('not found')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
        } else if (error.message.includes('Invalid status')) {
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

// Delete a quote
router.delete('/:id', async (req, res) => {
    try {
        if (!quoteService) {
            throw new Error('Quote service not initialized');
        }

        const quoteId = parseInt(req.params.id);
        if (isNaN(quoteId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid quote ID'
            });
        }

        const result = await quoteService.deleteQuote(quoteId);
        res.json(result);

    } catch (error) {
        console.error('Delete quote error:', error);
        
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
    initializeQuoteService
};
