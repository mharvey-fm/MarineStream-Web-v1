const express = require('express');
const { Pool } = require('pg');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;
const fsSync = require('fs');
const { marked } = require('marked');

const app = express();
const PORT = process.env.PORT || 3003;

// Initialize PostgreSQL connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://marinestream_user:XPLEWX6Lofnt5CpFx7IaZ4UTRUL7kNsp@dpg-d2vu158dl3ps739j09t0-a/marinestream',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Database wrapper to maintain compatibility with existing code
const db = {
  exec: async (sql) => {
    const client = await pool.connect();
    try {
      await client.query(sql);
    } finally {
      client.release();
    }
  },
  prepare: (sql) => {
    return {
      get: async (...params) => {
        const client = await pool.connect();
        try {
          const result = await client.query(sql, params);
          return result.rows[0] || null;
        } finally {
          client.release();
        }
      },
      all: async (...params) => {
        const client = await pool.connect();
        try {
          const result = await client.query(sql, params);
          return result.rows;
        } finally {
          client.release();
        }
      },
      run: async (...params) => {
        const client = await pool.connect();
        try {
          const result = await client.query(sql, params);
          return { 
            lastInsertRowid: result.rows[0]?.id,
            changes: result.rowCount 
          };
        } finally {
          client.release();
        }
      }
    };
  }
};

// Database setup
console.log('🔧 Setting up database...');

// Create tables if they don't exist (PostgreSQL syntax)
async function initializeDatabase() {
  try {
    await db.exec(`
      CREATE TABLE IF NOT EXISTS leads (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        name VARCHAR(255),
        company VARCHAR(255),
        role VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);
      CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);

      CREATE TABLE IF NOT EXISTS quotes (
        id SERIAL PRIMARY KEY,
        quote_number VARCHAR(255) NOT NULL UNIQUE,
        customer_name VARCHAR(255) NOT NULL,
        customer_company VARCHAR(255) NOT NULL,
        customer_email VARCHAR(255) NOT NULL,
        customer_phone VARCHAR(255),
        customer_role VARCHAR(255),
        customer_message TEXT,
        quote_items TEXT NOT NULL,
        estimated_total VARCHAR(255),
        status VARCHAR(50) DEFAULT 'pending',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_quote_number ON quotes(quote_number);
      CREATE INDEX IF NOT EXISTS idx_quote_email ON quotes(customer_email);
      CREATE INDEX IF NOT EXISTS idx_quote_status ON quotes(status);
      CREATE INDEX IF NOT EXISTS idx_quote_created_at ON quotes(created_at);
    `);
    console.log('✅ Database setup complete');
  } catch (error) {
    console.error('❌ Database setup failed:', error);
  }
}

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..'))); // Serve frontend files from root directory

// Basic routes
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

// Initialize services and routes
console.log('🔧 Setting up routes and services...');

// Newsletter routes
const { router: newsletterRouter, initializeNewsletterService } = require('./routes/newsletter');
initializeNewsletterService(db);
app.use('/api', newsletterRouter);

// Quote routes
const { router: quoteRouter, initializeQuoteService } = require('./routes/quotes');
initializeQuoteService(db);
app.use('/api/quote', quoteRouter);
app.use('/api/quotes', quoteRouter); // Also support plural for admin console compatibility

// Blog routes
app.use('/api/blog', require('./routes/blog'));
app.use('/blog', require('./routes/blog'));

// Admin routes
app.use('/api/admin', require('./routes/admin'));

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

// Initialize blog system
async function initializeBlogSystem() {
  try {
    console.log('🔧 Initializing blog system...');
    const blogService = require('./services/blogService');
    
    // Check if any blog posts need HTML generation
    const posts = await blogService.getAllBlogPosts();
    console.log(`📚 Found ${posts.length} blog posts`);
    
    console.log('✅ Blog system initialized');
  } catch (error) {
    console.error('❌ Blog system initialization error:', error);
  }
}

// Start server
app.listen(PORT, '0.0.0.0', async () => {
  console.log(`🚀 MarineStream server running on http://0.0.0.0:${PORT}`);
  console.log(`🔗 API available at http://0.0.0.0:${PORT}/api`);
  console.log('💾 Using PostgreSQL database');
  
  // Initialize database
  await initializeDatabase();
  
  // Initialize blog system on startup
  await initializeBlogSystem();
  
  console.log('🎉 Server fully initialized and ready!');
});