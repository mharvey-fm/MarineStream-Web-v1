// Product Details Page JavaScript
// Shared functionality for all product detail pages

class ProductDetailsPage {
    constructor(config) {
        this.config = config;
        this.currentSlide = {};
        this.carouselIntervals = {};
        this.initialized = false;
        this.init();
    }

    init() {
        if (this.initialized) return;
        
        console.log('ProductDetailsPage: Initializing...');
        
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initializeFeatures());
        } else {
            this.initializeFeatures();
        }
        
        this.initialized = true;
    }

    initializeFeatures() {
        // Hide loading screen
        this.hideLoadingScreen();
        
        // Initialize carousels
        this.initializeCarousels();
        
        // Initialize tab system (if exists)
        this.initializeTabSystem();
        
        // Initialize mobile enhancements
        this.initializeMobileEnhancements();
        
        // Initialize quote system integration
        this.initializeQuoteIntegration();
        
        console.log('ProductDetailsPage: Initialization complete');
    }

    hideLoadingScreen() {
        console.log('ProductDetailsPage: Hiding loading screen...');
        const loading = document.getElementById('loading');
        if (loading) {
            loading.classList.add('hidden');
            loading.style.display = 'none';
            loading.style.opacity = '0';
            loading.style.visibility = 'hidden';
            loading.style.pointerEvents = 'none';
            console.log('ProductDetailsPage: Loading screen hidden');
        }
    }

    // Carousel Management
    initializeCarousels() {
        const carousels = document.querySelectorAll('[data-carousel]');
        
        carousels.forEach(carousel => {
            const carouselId = carousel.getAttribute('data-carousel');
            const slides = carousel.querySelectorAll('.carousel-slide');
            
            if (slides.length <= 1) return;
            
            // Initialize current slide tracking
            this.currentSlide[carouselId] = 0;
            
            // Add touch/swipe support for mobile
            this.addCarouselTouchSupport(carousel, carouselId);
            
            console.log(`ProductDetailsPage: Initialized carousel ${carouselId} with ${slides.length} slides`);
        });
    }

    changeSlide(carouselId, direction) {
        const carousel = document.querySelector(`[data-carousel="${carouselId}"]`);
        if (!carousel) return;
        
        const slides = carousel.querySelectorAll('.carousel-slide');
        const dots = carousel.querySelectorAll('.carousel-dot');
        
        if (slides.length <= 1) return;
        
        // Remove active from current slide
        slides[this.currentSlide[carouselId]].classList.remove('active');
        if (dots.length > 0) {
            dots[this.currentSlide[carouselId]].classList.remove('active');
        }
        
        // Calculate new slide index
        if (direction === 'next') {
            this.currentSlide[carouselId] = (this.currentSlide[carouselId] + 1) % slides.length;
        } else if (direction === 'prev') {
            this.currentSlide[carouselId] = (this.currentSlide[carouselId] - 1 + slides.length) % slides.length;
        }
        
        // Activate new slide
        slides[this.currentSlide[carouselId]].classList.add('active');
        if (dots.length > 0) {
            dots[this.currentSlide[carouselId]].classList.add('active');
        }
    }

    goToSlide(carouselId, slideIndex) {
        const carousel = document.querySelector(`[data-carousel="${carouselId}"]`);
        if (!carousel) return;
        
        const slides = carousel.querySelectorAll('.carousel-slide');
        const dots = carousel.querySelectorAll('.carousel-dot');
        
        if (slideIndex < 0 || slideIndex >= slides.length) return;
        
        // Remove active from current slide
        if (this.currentSlide[carouselId] !== undefined) {
            slides[this.currentSlide[carouselId]].classList.remove('active');
            if (dots.length > 0) {
                dots[this.currentSlide[carouselId]].classList.remove('active');
            }
        }
        
        // Set new slide
        this.currentSlide[carouselId] = slideIndex;
        slides[slideIndex].classList.add('active');
        if (dots.length > 0) {
            dots[slideIndex].classList.add('active');
        }
    }

    addCarouselTouchSupport(carousel, carouselId) {
        if (window.innerWidth <= 768) {
            let startX = 0;
            let endX = 0;
            
            carousel.addEventListener('touchstart', (e) => {
                startX = e.touches[0].clientX;
            });
            
            carousel.addEventListener('touchend', (e) => {
                endX = e.changedTouches[0].clientX;
                
                if (startX - endX > 50) {
                    this.changeSlide(carouselId, 'next');
                } else if (endX - startX > 50) {
                    this.changeSlide(carouselId, 'prev');
                }
            });
        }
    }

    startAutoScroll(carouselId, interval = 3000) {
        const carousel = document.querySelector(`[data-carousel="${carouselId}"]`);
        if (!carousel) return;
        
        const slides = carousel.querySelectorAll('.carousel-slide');
        if (slides.length <= 1) return;
        
        this.stopAutoScroll(carouselId); // Clear any existing interval
        
        this.carouselIntervals[carouselId] = setInterval(() => {
            this.changeSlide(carouselId, 'next');
        }, interval);
    }

    stopAutoScroll(carouselId) {
        if (this.carouselIntervals[carouselId]) {
            clearInterval(this.carouselIntervals[carouselId]);
            delete this.carouselIntervals[carouselId];
        }
    }

    // Tab System (for ROV page)
    initializeTabSystem() {
        const tabHeaders = document.querySelectorAll('.product-tab-header');
        const tabPanels = document.querySelectorAll('.product-tab-panel');
        
        if (tabHeaders.length === 0) return;
        
        tabHeaders.forEach(header => {
            header.addEventListener('click', () => {
                const tabIndex = parseInt(header.getAttribute('data-tab'));
                this.switchTab(tabIndex, tabHeaders, tabPanels);
            });
        });
        
        console.log('ProductDetailsPage: Tab system initialized');
    }

    switchTab(tabIndex, tabHeaders, tabPanels) {
        // Remove active from all headers and panels
        tabHeaders.forEach(h => h.classList.remove('active'));
        tabPanels.forEach(p => p.classList.remove('active'));
        
        // Activate selected tab
        if (tabHeaders[tabIndex] && tabPanels[tabIndex]) {
            tabHeaders[tabIndex].classList.add('active');
            tabPanels[tabIndex].classList.add('active');
        }
    }

    // Mobile Enhancements
    initializeMobileEnhancements() {
        if (window.innerWidth <= 768) {
            // Improve touch targets
            const buttons = document.querySelectorAll('.add-to-quote-btn, .action-btn, .product-tab-header');
            buttons.forEach(btn => {
                btn.style.minHeight = '44px';
                btn.style.minWidth = '44px';
            });
            
            // Add viewport meta tag if missing
            if (!document.querySelector('meta[name="viewport"]')) {
                const viewport = document.createElement('meta');
                viewport.name = 'viewport';
                viewport.content = 'width=device-width, initial-scale=1.0';
                document.head.appendChild(viewport);
            }
        }
    }

    // Quote System Integration
    initializeQuoteIntegration() {
        // Ensure quote system is available
        if (typeof window.addToQuote !== 'function' && window.quoteSystem) {
            window.addToQuote = (productId, productName, productPrice, productCategory, productDetails = {}) => {
                window.quoteSystem.addToQuote(productId, productName, productPrice, productCategory, productDetails);
            };
        }
        
        // Add event listeners to quote buttons
        const quoteButtons = document.querySelectorAll('.add-to-quote-btn');
        quoteButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Data should be provided via onclick attribute or data attributes
                console.log('Quote button clicked');
            });
        });
    }

    // Utility Functions
    debounce(func, wait, immediate) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                timeout = null;
                if (!immediate) func(...args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func(...args);
        };
    }

    // Responsive image loading
    initializeLazyLoading() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.removeAttribute('data-src');
                            imageObserver.unobserve(img);
                        }
                    }
                });
            });

            const images = document.querySelectorAll('img[data-src]');
            images.forEach(img => imageObserver.observe(img));
        }
    }

    // Cleanup
    destroy() {
        // Stop all auto-scroll intervals
        Object.keys(this.carouselIntervals).forEach(carouselId => {
            this.stopAutoScroll(carouselId);
        });
        
        // Remove event listeners
        document.removeEventListener('DOMContentLoaded', this.initializeFeatures);
        
        this.initialized = false;
        console.log('ProductDetailsPage: Destroyed');
    }
}

// ROV Data for tab content
const rovData = {
    revolution: {
        name: 'Revolution ROV',
        description: 'Advanced inspection and maintenance ROV with 6-thruster propulsion system',
        price: 'From $75,000 AUD',
        specs: [
            { icon: 'fas fa-weight', title: 'Weight', value: '55 lbs' },
            { icon: 'fas fa-battery-full', title: 'Battery Life', value: 'Up to 6 Hrs' },
            { icon: 'fas fa-rotate', title: 'Camera Rotation', value: '260°' },
            { icon: 'fas fa-satellite-dish', title: 'Sonar Rotation', value: '260°' },
            { icon: 'fas fa-map', title: 'NAV Package', value: 'Available' },
            { icon: 'fas fa-cog', title: 'Thrusters', value: '6' }
        ],
        features: [
            'Advanced 6-thruster propulsion system',
            'Extended battery life for long operations',
            'Full 260° camera and sonar rotation',
            'Professional inspection capabilities',
            'Compatible with all MarineStream platforms'
        ],
        images: [
            '/assets/rov/Revolution1.png',
            '/assets/rov/Revolution2.png',
            '/assets/rov/Revolution3.png',
            '/assets/rov/Revolution4.png'
        ]
    },
    pivot: {
        name: 'Pivot ROV',
        description: 'Compact inspection ROV with advanced maneuverability',
        price: 'From $33,000 AUD',
        specs: [
            { icon: 'fas fa-weight', title: 'Weight', value: '45 lbs' },
            { icon: 'fas fa-battery-full', title: 'Battery Life', value: 'Up to 4 Hrs' },
            { icon: 'fas fa-rotate', title: 'Camera Rotation', value: '180°' },
            { icon: 'fas fa-satellite-dish', title: 'Sonar Rotation', value: '180°' },
            { icon: 'fas fa-map', title: 'NAV Package', value: 'Optional' },
            { icon: 'fas fa-cog', title: 'Thrusters', value: '4' }
        ],
        features: [
            'Compact 4-thruster design',
            'Advanced maneuverability',
            '180° camera and sonar rotation',
            'Ideal for confined spaces',
            'Easy deployment and recovery'
        ],
        images: [
            '/assets/rov/Pivot1.png',
            '/assets/rov/Pivot2.png',
            '/assets/rov/Pivot3.png',
            '/assets/rov/Pivot4.png',
            '/assets/rov/Pivot5.png'
        ]
    },
    photon: {
        name: 'Photon ROV',
        description: 'High-performance inspection ROV with advanced lighting',
        price: 'From $24,900 AUD',
        specs: [
            { icon: 'fas fa-weight', title: 'Weight', value: '50 lbs' },
            { icon: 'fas fa-battery-full', title: 'Battery Life', value: 'Up to 5 Hrs' },
            { icon: 'fas fa-rotate', title: 'Camera Rotation', value: '260°' },
            { icon: 'fas fa-satellite-dish', title: 'Sonar Rotation', value: '260°' },
            { icon: 'fas fa-map', title: 'NAV Package', value: 'Available' },
            { icon: 'fas fa-lightbulb', title: 'Lighting', value: 'Advanced LED' }
        ],
        features: [
            'Advanced LED lighting system',
            'High-definition camera system',
            '260° camera and sonar rotation',
            'Enhanced visibility in low-light conditions',
            'Professional inspection capabilities'
        ],
        images: [
            '/assets/rov/Photon1.png',
            '/assets/rov/Photon2.png',
            '/assets/rov/Photon3.png',
            '/assets/rov/Photon4.png'
        ]
    },
    dtg3: {
        name: 'DTG3 ROV',
        description: 'Professional inspection ROV with advanced sonar capabilities',
        price: 'From $16,000 AUD',
        specs: [
            { icon: 'fas fa-weight', title: 'Weight', value: '60 lbs' },
            { icon: 'fas fa-battery-full', title: 'Battery Life', value: 'Up to 8 Hrs' },
            { icon: 'fas fa-rotate', title: 'Camera Rotation', value: '360°' },
            { icon: 'fas fa-satellite-dish', title: 'Sonar Rotation', value: '360°' },
            { icon: 'fas fa-map', title: 'NAV Package', value: 'Standard' },
            { icon: 'fas fa-satellite', title: 'Sonar', value: 'Advanced' }
        ],
        features: [
            'Advanced sonar capabilities',
            '360° camera and sonar rotation',
            'Extended battery life',
            'Professional inspection and mapping',
            'Compatible with MarineStream software'
        ],
        images: [
            '/assets/rov/dtg31.png',
            '/assets/rov/dtg32.png',
            '/assets/rov/dtg33.png',
            '/assets/rov/dtg34.png'
        ]
    }
};

// Helper function to create ROV tab content
function createROVTabContent(rovKey) {
    const rov = rovData[rovKey];
    if (!rov) return '';

    const carouselImages = rov.images.map((img, index) => `
        <div class="carousel-slide ${index === 0 ? 'active' : ''}" data-slide="${index}">
            <img src="${img}" alt="${rov.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
            <div class="carousel-placeholder" style="display: none;">
                <i class="fas fa-robot"></i>
            </div>
        </div>
    `).join('');

    return `
        <div class="product-detail-content">
            <div class="product-hero-section">
                <div class="product-carousel" data-carousel="${rovKey}">
                    <div class="carousel-container">
                        ${carouselImages}
                    </div>
                    <button class="carousel-arrow prev" aria-label="Previous" onclick="productPage.changeSlide('${rovKey}', 'prev')"><i class="fas fa-chevron-left"></i></button>
                    <button class="carousel-arrow next" aria-label="Next" onclick="productPage.changeSlide('${rovKey}', 'next')"><i class="fas fa-chevron-right"></i></button>
                    ${rov.images.length > 1 ? `
                        <div class="carousel-dots">
                            ${rov.images.map((_, index) => `
                                <span class="carousel-dot ${index === 0 ? 'active' : ''}" onclick="productPage.goToSlide('${rovKey}', ${index});"></span>
                            `).join('')}
                        </div>
                    ` : ''}
                </div>
            </div>
            
            <div class="product-sections">
                <div class="product-section">
                    <div class="product-price-display">
                        <h3 class="product-price">${rov.price}</h3>
                    </div>
                    <div class="product-actions">
                        <button class="add-to-quote-btn" onclick="addToQuote('${rovKey}-rov', '${rov.name}', '${rov.price}', 'ROV Systems', {model: '${rov.name}'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                        <button onclick="openContactModal()" class="action-btn secondary">
                            <i class="fas fa-phone"></i> Contact Us
                        </button>
                    </div>
                    <div class="quote-info">
                        <p><i class="fas fa-info-circle"></i> <strong>RFQ Process:</strong> Adding items to your quote helps us understand your requirements and provide a tailored solution.</p>
                    </div>
                </div>
                
                <div class="product-section">
                    <h4><i class="fas fa-cogs"></i> Technical Specifications</h4>
                    <div class="technical-specs">
                        ${rov.specs.map(spec => `
                            <div class="spec-item">
                                <div class="spec-icon">
                                    <i class="${spec.icon}"></i>
                                </div>
                                <div class="spec-content">
                                    <h5>${spec.title}</h5>
                                    <p>${spec.value}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="product-section">
                    <h4><i class="fas fa-star"></i> Key Features</h4>
                    <div class="features-list">
                        ${rov.features.map(feature => `
                            <div class="feature-item">
                                <i class="fas fa-check"></i>
                                <span>${feature}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Global functions for backward compatibility
window.changeSlide = function(carouselId, direction) {
    if (window.productPage) {
        window.productPage.changeSlide(carouselId, direction);
    }
};

window.goToSlide = function(carouselId, slideIndex) {
    if (window.productPage) {
        window.productPage.goToSlide(carouselId, slideIndex);
    }
};

// Export for use in other scripts
window.ProductDetailsPage = ProductDetailsPage;
window.createROVTabContent = createROVTabContent;
window.rovData = rovData;
