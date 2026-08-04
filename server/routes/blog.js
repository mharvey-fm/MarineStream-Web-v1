const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const blogService = require('../services/blogService');

const router = express.Router();

/**
 * Blog Routes
 * Handles all blog-related HTTP endpoints
 */

// Get all blog posts
router.get('/', async (req, res) => {
    try {
        console.log('🔄 Loading blog posts from API...');
        
        const sortedPosts = await blogService.getAllBlogPosts();

        res.json({
            success: true,
            posts: sortedPosts,
            total: sortedPosts.length
        });

    } catch (error) {
        console.error('Blog API error:', error);
        res.status(500).json({
            success: false,
            message: 'Error loading blog content'
        });
    }
});

// Get individual blog post by ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const post = await blogService.getBlogPostById(id);
        
        res.json({
            success: true,
            post: post
        });

    } catch (error) {
        console.error('Blog post error:', error);
        res.status(500).json({
            success: false,
            message: 'Error loading blog post'
        });
    }
});

// Serve blog post HTML files directly
router.get('/:id/:filename', async (req, res) => {
    try {
        const { id, filename } = req.params;
        const blogDir = path.join(__dirname, '../../blog');
        const postDir = path.join(blogDir, id);
        
        // Check if directory exists
        try {
            await fs.access(postDir);
        } catch (error) {
            return res.status(404).send('Blog post not found');
        }
        
        // Find markdown file in directory
        const files = await fs.readdir(postDir);
        const mdFile = files.find(file => file.endsWith('.md'));
        
        if (!mdFile) {
            return res.status(404).send('Blog post not found');
        }
        
        const mdPath = path.join(postDir, mdFile);
        
        // Check if HTML file exists, generate if needed
        const htmlFiles = files.filter(file => file.endsWith('.html'));
        let htmlPath;
        
        if (htmlFiles.length === 0) {
            console.log(`🔄 Generating missing HTML for direct access: ${id}`);
            const result = await blogService.generateHtmlFromMarkdown(mdPath, postDir);
            htmlPath = result.htmlPath;
        } else {
            htmlPath = path.join(postDir, htmlFiles[0]);
        }
        
        // Serve the HTML file
        const htmlContent = await fs.readFile(htmlPath, 'utf8');
        res.setHeader('Content-Type', 'text/html');
        res.send(htmlContent);
        
    } catch (error) {
        console.error('Blog post route error:', error);
        res.status(500).send('Error loading blog post');
    }
});

module.exports = router;
