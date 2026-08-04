# Enhanced MarineStream Blog Generation System

## Overview

The enhanced blog generation system ensures **consistent styling** across all blog articles, automatically handles featured images, and provides fallback placeholders when images are missing. This system guarantees that all blog posts maintain the same professional appearance as the first article.

## Key Features

### 1. **Automatic Featured Image Detection**
- Scans the blog folder for images with extensions: `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`
- Prioritizes images with keywords: `featured`, `hero`, `main`, `team`, `cover`
- Falls back to a professional placeholder (`/assets/meetTeam/adam.jpg`) if no images found

### 2. **Consistent Styling**
- All blog posts use the same template with identical CSS styling
- Featured images are displayed with consistent 16:9 aspect ratio
- Images use `object-fit: cover` for proper cropping
- Professional placeholder handling for missing images

### 3. **Enhanced HTML Generation**
- Automatically includes featured image section in generated HTML
- Maintains consistent header, content, and footer structure
- Preserves all styling from the original blog template

## How It Works

### File Structure
```
blog/
├── article-folder-name/
│   ├── article-name.md          # Markdown source
│   ├── article-name.html        # Generated HTML
│   ├── featured-image.jpg       # Optional featured image
│   └── other-images.png         # Additional images
```

### Image Selection Logic

1. **Scan Directory**: The system scans the blog post directory for image files
2. **Prioritize Keywords**: Images with preferred keywords are selected first
3. **Fallback**: If no images found, uses `/assets/meetTeam/adam.jpg` as placeholder
4. **Error Handling**: Includes `onerror` attribute for graceful fallback

### CSS Styling

The system ensures consistent styling with:

```css
.blog-featured-image {
    width: 100%;
    max-width: 900px;
    margin: 2rem auto 3rem;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.blog-featured-image img {
    width: 100%;
    height: auto;
    aspect-ratio: 16/9;
    object-fit: cover;
    object-position: center;
    display: block;
}
```

## Usage

### Running the Blog Generator

```bash
cd server
node regenerate-blog.js
```

This will:
1. Scan all subdirectories in the `blog/` folder
2. Process all `.md` files found
3. Generate HTML with featured images
4. Apply consistent styling

### Adding a New Blog Post

1. **Create a new folder** in the `blog/` directory:
   ```
   blog/my-new-article/
   ```

2. **Add your markdown file**:
   ```
   blog/my-new-article/my-new-article.md
   ```

3. **Add images (optional)**:
   - Add a featured image with keywords like `featured.jpg` or `hero.png`
   - Or add any image file - the first one will be used
   - If no images, a professional placeholder will be used

4. **Run the generator**:
   ```bash
   node regenerate-blog.js
   ```

### Markdown Format

Your markdown file should follow this format:

```markdown
# Article Title Here

*Published: December 21, 2024*

Your article content starts here...

## Section Heading

More content...
```

## Styling Consistency

The enhanced system ensures:

1. **Featured Image Section**: Always present with consistent styling
2. **Aspect Ratio**: All images maintain 16:9 aspect ratio
3. **Placeholder Handling**: Professional team photo used when no image available
4. **Error Resilience**: Graceful fallback if image fails to load
5. **Responsive Design**: Works across all device sizes

## Benefits

- **Consistent Appearance**: All blog posts look professional and uniform
- **Automatic Image Handling**: No manual image configuration needed
- **Fallback Support**: Never shows broken images
- **Easy Maintenance**: Just add markdown and optional images
- **Professional Output**: Matches the quality of the first blog post

## Example Output

When you create a new blog post, the system will:

1. Extract the title from the first `# Heading`
2. Extract the publish date from `*Published: date*`
3. Find or assign a featured image
4. Generate HTML with consistent styling
5. Include the featured image section automatically

The result is a professional blog post that matches the styling of all other articles on the site. 