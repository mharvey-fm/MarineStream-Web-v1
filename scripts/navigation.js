/**
 * Unified Navigation Component for MarineStream
 * This script generates a consistent navigation bar across all pages
 */

class MarineStreamNavigation {
    constructor() {
        this.currentPage = this.detectCurrentPage();
        this.navData = {
            logo: {
                src: this.getAssetPath('marinestream_logo_white.png'),
                alt: 'MarineStream Logo - White'
            },
            links: [
                { href: this.getHomeLink(), text: 'Home', id: 'home' },
                {
                    text: 'About',
                    id: 'about',
                    dropdown: true,
                    items: [
                        { href: this.getPageLink('core-pages/sales.html'), text: 'About MarineStream', id: 'about-us' },
                        { href: this.getPageLink('core-pages/meet-the-team.html'), text: 'Meet the Team', id: 'meet-team' }
                    ]
                },
                {
                    text: 'Solutions',
                    id: 'solutions',
                    dropdown: true,
                    items: [
                        { href: this.getPageLink('core-pages/equipment-products.html'), text: 'Equipment & Products', id: 'equipment' },
                        { href: this.getPageLink('core-pages/consultation-training.html'), text: 'Consultation & Training', id: 'consultation' },
                    ]
                },
                {
                    text: 'Resources',
                    id: 'resources',
                    dropdown: true,
                    items: [
                        { href: this.getPageLink('core-pages/blog.html'), text: 'Blog', id: 'blog' },
                        { href: this.getPageLink('interactive-tools/hullCalc.html'), text: 'Fouling Cost Calculator', id: 'hull-calc' },
                        { href: this.getPageLink('interactive-tools/bfmpGen.html'), text: 'Biofouling Management Plan Generator', id: 'bfmp-gen', target: '_blank', rel: 'noopener noreferrer' },
                        { href: this.getPageLink('core-pages/rov-autoconnect.html'), text: 'ROV AutoConnect', id: 'rov-autoconnect' },
                        { href: 'https://mathew-harvey.github.io/BiofoulingIdGuide/', text: 'Biofouling identification', id: 'biofouling-identification', target: '_blank', rel: 'noopener noreferrer' },
                        // { href: '#', text: 'Case Studies', id: 'case-studies' }
                    ]
                }
            ]
        };
    }

    /**
     * Detect the current page based on the URL
     */
    detectCurrentPage() {
        const path = window.location.pathname;
        if (path.includes('index.html') || path === '/' || path === '') return 'home';
        if (path.includes('blog.html')) return 'blog';
        if (path.includes('/blog/') && path.includes('.html')) return 'blog-article';
        if (path.includes('sales.html')) return 'sales';
        if (path.includes('equipment-products.html')) return 'equipment-products';
        if (path.includes('servicing-maintenance.html')) return 'servicing-maintenance';
        if (path.includes('consultation-training.html')) return 'consultation-training';
        if (path.includes('privacy.html')) return 'privacy';
        if (path.includes('hullCalc')) return 'hull-calc';
        if (path.includes('bfmpGen.html')) return 'bfmp-gen';
        if (path.includes('rov-autoconnect.html')) return 'rov-autoconnect';
        if (path.includes('meet-the-team.html')) return 'meet-team';

        return 'home';
    }

    /**
     * Get the appropriate asset path based on current page
     */
    getAssetPath(asset) {
        return `/assets/${asset}`;
    }

    /**
     * Get the home link based on current page
     */
    getHomeLink() {
        // For home page navigation, we want to scroll to the very top
        const currentPath = window.location.pathname;
        if (currentPath.includes('index.html') || currentPath === '/' || currentPath === '') {
            // If we're already on the home page, just scroll to top
            return '#top';
        } else {
            // If we're on another page, navigate to home page and scroll to top
            return '/core-pages/index.html#top';
        }
    }

    /**
     * Get the section link based on current page
     */
    getSectionLink(section) {
        return `/core-pages/index.html#${section}`;
    }

    /**
     * Get the page link based on current page location
     */
    getPageLink(page) {
        const versionSuffix = this.appendVersionSuffix(page);
        return `/${page}${versionSuffix}`;
    }

    /**
     * Append a version suffix to specific pages to bust stale SW caches
     */
    appendVersionSuffix(page) {
        // Only version critical calculators that must always be fresh
        if (page === 'hullCalc.html') {
            return '?v=20250812';
        }
        return '';
    }

    /**
     * Generate the navigation HTML
     */
    generateNavigation() {
        // Check if we're on mobile and filter out desktop-only links
        const isMobile = window.innerWidth <= 768;
        const linksToRender = isMobile 
            ? this.navData.links.filter(link => !link.className?.includes('desktop-only'))
            : this.navData.links;
        
        return `
            <header class="main-header" role="banner">
                <div class="container">
                    <nav class="main-nav" role="navigation" aria-label="Main navigation">
                        <a href="${this.getHomeLink()}" class="logo" aria-label="MarineStream Home">
                            <img src="${this.navData.logo.src}" alt="${this.navData.logo.alt}" class="logo-img">
                        </a>
                        <div class="nav-links-container">
                            <ul class="nav-links" role="menubar">
                                ${linksToRender.map(link => this.generateNavLink(link)).join('')}
                            </ul>
                        </div>
                        <div class="nav-actions">
                            <button class="mobile-menu-toggle" aria-label="Toggle menu" aria-expanded="false" aria-controls="nav-links-container">
                                <span class="hamburger-line"></span>
                                <span class="hamburger-line"></span>
                                <span class="hamburger-line"></span>
                            </button>
                        </div>
                    </nav>
                </div>
            </header>
        `;
    }

    /**
     * Generate individual navigation link HTML
     */
    generateNavLink(link) {
        const isActive = this.currentPage === link.id;
        const activeClass = isActive ? 'active' : '';
        const currentAttr = isActive ? 'aria-current="page"' : '';
        
        if (link.dropdown) {
            return `
                <li class="nav-item dropdown" role="none">
                    <button class="nav-link dropdown-toggle ${activeClass}" 
                            role="menuitem" 
                            aria-haspopup="true" 
                            aria-expanded="false">
                        ${link.text}
                        <i class="fas fa-chevron-down"></i>
                    </button>
                    <ul class="dropdown-menu" role="menu" aria-label="${link.text} submenu">
                        ${link.items.map(item => {
                            let itemAttributes = `href="${item.href}" class="dropdown-item" role="menuitem"`;
                            if (this.currentPage === item.id) itemAttributes += ` aria-current="page"`;
                            if (item.target) itemAttributes += ` target="${item.target}"`;
                            if (item.rel) itemAttributes += ` rel="${item.rel}"`;
                            return `
                            <li role="none">
                                <a ${itemAttributes}>
                                    ${item.text}
                                </a>
                            </li>
                        `;
                        }).join('')}
                    </ul>
                </li>`;
        }

        let className = `nav-link ${activeClass}`;
        if (link.className) {
            className += ` ${link.className}`;
        }

        let attributes = `href="${link.href}" class="${className}" role="menuitem"`;
        if (currentAttr) attributes += ` ${currentAttr}`;
        if (link.target) attributes += ` target="${link.target}"`;
        if (link.rel) attributes += ` rel="${link.rel}"`;
        if (link.onclick) attributes += ` onclick="${link.onclick}"`;

        return `<li role="none"><a ${attributes}>${link.text}</a></li>`;
    }

    /**
     * Initialize the navigation
     */
    init() {
        try {
            // Find the navigation placeholder or existing header
            const existingHeader = document.querySelector('.main-header');
            const navPlaceholder = document.getElementById('nav-placeholder');
            
            if (existingHeader) {
                // Replace existing header
                existingHeader.outerHTML = this.generateNavigation();
                console.log('Navigation.js: Replaced existing header');
            } else if (navPlaceholder) {
                // Insert into placeholder
                navPlaceholder.innerHTML = this.generateNavigation();
                console.log('Navigation.js: Inserted navigation into placeholder');
            } else {
                // Insert at the beginning of body
                document.body.insertAdjacentHTML('afterbegin', this.generateNavigation());
                console.log('Navigation.js: Inserted navigation at beginning of body');
            }

            // Initialize mobile menu functionality
            this.initMobileMenu();
            // Initialize desktop dropdown functionality
            this.initDesktopDropdowns();
            // Initialize home navigation handlers
            this.initHomeNavigation();
            // Add navigation CSS
            this.addNavigationCSS();
            // Ensure all calculator links are versioned to avoid stale SW caches
            this.applyLinkVersioning();
        } catch (error) {
            console.error('Navigation.js: Error initializing navigation:', error);
        }
    }

    /**
     * Add CSS for navigation elements
     */
    addNavigationCSS() {
        if (document.getElementById('navigation-css')) return; // Already added
        
        const style = document.createElement('style');
        style.id = 'navigation-css';
        style.textContent = `
            .nav-actions {
                display: flex;
                align-items: center;
                gap: 20px; /* Reduced internal gap since we're adding margin-left */
                margin-left: 32px; /* Create clear separation from nav links */
                flex-shrink: 0; /* Prevent actions from shrinking */
                min-width: fit-content; /* Ensure actions always have enough space */
            }
            
            /* Ensure main nav container handles overflow properly */
            .main-nav {
                overflow: visible; /* Ensure quote button is never cut off */
                position: relative;
            }
            
            /* Make nav-links-container flexible to give space to actions */
            .nav-links-container {
                flex-shrink: 1; /* Allow nav links to shrink if needed */
                overflow: visible;
            }
            
            /* Ensure header container doesn't clip content */
            .main-header {
                overflow: visible;
            }
            
            .main-header .container {
                overflow: visible;
            }
            
            .nav-link.btn-primary {
                background: transparent !important;
                color: var(--accent-color) !important;
                border: 1.5px solid var(--accent-color) !important;
                padding: 10px 24px !important;
                border-radius: var(--radius-md) !important;
                font-weight: 600 !important;
                letter-spacing: 0.02em !important;
                margin-left: 24px !important; /* Maintained spacing from previous nav item */
                box-shadow: none !important;
                transition: all 0.3s ease !important;
                text-transform: none !important; /* Remove uppercase if applied */
            }
            
            .nav-link.btn-primary:hover {
                transform: translateY(-2px) !important;
                background: var(--accent-color) !important;
                color: var(--bg-white) !important;
                text-decoration: none !important;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08) !important;
            }
            
            @media (max-width: 1280px) and (min-width: 1200px) {
                .nav-links {
                    gap: 1.5rem;
                }
                .nav-actions {
                    gap: 18px;
                    margin-left: 24px;
                }
            }
            @media (max-width: 1099px) and (min-width: 992px) {
                .nav-links {
                    gap: 1.2rem;
                }
                .nav-actions {
                    gap: 14px;
                    margin-left: 16px;
                }
                .nav-link {
                    font-size: 0.9rem;
                }
            }
            @media (max-width: 1199px) and (min-width: 992px) {
                .nav-actions {
                    gap: 16px;
                    margin-left: 20px;
                }
                .nav-link.btn-primary {
                    margin-left: 16px !important;
                    padding: 8px 18px !important;
                    border-radius: var(--radius-md) !important;
                }
            }
            @media (max-width: 991px) and (min-width: 768px) {
                .nav-actions {
                    gap: 14px;
                    margin-left: 20px;
                }
                .nav-link.btn-primary {
                    margin-left: 16px !important;
                    padding: 8px 18px !important;
                    font-size: 0.85rem !important;
                    border-radius: var(--radius-md) !important;
                }
            }
            @media (max-width: 768px) {
                .nav-actions {
                    gap: 12px;
                    margin-left: 16px;
                }
                .nav-link.btn-primary {
                    margin-left: 12px !important;
                    padding: 8px 16px !important;
                    font-size: 0.8rem !important;
                    border-radius: var(--radius-md) !important;
                }
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Version existing calculator links on the page to avoid stale SW caches
     */
    applyLinkVersioning() {
        try {
            const version = 'v=20250812';
            const anchors = document.querySelectorAll('a[href*="hullCalc.html"]');
            anchors.forEach(a => {
                try {
                    const url = new URL(a.getAttribute('href'), window.location.href);
                    if (!url.searchParams.has('v')) {
                        url.searchParams.set('v', '20250812');
                        a.setAttribute('href', url.pathname + url.search + url.hash);
                    }
                } catch (_e) {
                    // Fallback for relative strings not parseable by URL in older browsers
                    const href = a.getAttribute('href');
                    if (href && href.indexOf('hullCalc.html') !== -1 && href.indexOf('v=') === -1) {
                        if (href.includes('?')) {
                            a.setAttribute('href', href + '&' + version);
                        } else {
                            a.setAttribute('href', href + '?' + version);
                        }
                    }
                }
            });
        } catch (err) {
            console.warn('Navigation.js: applyLinkVersioning failed:', err);
        }
    }

    /**
     * Initialize desktop dropdown functionality with hover behavior
     */
    initDesktopDropdowns() {
        try {
            const dropdowns = document.querySelectorAll('.nav-item.dropdown');
            
            dropdowns.forEach(dropdown => {
                const toggle = dropdown.querySelector('.dropdown-toggle');
                const menu = dropdown.querySelector('.dropdown-menu');
                let hoverTimeout;

                // Desktop hover behavior
                dropdown.addEventListener('mouseenter', () => {
                    if (window.innerWidth > 768) {
                        clearTimeout(hoverTimeout);
                        this.showDropdown(dropdown);
                    }
                });

                dropdown.addEventListener('mouseleave', () => {
                    if (window.innerWidth > 768) {
                        hoverTimeout = setTimeout(() => {
                            this.hideDropdown(dropdown);
                        }, 150); // Small delay to prevent flickering
                    }
                });

                // Mobile click behavior
                toggle.addEventListener('click', (e) => {
                    if (window.innerWidth <= 768) {
                        e.preventDefault();
                        e.stopPropagation();
                        
                        const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
                        if (isExpanded) {
                            this.hideDropdown(dropdown);
                        } else {
                            // Close other dropdowns first
                            document.querySelectorAll('.dropdown.show').forEach(otherDropdown => {
                                if (otherDropdown !== dropdown) {
                                    this.hideDropdown(otherDropdown);
                                }
                            });
                            this.showDropdown(dropdown);
                        }
                    }
                });
            });

            // Close dropdowns when clicking outside
            document.addEventListener('click', (e) => {
                if (!e.target.closest('.dropdown')) {
                    document.querySelectorAll('.dropdown.show').forEach(dropdown => {
                        this.hideDropdown(dropdown);
                    });
                }
            });

            console.log('Navigation.js: Desktop dropdown functionality initialized');
        } catch (error) {
            console.error('Navigation.js: Error initializing desktop dropdowns:', error);
        }
    }

    /**
     * Show dropdown menu
     */
    showDropdown(dropdown) {
        const toggle = dropdown.querySelector('.dropdown-toggle');
        const menu = dropdown.querySelector('.dropdown-menu');
        
        dropdown.classList.add('show');
        toggle.setAttribute('aria-expanded', 'true');
        menu.style.opacity = '1';
        menu.style.visibility = 'visible';
        menu.style.transform = 'translateY(0)';
    }

    /**
     * Hide dropdown menu
     */
    hideDropdown(dropdown) {
        const toggle = dropdown.querySelector('.dropdown-toggle');
        const menu = dropdown.querySelector('.dropdown-menu');
        
        dropdown.classList.remove('show');
        toggle.setAttribute('aria-expanded', 'false');
        menu.style.opacity = '0';
        menu.style.visibility = 'hidden';
        menu.style.transform = 'translateY(10px)';
    }

    /**
     * Initialize mobile menu functionality with improved UX
     */
    initMobileMenu() {
        try {
            const mobileToggle = document.querySelector('.mobile-menu-toggle');
            const navContainer = document.querySelector('.nav-links-container');

            if (!mobileToggle || !navContainer) {
                console.warn('Navigation.js: Mobile menu elements not found');
                return;
            }

            console.log('Navigation.js: Initializing mobile menu functionality');

            // Remove any existing event listeners to prevent conflicts
            const newMobileToggle = mobileToggle.cloneNode(true);
            mobileToggle.parentNode.replaceChild(newMobileToggle, mobileToggle);
            
            const newNavContainer = navContainer.cloneNode(true);
            navContainer.parentNode.replaceChild(newNavContainer, navContainer);

            // Get fresh references
            const freshMobileToggle = document.querySelector('.mobile-menu-toggle');
            const freshNavContainer = document.querySelector('.nav-links-container');

            freshMobileToggle.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();

                const isExpanded = freshMobileToggle.getAttribute('aria-expanded') === 'true';
                const newExpandedState = !isExpanded;
                
                console.log('Navigation.js: Mobile menu toggled, new state:', newExpandedState);
                
                // Update ARIA attributes
                freshMobileToggle.setAttribute('aria-expanded', newExpandedState);
                
                // Toggle classes
                freshNavContainer.classList.toggle('active');
                freshMobileToggle.classList.toggle('active');
                
                // Prevent body scroll when menu is open
                if (newExpandedState) {
                    document.body.classList.add('mobile-menu-open');
                    document.documentElement.classList.add('mobile-menu-open');
                } else {
                    document.body.classList.remove('mobile-menu-open');
                    document.documentElement.classList.remove('mobile-menu-open');
                }

                // Add smooth animation class
                freshNavContainer.classList.add('animating');
                setTimeout(() => {
                    freshNavContainer.classList.remove('animating');
                }, 300);
            });

            // Close mobile menu when clicking on a link
            const navLinks = freshNavContainer.querySelectorAll('.nav-links a');
            navLinks.forEach(link => {
                link.addEventListener('click', () => {
                    if (freshNavContainer.classList.contains('active')) {
                        console.log('Navigation.js: Closing mobile menu due to link click');
                        freshNavContainer.classList.remove('active');
                        freshMobileToggle.classList.remove('active');
                        freshMobileToggle.setAttribute('aria-expanded', 'false');
                        document.body.classList.remove('mobile-menu-open');
                        document.documentElement.classList.remove('mobile-menu-open');
                    }
                });
            });

            // Close mobile menu when clicking outside
            document.addEventListener('click', (e) => {
                if (freshNavContainer.classList.contains('active') && 
                    !freshNavContainer.contains(e.target) && 
                    !freshMobileToggle.contains(e.target)) {
                    console.log('Navigation.js: Closing mobile menu due to outside click');
                    freshNavContainer.classList.remove('active');
                    freshMobileToggle.classList.remove('active');
                    freshMobileToggle.setAttribute('aria-expanded', 'false');
                    document.body.classList.remove('mobile-menu-open');
                    document.documentElement.classList.remove('mobile-menu-open');
                }
            });

            // Close mobile menu on escape key
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && freshNavContainer.classList.contains('active')) {
                    console.log('Navigation.js: Closing mobile menu due to escape key');
                    freshNavContainer.classList.remove('active');
                    freshMobileToggle.classList.remove('active');
                    freshMobileToggle.setAttribute('aria-expanded', 'false');
                    document.body.classList.remove('mobile-menu-open');
                    document.documentElement.classList.remove('mobile-menu-open');
                }
            });

            // Handle window resize - regenerate navigation when switching between mobile/desktop
            let resizeTimeout;
            window.addEventListener('resize', () => {
                clearTimeout(resizeTimeout);
                resizeTimeout = setTimeout(() => {
                    const currentWidth = window.innerWidth;
                    const wasMobile = currentWidth <= 768;
                    
                    // Regenerate navigation when crossing the mobile breakpoint
                    if (wasMobile !== (currentWidth <= 768)) {
                        console.log('Navigation.js: Screen size changed, regenerating navigation');
                        this.init();
                    }
                    
                    // Close mobile menu if switching to desktop
                    if (currentWidth > 768 && freshNavContainer.classList.contains('active')) {
                        console.log('Navigation.js: Closing mobile menu due to window resize');
                        freshNavContainer.classList.remove('active');
                        freshMobileToggle.classList.remove('active');
                        freshMobileToggle.setAttribute('aria-expanded', 'false');
                        document.body.classList.remove('mobile-menu-open');
                        document.documentElement.classList.remove('mobile-menu-open');
                    }
                }, 250); // Debounce resize events
            });

            console.log('Navigation.js: Mobile menu functionality initialized successfully');
        } catch (error) {
            console.error('Navigation.js: Error initializing mobile menu:', error);
        }
    }

    /**
     * Initialize home navigation handlers for smooth scrolling to top
     */
    initHomeNavigation() {
        try {
            // Handle clicks on the logo and home navigation links
            document.addEventListener('click', (e) => {
                const link = e.target.closest('a[href="#top"], a[href*="#top"]');
                if (link) {
                    e.preventDefault();
                    
                    // Check if we're already on the home page
                    const currentPath = window.location.pathname;
                    const isOnHomePage = currentPath.includes('index.html') || currentPath === '/' || currentPath === '';
                    
                    if (isOnHomePage) {
                        // We're on the home page, just scroll to top smoothly
                        window.scrollTo({
                            top: 0,
                            behavior: 'smooth'
                        });
                        console.log('Navigation.js: Scrolled to top of home page');
                    } else {
                        // Navigate to home page
                        window.location.href = '/core-pages/index.html';
                        console.log('Navigation.js: Navigating to home page');
                    }
                }
            });
            
            console.log('Navigation.js: Home navigation handlers initialized');
        } catch (error) {
            console.error('Navigation.js: Error initializing home navigation:', error);
        }
    }
}

// Global function to handle quote button clicks
function handleQuoteButtonClick() {
    if (window.quoteSystem) {
        window.quoteSystem.showQuoteModal();
    } else {
        console.warn('Quote system not available yet');
        // Show a simple notification
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #FF6B35, #F7931E);
            color: white;
            padding: 15px 20px;
            border-radius: 25px;
            box-shadow: 0 4px 15px rgba(255, 107, 53, 0.3);
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 10px;
            font-weight: 600;
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;
        notification.innerHTML = `
            <i class="fas fa-shopping-cart"></i>
            <span>Quote system loading...</span>
        `;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Auto-initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('Navigation.js: DOM loaded, initializing navigation...');
    const nav = new MarineStreamNavigation();
    nav.init();
    console.log('Navigation.js: Navigation initialization complete');
});

// Export for manual initialization if needed
window.MarineStreamNavigation = MarineStreamNavigation; 