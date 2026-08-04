/**
 * Latest Article Dynamic Loader
 * Fetches and displays the most recent blog article in the home page hero section
 */

class LatestArticleLoader {
    constructor() {
        this.apiEndpoint = '/api/blog';
        this.heroSelector = '.blog-preview-card';
        this.initialized = false;
    }

    /**
     * Initialize the latest article loader
     */
    async init() {
        if (this.initialized) return;
        
        try {
            console.log('🔄 Loading latest article...');
            await this.loadLatestArticle();
            this.initialized = true;
            console.log('✅ Latest article loader initialized');
        } catch (error) {
            console.error('❌ Error initializing latest article loader:', error);
            // Fallback to default content
            this.setFallbackContent();
        }
    }

    /**
     * Set fallback content when API fails
     */
    setFallbackContent() {
        const heroCard = document.querySelector(this.heroSelector);
        if (!heroCard) return;

        try {
            const titleElement = heroCard.querySelector('h3.article-title, h3');
            const descElement = heroCard.querySelector('p.article-excerpt, p');
            const linkElement = heroCard.querySelector('.preview-link');

            if (titleElement) {
                titleElement.textContent = 'Revolutionising Underwater Inspections';
            }
            
            if (descElement) {
                descElement.textContent = 'Discover how MarineStream is transforming fleet operations with advanced ROV technology and digital workflows.';
            }
            
            if (linkElement) {
                linkElement.href = '/blog/revolutionising-underwater-inspections/revolutionising-underwater-inspections.html';
            }

            // Hide loading indicator
            const loadingElement = heroCard.querySelector('.article-loading');
            if (loadingElement) {
                loadingElement.style.display = 'none';
            }

            heroCard.setAttribute('data-current-article', 'revolutionising-underwater-inspections');
            console.log('📋 Fallback content set');
            
        } catch (error) {
            console.error('Error setting fallback content:', error);
        }
    }

    /**
     * Fetch the latest article from the API
     */
    async loadLatestArticle() {
        try {
            const response = await fetch(this.apiEndpoint);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (!data.success || !data.posts || data.posts.length === 0) {
                throw new Error('No blog posts found');
            }
            
            // Posts are already sorted by the API (newest first)
            // But let's ensure consistent sorting just in case
            const sortedPosts = data.posts.sort((a, b) => {
                const dateA = new Date(a.published_date || a.created_at);
                const dateB = new Date(b.published_date || b.created_at);
                return dateB - dateA;
            });
            
            const latestPost = sortedPosts[0];
            console.log('📰 Latest article found:', latestPost.title);
            console.log('📊 Article data:', {
                id: latestPost.id,
                title: latestPost.title,
                excerpt: latestPost.excerpt ? latestPost.excerpt.substring(0, 50) + '...' : 'No excerpt',
                published_date: latestPost.published_date,
                created_at: latestPost.created_at
            });
            
            // Update the hero section with the latest article
            this.updateHeroSection(latestPost);
            
        } catch (error) {
            console.error('Error fetching latest article:', error);
            throw error;
        }
    }

    /**
     * Update the hero section with the latest article data
     */
    updateHeroSection(article) {
        const heroCard = document.querySelector(this.heroSelector);
        
        if (!heroCard) {
            console.warn('Hero card element not found');
            return;
        }

        try {
            // Update the title
            const titleElement = heroCard.querySelector('h3.article-title, h3');
            if (titleElement && article.title) {
                titleElement.textContent = article.title;
            }

            // Update the excerpt/description
            const descElement = heroCard.querySelector('p.article-excerpt, p');
            if (descElement && article.excerpt) {
                descElement.textContent = article.excerpt;
            }

            // Update the link to point to the correct article
            const linkElement = heroCard.querySelector('.preview-link');
            if (linkElement && article.id) {
                // Construct the path to the HTML file
                const htmlPath = `/blog/${article.id}/${article.id}.html`;
                linkElement.href = htmlPath;
                
                // Update the link text if it exists
                const linkText = linkElement.querySelector('.link-text');
                if (linkText) {
                    linkText.textContent = 'Read More';
                }
                
                console.log('🔗 Updated link to:', htmlPath);
            }

            // Hide loading indicator if it exists
            const loadingElement = heroCard.querySelector('.article-loading');
            if (loadingElement) {
                loadingElement.style.display = 'none';
            }

            // Add a data attribute to track which article is currently displayed
            heroCard.setAttribute('data-current-article', article.id);
            
            console.log('✅ Hero section updated with latest article');
            
        } catch (error) {
            console.error('Error updating hero section:', error);
            throw error;
        }
    }

    /**
     * Refresh the latest article (useful for manual updates)
     */
    async refresh() {
        console.log('🔄 Refreshing latest article...');
        this.initialized = false;
        await this.init();
    }

    /**
     * Get the currently displayed article ID
     */
    getCurrentArticleId() {
        const heroCard = document.querySelector(this.heroSelector);
        return heroCard ? heroCard.getAttribute('data-current-article') : null;
    }
}

// Global instance
let latestArticleLoader = null;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
    // Only initialize on the home page - check for the specific hero card element
    const heroCard = document.querySelector('.blog-preview-card');
    
    if (heroCard) {
        console.log('🏠 Home page detected, initializing latest article loader...');
        latestArticleLoader = new LatestArticleLoader();
        await latestArticleLoader.init();
    } else {
        console.log('📄 Not on home page, skipping latest article loader');
    }
});

// Make it globally accessible for debugging and manual refresh
if (typeof window !== 'undefined') {
    window.LatestArticleLoader = LatestArticleLoader;
    window.latestArticleLoader = latestArticleLoader;
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { LatestArticleLoader };
}
