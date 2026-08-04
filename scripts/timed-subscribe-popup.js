/**
 * Timed Subscribe Popup Component
 * Shows the subscribe modal after a specified delay, with cooldown functionality
 */

class TimedSubscribePopup {
    constructor(options = {}) {
        this.delay = options.delay || 10000; // Default 10 seconds
        this.cooldownPeriod = options.cooldownPeriod || (24 * 60 * 60 * 1000); // Default 24 hours
        this.storageKey = options.storageKey || 'subscribeModalLastShown';
        this.enabled = options.enabled !== false; // Default enabled unless explicitly disabled
        this.timerId = null;
        this.pageLoadTime = Date.now();
    }

    /**
     * Initialize the timed popup
     */
    init() {
        if (!this.enabled) {
            console.log('TimedSubscribePopup: Disabled, not initializing');
            return;
        }

        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupTimer());
        } else {
            this.setupTimer();
        }
    }

    /**
     * Set up the timer to show the popup
     */
    setupTimer() {
        // Check if user has seen the popup recently
        if (!this.shouldShowPopup()) {
            console.log('TimedSubscribePopup: Cooldown period active, not showing popup');
            return;
        }

        // Set timer
        this.timerId = setTimeout(() => {
            this.showPopup();
        }, this.delay);

        console.log(`TimedSubscribePopup: Timer set for ${this.delay}ms`);
    }

    /**
     * Check if popup should be shown based on cooldown
     */
    shouldShowPopup() {
        const lastShown = localStorage.getItem(this.storageKey);
        if (!lastShown) {
            return true;
        }

        const now = Date.now();
        const timeSinceLastShown = now - parseInt(lastShown);
        return timeSinceLastShown > this.cooldownPeriod;
    }

    /**
     * Show the subscribe popup if conditions are met
     */
    showPopup() {
        // Check if modal exists and isn't already visible
        const modal = document.getElementById('subscribe-modal');
        if (!modal) {
            console.warn('TimedSubscribePopup: Subscribe modal not found');
            return;
        }

        if (modal.classList.contains('active')) {
            console.log('TimedSubscribePopup: Modal already visible, not showing');
            return;
        }

        // Check if showSubscribeModal function is available
        if (typeof window.showSubscribeModal !== 'function') {
            console.warn('TimedSubscribePopup: showSubscribeModal function not available');
            return;
        }

        // Show the modal
        window.showSubscribeModal();
        
        // Set timestamp to prevent showing again during cooldown
        localStorage.setItem(this.storageKey, this.pageLoadTime.toString());
        
        console.log('TimedSubscribePopup: Popup shown successfully');
    }

    /**
     * Cancel the timer (useful if user interacts with page in a way that should prevent popup)
     */
    cancel() {
        if (this.timerId) {
            clearTimeout(this.timerId);
            this.timerId = null;
            console.log('TimedSubscribePopup: Timer cancelled');
        }
    }

    /**
     * Reset the cooldown (useful for testing)
     */
    resetCooldown() {
        localStorage.removeItem(this.storageKey);
        console.log('TimedSubscribePopup: Cooldown reset');
    }

    /**
     * Get time remaining in cooldown period
     */
    getCooldownTimeRemaining() {
        const lastShown = localStorage.getItem(this.storageKey);
        if (!lastShown) {
            return 0;
        }

        const now = Date.now();
        const timeSinceLastShown = now - parseInt(lastShown);
        const remaining = Math.max(0, this.cooldownPeriod - timeSinceLastShown);
        
        return remaining;
    }

    /**
     * Static method to create and initialize a timed popup with default settings
     */
    static create(options = {}) {
        const popup = new TimedSubscribePopup(options);
        popup.init();
        return popup;
    }
}

// Auto-initialize with default settings if enabled
// Can be disabled by setting window.DISABLE_TIMED_POPUP = true before this script loads
if (typeof window !== 'undefined' && !window.DISABLE_TIMED_POPUP) {
    // Create instance when DOM is ready
    document.addEventListener('DOMContentLoaded', () => {
        if (!window.timedSubscribePopup) {
            window.timedSubscribePopup = TimedSubscribePopup.create();
        }
    });
}

// Export for manual initialization
if (typeof window !== 'undefined') {
    window.TimedSubscribePopup = TimedSubscribePopup;
}

// Export for Node.js if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TimedSubscribePopup;
}
