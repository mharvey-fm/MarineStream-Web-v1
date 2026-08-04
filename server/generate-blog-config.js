const fs = require('fs').promises;
const path = require('path');

/**
 * Generate blog configuration by scanning the blog directory
 */
async function generateBlogConfig() {
    try {
        const blogDir = path.join(__dirname, '../blog');
        console.log('Scanning blog directory for articles...');
        
        // Get all subdirectories in the blog folder
        const blogFolders = await fs.readdir(blogDir, { withFileTypes: true });
        const directories = blogFolders.filter(dirent => dirent.isDirectory());
        
        console.log(`Found ${directories.length} blog directories`);
        
        const articles = [];
        
        for (const dir of directories) {
            const dirPath = path.join(blogDir, dir.name);
            
            // Look for markdown files in this directory
            const files = await fs.readdir(dirPath);
            const mdFiles = files.filter(file => file.endsWith('.md'));
            
            for (const mdFile of mdFiles) {
                const mdPath = path.join(dirPath, mdFile);
                console.log(`\nProcessing: ${mdPath}`);
                
                try {
                    // Read markdown content to extract metadata
                    const content = await fs.readFile(mdPath, 'utf8');
                    
                    // Extract title from first h1 heading
                    const titleMatch = content.match(/^#\s+(.+)$/m);
                    const title = titleMatch ? titleMatch[1] : path.basename(mdFile, '.md');
                    
                    // Get file stats to determine creation date
                    const stats = await fs.stat(mdPath);
                    const fileCreationDate = stats.birthtime || stats.mtime;
                    
                    // Extract date if available, otherwise use file creation date
                    const dateMatch = content.match(/\*Published:\s*([^*]+)\*/);
                    const publishedDate = dateMatch ? dateMatch[1].trim() : fileCreationDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
                    
                    // Generate article ID from directory name
                    const articleId = dir.name;
                    
                    // Generate excerpt from first paragraph
                    const excerptMatch = content.match(/^#\s+[^\n]+\n\n([^\n]+)/);
                    const excerpt = excerptMatch ? excerptMatch[1].substring(0, 150) + '...' : 
                        'A comprehensive article about maritime technology and MarineStream solutions.';
                    
                    // Determine category based on content analysis
                    let category = 'Maritime Technology'; // Default category
                    const contentLower = content.toLowerCase();
                    
                    if (contentLower.includes('research') || contentLower.includes('study') || contentLower.includes('university')) {
                        category = 'Research & Analysis';
                    } else if (contentLower.includes('biofouling') || contentLower.includes('hull cleaning')) {
                        category = 'Biofouling Management';
                    } else if (contentLower.includes('rov') || contentLower.includes('underwater') || contentLower.includes('inspection')) {
                        category = 'Underwater Technology';
                    } else if (contentLower.includes('case study') || contentLower.includes('project') || contentLower.includes('trial')) {
                        category = 'Case Studies';
                    } else if (dir.name.includes('review') || dir.name.includes('manual')) {
                        category = 'Documentation';
                    } else if (dir.name.includes('guide') || dir.name.includes('tutorial')) {
                        category = 'Guides';
                    }
                    
                    // Estimate reading time (rough calculation: 200 words per minute)
                    const wordCount = content.split(/\s+/).length;
                    const readingTime = Math.max(1, Math.round(wordCount / 200));
                    
                    // Generate tags based on content analysis
                    const tags = generateTags(content, title, category);
                    
                    // Find featured image if available
                    const imageFiles = files.filter(file => 
                        file.match(/\.(png|jpg|jpeg|gif|webp)$/i) && 
                        !file.includes('thumb') && 
                        !file.includes('icon')
                    );
                    const featuredImage = imageFiles.length > 0 ? 
                        `./blog/${dir.name}/${imageFiles[0]}` : 
                        './assets/msLogoSml.png';
                    
                    // Extract author information from markdown
                    const authorMatch = content.match(/\*\*([^*]+)\*\* is the ([^,]+) at ([^,]+)/);
                    let authorName = 'MarineStream Team';
                    let authorTitle = 'Maritime Technology Experts';
                    let authorAvatar = './assets/msLogoSml.png';
                    
                    if (authorMatch) {
                        authorName = authorMatch[1].trim();
                        authorTitle = authorMatch[2].trim();
                        
                        // Map author names to their avatar paths
                        const authorAvatars = {
                            'Mathew Harvey': './assets/meetTeam/mat.jpg',
                            'Adam Falconer-West': './assets/meetTeam/adam.jpg'
                        };
                        
                        if (authorAvatars[authorName]) {
                            authorAvatar = authorAvatars[authorName];
                        }
                    }

                    const article = {
                        id: articleId,
                        title: title,
                        slug: articleId,
                        excerpt: excerpt,
                        category: category,
                        featured: articles.length === 0, // First article is featured
                        publishedDate: publishedDate,
                        readingTime: readingTime,
                        tags: tags,
                        featuredImage: featuredImage,
                        author: {
                            name: authorName,
                            title: authorTitle,
                            avatar: authorAvatar
                        }
                    };
                    
                    articles.push(article);
                    console.log(`✅ Generated config for: ${title}`);
                    
                } catch (error) {
                    console.error(`❌ Error processing ${mdFile}:`, error.message);
                }
            }
        }
        
        // Generate the blog configuration
        const blogConfig = generateBlogConfigCode(articles);
        
        // Write to a temporary file for review
        const configPath = path.join(__dirname, '../blog-config-generated.js');
        await fs.writeFile(configPath, blogConfig);
        
        console.log(`\n🎉 Blog configuration generated!`);
        console.log(`📁 Generated ${articles.length} articles`);
        console.log(`📄 Configuration saved to: ${configPath}`);
        console.log('\nTo use this configuration:');
        console.log('1. Review the generated file');
        console.log('2. Copy the BLOG_CONFIG.articles array to blog.js');
        console.log('3. Delete the temporary file');
        
        return articles;
        
    } catch (error) {
        console.error('Error generating blog config:', error);
    }
}

/**
 * Generate tags based on content analysis
 */
function generateTags(content, title, category) {
    const tags = new Set();
    
    // Add category as a tag
    tags.add(category);
    
    // Common maritime terms to look for
    const maritimeTerms = [
        'Maritime', 'Technology', 'ROV', 'Biofouling', 'UWILD', 'Fleet Management',
        'Underwater', 'Inspection', 'Cleaning', 'Asset Management', 'Compliance',
        'Marine', 'Vessel', 'Ship', 'Hull', 'Propeller', 'Thruster'
    ];
    
    // Check content for maritime terms
    const contentLower = content.toLowerCase();
    maritimeTerms.forEach(term => {
        if (contentLower.includes(term.toLowerCase())) {
            tags.add(term);
        }
    });
    
    // Add title-based tags
    const titleWords = title.split(/\s+/).filter(word => word.length > 3);
    titleWords.slice(0, 2).forEach(word => {
        if (word.length > 3) {
            tags.add(word);
        }
    });
    
    // Ensure we have at least 3 tags
    if (tags.size < 3) {
        tags.add('Maritime Technology');
        tags.add('MarineStream');
    }
    
    return Array.from(tags).slice(0, 5); // Limit to 5 tags
}

/**
 * Generate the blog configuration code
 */
function generateBlogConfigCode(articles) {
    const articlesCode = articles.map(article => {
        return `        {
            id: '${article.id}',
            title: '${article.title.replace(/'/g, "\\'")}',
            slug: '${article.slug}',
            excerpt: '${article.excerpt.replace(/'/g, "\\'")}',
            category: '${article.category}',
            featured: ${article.featured},
            publishedDate: '${article.publishedDate}',
            readingTime: ${article.readingTime},
            tags: [${article.tags.map(tag => `'${tag}'`).join(', ')}],
            featuredImage: '${article.featuredImage}',
            author: {
                name: '${article.author.name}',
                title: '${article.author.title}',
                avatar: '${article.author.avatar}'
            }
        }`;
    }).join(',\n');
    
    return `// Auto-generated blog configuration
// Generated on: ${new Date().toISOString()}
// Total articles: ${articles.length}

const BLOG_CONFIG = {
    basePath: './blog/',
    articles: [
${articlesCode}
    ]
};

module.exports = BLOG_CONFIG;`;
}

// Run the generator
generateBlogConfig(); 