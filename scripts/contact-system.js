/**
 * Global Contact System for MarineStream™
 * 
 * This system provides a consistent contact modal and button implementation
 * across all pages where customers might need to speak with someone.
 * 
 * Features:
 * - Reusable contact button that can be easily added to any page
 * - Professional contact modal with team member details
 * - Responsive design for all devices
 * - Keyboard accessibility and focus management
 * 
 * @author MarineStream Development Team
 * @version 1.0.0
 */

class ContactSystem {
    constructor() {
        this.modalId = 'contact-team-modal';
        this.initialized = false;
        this.init();
    }

    init() {
        if (this.initialized) {
            return;
        }

        // Add CSS styles for contact system
        this.addContactCSS();
        
        // Create the modal if it doesn't exist
        this.createContactModal();
        
        // Set up event listeners
        this.setupEventListeners();
        
        this.initialized = true;
        console.log('ContactSystem: Initialized successfully');
    }

    /**
     * Create a contact button that can be easily added to any page
     * @param {Object} options - Configuration options for the button
     * @param {string} options.text - Button text (default: "Contact Our Team")
     * @param {string} options.icon - FontAwesome icon class (default: "fas fa-phone")
     * @param {string} options.size - Button size: 'small', 'medium', 'large' (default: 'medium')
     * @param {string} options.style - Button style: 'primary', 'secondary', 'outline' (default: 'primary')
     * @param {string} options.position - Button position: 'inline', 'floating' (default: 'inline')
     * @returns {HTMLElement} The contact button element
     */
    createContactButton(options = {}) {
        const defaults = {
            text: 'Contact Our Team',
            icon: 'fas fa-phone',
            size: 'medium',
            style: 'primary',
            position: 'inline'
        };
        
        const config = { ...defaults, ...options };
        
        const button = document.createElement('button');
        button.className = `contact-btn contact-btn-${config.style} contact-btn-${config.size} contact-btn-${config.position}`;
        button.setAttribute('aria-label', 'Contact our team for assistance');
        button.innerHTML = `
            <i class="${config.icon}"></i>
            <span>${config.text}</span>
        `;
        
        // Add click handler
        button.addEventListener('click', () => this.openContactModal());
        
        return button;
    }

    /**
     * Open the contact modal
     */
    openContactModal() {
        const modal = document.getElementById(this.modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.classList.add('modal-open');
            
            // Focus the first focusable element in the modal
            const firstFocusable = modal.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
            if (firstFocusable) {
                setTimeout(() => firstFocusable.focus(), 100);
            }
        }
    }

    /**
     * Close the contact modal
     */
    closeContactModal() {
        const modal = document.getElementById(this.modalId);
        if (modal) {
            modal.classList.remove('active');
            
            // Only remove body class if no other modals are active
            const activeModals = document.querySelectorAll('.modal-overlay.active');
            if (activeModals.length === 0) {
                document.body.classList.remove('modal-open');
            }
        }
    }

    /**
     * Create the contact modal HTML structure
     */
    createContactModal() {
        // Check if modal already exists
        if (document.getElementById(this.modalId)) {
            return;
        }

        const modal = document.createElement('div');
        modal.id = this.modalId;
        modal.className = 'modal-overlay contact-modal-overlay';
        modal.innerHTML = `
            <div class="modal-content contact-modal-content">
                <div class="modal-header">
                    <h2>Contact Our Team</h2>
                    <button class="modal-close" aria-label="Close contact modal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <p class="modal-description">Choose the right person to help with your needs:</p>
                    <div class="contact-options">
                        <div class="contact-option">
                            <div class="contact-icon">
                                <i class="fas fa-user-tie"></i>
                            </div>
                            <div class="contact-details">
                                <h3>ROV Manager</h3>
                                <p class="contact-name">Marc Green</p>
                                <a href="tel:+61894373900" class="contact-phone">
                                    <i class="fas fa-phone"></i>
                                    +61 8 9437 3900
                                </a>
                                <a href="tel:+61403019141" class="contact-mobile">
                                    <i class="fas fa-mobile-alt"></i>
                                    +61 403 019 141
                                </a>
                                <a href="mailto:marc@franmarine.com.au" class="contact-email">
                                    <i class="fas fa-envelope"></i>
                                    marc@franmarine.com.au
                                </a>
                                <a href="${window.location.origin}/core-pages/meet-the-team.html#marc-green" class="contact-profile" target="_blank">
                                    <i class="fas fa-user"></i>
                                    Meet Marc
                                </a>
                            </div>
                        </div>
                        <div class="contact-option">
                            <div class="contact-icon">
                                <i class="fas fa-tools"></i>
                            </div>
                            <div class="contact-details">
                                <h3>Technical Officer</h3>
                                <p class="contact-name">Mat Harvey</p>
                                <a href="tel:+61894373900" class="contact-phone">
                                    <i class="fas fa-phone"></i>
                                    +61 8 9437 3900
                                </a>
                                <a href="tel:+61408930300" class="contact-mobile">
                                    <i class="fas fa-mobile-alt"></i>
                                    +61 408 930 300
                                </a>
                                <a href="mailto:mharvey@franmarine.com.au" class="contact-email">
                                    <i class="fas fa-envelope"></i>
                                    mharvey@franmarine.com.au
                                </a>
                                <a href="${window.location.origin}/core-pages/meet-the-team.html#mathew-harvey" class="contact-profile" target="_blank">
                                    <i class="fas fa-user"></i>
                                    Meet Mat
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    /**
     * Set up event listeners for the contact modal
     */
    setupEventListeners() {
        // Set up modal close handlers
        document.addEventListener('click', (e) => {
            // Close button
            if (e.target.closest('.contact-modal-overlay .modal-close')) {
                this.closeContactModal();
            }
            
            // Click outside modal
            if (e.target.classList.contains('contact-modal-overlay')) {
                this.closeContactModal();
            }
        });

        // Escape key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const modal = document.getElementById(this.modalId);
                if (modal && modal.classList.contains('active')) {
                    this.closeContactModal();
                }
            }
        });
    }

    /**
     * Add CSS styles for the contact system
     */
    addContactCSS() {
        if (document.getElementById('contact-system-css')) {
            return; // Already added
        }

        const style = document.createElement('style');
        style.id = 'contact-system-css';
        style.textContent = `
            /* Contact Button Styles */
            .contact-btn {
                display: inline-flex;
                align-items: center;
                gap: 0.5rem;
                padding: 0.75rem 1.5rem;
                border: none;
                border-radius: 8px;
                font-weight: 600;
                font-size: 0.95rem;
                cursor: pointer;
                transition: all 0.3s ease;
                text-decoration: none;
                font-family: inherit;
                white-space: nowrap;
                position: relative;
                overflow: hidden;
            }

            .contact-btn:before {
                content: '';
                position: absolute;
                top: 0;
                left: -100%;
                width: 100%;
                height: 100%;
                background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
                transition: left 0.5s ease;
            }

            .contact-btn:hover:before {
                left: 100%;
            }

            /* Button Sizes */
            .contact-btn-small {
                padding: 0.5rem 1rem;
                font-size: 0.85rem;
            }

            .contact-btn-medium {
                padding: 0.75rem 1.5rem;
                font-size: 0.95rem;
            }

            .contact-btn-large {
                padding: 1rem 2rem;
                font-size: 1.1rem;
            }

            /* Button Styles */
            .contact-btn-primary {
                background: linear-gradient(135deg, #FF6B35, #F7931E);
                color: white;
                box-shadow: 0 4px 15px rgba(255, 107, 53, 0.3);
            }

            .contact-btn-primary:hover {
                background: linear-gradient(135deg, #F7931E, #FF6B35);
                transform: translateY(-2px);
                box-shadow: 0 6px 20px rgba(255, 107, 53, 0.4);
            }

            .contact-btn-secondary {
                background: #6c757d;
                color: white;
                box-shadow: 0 4px 15px rgba(108, 117, 125, 0.3);
            }

            .contact-btn-secondary:hover {
                background: #5a6268;
                transform: translateY(-2px);
                box-shadow: 0 6px 20px rgba(108, 117, 125, 0.4);
            }

            .contact-btn-outline {
                background: transparent;
                color: #FF6B35;
                border: 2px solid #FF6B35;
                box-shadow: none;
            }

            .contact-btn-outline:hover {
                background: #FF6B35;
                color: white;
                transform: translateY(-2px);
                box-shadow: 0 6px 20px rgba(255, 107, 53, 0.4);
            }

            /* Floating button styles */
            .contact-btn-floating {
                position: fixed;
                bottom: 20px;
                right: 20px;
                z-index: 1000;
                border-radius: 50px;
                box-shadow: 0 8px 25px rgba(255, 107, 53, 0.4);
                backdrop-filter: blur(10px);
            }

            .contact-btn-floating:hover {
                transform: translateY(-3px) scale(1.05);
            }

            /* Inline Contact Button Styles */
            .contact-btn-inline {
                background: linear-gradient(135deg, #FF6B35, #F7931E);
                color: white;
                border: none;
                border-radius: 50%;
                width: 32px;
                height: 32px;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                margin-left: 10px;
                cursor: pointer;
                transition: all 0.3s ease;
                font-size: 0.9rem;
                box-shadow: 0 2px 8px rgba(255, 107, 53, 0.3);
                vertical-align: middle;
            }

            .contact-btn-inline:hover {
                background: linear-gradient(135deg, #F7931E, #FF6B35);
                transform: translateY(-2px) scale(1.05);
                box-shadow: 0 4px 12px rgba(255, 107, 53, 0.4);
            }

            .contact-btn-inline:active {
                transform: translateY(0) scale(0.95);
            }

            /* Ensure proper alignment in price sections */
            .product-price,
            .service-price,
            .choice-price {
                display: flex;
                align-items: center;
                justify-content: space-between;
                flex-wrap: wrap;
            }

            .product-price .contact-btn-inline,
            .service-price .contact-btn-inline,
            .choice-price .contact-btn-inline {
                margin-left: auto;
                margin-right: 0;
            }

            /* Special case for h3 elements that contain pricing */
            .product-price h3 {
                display: flex;
                align-items: center;
                gap: 10px;
                margin: 0;
            }

            /* Responsive adjustments */
            @media (max-width: 768px) {
                .contact-btn-inline {
                    width: 28px;
                    height: 28px;
                    font-size: 0.8rem;
                }
            }

            /* Contact Modal Specific Styles */
            .contact-modal-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                display: none;
                justify-content: center;
                align-items: center;
                z-index: 10000;
                backdrop-filter: blur(5px);
                opacity: 0;
                transition: opacity 0.3s ease;
            }

            .contact-modal-overlay.active {
                display: flex;
                opacity: 1;
            }

            .contact-modal-content {
                background: var(--bg-primary, #ffffff);
                border-radius: 15px;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                max-width: 900px;
                width: 95%;
                max-height: 80vh;
                overflow-y: auto;
                animation: slideIn 0.3s ease-out;
                border: 1px solid var(--border-color, #e0e0e0);
            }

            @keyframes slideIn {
                from {
                    opacity: 0;
                    transform: translateY(-20px) scale(0.95);
                }
                to {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
            }

            .contact-modal-content .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 1.5rem 2rem;
                border-bottom: 1px solid var(--border-color, #e0e0e0);
                background: var(--bg-secondary, #f8f9fa);
                border-radius: 15px 15px 0 0;
            }

            .contact-modal-content .modal-header h2 {
                color: var(--text-primary, #2c3e50);
                font-size: 1.5rem;
                font-weight: 700;
                margin: 0;
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }

            .contact-modal-content .modal-close {
                background: var(--bg-tertiary, #e9ecef);
                border: none;
                border-radius: 50%;
                width: 40px;
                height: 40px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.2rem;
                color: var(--text-secondary, #6c757d);
                cursor: pointer;
                transition: all 0.3s ease;
            }

            .contact-modal-content .modal-close:hover {
                background: var(--accent-color, #FF6B35);
                color: white;
                transform: scale(1.1);
            }

            .contact-modal-content .modal-body {
                padding: 2rem;
            }

            .contact-modal-content .modal-description {
                color: var(--text-secondary, #6c757d);
                margin-bottom: 1.5rem;
                text-align: center;
                font-size: 1rem;
                font-weight: 500;
            }

            .contact-modal-content .contact-options {
                display: grid;
                grid-template-columns: repeat(2, minmax(280px, 350px));
                gap: 1.5rem;
                max-width: 750px;
                margin: 0 auto;
                justify-content: center;
            }

            .contact-modal-content .contact-option {
                display: flex;
                align-items: center;
                padding: 1.5rem;
                border: 2px solid var(--border-color, #e0e0e0);
                border-radius: 12px;
                transition: all 0.3s ease;
                background: var(--bg-primary, #ffffff);
                cursor: pointer;
                min-height: 100px;
                position: relative;
                overflow: hidden;
            }

            .contact-modal-content .contact-option:before {
                content: '';
                position: absolute;
                top: 0;
                left: -100%;
                width: 100%;
                height: 100%;
                background: linear-gradient(90deg, transparent, rgba(255, 107, 53, 0.1), transparent);
                transition: left 0.5s ease;
            }

            .contact-modal-content .contact-option:hover:before {
                left: 100%;
            }

            .contact-modal-content .contact-option:hover {
                border-color: var(--accent-color, #FF6B35);
                box-shadow: 0 8px 25px rgba(255, 107, 53, 0.2);
                transform: translateY(-3px);
            }

            .contact-modal-content .contact-icon {
                width: 50px;
                height: 50px;
                background: linear-gradient(135deg, var(--accent-color, #FF6B35), #F7931E);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin-right: 1rem;
                flex-shrink: 0;
                box-shadow: 0 4px 15px rgba(255, 107, 53, 0.3);
            }

            .contact-modal-content .contact-icon i {
                color: white;
                font-size: 1.2rem;
            }

            .contact-modal-content .contact-details {
                flex: 1;
            }

            .contact-modal-content .contact-details h3 {
                color: var(--text-primary, #2c3e50);
                font-size: 1.1rem;
                font-weight: 600;
                margin: 0 0 0.25rem 0;
            }

            .contact-modal-content .contact-name {
                color: var(--text-secondary, #6c757d);
                font-size: 0.9rem;
                margin: 0 0 0.5rem 0;
                font-weight: 500;
            }

            .contact-modal-content .contact-phone {
                color: var(--accent-color, #FF6B35);
                text-decoration: none;
                font-weight: 600;
                display: flex;
                align-items: center;
                gap: 0.5rem;
                transition: all 0.3s ease;
                font-size: 0.95rem;
            }

            .contact-modal-content .contact-phone:hover {
                color: #F7931E;
                transform: translateX(3px);
            }

            .contact-modal-content .contact-phone i {
                font-size: 0.8rem;
                opacity: 0.8;
            }

            .contact-modal-content .contact-profile {
                color: var(--text-secondary, #666);
                text-decoration: none;
                font-weight: 500;
                display: flex;
                align-items: center;
                gap: 0.5rem;
                transition: all 0.3s ease;
                font-size: 0.85rem;
                margin-top: 0.5rem;
                opacity: 0.8;
            }

            .contact-modal-content .contact-profile:hover {
                color: var(--accent-color, #FF6B35);
                transform: translateX(3px);
                opacity: 1;
            }

            .contact-modal-content .contact-profile i {
                font-size: 0.75rem;
                opacity: 0.7;
            }

            /* Tablet responsive adjustments */
            @media (max-width: 1024px) and (min-width: 769px) {
                .contact-modal-content .contact-options {
                    gap: 1.25rem;
                    max-width: 700px;
                }
                
                .contact-modal-content .contact-option {
                    padding: 1.25rem;
                }
            }

            /* Mobile responsive adjustments */
            @media (max-width: 768px) {
                .contact-modal-content {
                    width: 98%;
                    margin: 0.5rem;
                    max-width: none;
                    border-radius: 12px;
                }

                .contact-modal-content .modal-header {
                    padding: 1.25rem 1.5rem;
                }

                .contact-modal-content .modal-body {
                    padding: 1.5rem;
                }

                .contact-modal-content .contact-options {
                    grid-template-columns: 1fr;
                    gap: 1rem;
                    max-width: 100%;
                }

                .contact-modal-content .contact-option {
                    padding: 1.25rem;
                    min-height: 90px;
                }

                .contact-modal-content .contact-icon {
                    width: 45px;
                    height: 45px;
                    margin-right: 1rem;
                }

                .contact-modal-content .contact-icon i {
                    font-size: 1.1rem;
                }

                .contact-btn-floating {
                    bottom: 15px;
                    right: 15px;
                }
            }

            /* Focus styles for accessibility */
            .contact-btn:focus,
            .contact-modal-content .modal-close:focus,
            .contact-modal-content .contact-phone:focus,
            .contact-modal-content .contact-profile:focus {
                outline: 2px solid var(--accent-color, #FF6B35);
                outline-offset: 2px;
            }

            /* Dark mode support */
            @media (prefers-color-scheme: dark) {
                .contact-modal-content {
                    background: #1a1a1a;
                    border-color: #333;
                }

                .contact-modal-content .modal-header {
                    background: #222;
                    border-color: #333;
                }

                .contact-modal-content .modal-header h2 {
                    color: #fff;
                }

                .contact-modal-content .modal-close {
                    background: #333;
                    color: #ccc;
                }

                .contact-modal-content .contact-option {
                    background: #1a1a1a;
                    border-color: #333;
                }

                .contact-modal-content .contact-details h3 {
                    color: #fff;
                }

                .contact-modal-content .contact-name {
                    color: #ccc;
                }

                .contact-modal-content .modal-description {
                    color: #ccc;
                }
            }
        `;
        
        document.head.appendChild(style);
    }
}

// Initialize global contact system
if (!window.contactSystem) {
    window.contactSystem = new ContactSystem();
    console.log('ContactSystem: Global instance created');
}

// Global functions for easy access
window.openContactModal = function() {
    if (window.contactSystem) {
        window.contactSystem.openContactModal();
    }
};

window.closeContactModal = function() {
    if (window.contactSystem) {
        window.contactSystem.closeContactModal();
    }
};

window.createContactButton = function(options = {}) {
    if (window.contactSystem) {
        return window.contactSystem.createContactButton(options);
    }
    return null;
};

console.log('ContactSystem: Script loaded and global functions available');
