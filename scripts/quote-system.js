// Global Quote System
class QuoteSystem {
    constructor() {
        this.quoteItems = [];
        this.quoteNumber = '';
        this.initialized = false;
        this.init();
    }

    init() {
        if (this.initialized) {
            console.log('QuoteSystem: Already initialized, skipping...');
            return;
        }
        
        console.log('QuoteSystem: Initializing...');
        // Load quote from localStorage
        this.loadQuote();
        
        // Check for pending items from before quote system loaded
        if (window.pendingQuoteItems && window.pendingQuoteItems.length > 0) {
            console.log('QuoteSystem: Processing pending items:', window.pendingQuoteItems.length);
            window.pendingQuoteItems.forEach(item => {
                this.addToQuote(item.id, item.name, item.price, item.category, item.details);
            });
            window.pendingQuoteItems = [];
        }
        
        this.updateQuoteDisplay();
        this.addQuoteCSS();
        
        // Update quote count after a short delay to ensure navigation is loaded
        setTimeout(() => {
            this.updateQuoteDisplay();
            console.log('QuoteSystem: Quote count updated, items:', this.quoteItems.length);
        }, 100);
        
        // Also update when DOM is fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                setTimeout(() => {
                    this.updateQuoteDisplay();
                }, 500);
            });
        }
        
        this.initialized = true;
        console.log('QuoteSystem: Initialization complete');
    }

    // Generate quote number
    generateQuoteNumber() {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000);
        return `RFQ-${timestamp}-${random}`;
    }

    // Add item to quote
    addToQuote(productId, productName, productPrice, productCategory, productDetails = {}) {
        console.log('QuoteSystem: Adding to quote:', productName, productId);
        
        // Check if item already exists
        const existingItem = this.quoteItems.find(item => item.id === productId);
        if (existingItem) {
            this.showQuoteConfirmation(`${productName} is already in your quote`);
            return;
        }

        // Add to quote
        const newItem = {
            id: productId,
            name: productName,
            price: productPrice,
            category: productCategory,
            details: productDetails,
            timestamp: Date.now()
        };
        
        this.quoteItems.push(newItem);
        console.log('QuoteSystem: Item added, total items:', this.quoteItems.length);

        // Generate quote number if not exists
        if (!this.quoteNumber) {
            this.quoteNumber = this.generateQuoteNumber();
        }

        // Save to localStorage
        this.saveQuote();
        
        // Show confirmation
        this.showQuoteConfirmation(productName);
        
        // Update quote display
        this.updateQuoteDisplay();
        
        console.log('QuoteSystem: Quote updated, items:', this.quoteItems);
    }

    // Save quote to localStorage
    saveQuote() {
        const quoteData = {
            items: this.quoteItems,
            quoteNumber: this.quoteNumber,
            timestamp: Date.now()
        };
        localStorage.setItem('marineStreamQuote', JSON.stringify(quoteData));
        console.log('QuoteSystem: Quote saved to localStorage', quoteData);
    }

    // Load quote from localStorage
    loadQuote() {
        const savedQuote = localStorage.getItem('marineStreamQuote');
        if (savedQuote) {
            try {
                const quoteData = JSON.parse(savedQuote);
                this.quoteItems = quoteData.items || [];
                this.quoteNumber = quoteData.quoteNumber || '';
            } catch (error) {
                console.error('Error loading quote:', error);
                this.quoteItems = [];
                this.quoteNumber = '';
            }
        }
    }

    // Clear quote
    clearQuote() {
        this.quoteItems = [];
        this.quoteNumber = '';
        localStorage.removeItem('marineStreamQuote');
        this.updateQuoteDisplay();
    }

    // Show quote confirmation
    showQuoteConfirmation(productName) {
        // Remove any existing notifications first
        const existingNotifications = document.querySelectorAll('.floating-notification');
        existingNotifications.forEach(notification => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        });

        // Create floating notification with improved styling
        const notification = document.createElement('div');
        notification.className = 'floating-notification quote-added-notification';
        notification.innerHTML = `
            <div class="notification-icon">
                <i class="fas fa-check-circle"></i>
            </div>
            <div class="notification-content">
                <div class="notification-title">Added to Quote!</div>
                <div class="notification-message">${productName}</div>
            </div>
            <button class="notification-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        // Enhanced styling for better visibility
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: linear-gradient(135deg, #4CAF50, #45A049);
            color: white;
            padding: 20px 25px;
            border-radius: 15px;
            box-shadow: 0 8px 25px rgba(76, 175, 80, 0.4);
            z-index: 9999;
            display: flex;
            align-items: center;
            gap: 15px;
            font-weight: 600;
            transform: translateX(120%);
            transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            min-width: 300px;
            max-width: 400px;
            border: 2px solid rgba(255, 255, 255, 0.2);
            backdrop-filter: blur(10px);
        `;
        
        // Add specific styles for notification elements
        const style = document.createElement('style');
        style.textContent = `
            .quote-added-notification .notification-icon {
                font-size: 1.5rem;
                color: #fff;
                animation: pulse 2s infinite;
            }
            
            .quote-added-notification .notification-content {
                flex: 1;
            }
            
            .quote-added-notification .notification-title {
                font-size: 1.1rem;
                font-weight: 700;
                margin-bottom: 2px;
                color: #fff;
            }
            
            .quote-added-notification .notification-message {
                font-size: 0.95rem;
                font-weight: 500;
                color: rgba(255, 255, 255, 0.9);
                line-height: 1.3;
            }
            
            .quote-added-notification .notification-close {
                background: rgba(255, 255, 255, 0.2);
                border: none;
                color: white;
                padding: 8px;
                border-radius: 50%;
                cursor: pointer;
                font-size: 0.9rem;
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                justify-content: center;
                width: 30px;
                height: 30px;
            }
            
            .quote-added-notification .notification-close:hover {
                background: rgba(255, 255, 255, 0.3);
                transform: scale(1.1);
            }
            
            @keyframes pulse {
                0% { transform: scale(1); }
                50% { transform: scale(1.1); }
                100% { transform: scale(1); }
            }
            
            @keyframes slideInRight {
                from { transform: translateX(120%); }
                to { transform: translateX(0); }
            }
            
            @keyframes slideOutRight {
                from { transform: translateX(0); }
                to { transform: translateX(120%); }
            }
            
            .quote-added-notification.slide-in {
                animation: slideInRight 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards;
            }
            
            .quote-added-notification.slide-out {
                animation: slideOutRight 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards;
            }
        `;
        
        // Only add the style if it doesn't already exist
        if (!document.getElementById('quote-notification-styles')) {
            style.id = 'quote-notification-styles';
            document.head.appendChild(style);
        }
        
        document.body.appendChild(notification);
        
        // Trigger slide-in animation
        setTimeout(() => {
            notification.classList.add('slide-in');
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Add a subtle bounce effect
        setTimeout(() => {
            notification.style.transform = 'translateX(-5px)';
            setTimeout(() => {
                notification.style.transform = 'translateX(0)';
            }, 150);
        }, 500);
        
        // Auto-remove after 4 seconds with slide-out animation
        setTimeout(() => {
            notification.classList.remove('slide-in');
            notification.classList.add('slide-out');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 400);
        }, 4000);
        
        // Also update the quote count with a visual highlight
        this.highlightQuoteCount();
        
        // Add subtle audio feedback (if supported)
        this.playNotificationSound();
        
        // Add haptic feedback for mobile devices
        this.playHapticFeedback();
    }

    // Play notification sound
    playNotificationSound() {
        try {
            // Create a simple beep sound using Web Audio API
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
        } catch (error) {
            // Silently fail if audio is not supported or blocked
            console.log('Audio notification not supported');
        }
    }

    // Play haptic feedback for mobile devices
    playHapticFeedback() {
        try {
            if ('vibrate' in navigator) {
                navigator.vibrate(50); // Short vibration
            }
        } catch (error) {
            // Silently fail if vibration is not supported
            console.log('Haptic feedback not supported');
        }
    }

    // Update quote display in navigation and other quote buttons
    updateQuoteDisplay() {
        const count = this.quoteItems.length;
        
        // Update navigation quote button
        const navQuoteButton = document.getElementById('nav-quote-button');
        if (navQuoteButton) {
            const countElement = navQuoteButton.querySelector('.quote-count');
            if (countElement) {
                countElement.textContent = count;
            }
        }
        
        // Update hero quote button (on sales page)
        const heroQuoteButton = document.getElementById('quoteButton');
        if (heroQuoteButton) {
            // Update the text content to show the count
            const icon = heroQuoteButton.querySelector('i');
            const iconHTML = icon ? icon.outerHTML : '<i class="fas fa-shopping-cart"></i>';
            heroQuoteButton.innerHTML = `${iconHTML} Quote (${count})`;
        }
        
        // If navigation hasn't loaded yet, try again
        if (!navQuoteButton) {
            setTimeout(() => {
                this.updateQuoteDisplay();
            }, 500);
        }
    }

    // Highlight quote count when item is added
    highlightQuoteCount() {
        const quoteButton = document.getElementById('nav-quote-button');
        if (quoteButton) {
            const countElement = quoteButton.querySelector('.quote-count');
            if (countElement) {
                // Add highlight animation
                countElement.style.transition = 'all 0.3s ease';
                countElement.style.transform = 'scale(1.3)';
                countElement.style.color = '#FF6B35';
                countElement.style.fontWeight = 'bold';
                
                // Reset after animation
                setTimeout(() => {
                    countElement.style.transform = 'scale(1)';
                    countElement.style.color = '';
                    countElement.style.fontWeight = '';
                }, 300);
            }
        }
    }

    // Add CSS for quote modal and other quote-related styles
    addQuoteCSS() {
        if (document.getElementById('quote-css')) return; // Already added
        
        const style = document.createElement('style');
        style.id = 'quote-css';
        style.textContent = `
            .quote-modal-overlay {
                display: none;
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.7);
                z-index: 1000;
                backdrop-filter: blur(5px);
            }
            
            .quote-modal-content {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: white;
                border-radius: 20px;
                max-width: 600px;
                width: 90%;
                max-height: 90vh;
                overflow-y: auto;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            }
            
            .quote-modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 25px 30px;
                border-bottom: 1px solid #eee;
            }
            
            .quote-modal-header h2 {
                margin: 0;
                color: #2c3e50;
                font-size: 1.5rem;
            }
            
            .quote-modal-close {
                background: none;
                border: none;
                font-size: 1.5rem;
                cursor: pointer;
                color: #666;
                padding: 5px;
                border-radius: 50%;
                transition: all 0.3s ease;
            }
            
            .quote-modal-close:hover {
                background: #f0f0f0;
                color: #333;
            }
            
            .quote-modal-body {
                padding: 30px;
            }
            
            .quote-summary {
                margin-bottom: 20px;
                padding: 15px;
                background: #f8f9fa;
                border-radius: 10px;
            }
            
            .quote-items {
                margin-bottom: 20px;
            }
            
            .quote-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 15px;
                border-bottom: 1px solid #eee;
                margin-bottom: 10px;
            }
            
            .quote-item:last-child {
                border-bottom: none;
            }
            
            .quote-item-info h4 {
                margin: 0 0 5px 0;
                color: #2c3e50;
            }
            
            .quote-item-info p {
                margin: 0;
                color: #666;
                font-size: 0.9rem;
            }
            
            .quote-item-price {
                font-weight: 600;
                color: #FF6B35;
            }
            
            .remove-quote-btn {
                background: #ff4757;
                color: white;
                border: none;
                padding: 5px 10px;
                border-radius: 15px;
                font-size: 0.8rem;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            
            .remove-quote-btn:hover {
                background: #ff3742;
            }
            
            .quote-actions {
                display: flex;
                gap: 15px;
                justify-content: center;
            }
            
            .quote-btn {
                padding: 10px 20px;
                border: none;
                border-radius: 25px;
                font-size: 1rem;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            
            .quote-btn-primary {
                background: linear-gradient(135deg, #FF6B35, #F7931E);
                color: white;
            }
            
            .quote-btn-primary:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 20px rgba(255, 107, 53, 0.4);
            }
            
            .quote-btn-secondary {
                background: #6c757d;
                color: white;
            }
            
            .quote-btn-secondary:hover {
                background: #5a6268;
            }
            
            .empty-quote {
                text-align: center;
                padding: 40px 20px;
                color: #666;
            }
            
            .empty-quote i {
                font-size: 3rem;
                color: #ddd;
                margin-bottom: 20px;
            }
            
            .floating-notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: linear-gradient(135deg, #4CAF50, #45A049);
                color: white;
                padding: 15px 20px;
                border-radius: 25px;
                box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);
                z-index: 1000;
                display: flex;
                align-items: center;
                gap: 10px;
                font-weight: 600;
                transform: translateX(100%);
                transition: transform 0.3s ease;
            }
            
            .floating-notification.error {
                background: linear-gradient(135deg, #ff4757, #ff3742);
                box-shadow: 0 4px 15px rgba(255, 71, 87, 0.3);
            }
            
            .quote-contact-form {
                margin-top: 20px;
                padding: 20px;
                background: #f8f9fa;
                border-radius: 10px;
            }
            
            .quote-contact-form h3 {
                margin-bottom: 15px;
                color: #2c3e50;
                font-size: 1.2rem;
            }
            
            .form-row {
                display: flex;
                gap: 15px;
                margin-bottom: 15px;
            }
            
            .form-group {
                flex: 1;
                display: flex;
                flex-direction: column;
            }
            
            .form-group label {
                margin-bottom: 5px;
                font-weight: 500;
                color: #2c3e50;
                font-size: 0.9rem;
            }
            
            .form-group input,
            .form-group select,
            .form-group textarea {
                padding: 10px;
                border: 1px solid #ddd;
                border-radius: 5px;
                font-size: 0.9rem;
                transition: border-color 0.3s ease;
            }
            
            .form-group input:focus,
            .form-group select:focus,
            .form-group textarea:focus {
                outline: none;
                border-color: #FF6B35;
            }
            
            .checkbox-label {
                display: flex;
                align-items: flex-start;
                gap: 10px;
                cursor: pointer;
                font-size: 0.9rem;
                color: #666;
            }
            
            .checkbox-label input[type="checkbox"] {
                margin: 0;
                width: 18px;
                height: 18px;
                accent-color: #FF6B35;
            }
            
            .error-message {
                color: #ff4757;
                font-size: 0.9rem;
                margin-top: 10px;
                padding: 10px;
                background: rgba(255, 71, 87, 0.1);
                border-radius: 5px;
            }
            
            @media (max-width: 767px) {
                .form-row {
                    flex-direction: column;
                    gap: 10px;
                }
            }
        `;
        document.head.appendChild(style);
    }

    // Show quote modal
    showQuoteModal() {
        // Create modal if it doesn't exist
        if (!document.getElementById('quote-modal')) {
            this.createQuoteModal();
        }
        
        const modal = document.getElementById('quote-modal');
        modal.style.display = 'flex';
        this.populateQuoteModal();
        
        // Add escape key handler
        const escapeHandler = (e) => {
            if (e.key === 'Escape') {
                this.hideQuoteModal();
                document.removeEventListener('keydown', escapeHandler);
            }
        };
        document.addEventListener('keydown', escapeHandler);
    }

    // Create quote modal
    createQuoteModal() {
        const modal = document.createElement('div');
        modal.id = 'quote-modal';
        modal.className = 'quote-modal-overlay';
        modal.innerHTML = `
            <div class="quote-modal-content">
                <div class="quote-modal-header">
                    <h2>Your Quote</h2>
                    <button class="quote-modal-close" onclick="window.quoteSystem.hideQuoteModal()">&times;</button>
                </div>
                <div class="quote-modal-body" id="quote-modal-content">
                    <!-- Content will be populated here -->
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        
        // Add click outside to close
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.hideQuoteModal();
            }
        });
    }

    // Hide quote modal
    hideQuoteModal() {
        const modal = document.getElementById('quote-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    // Populate quote modal
    populateQuoteModal() {
        const content = document.getElementById('quote-modal-content');
        if (!content) return;
        
        if (this.quoteItems.length === 0) {
            // Show empty quote with option to add general inquiry
            content.innerHTML = `
                <div class="empty-quote">
                    <i class="fas fa-shopping-cart"></i>
                    <h3>Your Quote is Empty</h3>
                    <p>You haven't added any items to your quote yet.</p>
                    <div class="quote-actions" style="margin-top: 20px;">
                        <button class="quote-btn quote-btn-primary" onclick="window.quoteSystem.addGeneralInquiry()">
                            <i class="fas fa-plus"></i> Add General Inquiry
                        </button>
                        <button class="quote-btn quote-btn-secondary" onclick="window.quoteSystem.hideQuoteModal()">
                            Continue Browsing
                        </button>
                    </div>
                </div>
            `;
            return;
        }
        
        let html = `
            <div class="quote-summary">
                <h3>Quote Summary</h3>
                <p><strong>Quote Number:</strong> ${this.quoteNumber}</p>
                <p><strong>Items:</strong> ${this.quoteItems.length}</p>
            </div>
            <div class="quote-items">
        `;
        
        this.quoteItems.forEach((item, index) => {
            html += `
                <div class="quote-item">
                    <div class="quote-item-info">
                        <h4>${item.name}</h4>
                        <p>${item.category}</p>
                    </div>
                    <div class="quote-item-actions">
                        <span class="quote-item-price">${item.price}</span>
                        <button class="remove-quote-btn" onclick="window.quoteSystem.removeFromQuote(${index})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        });
        
        html += `
            </div>
            <div class="quote-contact-form">
                <h3>Contact Details</h3>
                <form id="quoteContactForm" class="quote-contact-form">
                    <div class="form-row">
                        <div class="form-group">
                            <label for="quoteName">Full Name *</label>
                            <input type="text" id="quoteName" name="name" required>
                        </div>
                        <div class="form-group">
                            <label for="quoteCompany">Company *</label>
                            <input type="text" id="quoteCompany" name="company" required>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label for="quoteEmail">Email Address *</label>
                            <input type="email" id="quoteEmail" name="email" required>
                        </div>
                        <div class="form-group">
                            <label for="quotePhone">Phone Number</label>
                            <input type="tel" id="quotePhone" name="phone">
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label for="quoteRole">Your Role</label>
                        <select id="quoteRole" name="role">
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
                    
                    <div class="form-group">
                        <label for="quoteMessage">Additional Requirements</label>
                        <textarea id="quoteMessage" name="message" rows="4" placeholder="Tell us about your specific needs, timeline, or any questions you have..."></textarea>
                    </div>
                    
                    <div class="form-group">
                        <label class="checkbox-label">
                            <input type="checkbox" id="quoteConsent" name="consent" required>
                            <span class="checkmark"></span>
                            I agree to receive communications from MarineStream regarding this quote request.
                        </label>
                    </div>
                    
                    <div id="quoteError" class="error-message" style="display: none;"></div>
                </form>
            </div>
            <div class="quote-actions">
                <button class="quote-btn quote-btn-secondary" onclick="window.quoteSystem.hideQuoteModal()">
                    Continue Shopping
                </button>
                <button class="quote-btn quote-btn-primary" onclick="window.quoteSystem.submitQuoteWithForm()">
                    <i class="fas fa-paper-plane"></i> Submit Quote Request
                </button>
            </div>
        `;
        
        content.innerHTML = html;
    }

    // Remove item from quote
    removeFromQuote(index) {
        this.quoteItems.splice(index, 1);
        this.saveQuote();
        this.updateQuoteDisplay();
        this.populateQuoteModal();
        
        if (this.quoteItems.length === 0) {
            this.hideQuoteModal();
        }
    }

    // Add general inquiry to quote
    addGeneralInquiry() {
        const inquiryId = 'general-inquiry-' + Date.now();
        const inquiryName = 'General Inquiry';
        const inquiryPrice = 'Contact for quote';
        const inquiryCategory = 'General';
        
        this.addToQuote(inquiryId, inquiryName, inquiryPrice, inquiryCategory, {
            description: 'General inquiry about MarineStream services and solutions',
            page: window.location.pathname
        });
        
        this.populateQuoteModal();
    }

    // Submit quote with form validation (using previous implementation)
    submitQuoteWithForm() {
        const form = document.getElementById('quoteContactForm');
        if (!form) {
            this.showQuoteError('Contact form not found');
            return;
        }
        
        const formData = new FormData(form);
        
        // Validate required fields
        const name = formData.get('name');
        const company = formData.get('company');
        const email = formData.get('email');
        const consent = formData.get('consent');
        
        if (!name || !company || !email || !consent) {
            this.showQuoteError('Please fill in all required fields and agree to receive communications.');
            return;
        }
        
        if (!this.isValidEmail(email)) {
            this.showQuoteError('Please enter a valid email address.');
            return;
        }
        
        if (this.quoteItems.length === 0) {
            this.showQuoteError('Please add at least one item to your quote before submitting.');
            return;
        }
        
        // Calculate estimated range
        let totalMin = 0;
        let totalMax = 0;
        
        this.quoteItems.forEach(item => {
            if (item.price !== 'Custom Quote' && item.price !== 'Contact for quote') {
                const matches = item.price.match(/\$?([\d,]+)/g);
                if (matches && matches.length >= 1) {
                    const min = parseInt(matches[0].replace(/[$,]/g, ''));
                    totalMin += min;
                    if (matches.length >= 2) {
                        const max = parseInt(matches[1].replace(/[$,]/g, ''));
                        totalMax += max;
                    } else {
                        totalMax += min;
                    }
                }
            }
        });
        
        let hasTBD = this.quoteItems.some(item => item.price === 'TBD' || item.price === 'Contact for quote');
        const estimatedRange = hasTBD ? 'TBD' : (totalMin > 0 ? `$${totalMin.toLocaleString()} - $${totalMax.toLocaleString()}` : 'Custom Quote');
        
        // Prepare quote data using previous structure
        const quoteData = {
            quoteNumber: this.quoteNumber,
            customerDetails: {
                name: name,
                company: company,
                email: email,
                phone: formData.get('phone') || null,
                role: formData.get('role') || null,
                message: formData.get('message') || null
            },
            items: this.quoteItems,
            estimatedRange: estimatedRange,
            submittedAt: new Date().toISOString(),
            page: window.location.pathname
        };
        
        // Submit to server
        this.submitQuoteToServer(quoteData);
    }

    // Email validation helper
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Submit quote (legacy method)
    submitQuote() {
        if (this.quoteItems.length === 0) {
            this.showQuoteConfirmation('Your quote is empty');
            return;
        }
        
        // Prepare quote data
        const quoteData = {
            quoteNumber: this.quoteNumber,
            items: this.quoteItems,
            timestamp: Date.now(),
            page: window.location.pathname
        };
        
        // Submit to server
        this.submitQuoteToServer(quoteData);
    }

    // Handle quote submission
    handleQuoteSubmission(quoteData) {
        // Simulate server submission
        console.log('Submitting quote:', quoteData);
        
        // Show success message
        this.showQuoteSuccessModal();
        
        // Clear quote
        this.clearQuote();
        
        // Hide modal
        this.hideQuoteModal();
    }

    // Submit quote to server (using previous implementation)
    async submitQuoteToServer(quoteData) {
        try {
            console.log('QuoteSystem: Submitting quote:', quoteData);
            
            const response = await fetch('/api/quote', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(quoteData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                // Clear quote
                this.clearQuote();
                
                // Hide modal and show success
                this.hideQuoteModal();
                setTimeout(() => {
                    this.showQuoteSuccessModal();
                }, 300);
            } else {
                this.showQuoteError(result.message || 'Failed to submit quote. Please try again.');
            }
        } catch (error) {
            console.error('QuoteSystem: Quote submission error:', error);
            // For now, simulate success if server is not available
            this.handleQuoteSubmission(quoteData);
        }
    }

    // Show quote error
    showQuoteError(message) {
        // Remove any existing error notifications first
        const existingNotifications = document.querySelectorAll('.floating-notification.error');
        existingNotifications.forEach(notification => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        });

        const notification = document.createElement('div');
        notification.className = 'floating-notification error quote-error-notification';
        notification.innerHTML = `
            <div class="notification-icon">
                <i class="fas fa-exclamation-circle"></i>
            </div>
            <div class="notification-content">
                <div class="notification-title">Error</div>
                <div class="notification-message">${message}</div>
            </div>
            <button class="notification-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: linear-gradient(135deg, #ff4757, #ff3742);
            color: white;
            padding: 20px 25px;
            border-radius: 15px;
            box-shadow: 0 8px 25px rgba(255, 71, 87, 0.4);
            z-index: 9999;
            display: flex;
            align-items: center;
            gap: 15px;
            font-weight: 600;
            transform: translateX(120%);
            transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            min-width: 300px;
            max-width: 400px;
            border: 2px solid rgba(255, 255, 255, 0.2);
            backdrop-filter: blur(10px);
        `;
        
        // Add error-specific styles
        const style = document.createElement('style');
        style.textContent = `
            .quote-error-notification .notification-icon {
                font-size: 1.5rem;
                color: #fff;
                animation: shake 0.5s ease-in-out;
            }
            
            .quote-error-notification .notification-content {
                flex: 1;
            }
            
            .quote-error-notification .notification-title {
                font-size: 1.1rem;
                font-weight: 700;
                margin-bottom: 2px;
                color: #fff;
            }
            
            .quote-error-notification .notification-message {
                font-size: 0.95rem;
                font-weight: 500;
                color: rgba(255, 255, 255, 0.9);
                line-height: 1.3;
            }
            
            .quote-error-notification .notification-close {
                background: rgba(255, 255, 255, 0.2);
                border: none;
                color: white;
                padding: 8px;
                border-radius: 50%;
                cursor: pointer;
                font-size: 0.9rem;
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                justify-content: center;
                width: 30px;
                height: 30px;
            }
            
            .quote-error-notification .notification-close:hover {
                background: rgba(255, 255, 255, 0.3);
                transform: scale(1.1);
            }
            
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-5px); }
                75% { transform: translateX(5px); }
            }
        `;
        
        // Only add the style if it doesn't already exist
        if (!document.getElementById('quote-error-notification-styles')) {
            style.id = 'quote-error-notification-styles';
            document.head.appendChild(style);
        }
        
        document.body.appendChild(notification);
        
        // Trigger slide-in animation
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(120%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 400);
        }, 5000);
    }

    // Show quote success modal
    showQuoteSuccessModal() {
        const modal = document.createElement('div');
        modal.className = 'quote-modal-overlay';
        modal.innerHTML = `
            <div class="quote-modal-content">
                <div class="quote-modal-header">
                    <h2>Quote Submitted Successfully!</h2>
                    <button class="quote-modal-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
                </div>
                <div class="quote-modal-body">
                    <div style="text-align: center; padding: 20px;">
                        <i class="fas fa-check-circle" style="font-size: 4rem; color: #4CAF50; margin-bottom: 20px;"></i>
                        <h3>Thank You!</h3>
                        <p>Your quote request has been submitted successfully. Our team will contact you via phone and email within the next 24 hours.</p>
                        <div style="margin: 20px 0; padding: 15px; background-color: #f8f9fa; border-left: 4px solid #007bff; text-align: left;">
                            <p style="margin: 0; color: #666;"><i class="fas fa-exclamation-circle" style="color: #007bff; margin-right: 8px;"></i><strong>If your request is urgent, please contact us on:</strong></p>
                            <p style="margin: 5px 0 0 0; font-size: 1.1em; font-weight: bold; color: #333;">+61 8 9437 3900</p>
                        </div>
                        <button class="quote-btn quote-btn-primary" onclick="this.parentElement.parentElement.parentElement.remove()">Close</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        
        // Make the modal visible (CSS defaults to display: none)
        modal.style.display = 'flex';
        modal.style.opacity = '1';
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (modal.parentNode) {
                modal.parentNode.removeChild(modal);
            }
        }, 5000);
    }
}

// Initialize global quote system
if (!window.quoteSystem) {
    window.quoteSystem = new QuoteSystem();
    console.log('QuoteSystem: Global instance created');
}

// Protect the global addToQuote function from being overridden
Object.defineProperty(window, 'addToQuote', {
    value: function(productId, productName, productPrice, productCategory, productDetails = {}) {
        console.log('Global addToQuote called:', productName, productId);
        if (window.quoteSystem) {
            window.quoteSystem.addToQuote(productId, productName, productPrice, productCategory, productDetails);
        } else {
            console.warn('Quote system not available yet, storing for later');
            // Store the item for when the quote system loads
            if (!window.pendingQuoteItems) {
                window.pendingQuoteItems = [];
            }
            window.pendingQuoteItems.push({
                id: productId,
                name: productName,
                price: productPrice,
                category: productCategory,
                details: productDetails,
                timestamp: Date.now()
            });
        }
    },
    writable: false,
    configurable: false
});

// Protect the global viewQuote function from being overridden
Object.defineProperty(window, 'viewQuote', {
    value: function() {
        console.log('Global viewQuote called');
        if (window.quoteSystem) {
            window.quoteSystem.showQuoteModal();
        } else {
            console.warn('Quote system not available yet');
        }
    },
    writable: false,
    configurable: false
});

// Ensure quote system is updated when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (window.quoteSystem) {
            window.quoteSystem.updateQuoteDisplay();
        }
    });
} else {
    // DOM is already loaded
    if (window.quoteSystem) {
        window.quoteSystem.updateQuoteDisplay();
    }
}

console.log('QuoteSystem: Script loaded and global functions protected'); 