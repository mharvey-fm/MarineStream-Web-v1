const express = require('express');
const blogService = require('../services/blogService');

const router = express.Router();

/**
 * Admin Routes
 * Handles all admin-related HTTP endpoints
 */

// Regenerate all blog posts
router.post('/regenerate-all-blogs', async (req, res) => {
    try {
        console.log('🔄 Starting regeneration of all blog posts...');
        
        const results = await blogService.regenerateAllBlogPosts();
        
        const successCount = results.filter(r => r.status === 'success').length;
        const errorCount = results.filter(r => r.status === 'error').length;
        
        console.log(`✅ Regeneration complete: ${successCount} success, ${errorCount} errors`);
        
        res.json({
            success: true,
            message: `Regenerated ${successCount} blog posts successfully`,
            results: results,
            summary: {
                total: results.length,
                success: successCount,
                errors: errorCount
            }
        });
        
    } catch (error) {
        console.error('Blog regeneration error:', error);
        res.status(500).json({
            success: false,
            message: 'Error regenerating blog posts'
        });
    }
});

// Regenerate specific blog post
router.post('/regenerate-blog/:id', async (req, res) => {
    try {
        const { id } = req.params;
        console.log(`🔄 Regenerating blog post: ${id}`);
        
        const result = await blogService.regenerateBlogPost(id);
        
        res.json({
            success: true,
            message: 'Blog post regenerated successfully',
            post: result
        });
        
    } catch (error) {
        console.error('Blog regeneration error:', error);
        
        if (error.message.includes('not found')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Error regenerating blog post'
            });
        }
    }
});

module.exports = router;
