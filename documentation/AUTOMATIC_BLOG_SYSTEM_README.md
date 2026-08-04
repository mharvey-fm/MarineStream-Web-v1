# Automatic Blog Generation System

## Overview

The MarineStream blog system has been enhanced with automatic blog discovery and generation capabilities. When the server starts up, it automatically scans the `blog/` directory for new blog posts and generates HTML files as needed.

## How It Works

### 🚀 **Server Startup Process**

1. **Server starts** → `initializeBlogSystem()` is called
2. **Scans blog directory** for subdirectories containing markdown files
3. **Checks each directory** for existing HTML files
4. **Generates HTML** only for directories that have `.md` files but no `.html` files
5. **Skips existing posts** to avoid unnecessary regeneration

### 📁 **Directory Structure**

```
blog/
├── BeyondTheSurface/
│   ├── beyondTheSurface.md       # Markdown source
│   ├── beyondTheSurface.html     # Auto-generated HTML
│   ├── IMG_5375.jpg              # Images
│   ├── IMG_5408.jpg
│   └── ...
├── revolutionising-underwater-inspections/
│   ├── revolutionising-underwater-inspections.md
│   ├── revolutionising-underwater-inspections.html
│   └── ...
└── NewBlogPost/                  # New folder
    ├── newPost.md                # Only markdown exists
    └── photo.jpg                 # Will trigger HTML generation
```

## ✨ **Key Features**

### **Smart Detection**
- Only processes folders with markdown files but no HTML files
- Preserves existing HTML files to avoid overwriting customizations
- Handles multiple markdown files per directory

### **Enhanced Metadata Extraction**
- **Title**: Extracted from first `# Heading`
- **Published Date**: From `*Published: DATE*` or file creation date
- **Excerpt**: Prioritizes subtitle in blockquotes, falls back to first paragraph
- **Featured Images**: Automatically detected from directory

### **Improved API Responses**
- `/api/blog` - Lists all blog posts with metadata
- `/api/blog/:id` - Individual blog post details
- `/blog/:id/:filename` - Direct HTML access with auto-generation
- `/api/admin/regenerate-all-blogs` - Manual regeneration endpoint

## 🔧 **API Endpoints**

### **GET /api/blog**
Returns list of all blog posts with enhanced metadata:
```json
{
  "success": true,
  "posts": [
    {
      "id": "BeyondTheSurface",
      "title": "Beyond the Surface: What Real Environmental Stewardship Looks Like",
      "excerpt": "A journey from recreational diving to ROV operations revealed...",
      "filename": "beyondTheSurface.md",
      "published_date": "2024-01-15",
      "created_at": "2024-01-15T10:30:00.000Z",
      "modified_at": "2024-01-15T14:20:00.000Z",
      "html_exists": true
    }
  ],
  "total": 1
}
```

### **POST /api/admin/regenerate-all-blogs**
Manually regenerates all blog HTML files:
```json
{
  "success": true,
  "message": "Successfully regenerated 2 blog posts",
  "regenerated_count": 2,
  "results": [
    {
      "id": "BeyondTheSurface",
      "title": "Beyond the Surface...",
      "published_date": "2024-01-15",
      "status": "success"
    }
  ]
}
```

## 📝 **Creating New Blog Posts**

### **Step 1: Create Directory**
```bash
mkdir blog/my-new-post
```

### **Step 2: Add Markdown File**
```markdown
# My Amazing Blog Post Title

> *A compelling subtitle that describes the post*

Your blog content goes here...

## Section Headers

Content with **bold** and *italic* formatting.

![Image description](image.jpg)
*Image caption*

---

## About the Author

Author information and links...
```

### **Step 3: Add Images (Optional)**
- Place images in the same directory
- Reference them in markdown: `![Description](image.jpg)`
- First image becomes the featured image automatically

### **Step 4: Restart Server**
The system will automatically:
- ✅ Detect the new directory
- ✅ Generate HTML from markdown
- ✅ Extract metadata and featured image
- ✅ Add to blog API responses

## 🎨 **Markdown Features Supported**

### **Headers**
```markdown
# H1 - Main Title (auto-extracted)
## H2 - Section Headers
### H3 - Subsections
```

### **Text Formatting**
```markdown
**Bold text**
*Italic text*
`Inline code`
```

### **Images**
```markdown
![Alt text](image.jpg)
*Image caption in italics*
```

### **Blockquotes**
```markdown
> **Important callout text**
> Multi-line blockquotes supported
```

### **Lists**
```markdown
- Bullet point 1
- Bullet point 2

1. Numbered list
2. Second item
```

### **Links**
```markdown
[Link text](https://example.com)
[Email](mailto:someone@example.com)
[Internal link](/core-pages/meet-the-team.html#author-id)
```

## 🔄 **Server Startup Logs**

When the server starts, you'll see:
```
🚀 MarineStream server running on http://0.0.0.0:3003
🔗 API available at http://0.0.0.0:3003/api
💾 Using Node.js built-in SQLite database
🔍 Initializing blog system - scanning for new posts...
📚 Found 2 blog directories

📝 Processing new blog post: NewBlogPost
✅ Generated HTML for: My New Blog Post
   📅 Published: 2024-01-15
   📄 HTML file: newPost.html

⏭️  Skipping existing post: BeyondTheSurface (HTML already exists)

🎉 Blog system initialization complete!
   ✨ New posts generated: 1
   📋 Existing posts skipped: 1
```

## 🛠️ **Manual Operations**

### **Regenerate Single Post**
```bash
# Use existing endpoint
POST /api/admin/regenerate-blog/:id
```

### **Regenerate All Posts**
```bash
# New endpoint for bulk regeneration
POST /api/admin/regenerate-all-blogs
```

### **Force Regeneration**
To force regeneration of an existing post:
1. Delete the HTML file from the blog directory
2. Restart the server OR call the API endpoint

## 🚨 **Troubleshooting**

### **HTML Not Generated**
- ✅ Check that the directory contains a `.md` file
- ✅ Ensure the markdown file has a valid `# Title`
- ✅ Check server logs for error messages

### **Images Not Displaying**
- ✅ Verify images are in the same directory as the markdown file
- ✅ Use relative paths: `![Description](image.jpg)`
- ✅ Check image file extensions are supported (.jpg, .png, .gif, .webp)

### **Excerpt Not Showing**
- ✅ Add a subtitle: `> *Your subtitle here*`
- ✅ Or ensure first paragraph is substantial
- ✅ Check that content follows the title immediately

## 📈 **Performance Notes**

- **Startup time**: Minimal impact - only processes new posts
- **Memory usage**: Efficient - processes one post at a time
- **File watching**: Not implemented - requires server restart for new posts
- **Caching**: HTML files are cached until manually regenerated

## 🔒 **Security Considerations**

- Blog directories are scanned but not executed
- HTML generation uses trusted markdown parser
- Admin endpoints should be protected in production
- File system access is limited to blog directory

---

*Last updated: January 2024*
*System version: Enhanced Automatic Blog Generation v2.0*
