const express = require('express');
const { DatabaseSync } = require('node:sqlite');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;
const fsSync = require('fs');
const { marked } = require('marked');

const app = express();
const PORT = process.env.PORT || 3003;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..'))); // Serve frontend files from root directory

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../core-pages/index.html'));
});

// Redirect legacy top-level page paths to new core-pages structure
app.get([
  '/index.html',
  '/sales.html',
  '/equipment-products.html',
  '/servicing-maintenance.html',
  '/consultation-training.html',
  '/blog.html'
], (req, res) => {
  try {
    const target = `/core-pages${req.path}`;
    return res.redirect(301, target);
  } catch (_err) {
    return res.redirect(301, '/core-pages/index.html');
  }
});

// HTML template for blog posts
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
'    <link rel="stylesheet" href="/styles/style.css">' +
'    <link rel="stylesheet" href="/styles/loading-screen.css">' +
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
'                padding-top: 5rem;' +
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
'            <div class="blog-post-content">' +
'                {{content}}' +
'            </div>' +
'        </article>' +
'    </main>' +
'    <div id="footer-container"></div>' +
'    <!-- Enhanced Subscribe Modal -->' +
'    <div id="subscribe-modal" class="modal-overlay" style="display: none;">' +
'        <div class="modal-content subscribe-modal-content">' +
'            <div class="modal-header subscribe-modal-header">' +
'                <div class="subscribe-logo">' +
'                    <img src="/assets/marinestream_logo_blue.png" alt="MarineStream Logo" class="subscribe-logo-img">' +
'                </div>' +
'                <button class="modal-close subscribe-close-btn" aria-label="Close modal">' +
'                    <i class="fas fa-times"></i>' +
'                </button>' +
'            </div>' +
'            <div class="modal-body subscribe-modal-body">' +
'                <div class="subscribe-content">' +
'                    <div class="subscribe-icon">' +
'                        <i class="fas fa-envelope-open-text"></i>' +
'                    </div>' +
'                    <h3 class="subscribe-title">Stay Connected with MarineStream</h3>' +
'                    <p class="subscribe-description">Get exclusive access to maritime insights, industry updates, and technical expertise delivered directly to your inbox.</p>' +
'                    ' +
'                    <div class="subscribe-benefits">' +
'                        <div class="benefit-item">' +
'                            <i class="fas fa-chart-line"></i>' +
'                            <span>Industry Trends & Analysis</span>' +
'                        </div>' +
'                        <div class="benefit-item">' +
'                            <i class="fas fa-tools"></i>' +
'                            <span>Technical Insights & Tips</span>' +
'                        </div>' +
'                        <div class="benefit-item">' +
'                            <i class="fas fa-calendar-alt"></i>' +
'                            <span>Exclusive Event Invitations</span>' +
'                        </div>' +
'                    </div>' +
'                    ' +
'                    <form id="subscribe-form" class="subscribe-form">' +
'                        <div class="form-group">' +
'                            <label for="subscribe-email">Email Address *</label>' +
'                            <div class="input-wrapper">' +
'                                <i class="fas fa-envelope input-icon"></i>' +
'                                <input type="email" id="subscribe-email" name="email" required' +
'                                    placeholder="your.email@company.com" class="form-control">' +
'                            </div>' +
'                        </div>' +
'                        ' +
'                        <div class="form-group">' +
'                            <label for="subscribe-name">Full Name</label>' +
'                            <div class="input-wrapper">' +
'                                <i class="fas fa-user input-icon"></i>' +
'                                <input type="text" id="subscribe-name" name="name" placeholder="Your full name"' +
'                                    class="form-control">' +
'                            </div>' +
'                        </div>' +
'                        ' +
'                        <div class="form-group">' +
'                            <label for="subscribe-company">Company</label>' +
'                            <div class="input-wrapper">' +
'                                <i class="fas fa-building input-icon"></i>' +
'                                <input type="text" id="subscribe-company" name="company" placeholder="Your company name"' +
'                                    class="form-control">' +
'                            </div>' +
'                        </div>' +
'                        ' +
'                        <div class="form-group">' +
'                            <label for="subscribe-role">Role</label>' +
'                            <div class="input-wrapper">' +
'                                <i class="fas fa-briefcase input-icon"></i>' +
'                                <select id="subscribe-role" name="role" class="form-control">' +
'                                    <option value="">Select your role</option>' +
'                                    <option value="Fleet Manager">Fleet Manager</option>' +
'                                    <option value="Technical Manager">Technical Manager</option>' +
'                                    <option value="Operations Manager">Operations Manager</option>' +
'                                    <option value="Marine Superintendent">Marine Superintendent</option>' +
'                                    <option value="Port Manager">Port Manager</option>' +
'                                    <option value="Consultant">Consultant</option>' +
'                                    <option value="Other">Other</option>' +
'                                </select>' +
'                            </div>' +
'                        </div>' +
'                        ' +
'                        <div class="form-group">' +
'                            <label class="checkbox-label">' +
'                                <input type="checkbox" id="subscribe-consent" required>' +
'                                <span class="checkmark"></span>' +
'                                I agree to receive email updates from MarineStream. You can unsubscribe at any time.' +
'                            </label>' +
'                        </div>' +
'                        ' +
'                        <div class="form-actions">' +
'                            <button type="submit" class="btn btn-primary subscribe-submit-btn">' +
'                                <i class="fas fa-paper-plane"></i>' +
'                                <span>Subscribe Now</span>' +
'                            </button>' +
'                        </div>' +
'                    </form>' +
'                </div>' +
'            </div>' +
'        </div>' +
'    </div>' +
'    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.24.1/prism.min.js"></script>' +
'    <script src="/scripts/navigation.js"></script>' +
'    <script src="/scripts/footer.js"></script>' +
'    <script src="/scripts/script.js"></script>' +
'    <script>' +
'        Prism.highlightAll();' +
'    </script>' +
'</body>' +
'</html>';

/**
 * Automatically discover and process new blog posts on server startup
 * Only generates HTML for folders with markdown files that don't already have HTML files
 */
async function initializeBlogSystem() {
    try {
        const blogDir = path.join(__dirname, '../blog');
        console.log('🔍 Initializing blog system - scanning for new posts...');
        
        // Check if blog directory exists
        try {
            await fs.access(blogDir);
        } catch (error) {
            console.log('📁 Blog directory not found, creating it...');
            await fs.mkdir(blogDir, { recursive: true });
            return;
        }
        
        // Get all subdirectories in the blog folder
        const entries = await fs.readdir(blogDir, { withFileTypes: true });
        const directories = entries.filter(dirent => dirent.isDirectory());
        
        console.log(`📚 Found ${directories.length} blog directories`);
        
        let newPostsGenerated = 0;
        let existingPostsSkipped = 0;
        
        for (const dir of directories) {
            const dirPath = path.join(blogDir, dir.name);
            
            try {
                // Look for markdown and HTML files in this directory
                const files = await fs.readdir(dirPath);
                const mdFiles = files.filter(file => file.endsWith('.md'));
                const htmlFiles = files.filter(file => file.endsWith('.html'));
                
                // Only process if there are markdown files but no HTML files
                if (mdFiles.length > 0 && htmlFiles.length === 0) {
                    console.log(`\n📝 Processing new blog post: ${dir.name}`);
                    
                    for (const mdFile of mdFiles) {
                        const mdPath = path.join(dirPath, mdFile);
                        
                        try {
                            const result = await generateHtmlFromMarkdown(mdPath, dirPath);
                            console.log(`✅ Generated HTML for: ${result.title}`);
                            console.log(`   📅 Published: ${result.publishedDate}`);
                            console.log(`   📄 HTML file: ${path.basename(result.htmlPath)}`);
                            newPostsGenerated++;
                        } catch (error) {
                            console.error(`❌ Error processing ${mdFile}:`, error.message);
                        }
                    }
                } else if (mdFiles.length > 0 && htmlFiles.length > 0) {
                    console.log(`⏭️  Skipping existing post: ${dir.name} (HTML already exists)`);
                    existingPostsSkipped++;
                } else if (mdFiles.length === 0) {
                    console.log(`⚠️  Directory ${dir.name} has no markdown files`);
                }
                
            } catch (error) {
                console.error(`❌ Error processing directory ${dir.name}:`, error.message);
            }
        }
        
        console.log(`\n🎉 Blog system initialization complete!`);
        console.log(`   ✨ New posts generated: ${newPostsGenerated}`);
        console.log(`   📋 Existing posts skipped: ${existingPostsSkipped}`);
        
    } catch (error) {
        console.error('❌ Error initializing blog system:', error);
    }
}

// Database setup
const db = new DatabaseSync('./data.db');

// Create tables and indexes
db.exec(`
  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    name TEXT,
    company TEXT,
    role TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS quotes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quote_number TEXT NOT NULL UNIQUE,
    customer_name TEXT NOT NULL,
    customer_company TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT,
    customer_role TEXT,
    customer_message TEXT,
    quote_items TEXT NOT NULL,
    estimated_total TEXT,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_email ON leads(email);
  CREATE INDEX IF NOT EXISTS idx_created_at ON leads(created_at);
  CREATE INDEX IF NOT EXISTS idx_quote_number ON quotes(quote_number);
  CREATE INDEX IF NOT EXISTS idx_quote_status ON quotes(status);
  CREATE INDEX IF NOT EXISTS idx_quote_created_at ON quotes(created_at);
`);

// Email validation helper
// Email validation moved to emailService

/**
 * Generate HTML file from Markdown content
 * @param {string} markdownPath - Path to the markdown file
 * @param {string} outputDir - Directory to save the HTML file
 */
async function generateHtmlFromMarkdown(markdownPath, outputDir) {
    try {
        // Read markdown content
        let content = await fs.readFile(markdownPath, 'utf8');
        
        // Extract metadata
        const titleMatch = content.match(/^#\s+(.+)$/m);
        const title = titleMatch ? titleMatch[1] : path.basename(markdownPath, '.md');
        
        const dateMatch = content.match(/\*Published:\s*([^*]+)\*/);
        const publishedDate = dateMatch ? dateMatch[1].trim() : new Date().toLocaleDateString();
        
        // Remove the first h1 heading from the content to avoid duplication
        // Split content into lines and remove the first H1 heading line
        const lines = content.split(/\r?\n/);
        let startIndex = 0;
        
        // Find and remove the first H1 line (and any preceding/following empty lines)
        for (let i = 0; i < lines.length; i++) {
            if (lines[i].trim().startsWith('#') && lines[i].trim().match(/^#+\s+/)) {
                // Found the title line, now skip it and any following empty lines
                startIndex = i + 1;
                while (startIndex < lines.length && lines[startIndex].trim() === '') {
                    startIndex++;
                }
                break;
            }
        }
        
        content = lines.slice(startIndex).join('\n');
        
        // Convert markdown to HTML
        const htmlContent = marked(content);
        
        // Generate HTML using template
        let html = blogTemplate
            .replace(/{{title}}/g, title)
            .replace(/{{publishDate}}/g, publishedDate)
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
            htmlPath
        };
    } catch (error) {
        console.error('Error generating HTML:', error);
        throw error;
    }
}

// API Routes

// Newsletter routes - now handled by separate router
const { router: newsletterRouter, initializeNewsletterService } = require('./routes/newsletter');
initializeNewsletterService(db);
app.use('/api', newsletterRouter);

// Export leads moved to newsletter routes

// Quote routes - now handled by separate router
const { router: quoteRouter, initializeQuoteService } = require('./routes/quotes');
initializeQuoteService(db);
app.use('/api/quote', quoteRouter);

// Quotes endpoint moved to quotes routes



// Email notification moved to emailService

// Blog routes - now handled by separate router
app.use('/api/blog', require('./routes/blog'));
app.use('/blog', require('./routes/blog'));

// Blog generation moved to services/blogService.js

// Individual blog post endpoint moved to routes/blog.js

// Blog post HTML serving moved to routes/blog.js

// Admin routes moved to routes/admin.js

// Privacy policy content endpoint
app.get('/api/privacy', async (req, res) => {
  try {
    const privacyPath = path.join(__dirname, '../content/privacy.md');
    const content = await fs.readFile(privacyPath, 'utf8');
    const html = marked(content);

    res.json({
      success: true,
      content: html
    });

  } catch (error) {
    console.error('Privacy error:', error);
    res.status(500).json({
      success: false,
      message: 'Error loading privacy policy'
    });
  }
});

// Admin routes - now handled by separate router
app.use('/api/admin', require('./routes/admin'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Admin console route - serve admin console files
app.get('/adminConsole', (req, res) => {
  res.sendFile(path.join(__dirname, '../admin-systems/adminConsole/index.html'));
});

app.get('/adminConsole/*', (req, res) => {
  const requestedFile = req.params[0];
  const filePath = path.join(__dirname, '../admin-systems/adminConsole', requestedFile);
  
  // Check if file exists
  if (fsSync.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send('File not found');
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!'
  });
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nClosing database connection...');
  db.close();
  process.exit(0);
});

app.listen(PORT, '0.0.0.0', async () => {
  console.log(`🚀 MarineStream server running on http://0.0.0.0:${PORT}`);
  console.log(`🔗 API available at http://0.0.0.0:${PORT}/api`);
  console.log('💾 Using Node.js built-in SQLite database');
  
  // Initialize blog system on startup
  await initializeBlogSystem();
});