const fs = require('fs').promises;
const path = require('path');
const { marked } = require('marked');

/**
 * Blog Service
 * Handles all blog-related operations including:
 * - Markdown processing
 * - HTML generation
 * - Author information extraction
 * - Category determination
 * - Featured image selection
 */
class BlogService {
    constructor() {
        this.authorAvatars = {
            'Mathew Harvey': '/assets/meetTeam/mat.jpg',
            'Adam Falconer-West': '/assets/meetTeam/adam.jpg'
        };
    }

    /**
     * Get all blog posts from the blog directory
     */
    async getAllBlogPosts() {
        try {
            const blogDir = path.join(__dirname, '../../blog');
            const entries = await fs.readdir(blogDir, { withFileTypes: true });
            
            const blogPosts = [];
            for (const entry of entries) {
                if (entry.isDirectory()) {
                    const dirPath = path.join(blogDir, entry.name);
                    const files = await fs.readdir(dirPath);
                    
                    // Find markdown file in directory
                    const mdFile = files.find(file => file.endsWith('.md'));
                    if (mdFile) {
                        const mdPath = path.join(dirPath, mdFile);
                        const content = await fs.readFile(mdPath, 'utf8');
                        
                        // Check if HTML file exists, if not generate it
                        const htmlFiles = files.filter(file => file.endsWith('.html'));
                        if (htmlFiles.length === 0) {
                            console.log(`🔄 Generating missing HTML for: ${entry.name}`);
                            await this.generateHtmlFromMarkdown(mdPath, dirPath);
                        }
                        
                        // Extract metadata
                        const postData = this.extractPostMetadata(content, entry.name, files, mdPath);
                        const stats = await fs.stat(mdPath);
                        
                        blogPosts.push({
                            ...postData,
                            filename: mdFile,
                            created_at: stats.birthtime.toISOString(),
                            modified_at: stats.mtime.toISOString(),
                            html_exists: htmlFiles.length > 0
                        });
                    }
                }
            }

            // Sort posts by published date (newest first), then by creation date
            return blogPosts.sort((a, b) => {
                const dateA = a.published_date ? new Date(a.published_date) : new Date(a.created_at);
                const dateB = b.published_date ? new Date(b.published_date) : new Date(b.created_at);
                return dateB - dateA;
            });

        } catch (error) {
            console.error('Error loading blog posts:', error);
            throw error;
        }
    }

    /**
     * Extract metadata from markdown content
     */
    extractPostMetadata(content, entryName, files, mdPath) {
        // Extract title from first h1 heading
        const titleMatch = content.match(/^#\s+(.+)$/m);
        const title = titleMatch ? titleMatch[1] : entryName;
        
        // Extract publication date
        const dateMatch = content.match(/\*Published:\s*([^*]+)\*/);
        const publishedDate = dateMatch ? dateMatch[1].trim() : null;
        
        // Enhanced excerpt extraction - look for subtitle or first paragraph
        let excerpt = '';
        
        // Try to find subtitle (blockquote with italic text)
        const subtitleMatch = content.match(/^>\s*\*(.+?)\*/m);
        if (subtitleMatch) {
            excerpt = subtitleMatch[1].trim();
        } else {
            // Fall back to first paragraph after title
            const excerptMatch = content.match(/^#\s+.+?\n\n(.+?)(?=\n\n|\n#|$)/s);
            excerpt = excerptMatch ? excerptMatch[1].replace(/\*Published:[^*]*\*/, '').trim() : '';
        }
        
        // Limit excerpt length
        if (excerpt.length > 200) {
            excerpt = excerpt.substring(0, 200) + '...';
        }
        
        // Find featured image from blog folder
        const featuredImage = this.findFeaturedImage(files, entryName);
        
        // Extract author information from markdown
        const authorInfo = this.extractAuthorInfo(content);
        
        // Determine category based on content analysis
        const category = this.determineCategory(content);
        
        return {
            id: entryName,
            title,
            excerpt,
            published_date: publishedDate,
            featured_image: featuredImage,
            author: authorInfo,
            category
        };
    }

    /**
     * Find featured image from blog folder files
     */
    findFeaturedImage(files, entryName) {
        const imageFiles = files.filter(file => 
            file.match(/\.(png|jpg|jpeg|gif|webp)$/i) && 
            !file.includes('thumb') && 
            !file.includes('icon')
        );
        
        if (imageFiles.length > 0) {
            // Prefer images with certain keywords
            const preferredKeywords = ['featured', 'hero', 'main', 'cover'];
            const preferredImage = imageFiles.find(img => 
                preferredKeywords.some(keyword => img.toLowerCase().includes(keyword))
            );
            
            // Use preferred image or first image found
            const selectedImage = preferredImage || imageFiles[0];
            return `/blog/${entryName}/${selectedImage}`;
        }
        
        return null;
    }

    /**
     * Extract author information from markdown content
     */
    extractAuthorInfo(content) {
        const authorMatch = content.match(/\*\*([^*]+)\*\* is the ([^,]+) at ([^,]+)/);
        
        if (authorMatch) {
            const authorName = authorMatch[1].trim();
            const authorTitle = authorMatch[2].trim();
            
            return {
                name: authorName,
                title: authorTitle,
                avatar: this.authorAvatars[authorName] || '/assets/msLogoSml.png'
            };
        }
        
        return null;
    }

    /**
     * Determine category based on content analysis
     */
    determineCategory(content) {
        const contentLower = content.toLowerCase();
        
        if (contentLower.includes('research') || contentLower.includes('study') || contentLower.includes('university')) {
            return 'Research & Analysis';
        } else if (contentLower.includes('biofouling') || contentLower.includes('hull cleaning')) {
            return 'Biofouling Management';
        } else if (contentLower.includes('rov') || contentLower.includes('underwater') || contentLower.includes('inspection')) {
            return 'Underwater Technology';
        } else if (contentLower.includes('case study') || contentLower.includes('project') || contentLower.includes('trial')) {
            return 'Case Studies';
        }
        
        return 'Maritime Technology'; // Default category
    }

    /**
     * Generate HTML from markdown with enhanced styling and featured image support
     */
    async generateHtmlFromMarkdown(markdownPath, outputDir) {
        try {
            // Read markdown content
            let content = await fs.readFile(markdownPath, 'utf8');
            
            // Extract metadata
            const titleMatch = content.match(/^#\s+(.+)$/m);
            const title = titleMatch ? titleMatch[1] : path.basename(markdownPath, '.md');
            
            // Get file stats to determine creation date
            const stats = await fs.stat(markdownPath);
            const fileCreationDate = stats.birthtime || stats.mtime;
            
            // Look for explicit published date in markdown, otherwise use file creation date
            const dateMatch = content.match(/\*Published:\s*([^*]+)\*/);
            const publishedDate = dateMatch ? dateMatch[1].trim() : fileCreationDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
            
            // Remove the first h1 heading from the content to avoid duplication
            content = content.replace(/^#\s+[^\n]+\n/, '');
            
            // Convert markdown to HTML
            const htmlContent = marked(content);
            
            // Create output directory if it doesn't exist
            const dirPath = path.dirname(markdownPath);
            await fs.mkdir(dirPath, { recursive: true });
            
            // Save HTML file
            const htmlPath = path.join(dirPath, path.basename(markdownPath, '.md') + '.html');
            
            // Generate enhanced HTML
            const enhancedHtml = this.generateBlogHtmlTemplate(title, publishedDate, htmlContent);
            await fs.writeFile(htmlPath, enhancedHtml);
            
            return {
                title,
                publishedDate,
                htmlPath
            };
        } catch (error) {
            console.error('Error generating HTML:', error);
            throw error;
        }
    }

    /**
     * Generate enhanced HTML template with proper brand styling
     */
    generateBlogHtmlTemplate(title, publishedDate, htmlContent) {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title} - MarineStream Blog</title>
    
    <!-- Favicon -->
    <link rel="icon" type="image/x-icon" href="../../assets/favicon.ico">
    <link rel="icon" type="image/png" sizes="32x32" href="../../assets/favicon.ico">
    <link rel="icon" type="image/png" sizes="16x16" href="../../assets/favicon.ico">
    <link rel="manifest" href="../../assets/favicon/site.webmanifest">
    <meta name="theme-color" content="#ffffff">
    
    <link rel="stylesheet" href="../../styles/style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        .blog-article {
            max-width: 900px;
            margin: 0 auto;
            padding: 2rem;
            padding-top: 6rem;
            font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            line-height: 1.7;
            color: #333;
        }
        
        .blog-header {
            margin-bottom: 3rem;
            padding-bottom: 2rem;
            border-bottom: 3px solid #ff6600;
            text-align: center;
        }
        
        .blog-header h1 {
            font-size: 2.8rem;
            color: #333;
            margin-bottom: 1rem;
            font-weight: 700;
            line-height: 1.2;
        }
        
        .blog-meta {
            color: #666;
            font-size: 1rem;
            font-style: italic;
            margin-bottom: 0.5rem;
        }
        
        .blog-content {
            font-size: 1.1rem;
            color: #333;
        }
        
        .blog-content h1 {
            display: none; /* Hide duplicate h1 from markdown */
        }
        
        .blog-content h2 {
            color: #ff6600;
            font-size: 2rem;
            font-weight: 600;
            margin-top: 3rem;
            margin-bottom: 1.5rem;
            padding-bottom: 0.5rem;
            border-bottom: 2px solid #f0f0f0;
        }
        
        .blog-content h3 {
            color: #444;
            font-size: 1.5rem;
            font-weight: 600;
            margin-top: 2rem;
            margin-bottom: 1rem;
        }
        
        .blog-content h4 {
            color: #555;
            font-size: 1.2rem;
            font-weight: 600;
            margin-top: 1.5rem;
            margin-bottom: 0.8rem;
        }
        
        .blog-content p {
            margin-bottom: 1.5rem;
            text-align: justify;
        }
        
        .blog-content ul, .blog-content ol {
            margin: 1.5rem 0;
            padding-left: 0;
            list-style: none;
        }
        
        .blog-content ul li {
            position: relative;
            margin-bottom: 0.8rem;
            padding-left: 2rem;
        }
        
        .blog-content ul li::before {
            content: "▶";
            color: #ff6600;
            font-weight: bold;
            position: absolute;
            left: 0;
            top: 0;
        }
        
        .blog-content ol {
            counter-reset: item;
            padding-left: 0;
        }
        
        .blog-content ol li {
            position: relative;
            margin-bottom: 0.8rem;
            padding-left: 2.5rem;
            counter-increment: item;
        }
        
        .blog-content ol li::before {
            content: counter(item);
            background: #ff6600;
            color: white;
            font-weight: bold;
            font-size: 0.9rem;
            width: 1.5rem;
            height: 1.5rem;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            position: absolute;
            left: 0;
            top: 0.1rem;
        }
        
        .blog-content blockquote {
            background: linear-gradient(135deg, #fff5f0 0%, #ffe8dc 100%);
            border-left: 4px solid #ff6600;
            border-radius: 0 8px 8px 0;
            padding: 1.5rem 2rem;
            margin: 2rem 0;
            font-style: italic;
            color: #555;
            box-shadow: 0 2px 8px rgba(255, 102, 0, 0.1);
        }
        
        .blog-content blockquote p {
            margin-bottom: 0;
            font-size: 1.1rem;
        }
        
        .blog-content img {
            max-width: 100%;
            height: auto;
            margin: 2rem auto;
            display: block;
            border-radius: 12px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        }
        
        .blog-content em {
            display: block;
            text-align: center;
            font-style: italic;
            color: #666;
            font-size: 0.9rem;
            margin-top: 0.5rem;
            margin-bottom: 2rem;
        }
        
        .blog-content strong {
            color: #ff6600;
            font-weight: 600;
        }
        
        .blog-content a {
            color: #ff6600;
            text-decoration: none;
            border-bottom: 1px solid transparent;
            transition: border-bottom-color 0.2s ease;
        }
        
        .blog-content a:hover {
            border-bottom-color: #ff6600;
        }
        
        .blog-content code {
            background-color: #f8f9fa;
            padding: 0.2rem 0.4rem;
            border-radius: 4px;
            font-family: "SF Mono", Monaco, "Cascadia Code", "Roboto Mono", Consolas, monospace;
            font-size: 0.9em;
            color: #e83e8c;
        }
        
        .blog-content pre {
            background-color: #f8f9fa;
            padding: 1.5rem;
            border-radius: 8px;
            overflow-x: auto;
            margin: 1.5rem 0;
            border-left: 4px solid #ff6600;
        }
        
        .blog-content pre code {
            background: none;
            padding: 0;
            color: #333;
        }
        
        /* Callout boxes */
        .callout {
            background: #f8f9fa;
            border: 1px solid #e9ecef;
            border-left: 4px solid #ff6600;
            border-radius: 0 8px 8px 0;
            padding: 1.5rem;
            margin: 2rem 0;
        }
        
        .callout.info {
            background: #e3f2fd;
            border-left-color: #2196f3;
        }
        
        .callout.warning {
            background: #fff3e0;
            border-left-color: #ff9800;
        }
        
        .callout.success {
            background: #e8f5e8;
            border-left-color: #4caf50;
        }
        
        /* Author section */
        .author-section {
            margin-top: 3rem;
            padding-top: 2rem;
            border-top: 2px solid #f0f0f0;
        }
        
        .author-card {
            background: linear-gradient(135deg, #fff5f0 0%, #ffe8dc 100%);
            border-radius: 12px;
            padding: 2rem;
            margin: 2rem 0;
            box-shadow: 0 4px 20px rgba(255, 102, 0, 0.1);
        }
        
        .author-card img {
            width: 100px;
            height: 100px;
            border-radius: 50%;
            float: left;
            margin-right: 1.5rem;
            margin-bottom: 1rem;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        
        .author-card h3 {
            color: #ff6600;
            margin-top: 0;
            margin-bottom: 0.5rem;
        }
        
        .author-contact {
            clear: both;
            margin-top: 1rem;
            padding-top: 1rem;
            border-top: 1px solid rgba(255, 102, 0, 0.2);
        }
        
        .author-contact ul {
            display: flex;
            flex-wrap: wrap;
            gap: 1rem;
            margin: 0;
            padding: 0;
        }
        
        .author-contact li {
            background: white;
            border-radius: 6px;
            padding: 0.5rem 1rem;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        
        .author-contact li::before {
            display: none;
        }
        
        /* Subscribe Modal Styles */
        .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
            backdrop-filter: blur(5px);
        }
        
        .modal-content {
            background: white;
            border-radius: 12px;
            max-width: 500px;
            width: 90%;
            max-height: 90vh;
            overflow-y: auto;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }
        
        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 1.5rem;
            border-bottom: 1px solid #eee;
        }
        
        .modal-close {
            background: none;
            border: none;
            font-size: 1.5rem;
            cursor: pointer;
            color: #666;
            padding: 0.5rem;
            border-radius: 50%;
            transition: all 0.2s ease;
        }
        
        .modal-close:hover {
            background: #f0f0f0;
            color: #ff6600;
        }
        
        .modal-body {
            padding: 2rem;
        }
        
        .subscribe-title {
            color: #333;
            margin-bottom: 1rem;
            text-align: center;
        }
        
        .subscribe-description {
            color: #666;
            text-align: center;
            margin-bottom: 2rem;
        }
        
        .subscribe-benefits {
            display: flex;
            flex-direction: column;
            gap: 1rem;
            margin-bottom: 2rem;
        }
        
        .benefit-item {
            display: flex;
            align-items: center;
            gap: 1rem;
            color: #333;
        }
        
        .benefit-item i {
            color: #ff6600;
            width: 20px;
        }
        
        .form-group {
            margin-bottom: 1.5rem;
        }
        
        .form-group label {
            display: block;
            margin-bottom: 0.5rem;
            color: #333;
            font-weight: 500;
        }
        
        .input-wrapper {
            position: relative;
        }
        
        .input-icon {
            position: absolute;
            left: 12px;
            top: 50%;
            transform: translateY(-50%);
            color: #666;
        }
        
        .form-control {
            width: 100%;
            padding: 12px 12px 12px 40px;
            border: 1px solid #ddd;
            border-radius: 6px;
            font-size: 1rem;
            transition: border-color 0.2s ease;
        }
        
        .form-control:focus {
            outline: none;
            border-color: #ff6600;
            box-shadow: 0 0 0 3px rgba(255, 102, 0, 0.1);
        }
        
        .checkbox-label {
            display: flex;
            align-items: flex-start;
            gap: 0.5rem;
            cursor: pointer;
        }
        
        .btn {
            padding: 12px 24px;
            border: none;
            border-radius: 6px;
            font-size: 1rem;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.2s ease;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            justify-content: center;
        }
        
        .btn-primary {
            background: #ff6600;
            color: white;
        }
        
        .btn-primary:hover {
            background: #e55a00;
            transform: translateY(-2px);
        }
        
        /* Responsive design */
        @media (max-width: 768px) {
            .blog-article {
                padding: 1rem;
                padding-top: 8rem;
            }
            
            .blog-header h1 {
                font-size: 2rem;
            }
            
            .blog-content {
                font-size: 1rem;
            }
            
            .author-card img {
                float: none;
                display: block;
                margin: 0 auto 1rem auto;
            }
            
            .author-contact ul {
                flex-direction: column;
                gap: 0.5rem;
            }
            
            .modal-content {
                margin: 1rem;
                width: calc(100% - 2rem);
            }
            
            .modal-body {
                padding: 1rem;
            }
        }
        
        /* Newsletter Signup Section */
        .newsletter-signup-section {
            margin-top: 3rem;
            padding: 2rem 0;
        }
        
        .newsletter-card {
            background: linear-gradient(135deg, #fff5f0 0%, #ffe8dc 100%);
            border-radius: 12px;
            padding: 2rem;
            text-align: center;
            box-shadow: 0 4px 20px rgba(255, 102, 0, 0.1);
            border: 1px solid rgba(255, 102, 0, 0.1);
        }
        
        .newsletter-card .newsletter-icon {
            font-size: 3rem;
            color: #ff6600;
            margin-bottom: 1rem;
        }
        
        .newsletter-card h3 {
            color: #333;
            margin-bottom: 1rem;
            font-size: 1.5rem;
        }
        
        .newsletter-card p {
            color: #666;
            margin-bottom: 1.5rem;
            text-align: center;
        }
        
        .newsletter-card .btn {
            font-size: 1.1rem;
            padding: 15px 30px;
        }
    </style>
</head>
<body>
    <div id="navigation-container"></div>
    <main class="blog-article">
        <article>
            <header class="blog-header">
                <h1>${title}</h1>
                <div class="blog-meta">Published: ${publishedDate}</div>
            </header>
            <div class="blog-content">
                ${htmlContent}
            </div>
        </article>
    </main>
    <div id="footer-container"></div>
    
    <script src="../../scripts/navigation.js"></script>
    <script src="../../scripts/footer.js"></script>
    <script src="../../scripts/subscribe-modal.js"></script>
</body>
</html>`;
    }

    /**
     * Get individual blog post by ID
     */
    async getBlogPostById(id) {
        try {
            const blogDir = path.join(__dirname, '../../blog');
            const postDir = path.join(blogDir, id);
            
            // Find markdown file in directory
            const files = await fs.readdir(postDir);
            const mdFile = files.find(file => file.endsWith('.md'));
            
            if (!mdFile) {
                throw new Error('Blog post not found');
            }
            
            const mdPath = path.join(postDir, mdFile);
            const content = await fs.readFile(mdPath, 'utf8');
            
            // Generate HTML file if needed
            const { title, publishedDate } = await this.generateHtmlFromMarkdown(mdPath, postDir);
            
            // Get file stats
            const stats = await fs.stat(mdPath);
            
            return {
                id,
                title,
                filename: mdFile,
                published_date: publishedDate,
                created_at: stats.birthtime.toISOString(),
                modified_at: stats.mtime.toISOString()
            };
        } catch (error) {
            console.error('Error loading blog post:', error);
            throw error;
        }
    }

    /**
     * Regenerate HTML for a specific blog post
     */
    async regenerateBlogPost(id) {
        try {
            const blogDir = path.join(__dirname, '../../blog');
            const postDir = path.join(blogDir, id);
            
            // Check if directory exists
            try {
                await fs.access(postDir);
            } catch (error) {
                throw new Error('Blog post directory not found');
            }
            
            // Find markdown file in directory
            const files = await fs.readdir(postDir);
            const mdFile = files.find(file => file.endsWith('.md'));
            
            if (!mdFile) {
                throw new Error('Markdown file not found in blog post directory');
            }
            
            const mdPath = path.join(postDir, mdFile);
            
            // Regenerate HTML file
            const { title, publishedDate, htmlPath } = await this.generateHtmlFromMarkdown(mdPath, postDir);
            
            return {
                id,
                title,
                published_date: publishedDate,
                html_path: htmlPath
            };
        } catch (error) {
            console.error('Error regenerating blog post:', error);
            throw error;
        }
    }

    /**
     * Regenerate all blog posts
     */
    async regenerateAllBlogPosts() {
        try {
            const blogDir = path.join(__dirname, '../../blog');
            const entries = await fs.readdir(blogDir, { withFileTypes: true });
            const directories = entries.filter(dirent => dirent.isDirectory());
            
            const results = [];
            
            for (const dir of directories) {
                const dirPath = path.join(blogDir, dir.name);
                const files = await fs.readdir(dirPath);
                const mdFiles = files.filter(file => file.endsWith('.md'));
                
                for (const mdFile of mdFiles) {
                    const mdPath = path.join(dirPath, mdFile);
                    console.log(`🔄 Processing: ${mdPath}`);
                    
                    try {
                        const result = await this.generateHtmlFromMarkdown(mdPath, dirPath);
                        results.push({
                            directory: dir.name,
                            file: mdFile,
                            title: result.title,
                            status: 'success'
                        });
                        console.log(`✅ Generated HTML for: ${result.title}`);
                    } catch (error) {
                        results.push({
                            directory: dir.name,
                            file: mdFile,
                            status: 'error',
                            error: error.message
                        });
                        console.error(`❌ Error processing ${mdFile}:`, error.message);
                    }
                }
            }
            
            return results;
        } catch (error) {
            console.error('Error regenerating all blog posts:', error);
            throw error;
        }
    }
}

module.exports = new BlogService();
