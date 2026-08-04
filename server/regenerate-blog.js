const fs = require('fs').promises;
const path = require('path');
const { marked } = require('marked');

// Enhanced blog template with featured image support and consistent styling
let blogTemplate = '<!DOCTYPE html>' +
'<html lang="en">' +
'<head>' +
'    <meta charset="UTF-8">' +
'    <meta name="viewport" content="width=device-width, initial-scale=1.0">' +
'    <title>{{title}} - MarineStream Blog</title>' +
'    <!-- Favicon -->' +
'    <link rel="icon" type="image/x-icon" href="/assets/favicon.ico">' +
'    <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon.ico">' +
'    <link rel="icon" type="image/png" sizes="16x16" href="/assets/favicon.ico">' +
'    <link rel="manifest" href="/assets/favicon/site.webmanifest">' +
'    <meta name="theme-color" content="#ffffff">' +
'    <link rel="stylesheet" href="/style.css">' +
'    <link rel="stylesheet" href="/loading-screen.css">' +
'    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/prism/1.24.1/themes/prism.min.css">' +
'    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css">' +
'    <style>' +
'        .blog-post-container {' +
'            max-width: 900px;' +
'            margin: 0 auto;' +
'            padding: 2rem;' +
'            padding-top: 6rem;' +
'            line-height: 1.7;' +
'            font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;' +
'        }' +
'        .blog-post-header {' +
'            margin-bottom: 3rem;' +
'            padding-bottom: 2rem;' +
'            border-bottom: 3px solid #ff6600;' +
'            text-align: center;' +
'        }' +
'        .blog-post-header h1 {' +
'            font-size: 2.8rem;' +
'            color: #333;' +
'            margin-bottom: 1rem;' +
'            font-weight: 700;' +
'            line-height: 1.2;' +
'        }' +
'        .blog-post-meta {' +
'            color: #666;' +
'            font-size: 1rem;' +
'            font-style: italic;' +
'        }' +
'        /* Featured image styling */' +
'        .blog-featured-image {' +
'            width: 100%;' +
'            max-width: 900px;' +
'            margin: 2rem auto 3rem;' +
'            border-radius: 12px;' +
'            overflow: hidden;' +
'            box-shadow: 0 4px 12px rgba(0,0,0,0.1);' +
'        }' +
'        .blog-featured-image img {' +
'            width: 100%;' +
'            height: auto;' +
'            aspect-ratio: 16/9;' +
'            object-fit: cover;' +
'            object-position: center;' +
'            display: block;' +
'        }' +
'        .blog-featured-image img[src*="placeholder"],' +
'        .blog-featured-image img[src*="adam.jpg"] {' +
'            object-position: center top;' +
'        }' +
'        .blog-post-content {' +
'            font-size: 1.1rem;' +
'            color: #333;' +
'        }' +
'        .blog-post-content h2 {' +
'            color: #ff6600;' +
'            margin-top: 3rem;' +
'            margin-bottom: 1.5rem;' +
'            font-size: 2rem;' +
'            font-weight: 600;' +
'            border-bottom: 2px solid #f0f0f0;' +
'            padding-bottom: 0.5rem;' +
'        }' +
'        .blog-post-content h3 {' +
'            color: #444;' +
'            margin-top: 2rem;' +
'            margin-bottom: 1rem;' +
'            font-size: 1.5rem;' +
'            font-weight: 600;' +
'        }' +
'        .blog-post-content h4 {' +
'            color: #555;' +
'            margin-top: 1.5rem;' +
'            margin-bottom: 0.8rem;' +
'            font-size: 1.2rem;' +
'            font-weight: 600;' +
'        }' +
'        .blog-post-content p {' +
'            margin-bottom: 1.5rem;' +
'            text-align: justify;' +
'        }' +
'        .blog-post-content img {' +
'            max-width: 100%;' +
'            height: auto;' +
'            margin: 2rem 0;' +
'            border-radius: 12px;' +
'            box-shadow: 0 4px 12px rgba(0,0,0,0.1);' +
'            display: block;' +
'        }' +
'        .blog-post-content code {' +
'            background-color: #f8f9fa;' +
'            padding: 0.2rem 0.4rem;' +
'            border-radius: 4px;' +
'            font-family: "SF Mono", Monaco, "Cascadia Code", "Roboto Mono", Consolas, "Courier New", monospace;' +
'            font-size: 0.9em;' +
'            color: #e83e8c;' +
'        }' +
'        .blog-post-content pre {' +
'            background-color: #f8f9fa;' +
'            padding: 1.5rem;' +
'            border-radius: 8px;' +
'            overflow-x: auto;' +
'            margin: 1.5rem 0;' +
'            border-left: 4px solid #ff6600;' +
'        }' +
'        .blog-post-content pre code {' +
'            background: none;' +
'            padding: 0;' +
'            color: #333;' +
'        }' +
'        .blog-post-content blockquote {' +
'            border-left: 4px solid #ff6600;' +
'            padding-left: 1.5rem;' +
'            margin: 2rem 0;' +
'            font-style: italic;' +
'            color: #666;' +
'            background-color: #fafafa;' +
'            padding: 1rem 1.5rem;' +
'            border-radius: 0 8px 8px 0;' +
'        }' +
'        .blog-post-content ul, .blog-post-content ol {' +
'            margin: 1.5rem 0;' +
'            padding-left: 2rem;' +
'        }' +
'        .blog-post-content li {' +
'            margin-bottom: 0.8rem;' +
'        }' +
'        .blog-post-content table {' +
'            width: 100%;' +
'            border-collapse: collapse;' +
'            margin: 2rem 0;' +
'            border-radius: 8px;' +
'            overflow: hidden;' +
'            box-shadow: 0 2px 8px rgba(0,0,0,0.1);' +
'        }' +
'        .blog-post-content th, .blog-post-content td {' +
'            border: 1px solid #e0e0e0;' +
'            padding: 1rem;' +
'            text-align: left;' +
'        }' +
'        .blog-post-content th {' +
'            background-color: #ff6600;' +
'            color: white;' +
'            font-weight: 600;' +
'        }' +
'        .blog-post-content tr:nth-child(even) {' +
'            background-color: #f8f9fa;' +
'        }' +
'        .blog-post-content tr:hover {' +
'            background-color: #f0f0f0;' +
'        }' +
'        .blog-post-content strong {' +
'            color: #333;' +
'            font-weight: 600;' +
'        }' +
'        .blog-post-content em {' +
'            color: #666;' +
'        }' +
'        .blog-post-content a {' +
'            color: #ff6600;' +
'            text-decoration: none;' +
'            border-bottom: 1px solid transparent;' +
'            transition: border-bottom-color 0.2s ease;' +
'        }' +
'        .blog-post-content a:hover {' +
'            border-bottom-color: #ff6600;' +
'        }' +
'        @media (max-width: 768px) {' +
'            .blog-post-container {' +
'                padding: 1rem;' +
'                padding-top: 10rem;' +
'            }' +
'            .blog-post-header h1 {' +
'                font-size: 2rem;' +
'            }' +
'            .blog-post-content {' +
'                font-size: 1rem;' +
'            }' +
'            .blog-post-content h2 {' +
'                font-size: 1.6rem;' +
'            }' +
'            .blog-post-content h3 {' +
'                font-size: 1.3rem;' +
'            }' +
'        }' +
'    </style>' +
'</head>' +
'<body>' +
'    <div id="navigation-container"></div>' +
'    <main class="blog-post-container">' +
'        <article class="blog-post">' +
'            <header class="blog-post-header">' +
'                <h1>{{title}}</h1>' +
'                <div class="blog-post-meta">' +
'                    <span class="publish-date">{{publishDate}}</span>' +
'                </div>' +
'            </header>' +
'            {{featuredImage}}' +
'            <div class="blog-post-content">' +
'                {{content}}' +
'            </div>' +
'        </article>' +
'    </main>' +
'    <div id="footer-container"></div>' +
'    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.24.1/prism.min.js"></script>' +
'    <script src="/navigation.js"></script>' +
'    <script src="/footer.js"></script>' +
'    <script src="/script.js"></script>' +
'    <script src="/subscribe-modal.js"></script>' +
'    <script>' +
'        Prism.highlightAll();' +
'    </script>' +
'</body>' +
'</html>';

/**
 * Find a featured image for the blog post
 * @param {string} dirPath - The directory path of the blog post
 * @returns {Promise<string>} - The path to the featured image or placeholder
 */
async function findFeaturedImage(dirPath) {
    try {
        const files = await fs.readdir(dirPath);
        
        // Look for common image file extensions
        const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
        const imageFiles = files.filter(file => {
            const ext = path.extname(file).toLowerCase();
            return imageExtensions.includes(ext);
        });
        
        if (imageFiles.length > 0) {
            // Prefer images with certain keywords
            const preferredKeywords = ['featured', 'hero', 'main', 'team', 'cover'];
            const preferredImage = imageFiles.find(img => 
                preferredKeywords.some(keyword => img.toLowerCase().includes(keyword))
            );
            
            // Return the preferred image or the first image found
            const selectedImage = preferredImage || imageFiles[0];
            // Return relative path from the blog post HTML location
            return `./${selectedImage}`;
        }
        
        // No image found, return placeholder
        return '/assets/msLogoSml.png';
        
    } catch (error) {
        console.error('Error finding featured image:', error);
        return '/assets/msLogoSml.png';
    }
}

/**
 * Generate HTML from markdown with enhanced styling and featured image support
 */
async function generateHtmlFromMarkdown(markdownPath, outputDir) {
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
        
        // Extract author information from markdown
        const authorMatch = content.match(/\*\*([^*]+)\*\* is the ([^,]+) at ([^,]+)/);
        let authorName = 'MarineStream Team';
        let authorTitle = 'Maritime Technology Experts';
        let authorAvatar = '/assets/marinestream_logo_blue.png';
        
        if (authorMatch) {
            authorName = authorMatch[1].trim();
            authorTitle = authorMatch[2].trim();
            
            // Map author names to their avatar paths
            const authorAvatars = {
                'Mathew Harvey': '/assets/meetTeam/mat.jpg',
                'Adam Falconer-West': '/assets/meetTeam/adam.jpg'
            };
            
            if (authorAvatars[authorName]) {
                authorAvatar = authorAvatars[authorName];
            }
        }
        
        // Remove the first h1 heading from the content to avoid duplication
        content = content.replace(/^#\s+[^\n]+\n/, '');
        
        // Convert markdown to HTML
        const htmlContent = marked(content);
        
        // Find featured image
        const featuredImagePath = await findFeaturedImage(outputDir);
        const featuredImageHtml = featuredImagePath !== '/assets/msLogoSml.png' ? `
            <div class="blog-featured-image">
                <img src="${featuredImagePath}" alt="${title}" loading="lazy" 
                     onerror="this.onerror=null; this.src='${authorAvatar}';">
            </div>
        ` : '';
        
        // Generate HTML using template
        let html = blogTemplate
            .replace(/{{title}}/g, title)
            .replace(/{{publishDate}}/g, publishedDate)
            .replace(/{{featuredImage}}/g, featuredImageHtml)
            .replace(/{{content}}/g, htmlContent);
        
        // Create output directory if it doesn't exist
        const dirPath = path.dirname(markdownPath);
        await fs.mkdir(dirPath, { recursive: true });
        
        // Save HTML file
        const htmlPath = path.join(dirPath, path.basename(markdownPath, '.md') + '.html');
        await fs.writeFile(htmlPath, html);
        
        return {
            title,
            publishedDate,
            htmlPath,
            featuredImage: featuredImagePath
        };
    } catch (error) {
        console.error('Error generating HTML:', error);
        throw error;
    }
}

/**
 * Automatically discover and process all markdown files in the blog directory
 */
async function discoverAndProcessBlogPosts() {
    try {
        const blogDir = path.join(__dirname, '../blog');
        console.log('Scanning blog directory for markdown files...');
        
        // Get all subdirectories in the blog folder
        const blogFolders = await fs.readdir(blogDir, { withFileTypes: true });
        const directories = blogFolders.filter(dirent => dirent.isDirectory());
        
        console.log(`Found ${directories.length} blog directories`);
        
        for (const dir of directories) {
            const dirPath = path.join(blogDir, dir.name);
            
            // Look for markdown files in this directory
            const files = await fs.readdir(dirPath);
            const mdFiles = files.filter(file => file.endsWith('.md'));
            
            for (const mdFile of mdFiles) {
                const mdPath = path.join(dirPath, mdFile);
                console.log(`\nProcessing: ${mdPath}`);
                
                try {
                    const result = await generateHtmlFromMarkdown(mdPath, dirPath);
                    console.log(`✅ Generated HTML for: ${result.title}`);
                    console.log(`   Published: ${result.publishedDate}`);
                    console.log(`   HTML file: ${result.htmlPath}`);
                    console.log(`   Featured image: ${result.featuredImage}`);
                } catch (error) {
                    console.error(`❌ Error processing ${mdFile}:`, error.message);
                }
            }
        }
        
        console.log('\n🎉 Blog generation complete!');
        
    } catch (error) {
        console.error('Error discovering blog posts:', error);
    }
}

// Regenerate the existing blog post
async function regenerateBlog() {
    try {
        const blogDir = path.join(__dirname, '../blog');
        
        // Process the existing article
        const postDir = path.join(blogDir, 'revolutionising-underwater-inspections');
        const mdFile = 'revolutionising-underwater-inspections.md';
        const mdPath = path.join(postDir, mdFile);
        
        console.log('Regenerating existing blog post...');
        const result = await generateHtmlFromMarkdown(mdPath, postDir);
        console.log('Existing blog post regenerated successfully!');
        console.log('Title:', result.title);
        console.log('Published Date:', result.publishedDate);
        console.log('HTML file:', result.htmlPath);
        console.log('Featured image:', result.featuredImage);

        
    } catch (error) {
        console.error('Error regenerating blog:', error);
    }
}

// Use the new automatic discovery function
discoverAndProcessBlogPosts(); 