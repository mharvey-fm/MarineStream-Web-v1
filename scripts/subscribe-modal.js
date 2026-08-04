/**
 * Centralized Subscribe Modal Component
 * This component generates and manages the subscribe modal across all pages
 */

class SubscribeModal {
    constructor() {
        this.modalId = 'subscribe-modal';
        this.isInitialized = false;
        this.modalElement = null;
        this.formElement = null;
    }

    /**
     * Initialize the subscribe modal
     */
    init() {
        if (this.isInitialized) {
            return;
        }

        // Create modal HTML if it doesn't exist
        this.createModalHTML();
        
        // Get references to elements
        this.modalElement = document.getElementById(this.modalId);
        this.formElement = document.getElementById('subscribe-form');
        
        if (!this.modalElement) {
            console.error('SubscribeModal: Modal element not found');
            return;
        }

        // Set up event listeners
        this.setupEventListeners();
        
        // Make functions globally available
        this.makeGlobal();
        
        this.isInitialized = true;
        console.log('SubscribeModal: Initialized successfully');
    }

    /**
     * Create the modal HTML structure
     */
    createModalHTML() {
        // Check if modal already exists
        if (document.getElementById(this.modalId)) {
            return;
        }

        const modalHTML = `
            <div id="${this.modalId}" class="modal-overlay" style="display: none;">
                <div class="modal-content subscribe-modal-content">
                    <div class="modal-header subscribe-modal-header">
                        <div class="subscribe-logo">
                            <img src="${this.getAssetPath('marinestream_logo_blue.png')}" alt="MarineStream Logo" class="subscribe-logo-img">
                        </div>
                        <button class="modal-close subscribe-close-btn" aria-label="Close modal">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body subscribe-modal-body">
                        <div class="subscribe-content">
                            <div class="subscribe-icon">
                                <i class="fas fa-envelope-open-text"></i>
                            </div>
                            <h3 class="subscribe-title">Stay Connected with MarineStream</h3>
                            <p class="subscribe-description">Get maritime insights, industry updates, and technical expertise delivered to your inbox.</p>
                            
                            <div class="subscribe-benefits">
                                <div class="benefit-item">
                                    <i class="fas fa-chart-line"></i>
                                    <span>Industry Trends</span>
                                </div>
                                <div class="benefit-item">
                                    <i class="fas fa-tools"></i>
                                    <span>Technical Insights</span>
                                </div>
                                <div class="benefit-item">
                                    <i class="fas fa-calendar-alt"></i>
                                    <span>Event Updates</span>
                                </div>
                            </div>

                            <form id="subscribe-form" class="subscribe-form">
                                <div class="form-group">
                                    <label for="subscribe-email">Email Address *</label>
                                    <div class="input-wrapper">
                                        <i class="fas fa-envelope input-icon"></i>
                                        <input type="email" id="subscribe-email" name="email" required
                                            placeholder="your.email@company.com" class="form-control">
                                    </div>
                                </div>

                                <div class="form-row">
                                    <div class="form-group">
                                        <label for="subscribe-name">Full Name</label>
                                        <div class="input-wrapper">
                                            <i class="fas fa-user input-icon"></i>
                                            <input type="text" id="subscribe-name" name="name" placeholder="Your full name"
                                                class="form-control">
                                        </div>
                                    </div>

                                    <div class="form-group">
                                        <label for="subscribe-company">Company</label>
                                        <div class="input-wrapper">
                                            <i class="fas fa-building input-icon"></i>
                                            <input type="text" id="subscribe-company" name="company" placeholder="Your company name"
                                                class="form-control">
                                        </div>
                                    </div>
                                </div>

                                <div class="form-group">
                                    <label for="subscribe-role">Role</label>
                                    <div class="input-wrapper">
                                        <i class="fas fa-briefcase input-icon"></i>
                                        <select id="subscribe-role" name="role" class="form-control">
                                            <option value="">Select your role</option>
                                            <option value="Fleet Manager">Fleet Manager</option>
                                            <option value="Technical Manager">Technical Manager</option>
                                            <option value="Operations Manager">Operations Manager</option>
                                            <option value="Marine Superintendent">Marine Superintendent</option>
                                            <option value="Port Manager">Port Manager</option>
                                            <option value="Consultant">Consultant</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                </div>

                                <div class="form-group">
                                    <label class="checkbox-label">
                                        <input type="checkbox" id="subscribe-consent" required>
                                        <span class="checkmark"></span>
                                        I agree to receive email updates from MarineStream. You can unsubscribe at any time.
                                    </label>
                                </div>

                                <div class="form-actions">
                                    <button type="submit" class="btn btn-primary subscribe-submit-btn">
                                        <i class="fas fa-paper-plane"></i>
                                        <span>Subscribe Now</span>
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Insert modal into body
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    /**
     * Get the appropriate asset path based on current page
     */
    getAssetPath(asset) {
        const path = window.location.pathname;
        if (path.includes('/blog/')) {
            return `../../assets/${asset}`;
        }
        return `/assets/${asset}`;
    }

    /**
     * Set up all event listeners
     */
    setupEventListeners() {
        const closeBtn = this.modalElement.querySelector('.subscribe-close-btn');
        
        // Close modal when clicking close button
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hideModal());
        }
        
        // Close modal when clicking outside
        this.modalElement.addEventListener('click', (e) => {
            if (e.target === this.modalElement) {
                this.hideModal();
            }
        });
        
        // Close modal on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modalElement.classList.contains('active')) {
                this.hideModal();
            }
        });
        
        // Handle form submission
        if (this.formElement) {
            this.formElement.addEventListener('submit', (e) => this.handleSubmit(e));
        }
    }

    /**
     * Show the subscribe modal
     */
    showModal() {
        if (!this.modalElement) {
            console.error('SubscribeModal: Modal element not found');
            return;
        }

        this.modalElement.style.display = 'flex';
        this.modalElement.classList.add('active');
        document.body.classList.add('modal-open');
        document.documentElement.classList.add('modal-open');
        
        // Focus on first input
        const firstInput = this.modalElement.querySelector('input[type="email"]');
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 100);
        }
    }

    /**
     * Hide the subscribe modal
     */
    hideModal() {
        if (!this.modalElement) {
            return;
        }

        this.modalElement.classList.remove('active');
        document.body.classList.remove('modal-open');
        document.documentElement.classList.remove('modal-open');
        setTimeout(() => {
            this.modalElement.style.display = 'none';
        }, 300);
    }

    /**
     * Handle form submission
     */
    async handleSubmit(e) {
        e.preventDefault();
        
        const form = e.target;
        const submitBtn = form.querySelector('button[type="submit"]');
        const formData = new FormData(form);
        
        // Show loading state
        form.classList.add('loading');
        submitBtn.disabled = true;
        
        try {
            // Validate email
            const email = formData.get('email');
            if (!email || !this.isValidEmail(email)) {
                throw new Error('Please enter a valid email address');
            }
            
            // Prepare data
            const data = {
                email: email,
                name: formData.get('name') || null,
                company: formData.get('company') || null,
                role: formData.get('role') || null
            };
            
            // Send to backend
            const response = await fetch('/api/subscribe', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (response.ok && result.success) {
                // Show success state
                this.showSuccessState();
                form.reset();
                
                // Hide modal after 3 seconds
                setTimeout(() => {
                    this.hideModal();
                }, 3000);
            } else {
                throw new Error(result.message || 'Subscription failed. Please try again.');
            }
            
        } catch (error) {
            console.error('Subscription error:', error);
            this.showMessage(error.message || 'An error occurred. Please try again.', 'error');
        } finally {
            // Remove loading state
            form.classList.remove('loading');
            submitBtn.disabled = false;
        }
    }

    /**
     * Show success state with enhanced visual feedback
     */
    showSuccessState() {
        const modalBody = this.modalElement.querySelector('.subscribe-modal-body');
        if (modalBody) {
            // Store original content for potential restoration
            const originalContent = modalBody.innerHTML;
            
            // Replace content with success state
            modalBody.innerHTML = `
                <div class="subscribe-success-state">
                    <div class="success-animation">
                        <div class="success-checkmark">
                            <i class="fas fa-check"></i>
                        </div>
                    </div>
                    <h3 class="success-title">Successfully Subscribed!</h3>
                    <p class="success-message">Thank you for subscribing to MarineStream updates. You'll receive our latest insights soon.</p>
                    <div class="success-benefits">
                        <div class="benefit-item">
                            <i class="fas fa-chart-line"></i>
                            <span>Industry Trends</span>
                        </div>
                        <div class="benefit-item">
                            <i class="fas fa-tools"></i>
                            <span>Technical Insights</span>
                        </div>
                        <div class="benefit-item">
                            <i class="fas fa-calendar-alt"></i>
                            <span>Event Updates</span>
                        </div>
                    </div>
                    <div class="success-footer">
                        <p>This pop-up will close automatically in a few seconds...</p>
                    </div>
                </div>
            `;
            
            // Add animation classes
            const successState = modalBody.querySelector('.subscribe-success-state');
            if (successState) {
                setTimeout(() => {
                    successState.classList.add('animate-in');
                }, 100);
            }
        }
    }

    /**
     * Show message in modal
     */
    showMessage(message, type) {
        const modalBody = this.modalElement.querySelector('.subscribe-modal-body');
        if (modalBody) {
            const messageDiv = document.createElement('div');
            messageDiv.className = `subscribe-message ${type}`;
            messageDiv.innerHTML = `
                <div class="message-content">
                    <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
                    <span>${message}</span>
                </div>
            `;
            
            // Remove existing messages
            modalBody.querySelectorAll('.subscribe-message').forEach(msg => msg.remove());
            
            // Add new message with animation
            modalBody.appendChild(messageDiv);
            
            // Animate in
            setTimeout(() => {
                messageDiv.classList.add('show');
            }, 100);
            
            // Remove message after 5 seconds
            setTimeout(() => {
                messageDiv.classList.remove('show');
                setTimeout(() => {
                    if (messageDiv.parentNode) {
                        messageDiv.remove();
                    }
                }, 300);
            }, 5000);
        }
    }

    /**
     * Validate email format
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Make functions globally available
     */
    makeGlobal() {
        // Make functions available globally for onclick handlers
        window.showSubscribeModal = () => this.showModal();
        window.hideSubscribeModal = () => this.hideModal();
        window.handleSubscribeSubmit = (e) => this.handleSubmit(e);
        window.showSubscribeMessage = (message, type) => this.showMessage(message, type);
        window.isValidEmail = (email) => this.isValidEmail(email);
    }
}

// Auto-initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('SubscribeModal: DOM loaded, initializing...');
    const subscribeModal = new SubscribeModal();
    subscribeModal.init();
    console.log('SubscribeModal: Initialization complete');
});

// Export for manual initialization if needed
window.SubscribeModal = SubscribeModal; 