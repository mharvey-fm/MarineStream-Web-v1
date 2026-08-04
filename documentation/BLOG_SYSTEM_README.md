# MarineStream Blog System

## Overview

The MarineStream blog system is a markdown-based content management system that automatically generates HTML articles from markdown files. It features a modern, responsive design with advanced features like reading progress, table of contents, and social sharing.

## How It Works

### Architecture

The blog system consists of three main components:

1. **Client-Side (blog.js)**: Manages the blog interface and article display
2. **Server-Side (regenerate-blog.js)**: Converts markdown files to HTML
3. **Configuration (BLOG_CONFIG)**: Defines article metadata and settings

### File Structure

```
blog/
├── revolutionising-underwater-inspections/
│   ├── revolutionising-underwater-inspections.md
│   ├── revolutionising-underwater-inspections.html (auto-generated)
│   └── images/

└── [new-article-folder]/
    ├── [article-name].md
    ├── [article-name].html (auto-generated)
    └── images/
```

## Adding New Articles

### Method 1: Manual Configuration (Current)

1. **Create the article folder and markdown file**:
   ```
   blog/your-article-name/your-article-name.md
   ```

2. **Add article metadata to blog.js**:
   ```javascript
   {
       id: 'your-article-name',
       title: 'Your Article Title',
       slug: 'your-article-name',
       excerpt: 'Brief description of your article...',
       category: 'Technology',
       featured: false,
       publishedDate: '2024-12-21',
       readingTime: 8,
       tags: ['Tag1', 'Tag2', 'Tag3'],
       featuredImage: './blog/your-article-name/image.png',
       author: {
           name: 'MarineStream Team',
           title: 'Maritime Technology Experts',
           avatar: './assets/marinestream_logo_blue.png'
       }
   }
   ```

3. **Generate HTML**:
   ```bash
   cd server
   node regenerate-blog.js
   ```

### Method 2: Automatic Discovery (Recommended)

1. **Create the article folder and markdown file**:
   ```
   blog/your-article-name/your-article-name.md
   ```

2. **Generate configuration automatically**:
   ```bash
   cd server
   node generate-blog-config.js
   ```

3. **Copy the generated configuration to blog.js**

4. **Generate HTML**:
   ```bash
   node regenerate-blog.js
   ```

## Markdown File Format

### Required Structure

```markdown
# Your Article Title

*Published: December 21, 2024*

Your article content here...

## Section 1

Content for section 1...

## Section 2

Content for section 2...

### Subsection

More detailed content...
```

### Supported Features

- **Headings**: `# H1`, `## H2`, `### H3`, etc.
- **Images**: `![Alt text](image-path.png)`
- **Links**: `[Link text](url)`
- **Code blocks**: ``` ``` ```
- **Lists**: `- Item` or `1. Item`
- **Bold**: `**text**`
- **Italic**: `*text*`
- **Blockquotes**: `> quote`

## Configuration Options

### Article Properties

- **id**: Unique identifier (folder name)
- **title**: Article title
- **slug**: URL slug (usually same as id)
- **excerpt**: Brief description (150 characters max)
- **category**: Article category (Technology, Documentation, Guide)
- **featured**: Whether to show as featured article
- **publishedDate**: Publication date
- **readingTime**: Estimated reading time in minutes
- **tags**: Array of tags for categorization
- **featuredImage**: Path to main article image
- **author**: Author information

### Categories

- **Technology**: Technical articles and innovations
- **Documentation**: Manuals and guides
- **Guide**: How-to articles and tutorials

## Scripts

### regenerate-blog.js

Automatically discovers and processes all markdown files in the blog directory.

**Usage**:
```bash
cd server
node regenerate-blog.js
```

**Features**:
- Scans all blog subdirectories
- Processes all .md files
- Generates HTML with proper styling
- Handles images and formatting

### generate-blog-config.js

Automatically generates blog configuration from markdown files.

**Usage**:
```bash
cd server
node generate-blog-config.js
```

**Features**:
- Extracts metadata from markdown files
- Generates appropriate tags and categories
- Estimates reading time
- Creates complete article configuration

## Troubleshooting

### Article Not Appearing

1. **Check configuration**: Ensure article is in `BLOG_CONFIG.articles` array
2. **Verify file structure**: Check that markdown file exists in correct folder
3. **Generate HTML**: Run `node regenerate-blog.js`
4. **Clear cache**: Refresh browser with Ctrl+F5

### Images Not Loading

1. **Check file paths**: Ensure images are in the article folder
2. **Verify file names**: Check for typos in image filenames
3. **File permissions**: Ensure images are readable

### Markdown Not Rendering

1. **Check syntax**: Verify markdown formatting
2. **File encoding**: Ensure UTF-8 encoding
3. **Special characters**: Escape special characters if needed

## Best Practices

### Content Guidelines

1. **Use descriptive titles**: Clear, SEO-friendly titles
2. **Include metadata**: Add publication date and author info
3. **Optimize images**: Use appropriate sizes and formats
4. **Write clear excerpts**: 150 characters max, descriptive
5. **Use proper tags**: Relevant, specific tags

### File Organization

1. **Consistent naming**: Use kebab-case for folders and files
2. **Image organization**: Keep images in article folder
3. **Backup content**: Keep original markdown files
4. **Version control**: Track changes in git

### Performance

1. **Optimize images**: Compress images before adding
2. **Limit file sizes**: Keep markdown files under 50KB
3. **Use lazy loading**: Images load as needed
4. **Cache strategy**: Implement proper caching

## Future Enhancements

### Planned Features

- **Auto-discovery**: Automatic blog configuration updates
- **Rich text editor**: WYSIWYG editor for content creation
- **SEO optimization**: Automatic meta tag generation
- **Analytics integration**: Track article performance
- **Comment system**: User engagement features
- **Related articles**: Automatic content recommendations

### Technical Improvements

- **Database integration**: Store article metadata in database
- **API endpoints**: RESTful API for content management
- **CDN integration**: Faster content delivery
- **Search functionality**: Full-text search capabilities
- **RSS feeds**: Syndication support

## Support

For issues or questions about the blog system:

1. Check this documentation
2. Review the code comments
3. Test with sample content
4. Check browser console for errors
5. Verify file permissions and paths

---

*Last updated: December 2024* 