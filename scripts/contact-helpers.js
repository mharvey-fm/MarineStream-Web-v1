/**
 * Contact Button Helper Functions
 * 
 * Convenience functions to quickly add contact buttons to specific page types
 * with appropriate styling and positioning.
 */

/**
 * Add a contact button to product pages
 * Usually placed alongside "Add to Quote" buttons
 */
function addProductPageContactButton(container = '.product-actions', options = {}) {
    const defaultOptions = {
        text: 'Need Help?',
        icon: 'fas fa-phone',
        size: 'medium',
        style: 'outline'
    };
    
    const config = { ...defaultOptions, ...options };
    const button = window.createContactButton(config);
    
    if (button) {
        const targetContainer = document.querySelector(container);
        if (targetContainer) {
            targetContainer.appendChild(button);
            console.log('ContactHelpers: Product contact button added');
        }
    }
}

/**
 * Add a contact button to interactive tools
 * Usually placed in hero sections or tool descriptions
 */
function addToolPageContactButton(container = '.ms-hero-cta', options = {}) {
    const defaultOptions = {
        text: 'Contact Our Team',
        icon: 'fas fa-phone',
        size: 'medium',
        style: 'outline'
    };
    
    const config = { ...defaultOptions, ...options };
    const button = window.createContactButton(config);
    
    if (button) {
        const targetContainer = document.querySelector(container);
        if (targetContainer) {
            targetContainer.appendChild(button);
            console.log('ContactHelpers: Tool contact button added');
        }
    }
}

/**
 * Add a contact button to service pages
 * Usually prominently displayed for consultation services
 */
function addServicePageContactButton(container = '.product-actions', options = {}) {
    const defaultOptions = {
        text: 'Speak to an Expert',
        icon: 'fas fa-user-tie',
        size: 'medium',
        style: 'primary'
    };
    
    const config = { ...defaultOptions, ...options };
    const button = window.createContactButton(config);
    
    if (button) {
        const targetContainer = document.querySelector(container);
        if (targetContainer) {
            targetContainer.appendChild(button);
            console.log('ContactHelpers: Service contact button added');
        }
    }
}

/**
 * Add a floating contact button to any page
 * Useful for complex pages where users might need help
 */
function addFloatingContactButton(options = {}) {
    const defaultOptions = {
        text: 'Contact Us',
        icon: 'fas fa-phone',
        size: 'medium',
        style: 'primary',
        position: 'floating'
    };
    
    const config = { ...defaultOptions, ...options };
    const button = window.createContactButton(config);
    
    if (button) {
        document.body.appendChild(button);
        console.log('ContactHelpers: Floating contact button added');
    }
}

/**
 * Add a contact button to the hero section of any page
 */
function addHeroContactButton(container = '.ms-hero-cta', options = {}) {
    const defaultOptions = {
        text: 'Contact Our Team',
        icon: 'fas fa-phone',
        size: 'medium',
        style: 'outline'
    };
    
    const config = { ...defaultOptions, ...options };
    const button = window.createContactButton(config);
    
    if (button) {
        const targetContainer = document.querySelector(container);
        if (targetContainer) {
            targetContainer.appendChild(button);
            console.log('ContactHelpers: Hero contact button added');
        }
    }
}

/**
 * Auto-detect page type and add appropriate contact button
 * Called automatically when the script loads
 */
function autoAddContactButton() {
    // Wait for DOM to be ready and contact system to be initialized
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(autoAddContactButton, 100);
        });
        return;
    }
    
    if (!window.contactSystem) {
        setTimeout(autoAddContactButton, 100);
        return;
    }
    
    const path = window.location.pathname;
    
    // Product pages - add to product actions if exists (but exclude pages with hardcoded buttons)
    if (path.includes('/core-pages/') && 
        (path.includes('rov-') || path.includes('crawler-') || path.includes('diving-') || 
         path.includes('filtration-') || path.includes('software-') ||
         path.includes('underwater-')) &&
        !path.includes('training') && !path.includes('software-platform') && 
        !path.includes('hand-tools')) {
        
        // Check if product actions section exists
        if (document.querySelector('.product-actions')) {
            addProductPageContactButton();
        }
    }
    
    // Interactive tools - skip auto-adding contact button as they have their own standardized two-button layout
    // that matches the equipment-products.html pattern
    
    // Service/consultation pages (including training pages, but exclude pages with hardcoded buttons)
    if ((path.includes('consultation-') || path.includes('training') || path.includes('servicing-') || 
        path.includes('biofouling-management')) && 
        !path.includes('rov-training') && !path.includes('biofouling-management')) {
        
        if (document.querySelector('.product-actions')) {
            addServicePageContactButton();
        }
    }
    
    // Equipment products overview page
    if (path.includes('equipment-products.html')) {
        if (document.querySelector('.ms-hero-cta') && !document.querySelector('.ms-hero-cta .contact-btn') && !document.querySelector('.ms-hero-cta button[onclick*="openContactModal"]')) {
            addHeroContactButton();
        }
    }
    
    // Homepage - skip auto-adding contact button as it has its own Get in Touch button
    // if (path === '/core-pages/index.html' || path === '/index.html' || path === '/') {
    //     if (document.querySelector('.ms-hero-cta') && !document.querySelector('.ms-hero-cta .contact-btn')) {
    //         addHeroContactButton();
    //     }
    // }
}

// Auto-initialize when script loads
autoAddContactButton();

console.log('ContactHelpers: Helper functions loaded');
