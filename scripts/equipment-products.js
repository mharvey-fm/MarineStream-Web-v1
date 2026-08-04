// Equipment Products Page JavaScript
// Simplified version without modal functionality

// Quote functionality is handled by the global quote-system.js

// Product image data for main page carousels
const productImageData = {
    rov: {
        images: [
            '/assets/rov/Revolution1.png',
            '/assets/rov/Revolution2.png',
            '/assets/rov/Revolution3.png',
            '/assets/rov/Revolution4.png'
        ]
    },
    crawler: {
        images: [
            '/assets/crawler/Dt640VacCrawler1.webp',
            '/assets/crawler/Dt640VacMaxCrawler2.webp',
            '/assets/crawler/Dt640MagUtilityCrawler1.webp',
            '/assets/crawler/Dt640MagUtilityCrawler2.webp'
        ]
    },
    diving: {
        images: [
            '/assets/Dive/KirbyMorganDiamond.jpg',
            '/assets/Dive/KirbyMorgan97.jpg',
            '/assets/Dive/SuperLite17B.jpg',
            '/assets/Dive/SuperLite27.jpg',
            '/assets/Dive/KirbyMorgan37.jpg',
            '/assets/Dive/KirbyMorgan37SS.jpg'
        ]
    },
    filters: {
        images: [
            '/assets/filterUnit.jpg'
        ]
    },
    software: {
        images: [
            '/assets/software/marinestreamMock1.png'
        ]
    },
    handtools: {
        images: [
            '/assets/handTools/NylonPushTool.jpg',
            '/assets/handTools/NylonPullTool.jpg',
            '/assets/handTools/PuPushTool.jpg',
            '/assets/handTools/PuPullTool.jpg'
        ]
    },
    bespoke: {
        images: [
            '/assets/filterUnit.jpg'
        ]
    }
};

// Create carousel HTML for main product cards
function createMainProductCarousel(productType, productKey) {
    const images = productImageData[productType]?.images || [];
    if (images.length === 0) return '';
    
    if (images.length === 1) {
        // Single image - no carousel needed
        return `
            <img src="${images[0]}" alt="${productKey}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
            <div class="carousel-placeholder" style="display: none;">
                <i class="fas fa-image"></i>
            </div>
        `;
    }
    
    // Multiple images - create carousel without dots
    const carouselId = `main-${productType}-carousel`;
    const carouselSlides = images.map((img, index) => `
        <div class="carousel-slide ${index === 0 ? 'active' : ''}" data-slide="${index}">
            <img src="${img}" alt="${productKey}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
            <div class="carousel-placeholder" style="display: none;">
                <i class="fas fa-image"></i>
            </div>
        </div>
    `).join('');
    
    return `
        <div class="product-carousel" data-carousel="${carouselId}">
            <div class="carousel-container">
                ${carouselSlides}
            </div>
            <button class="carousel-arrow prev" aria-label="Previous" onclick="changeProductSlide('${carouselId}', 'prev')"><i class="fas fa-chevron-left"></i></button>
            <button class="carousel-arrow next" aria-label="Next" onclick="changeProductSlide('${carouselId}', 'next')"><i class="fas fa-chevron-right"></i></button>
        </div>
    `;
}

// Product navigation functions - redirect to dedicated pages
function showROVDetails() {
    window.location.href = '/core-pages/rov-systems.html';
}

function showCrawlerDetails() {
    window.location.href = '/core-pages/crawler-systems.html';
}

function showDivingDetails() {
    window.location.href = '/core-pages/diving-equipment.html';
}

function showFiltersDetails() {
    window.location.href = '/core-pages/filtration-systems.html';
}

function showSoftwareDetails() {
    window.location.href = '/core-pages/software-platform.html';
}

function showHandToolsDetails() {
    window.location.href = '/core-pages/hand-tools.html';
}

function showBespokeDetails() {
    window.location.href = '/core-pages/sales.html';
}

// Carousel Functions for Main Page
function initializeCarousels() {
    // Initialize all product carousels
    const carousels = document.querySelectorAll('[data-carousel]');
    
    carousels.forEach(carousel => {
        const carouselId = carousel.getAttribute('data-carousel');
        // Auto-scroll disabled by request; navigation via arrows only
        const slides = carousel.querySelectorAll('.carousel-slide');
        if (slides.length > 1) {
            // No-op: user navigates manually
        }
    });
}

function changeProductSlide(carouselId, direction) {
    const carousel = document.querySelector(`[data-carousel="${carouselId}"]`);
    if (!carousel) return;
    
    const slides = carousel.querySelectorAll('.carousel-slide');
    const currentSlide = carousel.querySelector('.carousel-slide.active');
    let currentIndex = Array.from(slides).indexOf(currentSlide);
    
    if (direction === 'next') {
        currentIndex = (currentIndex + 1) % slides.length;
    } else {
        currentIndex = (currentIndex - 1 + slides.length) % slides.length;
    }
    
    currentSlide.classList.remove('active');
    slides[currentIndex].classList.add('active');
}

// Mobile enhancements
function initializeMobileEnhancements() {
    if (window.innerWidth <= 768) {
        // Add touch handlers for carousels
        const carousels = document.querySelectorAll('[data-carousel]');
        carousels.forEach(carousel => {
            let startX = 0;
            let endX = 0;
            
            carousel.addEventListener('touchstart', (e) => {
                startX = e.touches[0].clientX;
            });
            
            carousel.addEventListener('touchend', (e) => {
                endX = e.changedTouches[0].clientX;
                const carouselId = carousel.getAttribute('data-carousel');
                
                if (startX - endX > 50) {
                    changeProductSlide(carouselId, 'next');
                } else if (endX - startX > 50) {
                    changeProductSlide(carouselId, 'prev');
                }
            });
        });
    }
}

// Loading screen management
function hideLoadingScreen() {
    console.log('Equipment Products: Hiding loading screen...');
    const loading = document.getElementById('loading');
    if (loading) {
        // Add hidden class to ensure it's hidden
        loading.classList.add('hidden');
        // Also set inline styles as backup
        loading.style.display = 'none';
        loading.style.opacity = '0';
        loading.style.visibility = 'hidden';
        loading.style.pointerEvents = 'none';
        console.log('Equipment Products: Loading screen hidden');
    } else {
        console.error('Equipment Products: Loading element not found!');
    }
}

// Initialize main page product carousels
function initializeMainPageCarousels() {
    // Replace static images with carousel containers
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach((card, index) => {
        const imageContainer = card.querySelector('.product-image');
        if (!imageContainer) return;
        
        // Determine product type based on card content
        let productType = '';
        const title = card.querySelector('h3')?.textContent?.toLowerCase() || '';
        
        if (title.includes('rov')) productType = 'rov';
        else if (title.includes('crawler')) productType = 'crawler';
        else if (title.includes('diving')) productType = 'diving';
        else if (title.includes('filtration') || title.includes('filter')) productType = 'filters';
        else if (title.includes('software')) productType = 'software';
        else if (title.includes('hand tool')) productType = 'handtools';
        else if (title.includes('bespoke')) productType = 'bespoke';
        
        if (productType && productImageData[productType]) {
            // Clear existing content and add carousel
            imageContainer.innerHTML = '';
            imageContainer.innerHTML = createMainProductCarousel(productType, title);
        }
    });
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Equipment Products: DOM loaded, initializing...');
    
    // Hide loading screen immediately
    hideLoadingScreen();
    
    // Initialize main page carousels first
    initializeMainPageCarousels();
    
    // Initialize systems
    initializeCarousels();
    initializeMobileEnhancements();
    
    // Add smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    console.log('Equipment Products: Initialization complete');
});

// Handle page visibility changes
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        // Stop all carousels when page is hidden (if auto-scroll was enabled)
        console.log('Equipment Products: Page hidden');
    } else {
        // Restart carousels when page becomes visible (if auto-scroll was enabled)
        console.log('Equipment Products: Page visible');
    }
});

// Export functions for global access
window.showROVDetails = showROVDetails;
window.showCrawlerDetails = showCrawlerDetails;
window.showDivingDetails = showDivingDetails;
window.showFiltersDetails = showFiltersDetails;
window.showSoftwareDetails = showSoftwareDetails;
window.showHandToolsDetails = showHandToolsDetails;
window.showBespokeDetails = showBespokeDetails;
window.changeProductSlide = changeProductSlide;
