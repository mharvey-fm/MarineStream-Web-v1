# Dynamic Latest Article System

## Overview

The home page now automatically displays the most recent blog article in the hero section instead of showing hardcoded content. This system fetches the latest article from the blog API and updates the "Latest Article" card dynamically.

## How It Works

### 🚀 **Automatic Updates**

1. **Page Load** → `latest-article.js` initializes
2. **API Call** → Fetches all blog posts from `/api/blog`
3. **Sort Posts** → Orders by published date (newest first)
4. **Update Hero** → Dynamically updates title, excerpt, and link
5. **Fallback** → Shows default content if API fails

### 📁 **Files Modified**

```
core-pages/index.html     # Added script reference and updated hero HTML
scripts/latest-article.js # New dynamic loading system
```

### 🔧 **Technical Implementation**

#### **JavaScript Class: LatestArticleLoader**

```javascript
class LatestArticleLoader {
    constructor() {
        this.apiEndpoint = '/api/blog';
        this.heroSelector = '.blog-preview-card';
    }
    
    async init() { /* Initializes the system */ }
    async loadLatestArticle() { /* Fetches from API */ }
    updateHeroSection(article) { /* Updates DOM */ }
    setFallbackContent() { /* Error handling */ }
}
```

#### **API Integration**

- **Endpoint**: `GET /api/blog`
- **Sorting**: By `published_date` or `created_at` (descending)
- **Error Handling**: Graceful fallback to hardcoded content

#### **DOM Updates**

The system updates these elements:
- `h3.article-title` - Article title
- `p.article-excerpt` - Article description/excerpt
- `a.preview-link` - Link to full article
- `[data-current-article]` - Tracking attribute

## ✨ **Features**

### **Smart Content Loading**
- Fetches latest article on page load
- Sorts by publication date automatically
- Updates all hero section content dynamically

### **Robust Error Handling**
- API failure fallback to default content
- Console logging for debugging
- Graceful degradation if elements missing

### **Performance Optimized**
- Only runs on home page
- Single API call per page load
- Minimal DOM manipulation

### **Developer Friendly**
- Global access for debugging (`window.latestArticleLoader`)
- Manual refresh capability
- Comprehensive console logging

## 📝 **Adding New Articles**

When you add a new blog article:

1. **Create Directory**: `blog/your-new-article/`
2. **Add Markdown**: `your-new-article.md`
3. **Restart Server** (if needed for HTML generation)
4. **Refresh Home Page** → New article automatically appears

### **Article Requirements**

For best results, ensure your markdown includes:
```markdown
# Your Article Title

> *A compelling subtitle or excerpt*

*Published: 2024-01-15*

Your article content...
```

## 🔄 **How Articles Are Prioritized**

Articles are sorted by:
1. **Published Date** (from `*Published: DATE*` in markdown)
2. **File Creation Date** (fallback if no published date)
3. **Newest First** (descending order)

## 🛠️ **Manual Operations**

### **Refresh Latest Article**
```javascript
// In browser console
window.latestArticleLoader.refresh();
```

### **Check Current Article**
```javascript
// Get currently displayed article ID
window.latestArticleLoader.getCurrentArticleId();
```

### **Debug Mode**
The system logs all operations to console:
- `🔄 Loading latest article...`
- `📰 Latest article found: [title]`
- `🔗 Updated link to: [path]`
- `✅ Hero section updated with latest article`

## 🚨 **Troubleshooting**

### **Article Not Updating**
- ✅ Check browser console for errors
- ✅ Verify `/api/blog` endpoint is working
- ✅ Ensure article has proper markdown format
- ✅ Check published date format

### **Link Not Working**
- ✅ Verify HTML file exists in blog directory
- ✅ Check article ID matches directory name
- ✅ Ensure server has generated HTML from markdown

### **Fallback Content Showing**
- ✅ API endpoint may be failing
- ✅ No blog articles found
- ✅ Network connectivity issues
- ✅ Check server logs

## 📈 **Performance Impact**

- **Load Time**: +50-100ms for API call
- **Memory**: Minimal (single API response)
- **Network**: One additional HTTP request
- **Caching**: Browser caches API responses

## 🔒 **Security Considerations**

- Uses existing `/api/blog` endpoint (no new attack surface)
- Client-side only (no server-side changes)
- Sanitizes content through DOM textContent
- Graceful error handling prevents crashes

## 🎯 **Future Enhancements**

Potential improvements:
- **Caching**: Local storage for faster subsequent loads
- **Images**: Dynamic featured image loading
- **Animation**: Smooth transitions when content updates
- **Metadata**: Author, reading time, category display

---

*Last updated: January 2024*
*System version: Dynamic Latest Article v1.0*
