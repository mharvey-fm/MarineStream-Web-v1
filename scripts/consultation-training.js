// Consultation & Training page functionality
// Modal functionality removed - now using dedicated pages

// Loading screen management
function hideLoadingScreen() {
    console.log('Consultation Training: Hiding loading screen...');
    const loading = document.getElementById('loading');
    if (loading) {
        // Add hidden class to ensure it's hidden
        loading.classList.add('hidden');
        // Also set inline styles as backup
        loading.style.display = 'none';
        loading.style.opacity = '0';
        loading.style.visibility = 'hidden';
        loading.style.pointerEvents = 'none';
        console.log('Consultation Training: Loading screen hidden');
    } else {
        console.error('Consultation Training: Loading element not found!');
    }
}

// Navigation functions for Learn More buttons (now redirect to dedicated pages)
function showROVTrainingDetails() {
    window.location.href = '/core-pages/rov-training.html';
}

function showBiofoulingDetails() {
    window.location.href = '/core-pages/biofouling-management.html';
}

function showUnderwaterSustainmentDetails() {
    window.location.href = '/core-pages/underwater-sustainment.html';
}

// Show quote confirmation
function showQuoteConfirmation(productName) {
    // Create floating notification
    const notification = document.createElement('div');
    notification.className = 'floating-notification';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${productName} added to quote</span>
    `;
    
    // Style the notification
    notification.style.cssText = `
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
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Show quote error
function showQuoteError(message) {
    const notification = document.createElement('div');
    notification.className = 'floating-notification error';
    notification.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #ff4757, #ff3742);
        color: white;
        padding: 15px 20px;
        border-radius: 25px;
        box-shadow: 0 4px 15px rgba(255, 71, 87, 0.3);
        z-index: 1000;
        display: flex;
        align-items: center;
        gap: 10px;
        font-weight: 600;
        transform: translateX(100%);
        transition: transform 0.3s ease;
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
    }, 5000);
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Consultation Training: DOM loaded, initializing...');
    
    // Hide loading screen immediately
    hideLoadingScreen();
    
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
    
    console.log('Consultation Training: Initialization complete');
});