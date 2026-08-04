# MarineStream Hero Video Reference Guide

## Overview

This guide explains how to manage and update video backgrounds for hero sections across the MarineStream website. All hero sections now use the unified MarineStream Hero Framework for consistent styling and functionality.

## Current Video Configuration

### Primary Video File
- **Current Video**: `heroVid01.mp4`
- **Location**: `/assets/heroVid01.mp4`
- **Used by**: All pages (currently using the same video as requested)

### Video Specifications
- **Format**: MP4
- **Recommended Resolution**: 1920x1080 (Full HD) minimum
- **Aspect Ratio**: 16:9
- **File Size**: Optimized for web (typically 5-15MB for 10-30 second loops)
- **Compression**: H.264 codec recommended for best browser compatibility

## Pages Using Hero Videos

All core pages now use the unified framework:

1. **Home Page** (`/core-pages/index.html`)
   - Current: `heroVid01.mp4`
   - Future: Can be customized with page-specific video

2. **Sales Page** (`/core-pages/sales.html`)
   - Current: `heroVid01.mp4`
   - Future: Recommended video focusing on products/services

3. **Equipment & Products** (`/core-pages/equipment-products.html`)
   - Current: `heroVid01.mp4`
   - Future: Recommended video showcasing equipment in action

4. **Consultation & Training** (`/core-pages/consultation-training.html`)
   - Current: `heroVid01.mp4`
   - Future: Recommended video of training sessions or consultations

5. **Servicing & Maintenance** (`/core-pages/servicing-maintenance.html`)
   - Current: `heroVid01.mp4`
   - Future: Recommended video of maintenance/servicing work

6. **Blog** (`/core-pages/blog.html`)
   - Current: `heroVid01.mp4`
   - Future: Recommended video representing innovation/research

7. **Meet the Team** (`/core-pages/meet-the-team.html`)
   - Current: Uses gradient background (no video)
   - Future: Could add team/workplace video if desired

## How to Update Videos

### Method 1: Replace Existing Video (Quick)
If you want to update all pages at once:

1. Replace `/assets/heroVid01.mp4` with your new video
2. Keep the same filename
3. Clear browser cache to see changes

### Method 2: Page-Specific Videos (Recommended)
For different videos on each page:

1. **Add new video files to `/assets/` folder**:
   ```
   /assets/
     ├── heroVid01.mp4          (current/home page)
     ├── hero-sales.mp4         (sales page)
     ├── hero-equipment.mp4     (equipment page)
     ├── hero-consultation.mp4  (consultation page)
     ├── hero-servicing.mp4     (servicing page)
     ├── hero-blog.mp4          (blog page)
     └── hero-team.mp4          (team page - optional)
   ```

2. **Update the `data-video` attribute in each page**:

   **Sales Page** (`core-pages/sales.html`):
   ```html
   <section class="ms-hero ms-hero--video" data-video="hero-sales.mp4" ...>
   ```

   **Equipment Page** (`core-pages/equipment-products.html`):
   ```html
   <section class="ms-hero ms-hero--video" data-video="hero-equipment.mp4" ...>
   ```

   **Consultation Page** (`core-pages/consultation-training.html`):
   ```html
   <section class="ms-hero ms-hero--video" data-video="hero-consultation.mp4" ...>
   ```

   **Servicing Page** (`core-pages/servicing-maintenance.html`):
   ```html
   <section class="ms-hero ms-hero--video" data-video="hero-servicing.mp4" ...>
   ```

   **Blog Page** (`core-pages/blog.html`):
   ```html
   <section class="ms-hero ms-hero--video" data-video="hero-blog.mp4" ...>
   ```

### Method 3: Programmatic Updates (Advanced)
Using the JavaScript framework:

```javascript
// Update video for a specific hero (by index)
marineStreamHero.updateVideoSource(0, 'new-video.mp4');

// Or update the global configuration
HERO_VIDEO_SOURCES.sales = 'hero-sales.mp4';
HERO_VIDEO_SOURCES.equipment = 'hero-equipment.mp4';
// etc.
```

## Fallback Configuration

Each hero section has a fallback image in case the video fails to load:

```html
data-fallback-image="heroBackGround.JPG"
```

To update fallback images:
1. Add new image to `/assets/` folder
2. Update the `data-fallback-image` attribute in the HTML

## Video Content Recommendations

### Home Page Video
- **Content**: Overall company overview, technology in action
- **Duration**: 15-30 seconds loop
- **Focus**: MarineStream branding, diverse operations

### Sales Page Video
- **Content**: Product demonstrations, customer satisfaction
- **Duration**: 20-40 seconds loop
- **Focus**: ROV systems, equipment in use, results

### Equipment Page Video
- **Content**: Close-ups of equipment, technical demonstrations
- **Duration**: 15-25 seconds loop
- **Focus**: Product quality, precision, innovation

### Consultation Page Video
- **Content**: Training sessions, expert consultations, knowledge transfer
- **Duration**: 20-35 seconds loop
- **Focus**: Professional expertise, learning, collaboration

### Servicing Page Video
- **Content**: Maintenance work, repairs, technical service
- **Duration**: 15-30 seconds loop
- **Focus**: Skilled technicians, equipment care, reliability

### Blog Page Video
- **Content**: Research, innovation, thought leadership
- **Duration**: 20-40 seconds loop
- **Focus**: Cutting-edge technology, analysis, insights

## Technical Implementation Details

### Video Loading
- Videos use the **Intersection Observer API** for performance
- Autoplay is attempted but gracefully degrades if blocked
- Videos are muted by default to comply with browser policies
- Lazy loading prevents unnecessary bandwidth usage

### Browser Compatibility
- **MP4/H.264**: Supported by all modern browsers
- **Fallback**: Static image background if video fails
- **Mobile**: Videos work on mobile with `playsinline` attribute

### Performance Considerations
- Videos only load when hero section is visible
- Automatic pause when scrolled out of view
- Optimized file sizes recommended for fast loading

## File Structure

```
temp-msdt-for-review/
├── assets/
│   ├── heroVid01.mp4              (current video)
│   ├── heroBackGround.JPG         (fallback image)
│   └── [future page-specific videos]
├── styles/
│   └── hero-framework.css         (unified styling)
├── scripts/
│   └── hero-framework.js          (video management)
└── core-pages/
    ├── index.html                 (home - using framework)
    ├── sales.html                 (sales - using framework)
    ├── equipment-products.html    (equipment - using framework)
    ├── consultation-training.html (consultation - using framework)
    ├── servicing-maintenance.html (servicing - using framework)
    ├── blog.html                  (blog - using framework)
    └── meet-the-team.html         (team - using framework)
```

## Testing Your Changes

1. **Local Testing**: Test on localhost with different browsers
2. **Mobile Testing**: Verify videos work on mobile devices
3. **Network Testing**: Test with slower connections
4. **Fallback Testing**: Temporarily rename video file to test fallback image

## Quick Reference Commands

### To update all pages to use the same new video:
1. Replace `/assets/heroVid01.mp4` with your new video
2. Keep the filename as `heroVid01.mp4`

### To add page-specific videos:
1. Add video files to `/assets/` folder
2. Update `data-video="filename.mp4"` in each page's hero section

### To check current video configuration:
Open browser console and run:
```javascript
console.log(HERO_VIDEO_SOURCES);
console.log(marineStreamHero.getAllHeroes());
```

## Troubleshooting

### Video Not Playing
- Check browser console for error messages
- Verify video file path is correct
- Ensure video format is MP4/H.264
- Check if autoplay is blocked by browser

### Video Not Loading
- Verify file exists in `/assets/` folder
- Check network tab in browser dev tools
- Ensure proper MIME type is set on server

### Performance Issues
- Reduce video file size through compression
- Consider shorter loop duration
- Check if multiple videos are loading simultaneously

## Future Enhancements

The framework supports future enhancements such as:
- Multiple video sources for different screen sizes
- Video playlists for longer content
- Interactive video controls
- Analytics tracking for video engagement
- CDN integration for faster loading

---

**Last Updated**: January 2025  
**Framework Version**: 1.0.0  
**Contact**: MarineStream Development Team
