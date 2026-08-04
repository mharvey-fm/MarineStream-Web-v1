// Generate unique quote number
function generateQuoteNumber() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `MS-${year}${month}${day}-${random}`;
}



// Note: addToQuote is now handled by quote-system.js to ensure consistency across all pages

// Show quote confirmation (UI removed; logic preserved for add-to-quote flow)
function showQuoteConfirmation(productName) {
    // Confirmation modal UI removed - quote logic still runs via quote-system.js
    if (typeof productName !== 'undefined') {
        // Keep any side-effect logic here if needed
    }
}

// Close quote confirmation
function closeQuoteConfirmation() {
    const modal = document.querySelector('.quote-confirmation-modal');
    if (modal) {
        modal.remove();
    }
}

// Show floating notification (UI removed; logic preserved)
function showFloatingNotification(productName) {
    // Floating notification UI removed
}

// Update quote display
function updateQuoteDisplay() {
    // This function is now handled by the global quote-system.js
    // The quote display is managed centrally through the navigation
    console.log('Quote display update called - handled by global quote system');
}

// View quote
function viewQuote() {
    closeQuoteConfirmation();
    showQuoteReviewModal();
}

function handleContactDirectly() {
    console.log('handleContactDirectly called');
    // Open the contact modal instead of adding to quote
    if (window.contactSystem) {
        console.log('Using window.contactSystem');
        window.contactSystem.openContactModal();
    } else if (window.openContactModal) {
        console.log('Using window.openContactModal');
        window.openContactModal();
    } else {
        console.warn('Contact system not available yet');
        // Fallback - show a simple alert
        alert('Contact system loading... Please try again in a moment or call us directly at +61 8 9437 3900');
    }
}

// Ensure the function is globally available
window.handleContactDirectly = handleContactDirectly;

// Function to set up contact button event listener
function setupContactButton() {
    console.log('Sales.js: Setting up contact button event listener');
    
    const contactBtn = document.getElementById('contactDirectlyBtn');
    if (contactBtn) {
        console.log('Sales.js: Contact button found, adding event listener');
        contactBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Sales.js: Contact button clicked');
            handleContactDirectly();
        });
        return true;
    } else {
        console.warn('Sales.js: Contact button not found');
        return false;
    }
}

// Try to set up immediately if DOM is already loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupContactButton);
} else {
    // DOM is already loaded
    setupContactButton();
}

// Also try after a short delay in case of timing issues
setTimeout(setupContactButton, 100);

// Show quote review modal
function showQuoteReviewModal() {
    const modal = document.getElementById('quoteReviewModal');
    if (modal) {
        populateQuoteReview();
        modal.style.display = 'flex';
        modal.classList.add('active');
        document.body.classList.add('modal-open');
        
        // Add click handler to close when clicking outside
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                hideQuoteReviewModal();
            }
        });
        
        // Add escape key handler
        const escapeHandler = function(e) {
            if (e.key === 'Escape') {
                hideQuoteReviewModal();
                document.removeEventListener('keydown', escapeHandler);
            }
        };
        document.addEventListener('keydown', escapeHandler);
        
        setTimeout(() => {
            modal.style.opacity = '1';
        }, 10);
    }
}

// Hide quote review modal
function hideQuoteReviewModal() {
    console.log('hideQuoteReviewModal called');
    const modal = document.getElementById('quoteReviewModal');
    console.log('Modal element:', modal);
    
    if (modal) {
        console.log('Hiding modal...');
        
        // Force immediate hide for better responsiveness
        modal.style.opacity = '0';
        modal.style.pointerEvents = 'none';
        modal.classList.remove('active');
        document.body.classList.remove('modal-open');
        
        // Hide after transition
        setTimeout(() => {
            modal.style.display = 'none';
            modal.style.pointerEvents = 'auto';
            console.log('Modal hidden');
        }, 300);
    } else {
        console.error('Modal not found!');
    }
}

// Populate quote review
function populateQuoteReview() {
    // This function is now handled by the global quote-system.js
    console.log('Quote review population called - handled by global quote system');
}

// Remove item from quote
function removeFromQuote(index) {
    // This function is now handled by the global quote-system.js
    console.log('Remove from quote called - handled by global quote system');
}

// Submit quote
function submitQuote() {
    const form = document.getElementById('quoteSubmissionForm');
    const formData = new FormData(form);
    
    // Validate required fields
    const name = formData.get('name');
    const company = formData.get('company');
    const email = formData.get('email');
    const consent = formData.get('consent');
    
    if (!name || !company || !email || !consent) {
        showQuoteError('Please fill in all required fields and agree to receive communications.');
        return;
    }
    
    if (!isValidEmail(email)) {
        showQuoteError('Please enter a valid email address.');
        return;
    }
    
    if (quoteState.items.length === 0) {
        showQuoteError('Please add at least one item to your quote before submitting.');
        return;
    }
    
    // Calculate estimated range
    let totalMin = 0;
    let totalMax = 0;
    
    quoteState.items.forEach(item => {
        if (item.price !== 'Custom Quote') {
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
    
    let hasTBD = quoteState.items.some(item => item.price === 'TBD');
    const estimatedRange = hasTBD ? 'TBD' : (totalMin > 0 ? `$${totalMin.toLocaleString()} - $${totalMax.toLocaleString()}` : 'Custom Quote');
    
    // Prepare quote data
    const quoteData = {
        quoteNumber: quoteState.quoteNumber,
        customerDetails: {
            name: name,
            company: company,
            email: email,
            phone: formData.get('phone') || null,
            role: formData.get('role') || null,
            message: formData.get('message') || null
        },
        items: quoteState.items,
        estimatedRange: estimatedRange,
        submittedAt: new Date().toISOString()
    };
    
    // Submit to server
    submitQuoteToServer(quoteData);
}

// Submit quote to server
async function submitQuoteToServer(quoteData) {
    try {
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
            quoteState.items = [];
            quoteState.quoteNumber = generateQuoteNumber();
            updateQuoteDisplay();
            
            // Hide review modal and show success
            hideQuoteReviewModal();
            setTimeout(() => {
                showQuoteSuccessModal();
            }, 300);
        } else {
            showQuoteError(result.message || 'Failed to submit quote. Please try again.');
        }
    } catch (error) {
        console.error('Quote submission error:', error);
        showQuoteError('Network error. Please check your connection and try again.');
    }
}

// Show quote error
function showQuoteError(message) {
    const errorDiv = document.getElementById('quoteError');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 5000);
    }
}

// Show quote success modal
function showQuoteSuccessModal() {
    const modal = document.getElementById('quoteSuccessModal');
    if (modal) {
        modal.style.display = 'flex';
        modal.classList.add('active');
        document.body.classList.add('modal-open');
        
        setTimeout(() => {
            modal.style.opacity = '1';
        }, 10);
    }
}

// Hide quote success modal
function hideQuoteSuccessModal() {
    const modal = document.getElementById('quoteSuccessModal');
    if (modal) {
        modal.style.opacity = '0';
        modal.classList.remove('active');
        document.body.classList.remove('modal-open');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }
}

// Update progress bar
function updateProgress() {
    // Progress bar removed for simplified UI
    console.log('Progress update:', journeyState.currentStep, journeyState.totalSteps);
}

// Product/Service Templates
const productTemplates = {
    rov: {
        title: "ROV Systems",
        models: [
            {
                id: 'revolution',
                name: 'Revolution ROV',
                tagline: 'The Ultimate Inspection Platform',
                features: ['6 Thrusters', '305m Depth Rating', '260° Rotating Camera'],
                price: 'Starting from: $75,000',
                packages: [
                    { name: 'Smart Package', desc: '4K camera, modular tooling', price: '$95,000' },
                    { name: 'Expert Package', desc: 'Tilting tool platform, grabber', price: '$110,000' },
                    { name: 'Recon Package', desc: 'Positioning system, advanced sonar', price: '$120,000' }
                ]
            },
            {
                id: 'pivot',
                name: 'Pivot ROV',
                tagline: 'Versatile Mid-Range Solution',
                features: ['6 Thrusters', '305m Depth Rating', '270° Camera Rotation'],
                price: 'Starting from: $33,000',
                packages: [
                    { name: 'Smart Package', desc: '4K camera, stability control', price: '$65,000' },
                    { name: 'Expert Package', desc: 'Tilting platform, spare batteries', price: '$75,000' },
                    { name: 'NAV Package', desc: 'USBL integration, mapping', price: '$85,000' }
                ]
            },
            {
                id: 'photon',
                name: 'Photon ROV',
                tagline: 'Compact Inspection Unit',
                features: ['6 Thrusters', '120m Depth Rating', 'Ultra-Portable'],
                price: 'Starting from: $25,000',
                packages: [
                    { name: 'Base Package', desc: '4K camera, basic tooling', price: '$45,000' },
                    { name: 'Pro Package', desc: 'Extended tether, accessories', price: '$55,000' },
                    { name: 'Complete Package', desc: 'All accessories included', price: '$65,000' }
                ]
            }
        ]
    },

};

// Show Details Modal
// Remove modal functions
// Handled by script.js

// Missing function: showComparison
function showComparison() {
    showROVComparison();
}

// Product Details Functions - Now redirect to standalone pages
function showProductDetails(productId) {
    // Redirect to appropriate standalone page based on product type
    if (productId === 'rov' || productId === 'crawler' || productId === 'helmets' || 
        productId === 'filters' || productId === 'software' || productId === 'handtools') {
        window.location.href = './equipment-products.html';
    } else if (productId === 'rov-maintenance' || productId === 'crawler-maintenance' || 
               productId === 'diving-maintenance') {
        window.location.href = './servicing-maintenance.html';
    } else if (productId === 'other') {
        window.location.href = './consultation-training.html';
    }
}
        
        // Create tabbed interface for filtration systems
        const filterTabs = [
            {
                title: 'Water Treatment',
                icon: 'fas fa-filter',
                content: createFiltersTabContent()
            }
        ];
        
        const tabSystem = createTabSystem(filterTabs, 0);
        
        content = `
            <div class="content-section filters-systems-section">
                <div class="filters-intro">
                    <h3>Environmental Compliance Solutions</h3>
                    <p>Advanced filtration and water treatment systems for marine operations. Our comprehensive range of filtration solutions ensures regulatory compliance and environmental protection in challenging maritime environments.</p>
                </div>
                <div class="filters-tab-container">
                    ${tabSystem.outerHTML}
                </div>
            </div>
        `;
        
        // Start auto-scroll for filters carousel
        setTimeout(() => {
            startFiltersAutoScroll('water-treatment');
        }, 1000);
        
    } else if (productId === 'software') {
        modalTitle.textContent = 'Software Platform';
        
        // Create tabbed interface for software systems
        const softwareTabs = [
            {
                title: 'Digital Management',
                icon: 'fas fa-laptop',
                content: createSoftwareTabContent()
            }
        ];
        
        const tabSystem = createTabSystem(softwareTabs, 0);
        
        content = `
            <div class="content-section software-systems-section">
                <div class="software-intro">
                    <h3>Digital Management Solutions</h3>
                    <p>Comprehensive software platforms for marine operations management and compliance tracking. Our digital solutions provide real-time monitoring and regulatory compliance for modern maritime operations.</p>
                </div>
                <div class="software-tab-container">
                    ${tabSystem.outerHTML}
                </div>
            </div>
        `;
        
        // Start auto-scroll for software carousel
        setTimeout(() => {
            startSoftwareAutoScroll('digital-management');
        }, 1000);
        
    } else if (productId === 'handtools') {
        modalTitle.textContent = 'Hand Tools';
        
        // Create tabbed interface for hand tools
        const handToolsTabs = [
            {
                title: 'Specialized Tools',
                icon: 'fas fa-tools',
                content: createHandToolsTabContent()
            }
        ];
        
        const tabSystem = createTabSystem(handToolsTabs, 0);
        
        content = `
            <div class="content-section handtools-systems-section">
                <div class="handtools-intro">
                    <h3>Professional Marine Hand Tools</h3>
                    <p>Specialized hand tools and equipment for marine inspection, cleaning, and maintenance operations. Our comprehensive tool range is designed for demanding marine environments and professional applications.</p>
                </div>
                <div class="handtools-tab-container">
                    ${tabSystem.outerHTML}
                </div>
            </div>
        `;
        
        // Start auto-scroll for hand tools carousel
        setTimeout(() => {
            startHandToolsAutoScroll('specialized-tools');
        }, 1000);
        
    } else if (productId === 'product') {
        modalTitle.textContent = 'Equipment & Products';
        content = `
            <div class="content-section">
                <div class="products-hero">
                    <h2>Professional Marine Equipment</h2>
                    <p class="hero-description">Advanced technology solutions for maritime operations, including ROVs, cleaning systems, and specialised equipment designed for the modern marine industry.</p>
                </div>
                
                <div class="products-grid">
                    <!-- ROV Systems -->
                    <div class="product-card">
                        <div class="product-image">
                            <div class="rov-product-carousel" data-carousel="rov-systems">
                                <div class="carousel-container">
                                    <div class="carousel-slide active" data-slide="0">
                                        <img src="./assets/rov/Revolution1.png" alt="Revolution ROV" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="1">
                                        <img src="./assets/rov/Pivot1.png" alt="Pivot ROV" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="2">
                                        <img src="./assets/rov/Photon1.png" alt="Photon ROV" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="3">
                                        <img src="./assets/rov/dtg31.png" alt="DTG3 ROV" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="4">
                                        <img src="./assets/rov/Revolution2.png" alt="Revolution ROV" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="5">
                                        <img src="./assets/rov/Pivot2.png" alt="Pivot ROV" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="6">
                                        <img src="./assets/rov/Photon2.png" alt="Photon ROV" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="7">
                                        <img src="./assets/rov/dtg32.png" alt="DTG3 ROV" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="8">
                                        <img src="./assets/rov/Revolution3.png" alt="Revolution ROV" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="9">
                                        <img src="./assets/rov/Pivot3.png" alt="Pivot ROV" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="10">
                                        <img src="./assets/rov/Photon3.png" alt="Photon ROV" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="11">
                                        <img src="./assets/rov/dtg33.png" alt="DTG3 ROV" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="12">
                                        <img src="./assets/rov/Revolution4.png" alt="Revolution ROV" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="13">
                                        <img src="./assets/rov/Pivot4.png" alt="Pivot ROV" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="14">
                                        <img src="./assets/rov/Photon4.png" alt="Photon ROV" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="15">
                                        <img src="./assets/rov/dtg34.png" alt="DTG3 ROV" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="16">
                                        <img src="./assets/rov/Pivot5.png" alt="Pivot ROV" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                </div>
                                <div class="carousel-auto-scroll-indicator">
                                    <i class="fas fa-play"></i> Auto
                                </div>
                            </div>
                        </div>
                        <div class="product-content">
                            <h3>ROV Systems</h3>
                            <p class="product-description">Professional remotely operated vehicles for underwater inspection and maintenance operations. Our ROV systems provide unmatched precision and reliability in challenging marine environments.</p>
                            <div class="product-features">
                                <span class="feature-tag">Revolution ROV</span>
                                <span class="feature-tag">Pivot ROV</span>
                                <span class="feature-tag">Photon ROV</span>
                                <span class="feature-tag">DTG3 ROV</span>
                            </div>
                            <div class="product-price">
                                <span class="price-range">Starting from: $16,000</span>
                            </div>
                            <button class="product-learn-more" onclick="window.location.href='./equipment-products.html'">
                                Learn More <i class="fas fa-arrow-right"></i>
                            </button>
                        </div>
                    </div>
                    
                    <!-- Crawler Systems -->
                    <div class="product-card">
                        <div class="product-image">
                            <div class="crawler-product-carousel" data-carousel="crawler-systems">
                                <div class="carousel-container">
                                    <div class="carousel-slide active" data-slide="0">
                                        <img src="./assets/crawler/cliin1.png" alt="Crawler System 1" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-spider"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="1">
                                        <img src="./assets/crawler/cliin2.png" alt="Crawler System 2" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-spider"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="2">
                                        <img src="./assets/crawler/cliin3.png" alt="Crawler System 3" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-spider"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="3">
                                        <img src="./assets/crawler/cliin4.png" alt="Crawler System 4" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-spider"></i>
                                        </div>
                                    </div>
                                </div>
                                <div class="carousel-auto-scroll-indicator">
                                    <i class="fas fa-play"></i> Auto
                                </div>
                            </div>
                        </div>
                        <div class="product-content">
                            <h3>Crawler Systems</h3>
                            <p class="product-description">Advanced hull cleaning robots and automated maintenance systems. Our crawler technology revolutionizes underwater cleaning operations with magnetic propulsion and precision control.</p>
                            <div class="product-features">
                                <span class="feature-tag">ClinCrawler</span>
                                <span class="feature-tag">VacMax Crawler</span>
                                <span class="feature-tag">Magnetic Systems</span>
                            </div>
                            <div class="product-price">
                                <span class="price-range">Starting from: Starting from $300,000</span>
                            </div>
                            <button class="product-learn-more" onclick="window.location.href='./equipment-products.html'">
                                Learn More <i class="fas fa-arrow-right"></i>
                            </button>
                        </div>
                    </div>
                    
                    <!-- Diving Equipment -->
                    <div class="product-card">
                        <div class="product-image">
                            <div class="diving-product-carousel" data-carousel="diving-systems">
                                <div class="carousel-container">
                                    <div class="carousel-slide active" data-slide="0">
                                        <img src="./assets/Dive/KirbyMorganDiamond.jpg" alt="Kirby Morgan Diamond" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-hard-hat"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="1">
                                        <img src="./assets/Dive/KirbyMorgan97.jpg" alt="Kirby Morgan 97" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-hard-hat"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="2">
                                        <img src="./assets/Dive/SuperLite17B.jpg" alt="SuperLite 17B" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-hard-hat"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="3">
                                        <img src="./assets/Dive/SuperLite27.jpg" alt="SuperLite 27" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-hard-hat"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="4">
                                        <img src="./assets/Dive/KirbyMorgan37.jpg" alt="Kirby Morgan 37" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-hard-hat"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="5">
                                        <img src="./assets/Dive/KirbyMorgan37SS.jpg" alt="Kirby Morgan 37SS" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-hard-hat"></i>
                                        </div>
                                    </div>
                                </div>
                                <div class="carousel-auto-scroll-indicator">
                                    <i class="fas fa-play"></i> Auto
                                </div>
                            </div>
                        </div>
                        <div class="product-content">
                            <h3>Diving Equipment</h3>
                            <p class="product-description">Professional diving gear and safety systems for commercial diving operations. Complete safety packages designed for the most demanding underwater environments.</p>
                            <div class="product-features">
                                <span class="feature-tag">Commercial Helmets</span>
                                <span class="feature-tag">Safety Equipment</span>
                                <span class="feature-tag">Communication Systems</span>
                            </div>
                            <div class="product-price">
                                <span class="price-range">$15,000 - $25,000</span>
                            </div>
                            <button class="product-learn-more" onclick="window.location.href='./equipment-products.html'">
                                Learn More <i class="fas fa-arrow-right"></i>
                            </button>
                        </div>
                    </div>
                    
                    <!-- Filtration Systems -->
                    <div class="product-card">
                        <div class="product-image">
                            <div class="filters-product-carousel" data-carousel="filters-systems">
                                <div class="carousel-container">
                                    <div class="carousel-slide active" data-slide="0">
                                        <img src="./assets/filterUnit.jpg" alt="Water Treatment System" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-filter"></i>
                                        </div>
                                    </div>
                                </div>
                                <div class="carousel-auto-scroll-indicator">
                                    <i class="fas fa-play"></i> Auto
                                </div>
                            </div>
                        </div>
                        <div class="product-content">
                            <h3>Filtration Systems</h3>
                            <p class="product-description">Environmental compliance and water treatment solutions for marine operations. Advanced filtration technology ensures regulatory compliance and environmental protection.</p>
                            <div class="product-features">
                                <span class="feature-tag">10μ Filtration</span>
                                <span class="feature-tag">UV Treatment</span>
                                <span class="feature-tag">Waste Processing</span>
                            </div>
                            <div class="product-price">
                                <span class="price-range">$500,000 +</span>
                            </div>
                            <button class="product-learn-more" onclick="window.location.href='./equipment-products.html'">
                                Learn More <i class="fas fa-arrow-right"></i>
                            </button>
                        </div>
                    </div>
                    
                    <!-- Software Platform -->
                    <div class="product-card">
                        <div class="product-image">
                            <div class="software-product-carousel" data-carousel="software-systems">
                                <div class="carousel-container">
                                    <div class="carousel-slide active" data-slide="0">
                                        <img src="./assets/software/marinestreamMock1.png" alt="MarineStream Platform" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-laptop"></i>
                                        </div>
                                    </div>
                                </div>
                                <div class="carousel-auto-scroll-indicator">
                                    <i class="fas fa-play"></i> Auto
                                </div>
                            </div>
                        </div>
                        <div class="product-content">
                            <h3>Software Platform</h3>
                            <p class="product-description">Digital management and compliance tracking systems for marine operations. Comprehensive software solutions for biofouling management and regulatory compliance.</p>
                            <div class="product-features">
                                <span class="feature-tag">Compliance Tracking</span>
                                <span class="feature-tag">Digital Records</span>
                                <span class="feature-tag">Real-time Monitoring</span>
                            </div>
                            <div class="product-price">
                                <span class="price-range">Contact for Pricing</span>
                            </div>
                            <button class="product-learn-more" onclick="window.location.href='./equipment-products.html'">
                                Learn More <i class="fas fa-arrow-right"></i>
                            </button>
                        </div>
                    </div>
                    
                    <!-- Hand Tools -->
                    <div class="product-card">
                        <div class="product-image">
                            <div class="handtools-product-carousel" data-carousel="handtools-systems">
                                <div class="carousel-container">
                                    <div class="carousel-slide active" data-slide="0">
                                        <img src="./assets/handTools/NylonPushTool.jpg" alt="Nylon Push Tool" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-tools"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="1">
                                        <img src="./assets/handTools/NylonPullTool.jpg" alt="Nylon Pull Tool" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-tools"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="2">
                                        <img src="./assets/handTools/PuPullTool.jpg" alt="PU Pull Tool" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-tools"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="3">
                                        <img src="./assets/handTools/PuPushTool.jpg" alt="PU Push Tool" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-tools"></i>
                                        </div>
                                    </div>
                                </div>
                                <div class="carousel-auto-scroll-indicator">
                                    <i class="fas fa-play"></i> Auto
                                </div>
                            </div>
                        </div>
                        <div class="product-content">
                            <h3>Hand Tools</h3>
                            <p class="product-description">Professional marine hand tools and specialised equipment for inspection, cleaning, and maintenance operations. Complete tool sets designed for demanding marine environments.</p>
                            <div class="product-features">
                                <span class="feature-tag">Specialized Cleaning Tools</span>
                                <span class="feature-tag">Inspection Equipment</span>
                                <span class="feature-tag">Maintenance Tools</span>
                            </div>
                            <div class="product-price">
                                <span class="price-range">Starting from $300</span>
                            </div>
                            <button class="product-learn-more" onclick="window.location.href='./equipment-products.html'">
                                Learn More <i class="fas fa-arrow-right"></i>
                            </button>
                        </div>
                    </div>
                </div>
                

            </div>
        `;
        
        // Initialize carousels after modal content is rendered
        setTimeout(() => {
            // Start auto-scroll for ROV Systems carousel
            startProductAutoScroll('rov-systems');
        }, 500);
        
        setTimeout(() => {
            // Start auto-scroll for Crawler Systems carousel
            startProductAutoScroll('crawler-systems');
        }, 600);
        
        setTimeout(() => {
            // Start auto-scroll for Diving Systems carousel
            startProductAutoScroll('diving-systems');
        }, 700);
        
        setTimeout(() => {
            // Start auto-scroll for Filters Systems carousel
            startProductAutoScroll('filters-systems');
        }, 800);
        
        setTimeout(() => {
            // Start auto-scroll for Software Systems carousel
            startProductAutoScroll('software-systems');
        }, 900);
        
        setTimeout(() => {
            // Start auto-scroll for Hand Tools Systems carousel
            startProductAutoScroll('handtools-systems');
        }, 1000);
        
    } else if (productId === 'maintenance') {
        modalTitle.textContent = 'Servicing & Maintenance';
        content = `
            <div class="content-section">
                <div class="products-hero">
                    <h2>Professional Maintenance Services</h2>
                    <p class="hero-description">Comprehensive maintenance and servicing solutions to keep your marine equipment operating at peak performance. Select the equipment you need serviced or repaired.</p>
                </div>
                
                <div class="products-grid">
                    <!-- ROV Systems -->
                    <div class="product-card">
                        <div class="product-image">
                            <div class="rov-product-carousel" data-carousel="rov-maintenance-systems">
                                <div class="carousel-container">
                                    <div class="carousel-slide active" data-slide="0">
                                        <img src="./assets/servicing/dtService1.jpg" alt="ROV Systems Maintenance" onerror="console.log('Image failed to load:', this.src); this.style.display='none'; this.nextElementSibling.style.display='flex';" onload="console.log('Image loaded successfully:', this.src);">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="1">
                                        <img src="./assets/servicing/dtService2.jpg" alt="ROV Systems Maintenance" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-robot"></i>
                                        </div>
                                    </div>
                                </div>
                                <div class="carousel-auto-scroll-indicator">
                                    <i class="fas fa-play"></i> Auto
                                </div>
                            </div>
                        </div>
                        <div class="product-content">
                            <h3>ROV Systems</h3>
                            <p class="product-description">Maintenance and repair services for all ROV systems including Revolution, Pivot, Photon, and DTG3 models. Expert technicians ensure optimal performance.</p>
                            <div class="product-features">
                                <span class="feature-tag">Revolution ROV</span>
                                <span class="feature-tag">Pivot ROV</span>
                                <span class="feature-tag">Photon ROV</span>
                                <span class="feature-tag">DTG3 ROV</span>
                            </div>
                            <div class="product-price">
                                <span class="price-range">Contact for a quote</span>
                            </div>
                            <button class="product-learn-more" onclick="addToQuote('rov-maintenance', 'ROV Systems Maintenance', 'Contact for a quote', 'Maintenance', {service: 'ROV Systems', type: 'Maintenance'})">
                                <i class="fas fa-plus"></i> Add to Quote
                            </button>
                        </div>
                    </div>
                    
                    <!-- Crawler Systems -->
                    <div class="product-card">
                        <div class="product-image">
                            <div class="crawler-product-carousel" data-carousel="crawler-maintenance-systems">
                                <div class="carousel-container">
                                    <div class="carousel-slide active" data-slide="0">
                                        <img src="./assets/servicing/crawlerService1.jpg" alt="Crawler Systems Maintenance" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-spider"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="1">
                                        <img src="./assets/servicing/crawlerService2.jpg" alt="Crawler Systems Maintenance" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-spider"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="2">
                                        <img src="./assets/servicing/crawlerService3.jpg" alt="Crawler Systems Maintenance" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-spider"></i>
                                        </div>
                                    </div>
                                </div>
                                <div class="carousel-auto-scroll-indicator">
                                    <i class="fas fa-play"></i> Auto
                                </div>
                            </div>
                        </div>
                        <div class="product-content">
                            <h3>Crawler Systems</h3>
                            <p class="product-description">Maintenance and repair services for hull cleaning robots and automated maintenance systems. Specialized support for all crawler models.</p>
                            <div class="product-features">
                                <span class="feature-tag">ClinCrawler</span>
                                <span class="feature-tag">VacMax Crawler</span>
                                <span class="feature-tag">Magnetic Systems</span>
                            </div>
                            <div class="product-price">
                                <span class="price-range">Contact for a quote</span>
                            </div>
                            <button class="product-learn-more" onclick="addToQuote('crawler-maintenance', 'Crawler Systems Maintenance', 'Contact for a quote', 'Maintenance', {service: 'Crawler Systems', type: 'Maintenance'})">
                                <i class="fas fa-plus"></i> Add to Quote
                            </button>
                        </div>
                    </div>
                    
                    <!-- Diving Equipment -->
                    <div class="product-card">
                        <div class="product-image">
                            <div class="diving-product-carousel" data-carousel="diving-maintenance-systems">
                                <div class="carousel-container">
                                    <div class="carousel-slide active" data-slide="0">
                                        <img src="./assets/servicing/diveService1.jpg" alt="Diving Equipment Maintenance" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-hard-hat"></i>
                                        </div>
                                    </div>
                                    <div class="carousel-slide" data-slide="1">
                                        <img src="./assets/servicing/diveService2.jpg" alt="Diving Equipment Maintenance" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-hard-hat"></i>
                                        </div>
                                    </div>
                                </div>
                                <div class="carousel-auto-scroll-indicator">
                                    <i class="fas fa-play"></i> Auto
                                </div>
                            </div>
                        </div>
                        <div class="product-content">
                            <h3>Diving Equipment</h3>
                            <p class="product-description">Maintenance and repair services for commercial diving equipment including helmets, safety systems, and communication equipment.</p>
                            <div class="product-features">
                                <span class="feature-tag">Commercial Helmets</span>
                                <span class="feature-tag">Safety Equipment</span>
                                <span class="feature-tag">Communication Systems</span>
                            </div>
                            <div class="product-price">
                                <span class="price-range">Contact for a quote</span>
                            </div>
                            <button class="product-learn-more" onclick="addToQuote('diving-maintenance', 'Diving Equipment Maintenance', 'Contact for a quote', 'Maintenance', {service: 'Diving Equipment', type: 'Maintenance'})">
                                <i class="fas fa-plus"></i> Add to Quote
                            </button>
                        </div>
                    </div>
                    
                    <!-- Filtration Systems -->
                    <div class="product-card">
                        <div class="product-image">
                            <div class="filters-product-carousel" data-carousel="filters-maintenance-systems">
                                <div class="carousel-container">
                                    <div class="carousel-slide active" data-slide="0">
                                        <img src="./assets/servicing/filterService.png" alt="Filtration Systems Maintenance" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-filter"></i>
                                        </div>
                                    </div>
                                </div>
                                <div class="carousel-auto-scroll-indicator">
                                    <i class="fas fa-play"></i> Auto
                                </div>
                            </div>
                        </div>
                        <div class="product-content">
                            <h3>Filtration Systems</h3>
                            <p class="product-description">Maintenance and repair services for environmental compliance filtration systems and water treatment solutions.</p>
                            <div class="product-features">
                                <span class="feature-tag">10μ Filtration</span>
                                <span class="feature-tag">UV Treatment</span>
                                <span class="feature-tag">Waste Processing</span>
                            </div>
                            <div class="product-price">
                                <span class="price-range">Contact for a quote</span>
                            </div>
                            <button class="product-learn-more" onclick="addToQuote('filters-maintenance', 'Filtration Systems Maintenance', 'Contact for a quote', 'Maintenance', {service: 'Filtration Systems', type: 'Maintenance'})">
                                <i class="fas fa-plus"></i> Add to Quote
                            </button>
                        </div>
                    </div>
                    
                    <!-- Software Platform -->
                    <div class="product-card">
                        <div class="product-image">
                            <div class="software-product-carousel" data-carousel="software-maintenance-systems">
                                <div class="carousel-container">
                                    <div class="carousel-slide active" data-slide="0">
                                        <img src="./assets/servicing/softwareService.jpg" alt="Software Platform Maintenance" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <div class="carousel-placeholder" style="display: none;">
                                            <i class="fas fa-laptop"></i>
                                        </div>
                                    </div>
                                </div>
                                <div class="carousel-auto-scroll-indicator">
                                    <i class="fas fa-play"></i> Auto
                                </div>
                            </div>
                        </div>
                        <div class="product-content">
                            <h3>Software Platform</h3>
                            <p class="product-description">Technical support and maintenance services for digital management systems and compliance tracking platforms.</p>
                            <div class="product-features">
                                <span class="feature-tag">System Updates</span>
                                <span class="feature-tag">Technical Support</span>
                                <span class="feature-tag">Data Recovery</span>
                            </div>
                            <div class="product-price">
                                <span class="price-range">Contact for a quote</span>
                            </div>
                            <button class="product-learn-more" onclick="addToQuote('software-maintenance', 'Software Platform Maintenance', 'Contact for a quote', 'Maintenance', {service: 'Software Platform', type: 'Maintenance'})">
                                <i class="fas fa-plus"></i> Add to Quote
                            </button>
                        </div>
                    </div>
                    
                </div>
                

            </div>
        `;
        
        // Start auto-scroll for ROV Maintenance carousel
        setTimeout(() => {
            console.log('Starting auto-scroll for ROV maintenance systems');
            startProductAutoScroll('rov-maintenance-systems');
        }, 1000);
        
        // Start auto-scroll for Crawler Maintenance carousel
        setTimeout(() => {
            startProductAutoScroll('crawler-maintenance-systems');
        }, 1200);
        
        // Start auto-scroll for Diving Maintenance carousel
        setTimeout(() => {
            startProductAutoScroll('diving-maintenance-systems');
        }, 1400);
        
        // Start auto-scroll for Filters Maintenance carousel
        setTimeout(() => {
            startProductAutoScroll('filters-maintenance-systems');
        }, 1600);
        
        // Start auto-scroll for Software Maintenance carousel
        setTimeout(() => {
            startProductAutoScroll('software-maintenance-systems');
        }, 1800);
        
        // Start auto-scroll for Spare Parts Maintenance carousel
        setTimeout(() => {
            startProductAutoScroll('spareparts-maintenance-systems');
        }, 2000);
    } else if (productId === 'other') {
        // Consultation & Training content moved to standalone page
        window.location.href = './consultation-training.html';
        return;
    } else if (productId === 'crawler') {
        modalTitle.textContent = 'Crawler Systems';
        content = `
            <div class="content-section">
                <h3>Hull Cleaning Robots</h3>
                <p>Advanced crawler systems for automated hull cleaning and maintenance.</p>
                
                <div class="media-gallery">
                    <div class="gallery-main">
                        <i class="fas fa-spider"></i>
                    </div>
                </div>
                
                <h3>Available Systems</h3>
                <div class="product-models">
                    <div class="product-model">
                        <h4>ClinCrawler</h4>
                        <p>Magnetic-based hull cleaning robot with advanced propulsion</p>
                        <p class="model-price">$140,000 - $160,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('clincrawler', 'ClinCrawler', '$140,000 - $160,000', 'Crawler Systems', {model: 'ClinCrawler', type: 'Magnetic'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>VacMax Crawler</h4>
                        <p>Vacuum-based cleaning system for efficient hull maintenance</p>
                        <p class="model-price">$120,000 - $140,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('vacmax-crawler', 'VacMax Crawler', '$120,000 - $140,000', 'Crawler Systems', {model: 'VacMax', type: 'Vacuum'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Magnetic Systems</h4>
                        <p>Advanced magnetic propulsion technology for specialized applications</p>
                        <p class="model-price">$160,000 - $180,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('magnetic-systems', 'Magnetic Systems', '$160,000 - $180,000', 'Crawler Systems', {model: 'Magnetic', type: 'Advanced'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                </div>
            </div>
        `;
    } else if (productId === 'helmets') {
        modalTitle.textContent = 'Diving Equipment';
        content = `
            <div class="content-section">
                <h3>Professional Diving Gear</h3>
                <p>Commercial diving equipment and safety systems for underwater operations.</p>
                
                <div class="media-gallery">
                    <div class="gallery-main">
                        <i class="fas fa-hard-hat"></i>
                    </div>
                </div>
                
                <h3>Available Equipment</h3>
                <div class="product-models">
                    <div class="product-model">
                        <h4>Commercial Helmets</h4>
                        <p>Professional diving helmets with advanced safety features</p>
                        <p class="model-price">$8,000 - $12,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('commercial-helmets', 'Commercial Helmets', '$8,000 - $12,000', 'Diving Equipment', {type: 'Helmets', category: 'Safety'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Safety Equipment</h4>
                        <p>Complete safety gear packages for commercial diving</p>
                        <p class="model-price">$15,000 - $25,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('safety-equipment', 'Safety Equipment', '$15,000 - $25,000', 'Diving Equipment', {type: 'Safety', category: 'Complete Package'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Communication Systems</h4>
                        <p>Underwater communication technology for diver safety</p>
                        <p class="model-price">$5,000 - $8,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('communication-systems', 'Communication Systems', '$5,000 - $8,000', 'Diving Equipment', {type: 'Communication', category: 'Technology'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                </div>
            </div>
        `;
    } else if (productId === 'filters') {
        modalTitle.textContent = 'Filtration Systems';
        content = `
            <div class="content-section">
                <h3>Water Treatment Solutions</h3>
                <p>Environmental compliance filtration systems for marine operations.</p>
                
                <div class="media-gallery">
                    <div class="gallery-main">
                        <i class="fas fa-filter"></i>
                    </div>
                </div>
                
                <h3>Available Systems</h3>
                <div class="product-models">
                    <div class="product-model">
                        <h4>10μ Filtration</h4>
                        <p>Fine particle capture system for environmental compliance</p>
                        <p class="model-price">$30,000 - $40,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('10u-filtration', '10μ Filtration', '$30,000 - $40,000', 'Filtration Systems', {type: 'Filtration', micron: '10μ'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>UV Treatment</h4>
                        <p>Ultraviolet water purification for complete treatment</p>
                        <p class="model-price">$40,000 - $50,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('uv-treatment', 'UV Treatment', '$40,000 - $50,000', 'Filtration Systems', {type: 'UV', treatment: 'Purification'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Waste Processing</h4>
                        <p>Complete waste management solutions for marine operations</p>
                        <p class="model-price">$50,000 - $60,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('waste-processing', 'Waste Processing', '$50,000 - $60,000', 'Filtration Systems', {type: 'Waste', category: 'Management'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                </div>
            </div>
        `;
    } else if (productId === 'software') {
        modalTitle.textContent = 'Software Platform';
        content = `
            <div class="content-section">
                <h3>Digital Management System</h3>
                <p>Comprehensive software platform for biofouling management and compliance tracking.</p>
                
                <div class="media-gallery">
                    <div class="gallery-main">
                        <i class="fas fa-laptop"></i>
                    </div>
                </div>
                
                <h3>Platform Packages</h3>
                <div class="product-models">
                    <div class="product-model">
                        <h4>Basic Package</h4>
                        <p>Essential compliance tracking and digital records</p>
                        <p class="model-price">Contact for Pricing</p>
                        <button class="btn btn-primary" onclick="addToQuote('software-basic', 'Software Platform - Basic', 'Contact for Pricing', 'Software Platform', {package: 'Basic', features: ['Compliance Tracking', 'Digital Records']})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Professional Package</h4>
                        <p>Advanced features with real-time monitoring and analytics</p>
                        <p class="model-price">Contact for Pricing</p>
                        <button class="btn btn-primary" onclick="addToQuote('software-professional', 'Software Platform - Professional', '$25,000/year', 'Software Platform', {package: 'Professional', features: ['Compliance Tracking', 'Digital Records', 'Real-time Monitoring']})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Enterprise Package</h4>
                        <p>Complete solution with custom integrations and support</p>
                        <p class="model-price">Contact for Pricing</p>
                        <button class="btn btn-primary" onclick="addToQuote('software-enterprise', 'Software Platform - Enterprise', 'Contact for Pricing', 'Software Platform', {package: 'Enterprise', features: ['Compliance Tracking', 'Digital Records', 'Real-time Monitoring', 'Custom Integrations']})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                </div>
            </div>
        `;
    } else if (productId === 'handtools') {
        modalTitle.textContent = 'Hand Tools';
        content = `
            <div class="content-section">
                <h3>Professional Marine Hand Tools</h3>
                <p>Specialized hand tools and equipment for marine inspection, cleaning, and maintenance operations.</p>
                
                <div class="media-gallery">
                    <div class="gallery-main">
                        <i class="fas fa-tools"></i>
                    </div>
                </div>
                
                <h3>Available Tool Sets</h3>
                <div class="product-models">
                    <div class="product-model">
                        <h4>Specialized Cleaning Tools</h4>
                        <p>Professional-grade cleaning equipment for marine surfaces</p>
                        <p class="model-price">$5,000 - $8,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('cleaning-tools', 'Specialized Cleaning Tools', '$5,000 - $8,000', 'Hand Tools', {type: 'Cleaning', category: 'Specialized'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Inspection Equipment</h4>
                        <p>Hand-held inspection tools and measurement devices</p>
                        <p class="model-price">$8,000 - $12,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('inspection-equipment', 'Inspection Equipment', '$8,000 - $12,000', 'Hand Tools', {type: 'Inspection', category: 'Measurement'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Maintenance Tools</h4>
                        <p>Complete tool sets for marine maintenance operations</p>
                        <p class="model-price">$12,000 - $15,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('maintenance-tools', 'Maintenance Tools', '$12,000 - $15,000', 'Hand Tools', {type: 'Maintenance', category: 'Complete Set'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                </div>
            </div>
        `;
    } else if (productId === 'regulatory-compliance') {
        modalTitle.textContent = 'Regulatory Compliance';
        content = `
            <div class="content-section">
                <h3>Expert Regulatory Compliance</h3>
                <p>Professional guidance on maritime regulations and compliance requirements.</p>
                
                <div class="media-gallery">
                    <div class="gallery-main">
                        <i class="fas fa-gavel"></i>
                    </div>
                </div>
                
                <h3>Available Services</h3>
                <div class="product-models">
                    <div class="product-model">
                        <h4>IMO Guidelines Compliance</h4>
                        <p>Expert guidance on International Maritime Organization standards</p>
                        <p class="model-price">Custom Quote</p>
                        <button class="btn btn-primary" onclick="addToQuote('imo-compliance', 'IMO Guidelines Compliance', 'Custom Quote', 'Consultation Services', {service: 'IMO', type: 'Guidance'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Biosecurity Requirements</h4>
                        <p>Comprehensive biosecurity compliance and documentation</p>
                        <p class="model-price">Custom Quote</p>
                        <button class="btn btn-primary" onclick="addToQuote('biosecurity-compliance', 'Biosecurity Requirements', 'Custom Quote', 'Consultation Services', {service: 'Biosecurity', type: 'Compliance'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Regulatory Documentation</h4>
                        <p>Complete regulatory documentation and reporting support</p>
                        <p class="model-price">Custom Quote</p>
                        <button class="btn btn-primary" onclick="addToQuote('regulatory-documentation', 'Regulatory Documentation', 'Custom Quote', 'Consultation Services', {service: 'Documentation', type: 'Reporting'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                </div>
            </div>
        `;
    } else if (productId === 'training-programs') {
        // Redirect to the dedicated consultation and training page
        window.location.href = './consultation-training.html';
        return;
    } else if (productId === 'rov-maintenance') {
        modalTitle.textContent = 'ROV Systems Maintenance';
        content = `
            <div class="content-section">
                <h3>Comprehensive ROV Maintenance Services</h3>
                <p>Expert maintenance and servicing for all ROV systems including Revolution, Pivot, and Photon models. Our certified technicians ensure optimal performance and reliability.</p>
                
                <div class="media-gallery">
                    <div class="gallery-main">
                        <i class="fas fa-robot"></i>
                    </div>
                    <div class="gallery-thumbs">
                        <div class="gallery-thumb" style="background: #FFE5CC;"></div>
                        <div class="gallery-thumb" style="background: #D1E7FF;"></div>
                        <div class="gallery-thumb" style="background: #E8F5E8;"></div>
                    </div>
                </div>
                
                <h3>Available Services</h3>
                <div class="product-models">
                    <div class="product-model">
                        <h4>Preventive Maintenance</h4>
                        <p>Regular service schedules to prevent breakdowns and ensure optimal performance</p>
                        <p class="model-price">Contact for a quote</p>
                        <button class="btn btn-primary" onclick="addToQuote('rov-preventive', 'ROV Preventive Maintenance', 'Contact for a quote', 'ROV Maintenance', {service: 'Preventive', type: 'Scheduled'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Component Testing</h4>
                        <p>Thorough testing of thrusters, cameras, and control systems</p>
                        <p class="model-price">Contact for a quote</p>
                        <button class="btn btn-primary" onclick="addToQuote('rov-testing', 'ROV Component Testing', 'Contact for a quote', 'ROV Maintenance', {service: 'Testing', type: 'Component'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Emergency Repairs</h4>
                        <p>24/7 emergency response for critical issues and urgent repairs</p>
                        <p class="model-price">Contact for a quote</p>
                        <button class="btn btn-primary" onclick="addToQuote('rov-emergency', 'ROV Emergency Repairs', 'Contact for a quote', 'ROV Maintenance', {service: 'Emergency', type: 'Urgent'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                </div>
                
                <h3>Supported Models</h3>
                <ul>
                    <li><strong>Revolution ROV:</strong> Full maintenance and calibration services</li>
                    <li><strong>Pivot ROV:</strong> Comprehensive servicing and testing</li>
                    <li><strong>Photon ROV:</strong> Complete maintenance programs</li>
                </ul>
            </div>
        `;
    } else if (productId === 'diving-maintenance') {
        modalTitle.textContent = 'Diving Equipment Maintenance';
        content = `
            <div class="content-section">
                <h3>Specialized Diving Equipment Maintenance</h3>
                <p>Professional maintenance services for commercial diving equipment including helmets, safety systems, and communication equipment. Safety-certified technicians ensure compliance with maritime standards.</p>
                
                <div class="media-gallery">
                    <div class="gallery-main">
                        <i class="fas fa-hard-hat"></i>
                    </div>
                </div>
                
                <h3>Available Services</h3>
                <div class="product-models">
                    <div class="product-model">
                        <h4>Helmet Maintenance</h4>
                        <p>Complete inspection and servicing of diving helmets</p>
                        <p class="model-price">Contact for a quote</p>
                        <button class="btn btn-primary" onclick="addToQuote('diving-helmet', 'Diving Helmet Maintenance', 'Contact for a quote', 'Diving Maintenance', {service: 'Helmet', type: 'Inspection'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Safety Equipment Testing</h4>
                        <p>Thorough testing of all safety systems and equipment</p>
                        <p class="model-price">Contact for a quote</p>
                        <button class="btn btn-primary" onclick="addToQuote('diving-safety', 'Diving Safety Testing', 'Contact for a quote', 'Diving Maintenance', {service: 'Safety', type: 'Testing'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Communication System Repair</h4>
                        <p>Underwater communication equipment maintenance and repair</p>
                        <p class="model-price">Contact for a quote</p>
                        <button class="btn btn-primary" onclick="addToQuote('diving-communication', 'Diving Communication Repair', 'Contact for a quote', 'Diving Maintenance', {service: 'Communication', type: 'Repair'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                </div>
                
                <h3>Equipment Covered</h3>
                <ul>
                    <li><strong>Commercial Helmets:</strong> Professional diving helmet maintenance</li>
                    <li><strong>Safety Equipment:</strong> Complete safety gear servicing</li>
                    <li><strong>Communication Systems:</strong> Underwater communication technology</li>
                </ul>
            </div>
        `;
    } else if (productId === 'scheduled-maintenance') {
        modalTitle.textContent = 'Scheduled Maintenance';
        content = `
            <div class="content-section">
                <h3>Preventive Maintenance Programs</h3>
                <p>Comprehensive scheduled maintenance programs designed to prevent breakdowns and ensure optimal equipment performance. Regular service schedules with detailed health monitoring.</p>
                
                <div class="media-gallery">
                    <div class="gallery-main">
                        <i class="fas fa-calendar-check"></i>
                    </div>
                </div>
                
                <h3>Service Features</h3>
                <ul>
                    <li><strong>Preventive Programs:</strong> Regular maintenance schedules to prevent issues</li>
                    <li><strong>Health Monitoring:</strong> Continuous equipment health assessment</li>
                    <li><strong>Performance Optimization:</strong> Equipment tuning for maximum efficiency</li>
                    <li><strong>Predictive Maintenance:</strong> Advanced monitoring to predict potential issues</li>
                    <li><strong>Documentation:</strong> Complete service records and compliance documentation</li>
                </ul>
                
                <h3>Maintenance Packages</h3>
                <ul>
                    <li><strong>Basic Package:</strong> Quarterly inspections and basic servicing</li>
                    <li><strong>Standard Package:</strong> Monthly inspections with comprehensive testing</li>
                    <li><strong>Premium Package:</strong> Weekly monitoring with predictive maintenance</li>
                </ul>
                
                <p><strong>Price Range:</strong> $2,000 - $8,000 depending on package level and equipment</p>
            </div>
        `;
    } else if (productId === 'emergency-repairs') {
        modalTitle.textContent = 'Emergency Repairs';
        content = `
            <div class="content-section">
                <h3>24/7 Emergency Repair Services</h3>
                <p>Rapid emergency response and repair services to minimize downtime and get your equipment back in operation quickly. Available 24/7 for critical equipment failures.</p>
                
                <div class="media-gallery">
                    <div class="gallery-main">
                        <i class="fas fa-tools"></i>
                    </div>
                </div>
                
                <h3>Emergency Services</h3>
                <ul>
                    <li><strong>24/7 Response:</strong> Round-the-clock emergency service availability</li>
                    <li><strong>Rapid Repairs:</strong> Quick turnaround times for critical issues</li>
                    <li><strong>Minimal Downtime:</strong> Fast solutions to get equipment operational</li>
                    <li><strong>On-Site Service:</strong> Mobile repair teams for urgent situations</li>
                    <li><strong>Priority Support:</strong> Emergency customers receive priority handling</li>
                </ul>
                
                <h3>Response Times</h3>
                <ul>
                    <li><strong>Critical Issues:</strong> 2-4 hour response for safety-critical problems</li>
                    <li><strong>Major Repairs:</strong> 8-24 hour response for significant issues</li>
                    <li><strong>Minor Issues:</strong> 24-48 hour response for non-critical problems</li>
                </ul>
                
                <p><strong>Price Range:</strong> $5,000 - $20,000 depending on repair complexity and urgency</p>
            </div>
        `;
    } else if (productId === 'certification-renewals') {
        modalTitle.textContent = 'Certification Renewals';
        content = `
            <div class="content-section">
                <h3>Equipment Certification & Compliance</h3>
                <p>Comprehensive certification renewal and regulatory compliance support. Ensure your equipment meets all maritime standards and safety requirements with expert guidance.</p>
                
                <div class="media-gallery">
                    <div class="gallery-main">
                        <i class="fas fa-certificate"></i>
                    </div>
                </div>
                
                <h3>Certification Services</h3>
                <ul>
                    <li><strong>Equipment Certification:</strong> Complete certification renewal processes</li>
                    <li><strong>Regulatory Compliance:</strong> Ensure adherence to maritime standards</li>
                    <li><strong>Documentation Support:</strong> Complete paperwork and record keeping</li>
                    <li><strong>Safety Audits:</strong> Comprehensive safety assessments</li>
                    <li><strong>Training Support:</strong> Crew training for compliance requirements</li>
                </ul>
                
                <h3>Compliance Areas</h3>
                <ul>
                    <li><strong>IMO Standards:</strong> International Maritime Organization compliance</li>
                    <li><strong>Safety Regulations:</strong> Maritime safety standard adherence</li>
                    <li><strong>Environmental Compliance:</strong> Environmental regulation compliance</li>
                    <li><strong>Equipment Standards:</strong> Equipment-specific certification requirements</li>
                </ul>
                
                <p><strong>Price Range:</strong> $1,000 - $5,000 depending on certification type and complexity</p>
            </div>
        `;
    } else if (productId === 'spare-parts') {
        modalTitle.textContent = 'Spare Parts Supply';
        content = `
            <div class="content-section">
                <h3>Genuine Parts & Components</h3>
                <p>Fast delivery of genuine parts and components for all equipment. Expert installation support and comprehensive parts management for critical replacement needs.</p>
                
                <div class="media-gallery">
                    <div class="gallery-main">
                        <i class="fas fa-cogs"></i>
                    </div>
                </div>
                
                <h3>Parts Services</h3>
                <ul>
                    <li><strong>Genuine Parts:</strong> Original manufacturer parts and components</li>
                    <li><strong>Fast Delivery:</strong> Quick shipping for urgent replacement needs</li>
                    <li><strong>Expert Installation:</strong> Professional installation support</li>
                    <li><strong>Parts Management:</strong> Comprehensive inventory and tracking</li>
                    <li><strong>Warranty Support:</strong> Full warranty coverage on all parts</li>
                </ul>
                
                <h3>Available Parts</h3>
                <ul>
                    <li><strong>ROV Components:</strong> Thrusters, cameras, control systems, cables</li>
                    <li><strong>Diving Equipment:</strong> Helmet parts, safety gear, communication components</li>
                    <li><strong>General Equipment:</strong> Motors, pumps, sensors, control panels</li>
                    <li><strong>Consumables:</strong> Filters, seals, bearings, electrical components</li>
                </ul>
                
                <p><strong>Price Range:</strong> $500 - $10,000 depending on part type and quantity</p>
            </div>
        `;
    } else if (productId === 'handtools') {
        modalTitle.textContent = 'Hand Tools';
        content = `
            <div class="content-section">
                <h3>Professional Marine Hand Tools</h3>
                <p>Specialized hand tools and equipment for marine inspection, cleaning, and maintenance operations.</p>
                
                <div class="media-gallery">
                    <div class="gallery-main">
                        <i class="fas fa-tools"></i>
                    </div>
                </div>
                
                <h3>Available Tool Sets</h3>
                <div class="product-models">
                    <div class="product-model">
                        <h4>Specialized Cleaning Tools</h4>
                        <p>Professional-grade cleaning equipment for marine surfaces</p>
                        <p class="model-price">$5,000 - $8,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('cleaning-tools', 'Specialized Cleaning Tools', '$5,000 - $8,000', 'Hand Tools', {type: 'Cleaning', category: 'Specialized'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Inspection Equipment</h4>
                        <p>Hand-held inspection tools and measurement devices</p>
                        <p class="model-price">$8,000 - $12,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('inspection-equipment', 'Inspection Equipment', '$8,000 - $12,000', 'Hand Tools', {type: 'Inspection', category: 'Measurement'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Maintenance Tools</h4>
                        <p>Complete tool sets for marine maintenance operations</p>
                        <p class="model-price">$12,000 - $15,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('maintenance-tools', 'Maintenance Tools', '$12,000 - $15,000', 'Hand Tools', {type: 'Maintenance', category: 'Complete Set'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                </div>
            </div>
        `;
    } else if (productId === 'regulatory-compliance') {
        modalTitle.textContent = 'Regulatory Compliance';
        content = `
            <div class="content-section">
                <h3>Expert Regulatory Compliance</h3>
                <p>Professional guidance on maritime regulations and compliance requirements.</p>
                
                <div class="media-gallery">
                    <div class="gallery-main">
                        <i class="fas fa-gavel"></i>
                    </div>
                </div>
                
                <h3>Available Services</h3>
                <div class="product-models">
                    <div class="product-model">
                        <h4>IMO Guidelines Compliance</h4>
                        <p>Expert guidance on International Maritime Organization standards</p>
                        <p class="model-price">Custom Quote</p>
                        <button class="btn btn-primary" onclick="addToQuote('imo-compliance', 'IMO Guidelines Compliance', 'Custom Quote', 'Consultation Services', {service: 'IMO', type: 'Guidance'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Biosecurity Requirements</h4>
                        <p>Comprehensive biosecurity compliance and documentation</p>
                        <p class="model-price">Custom Quote</p>
                        <button class="btn btn-primary" onclick="addToQuote('biosecurity-compliance', 'Biosecurity Requirements', 'Custom Quote', 'Consultation Services', {service: 'Biosecurity', type: 'Compliance'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Regulatory Documentation</h4>
                        <p>Complete regulatory documentation and reporting support</p>
                        <p class="model-price">Custom Quote</p>
                        <button class="btn btn-primary" onclick="addToQuote('regulatory-documentation', 'Regulatory Documentation', 'Custom Quote', 'Consultation Services', {service: 'Documentation', type: 'Reporting'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                </div>
            </div>
        `;
    } else if (productId === 'training-programs') {
        // Redirect to the dedicated consultation and training page
        window.location.href = './consultation-training.html';
        return;
    } else if (productId === 'rov-maintenance') {
        modalTitle.textContent = 'ROV Systems Maintenance';
        content = `
            <div class="content-section">
                <h3>Professional ROV Maintenance Services</h3>
                <p>Comprehensive maintenance and repair services for all ROV systems.</p>
                
                <div class="media-gallery">
                    <div class="gallery-main">
                        <i class="fas fa-robot"></i>
                    </div>
                </div>
                
                <h3>Available Services</h3>
                <div class="product-models">
                    <div class="product-model">
                        <h4>Preventive Maintenance</h4>
                        <p>Scheduled maintenance and system health checks</p>
                        <p class="model-price">Contact for a quote</p>
                        <button class="btn btn-primary" onclick="addToQuote('rov-preventive', 'ROV Preventive Maintenance', 'Contact for a quote', 'Maintenance Services', {service: 'ROV', type: 'Preventive'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Component Testing</h4>
                        <p>Thorough testing and calibration of ROV components</p>
                        <p class="model-price">Contact for a quote</p>
                        <button class="btn btn-primary" onclick="addToQuote('rov-component-testing', 'ROV Component Testing', 'Contact for a quote', 'Maintenance Services', {service: 'ROV', type: 'Testing'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Emergency Repairs</h4>
                        <p>24/7 emergency repair and troubleshooting services</p>
                        <p class="model-price">$8,000 - $15,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('rov-emergency-repairs', 'ROV Emergency Repairs', '$8,000 - $15,000', 'Maintenance Services', {service: 'ROV', type: 'Emergency'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                </div>
            </div>
        `;
    } else if (productId === 'crawler-maintenance') {
        modalTitle.textContent = 'Crawler Systems Maintenance';
        content = `
            <div class="content-section">
                <h3>Professional Crawler Maintenance Services</h3>
                <p>Comprehensive maintenance and repair services for hull cleaning robots.</p>
                
                <div class="media-gallery">
                    <div class="gallery-main">
                        <i class="fas fa-spider"></i>
                    </div>
                </div>
                
                <h3>Available Services</h3>
                <div class="product-models">
                    <div class="product-model">
                        <h4>Preventive Maintenance</h4>
                        <p>Scheduled maintenance and system health checks</p>
                        <p class="model-price">$4,000 - $10,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('crawler-preventive', 'Crawler Preventive Maintenance', '$4,000 - $10,000', 'Maintenance Services', {service: 'Crawler', type: 'Preventive'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Component Testing</h4>
                        <p>Thorough testing and calibration of crawler components</p>
                        <p class="model-price">$6,000 - $15,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('crawler-component-testing', 'Crawler Component Testing', '$6,000 - $15,000', 'Maintenance Services', {service: 'Crawler', type: 'Testing'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Emergency Repairs</h4>
                        <p>24/7 emergency repair and troubleshooting services</p>
                        <p class="model-price">$10,000 - $18,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('crawler-emergency-repairs', 'Crawler Emergency Repairs', '$10,000 - $18,000', 'Maintenance Services', {service: 'Crawler', type: 'Emergency'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                </div>
            </div>
        `;
    } else if (productId === 'diving-maintenance') {
        modalTitle.textContent = 'Diving Equipment Maintenance';
        content = `
            <div class="content-section">
                <h3>Professional Diving Equipment Maintenance</h3>
                <p>Comprehensive maintenance and repair services for diving equipment.</p>
                
                <div class="media-gallery">
                    <div class="gallery-main">
                        <i class="fas fa-hard-hat"></i>
                    </div>
                </div>
                
                <h3>Available Services</h3>
                <div class="product-models">
                    <div class="product-model">
                        <h4>Helmet Maintenance</h4>
                        <p>Professional helmet maintenance and safety checks</p>
                        <p class="model-price">$2,000 - $5,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('helmet-maintenance', 'Helmet Maintenance', '$2,000 - $5,000', 'Maintenance Services', {service: 'Diving', type: 'Helmet'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Safety Equipment Testing</h4>
                        <p>Comprehensive safety equipment testing and certification</p>
                        <p class="model-price">$3,000 - $6,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('safety-equipment-testing', 'Safety Equipment Testing', '$3,000 - $6,000', 'Maintenance Services', {service: 'Diving', type: 'Safety'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                    
                    <div class="product-model">
                        <h4>Communication System Repair</h4>
                        <p>Professional communication system maintenance and repair</p>
                        <p class="model-price">$4,000 - $8,000</p>
                        <button class="btn btn-primary" onclick="addToQuote('communication-system-repair', 'Communication System Repair', '$4,000 - $8,000', 'Maintenance Services', {service: 'Diving', type: 'Communication'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    modalBody.innerHTML = content;
    modal.style.display = 'block';
    modal.classList.add('active');
    
    // Force the modal to be visible with !important styles
    modal.setAttribute('style', `
        display: flex !important;
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        background-color: white !important;
        z-index: 99999 !important;
        overflow-y: auto !important;
        padding: 0 !important;
        visibility: visible !important;
        opacity: 1 !important;
        pointer-events: auto !important;
    `);
    
    // Style the modal content for full-page experience
    const modalContent = modal.querySelector('.modal-content');
    if (modalContent) {
        modalContent.style.width = '100%';
        modalContent.style.maxWidth = '100%';
        modalContent.style.height = '100%';
        modalContent.style.margin = '0';
        modalContent.style.borderRadius = '0';
        modalContent.style.boxShadow = 'none';
        modalContent.style.backgroundColor = 'white';
        modalContent.style.display = 'flex';
        modalContent.style.flexDirection = 'column';
    }
    
    // Style the modal header for better full-page experience
    const modalHeader = modal.querySelector('.modal-header');
    if (modalHeader) {
        modalHeader.style.backgroundColor = 'var(--accent-color)';
        modalHeader.style.color = 'white';
        modalHeader.style.padding = '20px';
        modalHeader.style.margin = '0';
        modalHeader.style.borderRadius = '0';
        modalHeader.style.borderBottom = 'none';
    }
    
    // Style the modal body for full-page content
    if (modalBody) {
        modalBody.style.flex = '1';
        modalBody.style.padding = '40px';
        modalBody.style.overflowY = 'auto';
    }
    
    
    // Remove any existing back button
    const existingBackButton = modal.querySelector('.back-button');
    if (existingBackButton) {
        existingBackButton.remove();
    }
    
    console.log('Full-page modal should now be visible');
}





// Missing function: selectROV
function selectROV(rovId, rovName, rovPrice) {
    // Add ROV selection to journey
    selectChoice(rovId, rovName, rovPrice);
}

// Missing function: selectPackage
function selectPackage(rovId, packageName, packagePrice) {
    // Add package selection to journey
    selectChoice(`${rovId}-${packageName.toLowerCase().replace(/\s+/g, '-')}`, `${rovId} - ${packageName}`, packagePrice);
    closeModal();
}

// Missing function: selectMaintenanceService
function selectMaintenanceService(serviceType, equipmentType, priceRange) {
    // Create a combined service selection
    const serviceTitle = `${serviceType.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())} - ${equipmentType}`;
    const serviceId = `${serviceType}-${equipmentType.toLowerCase().replace(/\s+/g, '-')}`;
    
    // Add maintenance service selection to journey
    selectChoice(serviceId, serviceTitle, priceRange);
}

// closeSalesModal function - closes the detail modal
function closeSalesModal() {
    const modal = document.getElementById('detailModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.classList.remove('modal-open');
        console.log('Sales modal closed');
    }
}

// Selection Handler
function selectChoice(id, title, price) {
    // Show loading
    document.getElementById('loading').style.display = 'flex';
    
    // Add to selections
    journeyState.selections.push({ id, title, price, step: journeyState.currentStep });
    
    // Update summary
    updateSummary();
    
    // Update progress
    updateProgress();
    
    // Load next step
    setTimeout(() => {
        loadNextStep(id);
        document.getElementById('loading').style.display = 'none';
    }, 600);
}

function loadNextStep(selection) {
    const stepsContainer = document.getElementById('journeySteps');
    journeyState.currentStep++;
    
    let nextStepHtml = '';
    
    // Determine next step based on selection
    if (journeyState.currentStep === 2) {
        if (selection === 'product') {
            nextStepHtml = `
                <div class="step" id="step2" style="animation-delay: 0.1s">
                    <div class="step-header">
                        <div class="step-number">2</div>
                        <div class="step-title">
                            <h2>Select your equipment category</h2>
                            <p>Choose from our range of marine technology</p>
                        </div>
                    </div>
                    <div class="choices-grid">
                        ${createProductCards()}
                    </div>
                </div>
            `;
        } else if (selection === 'maintenance') {
            nextStepHtml = `
                <div class="step" id="step2" style="animation-delay: 0.1s">
                    <div class="step-header">
                        <div class="step-number">2</div>
                        <div class="step-title">
                            <h2>Select equipment to service</h2>
                            <p>Choose the equipment you need maintained or repaired</p>
                        </div>
                    </div>
                    <div class="choices-grid">
                        <div class="choice-card">
                            <div class="choice-card-body">
                                <div class="choice-media media-rov">
                                    <i class="fas fa-robot"></i>
                                </div>
                                <div class="choice-icon">
                                    <i class="fas fa-robot"></i>
                                </div>
                                <h3 class="choice-title">ROV Systems</h3>
                                <p class="choice-description">Maintenance and repair services for all ROV systems</p>
                                <ul class="choice-features">
                                    <li>Revolution ROV maintenance</li>
                                    <li>Pivot ROV servicing</li>
                                    <li>Photon ROV programs</li>
                                </ul>
                                <p class="choice-price">$3,000 - $15,000</p>
                                <div class="choice-actions">
                                    <button class="btn-learn-more" onclick="window.location.href='./servicing-maintenance.html'">
                                        <i class="fas fa-info-circle"></i> Learn More
                                    </button>
                                    <button class="btn-select" onclick="addToQuote('rov-maintenance', 'ROV Systems Maintenance', '$3,000 - $15,000', 'Maintenance Services', {service: 'ROV', type: 'Maintenance'})">
                                        <i class="fas fa-plus"></i> Add to Quote
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        <div class="choice-card">
                            <div class="choice-card-body">
                                <div class="choice-media media-crawler">
                                    <i class="fas fa-spider"></i>
                                </div>
                                <div class="choice-icon">
                                    <i class="fas fa-spider"></i>
                                </div>
                                <h3 class="choice-title">Crawler Systems</h3>
                                <p class="choice-description">Maintenance and repair services for hull cleaning robots</p>
                                <ul class="choice-features">
                                    <li>ClinCrawler maintenance</li>
                                    <li>VacMax Crawler servicing</li>
                                    <li>Magnetic systems support</li>
                                </ul>
                                <p class="choice-price">$4,000 - $18,000</p>
                                <div class="choice-actions">
                                    <button class="btn-learn-more" onclick="window.location.href='./servicing-maintenance.html'">
                                        <i class="fas fa-info-circle"></i> Learn More
                                    </button>
                                    <button class="btn-select" onclick="addToQuote('crawler-maintenance', 'Crawler Systems Maintenance', '$4,000 - $18,000', 'Maintenance Services', {service: 'Crawler', type: 'Maintenance'})">
                                        <i class="fas fa-plus"></i> Add to Quote
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        <div class="choice-card">
                            <div class="choice-card-body">
                                <div class="choice-media media-helmet">
                                    <i class="fas fa-hard-hat"></i>
                                </div>
                                <div class="choice-icon">
                                    <i class="fas fa-hard-hat"></i>
                                </div>
                                <h3 class="choice-title">Diving Equipment</h3>
                                <p class="choice-description">Maintenance and repair services for diving equipment</p>
                                <ul class="choice-features">
                                    <li>Commercial helmet maintenance</li>
                                    <li>Safety equipment testing</li>
                                    <li>Communication systems</li>
                                </ul>
                                <p class="choice-price">$2,000 - $8,000</p>
                                <div class="choice-actions">
                                    <button class="btn-learn-more" onclick="window.location.href='./servicing-maintenance.html'">
                                        <i class="fas fa-info-circle"></i> Learn More
                                    </button>
                                    <button class="btn-select" onclick="addToQuote('diving-maintenance', 'Diving Equipment Maintenance', '$2,000 - $8,000', 'Maintenance Services', {service: 'Diving', type: 'Maintenance'})">
                                        <i class="fas fa-plus"></i> Add to Quote
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        <div class="choice-card">
                            <div class="choice-card-body">
                                <div class="choice-media media-filter">
                                    <i class="fas fa-filter"></i>
                                </div>
                                <div class="choice-icon">
                                    <i class="fas fa-filter"></i>
                                </div>
                                <h3 class="choice-title">Filtration Systems</h3>
                                <p class="choice-description">Maintenance and repair services for filtration systems</p>
                                <ul class="choice-features">
                                    <li>10μ Filtration maintenance</li>
                                    <li>UV Treatment servicing</li>
                                    <li>Waste processing systems</li>
                                </ul>
                                <p class="choice-price">$2,500 - $10,000</p>
                                <div class="choice-actions">
                                    <button class="btn-select" onclick="selectChoice('filters-maintenance', 'Filtration Systems Maintenance', '$2,500 - $10,000')">
                                        Select <i class="fas fa-arrow-right"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        <div class="choice-card">
                            <div class="choice-card-body">
                                <div class="choice-media media-software">
                                    <i class="fas fa-laptop"></i>
                                </div>
                                <div class="choice-icon">
                                    <i class="fas fa-laptop"></i>
                                </div>
                                <h3 class="choice-title">Software Platform</h3>
                                <p class="choice-description">Technical support and maintenance for software systems</p>
                                <ul class="choice-features">
                                    <li>System updates and patches</li>
                                    <li>Technical support</li>
                                    <li>Data recovery services</li>
                                </ul>
                                <p class="choice-price">$1,500 - $6,000</p>
                                <div class="choice-actions">
                                    <button class="btn-select" onclick="selectChoice('software-maintenance', 'Software Platform Maintenance', '$1,500 - $6,000')">
                                        Select <i class="fas fa-arrow-right"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        <div class="choice-card">
                            <div class="choice-card-body">
                                <div class="choice-media media-service">
                                    <i class="fas fa-cogs"></i>
                                </div>
                                <div class="choice-icon">
                                    <i class="fas fa-cogs"></i>
                                </div>
                                <h3 class="choice-title">Spare Parts</h3>
                                <p class="choice-description">Genuine parts and components for all equipment</p>
                                <ul class="choice-features">
                                    <li>Genuine manufacturer parts</li>
                                    <li>Fast delivery service</li>
                                    <li>Expert installation support</li>
                                </ul>
                                <p class="choice-price">$500 - $10,000</p>
                                <div class="choice-actions">
                                    <button class="btn-select" onclick="selectChoice('spare-parts', 'Spare Parts Supply', '$500 - $10,000')">
                                        Select <i class="fas fa-arrow-right"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        } else if (selection === 'other') {
            // Redirect to the dedicated consultation and training page
            window.location.href = './consultation-training.html';
            return;
        }
    } else if (journeyState.currentStep === 3) {
        // Show specific products or services
        if (selection === 'rov') {
            nextStepHtml = createROVSelection();
        }
    }
    
    if (nextStepHtml) {
        stepsContainer.insertAdjacentHTML('beforeend', nextStepHtml);
        
        // Add navigation dot
        addNavDot();
        
        // Scroll to new step
        setTimeout(() => {
            document.getElementById(`step${journeyState.currentStep}`).scrollIntoView({ behavior: 'smooth' });
        }, 100);
    } else {
        // Final step reached
        showFinalStep();
    }
}

function createProductCards() {
    const products = [
        { id: 'rov', icon: 'fa-robot', title: 'ROV Systems', desc: 'Professional inspection ROVs', features: ['Revolution ROV', 'Pivot ROV', 'Photon ROV'], price: 'Starting from: $16,000', media: 'media-rov' },
        { id: 'crawler', icon: 'fa-spider', title: 'Crawler Systems', desc: 'Hull cleaning robots', features: ['ClinCrawler', 'VacMax Crawler', 'Magnetic systems'], price: 'Starting from: Starting from $300,000', media: 'media-crawler' },
        { id: 'helmets', icon: 'fa-hard-hat', title: 'Diving Equipment', desc: 'Professional diving gear', features: ['Commercial helmets', 'Safety equipment', 'Communication systems'], price: '$15,000 - $25,000', media: 'media-helmet' },
        { id: 'filters', icon: 'fa-filter', title: 'Filtration Systems', desc: 'Water treatment solutions', features: ['10μ filtration', 'UV treatment', 'Waste processing'], price: '$500,000 +', media: 'media-filter' },
        { id: 'software', icon: 'fa-laptop', title: 'Software Platform', desc: 'Digital management system', features: ['Compliance tracking', 'Digital records', 'Real-time monitoring'], price: 'Contact for Pricing', media: 'media-software' },
        { id: 'handtools', icon: 'fa-tools', title: 'Hand Tools', desc: 'Professional marine hand tools', features: ['Specialized cleaning tools', 'Inspection equipment', 'Maintenance tools'], price: '$5,000 - $15,000', media: 'media-tools' }
    ];
    
    return products.map(product => `
        <div class="choice-card">
            <div class="choice-card-body">
                <div class="choice-media ${product.media}">
                    <i class="fas ${product.icon}"></i>
                </div>
                <div class="choice-icon">
                    <i class="fas ${product.icon}"></i>
                </div>
                <h3 class="choice-title">${product.title}</h3>
                <p class="choice-description">${product.desc}</p>
                <ul class="choice-features">
                    ${product.features.map(f => `<li>${f}</li>`).join('')}
                </ul>
                <p class="choice-price">${product.price}
                    <button class="contact-btn-inline" onclick="openContactModal()" title="Contact Our Team">
                        <i class="fas fa-phone"></i>
                    </button>
                </p>
                <div class="choice-actions">
                    <button class="btn-learn-more" onclick="showProductDetails('${product.id}')">
                        <i class="fas fa-info-circle"></i> Learn More
                    </button>
                    <button class="btn-select" onclick="selectChoice('${product.id}', '${product.title}', '${product.price}')">
                        Select <i class="fas fa-arrow-right"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function createROVSelection() {
    return `
        <div class="step" id="step3" style="animation-delay: 0.1s">
            <div class="step-header">
                <div class="step-number">3</div>
                <div class="step-title">
                    <h2>Select Your ROV Model</h2>
                    <p>Choose the perfect ROV for your operations</p>
                </div>
            </div>
            <button class="comparison-btn" onclick="showROVComparison()">
                <i class="fas fa-chart-bar"></i> Compare All Models
            </button>
            <div class="choices-grid">
                ${productTemplates.rov.models.map(model => `
                    <div class="choice-card">
                        <div class="choice-card-body">
                            <div class="choice-media media-rov">
                                <i class="fas fa-robot"></i>
                            </div>
                            <h3 class="choice-title">${model.name}</h3>
                            <p class="choice-description">${model.tagline}</p>
                            <ul class="choice-features">
                                ${model.features.map(f => `<li>${f}</li>`).join('')}
                            </ul>
                            <p class="choice-price">${model.price}</p>
                            <div class="choice-actions">
                                <button class="btn-learn-more" onclick="showROVPackages('${model.id}')">
                                    <i class="fas fa-box"></i> Packages
                                </button>
                                <button class="btn-select" onclick="selectROV('${model.id}', '${model.name}', '${model.price}')">
                                    Configure <i class="fas fa-arrow-right"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function createEquipmentSelection(serviceType) {
    // Get service details based on type
    const serviceDetails = {
        'scheduled-maintenance': {
            title: 'Scheduled Maintenance',
            description: 'Select the equipment you want to maintain',
            priceRange: '$2,000 - $8,000'
        },
        'emergency-repairs': {
            title: 'Emergency Repairs',
            description: 'Select the equipment that needs urgent repair',
            priceRange: '$5,000 - $20,000'
        },
        'certification-renewals': {
            title: 'Certification Renewals',
            description: 'Select the equipment requiring certification',
            priceRange: '$1,000 - $5,000'
        }
    };
    
    const service = serviceDetails[serviceType];
    
    return `
        <div class="step" id="step3" style="animation-delay: 0.1s">
            <div class="step-header">
                <div class="step-number">3</div>
                <div class="step-title">
                    <h2>${service.title}</h2>
                    <p>${service.description}</p>
                </div>
            </div>
            <div class="choices-grid">
                <!-- ROV Systems -->
                <div class="choice-card">
                    <div class="choice-card-body">
                        <div class="choice-media media-rov">
                            <i class="fas fa-robot"></i>
                        </div>
                        <div class="choice-icon">
                            <i class="fas fa-robot"></i>
                        </div>
                        <h3 class="choice-title">ROV Systems</h3>
                        <p class="choice-description">Comprehensive maintenance services for all ROV systems including Revolution, Pivot, and Photon models.</p>
                        <ul class="choice-features">
                            <li>Revolution ROV maintenance</li>
                            <li>Pivot ROV servicing</li>
                            <li>Photon ROV programs</li>
                        </ul>
                        <p class="choice-price">${service.priceRange}</p>
                        <div class="choice-actions">
                            <button class="btn-select" onclick="selectMaintenanceService('${serviceType}', 'ROV Systems', '${service.priceRange}')">
                                Select <i class="fas fa-arrow-right"></i>
                            </button>
                        </div>
                    </div>
                </div>
                
                <!-- Crawler Systems -->
                <div class="choice-card">
                    <div class="choice-card-body">
                        <div class="choice-media media-crawler">
                            <i class="fas fa-spider"></i>
                        </div>
                        <div class="choice-icon">
                            <i class="fas fa-spider"></i>
                        </div>
                        <h3 class="choice-title">Crawler Systems</h3>
                        <p class="choice-description">Specialized maintenance for hull cleaning robots and automated maintenance systems.</p>
                        <ul class="choice-features">
                            <li>ClinCrawler maintenance</li>
                            <li>VacMax Crawler servicing</li>
                            <li>Magnetic systems support</li>
                        </ul>
                        <p class="choice-price">${service.priceRange}</p>
                        <div class="choice-actions">
                            <button class="btn-select" onclick="selectMaintenanceService('${serviceType}', 'Crawler Systems', '${service.priceRange}')">
                                Select <i class="fas fa-arrow-right"></i>
                            </button>
                        </div>
                    </div>
                </div>
                
                <!-- Diving Equipment -->
                <div class="choice-card">
                    <div class="choice-card-body">
                        <div class="choice-media media-helmet">
                            <i class="fas fa-hard-hat"></i>
                        </div>
                        <div class="choice-icon">
                            <i class="fas fa-hard-hat"></i>
                        </div>
                        <h3 class="choice-title">Diving Equipment</h3>
                        <p class="choice-description">Professional maintenance services for commercial diving equipment and safety systems.</p>
                        <ul class="choice-features">
                            <li>Commercial helmet maintenance</li>
                            <li>Safety equipment testing</li>
                            <li>Communication systems</li>
                        </ul>
                        <p class="choice-price">${service.priceRange}</p>
                        <div class="choice-actions">
                            <button class="btn-select" onclick="selectMaintenanceService('${serviceType}', 'Diving Equipment', '${service.priceRange}')">
                                Select <i class="fas fa-arrow-right"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function showROVPackages(rovId) {
    const modal = document.getElementById('detailModal');
    const modalBody = document.getElementById('modalBody');
    const modalTitle = document.getElementById('modalTitle');
    
    const rov = productTemplates.rov.models.find(m => m.id === rovId);
    modalTitle.textContent = `${rov.name} Packages`;
    
    modalBody.innerHTML = `
        <div class="content-section">
            <h3>Pre-Configured ${rov.name} Packages</h3>
            <p>Select a package that matches your operational needs</p>
            
            <div class="packages-grid">
                ${rov.packages.map(pkg => `
                    <div class="package-card">
                        <div class="package-icon"></div>
                        <h4 class="package-name">${pkg.name}</h4>
                        <p class="package-description">${pkg.desc}</p>
                        <p class="choice-price">${pkg.price}</p>
                        <button class="package-select-btn" onclick="selectPackage('${rovId}', '${pkg.name}', '${pkg.price}')">
                            Select Package
                        </button>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    modal.style.display = 'flex';
}

function showROVSystems() {
    showProductDetails('rov');
}

function showROVComparison() {
    console.log('showROVComparison called');
    
    // Don't hide the fullscreen modal, instead show the comparison on top
    const modal = document.getElementById('detailModal');
    const modalBody = document.getElementById('modalBody');
    const modalTitle = document.getElementById('modalTitle');
    
    // Check if elements exist
    if (!modal || !modalBody || !modalTitle) {
        console.error('Modal elements not found:', { modal: !!modal, modalBody: !!modalBody, modalTitle: !!modalTitle });
        return;
    }
    
    modalTitle.textContent = 'ROV Comparison Chart';
    
    modalBody.innerHTML = `
        <div class="rov-comparison-container">
            <div class="rov-comparison-header">
                <h3>Compare ROV Models</h3>
            </div>
            
            <!-- ROV Models Header -->
            <div class="rov-models-header">
                <div class="rov-model-column">
                    <div class="rov-model-image">
                        <img src="./assets/rov/Revolution2.png" alt="REVOLUTION ROV" />
                    </div>
                    <h4 class="rov-model-name">REVOLUTION</h4>
                </div>
                <div class="rov-model-column">
                    <div class="rov-model-image">
                        <img src="./assets/rov/Pivot3.png" alt="PIVOT ROV" />
                    </div>
                    <h4 class="rov-model-name">PIVOT</h4>
                </div>
                <div class="rov-model-column">
                    <div class="rov-model-image">
                        <img src="./assets/rov/Photon4.png" alt="PHOTON ROV" />
                    </div>
                    <h4 class="rov-model-name">PHOTON</h4>
                </div>
                <div class="rov-model-column">
                    <div class="rov-model-image">
                        <img src="./assets/rov/dtg31.png" alt="DTG3 ROV" />
                    </div>
                    <h4 class="rov-model-name">DTG3</h4>
                </div>
            </div>

            <!-- Navigation Features Section -->
            <div class="feature-section">
                <h5 class="section-title">Navigation & Positioning</h5>
                
                <!-- Column Headers -->
                <div class="feature-row">
                    <div class="column-header">Feature</div>
                    <div class="column-header">REVOLUTION</div>
                    <div class="column-header">PIVOT</div>
                    <div class="column-header">PHOTON</div>
                    <div class="column-header">DTG3</div>
                </div>
                
                <div class="feature-row">
                    <div class="feature-info">
                        <div class="feature-icon">
                            <i class="fas fa-satellite-dish"></i>
                        </div>
                        <span class="feature-name">ROV GPS</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-check"></i>
                        <span>ROV GPS</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-check"></i>
                        <span>ROV GPS</span>
                    </div>
                    <div class="feature-cell not-included">
                        <i class="fas fa-times"></i>
                        <span>Not Included</span>
                    </div>
                    <div class="feature-cell not-included">
                        <i class="fas fa-times"></i>
                        <span>Not Included</span>
                    </div>
                </div>

                <div class="feature-row">
                    <div class="feature-info">
                        <div class="feature-icon">
                            <i class="fas fa-route"></i>
                        </div>
                        <span class="feature-name">Capture Position and Path with Dead Reckoning</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-check"></i>
                        <span>Capture Position and Path with Dead Reckoning</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-check"></i>
                        <span>Capture Position and Path with Dead Reckoning</span>
                    </div>
                    <div class="feature-cell not-included">
                        <i class="fas fa-times"></i>
                        <span>Not Included</span>
                    </div>
                    <div class="feature-cell not-included">
                        <i class="fas fa-times"></i>
                        <span>Not Included</span>
                    </div>
                </div>

                <div class="feature-row">
                    <div class="feature-info">
                        <div class="feature-icon">
                            <i class="fas fa-map-marked-alt"></i>
                        </div>
                        <span class="feature-name">Plot Waypoints with Mission Planner</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-check"></i>
                        <span>Plot Waypoints with Mission Planner</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-check"></i>
                        <span>Plot Waypoints with Mission Planner</span>
                    </div>
                    <div class="feature-cell not-included">
                        <i class="fas fa-times"></i>
                        <span>Not Included</span>
                    </div>
                    <div class="feature-cell not-included">
                        <i class="fas fa-times"></i>
                        <span>Not Included</span>
                    </div>
                </div>
            </div>

            <!-- Technical Specifications Section -->
            <div class="feature-section">
                <h5 class="section-title">Technical Specifications</h5>
                
                <!-- Column Headers -->
                <div class="feature-row">
                    <div class="column-header">Feature</div>
                    <div class="column-header">REVOLUTION</div>
                    <div class="column-header">PIVOT</div>
                    <div class="column-header">PHOTON</div>
                    <div class="column-header">DTG3</div>
                </div>
                
                <div class="feature-row">
                    <div class="feature-info">
                        <div class="feature-icon">
                            <i class="fas fa-sync-alt"></i>
                        </div>
                        <span class="feature-name">Sonar Rotation</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-sync-alt"></i>
                        <span>260° Sonar Rotation</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-sync-alt"></i>
                        <span>97° Sonar Rotation</span>
                    </div>
                    <div class="feature-cell not-included">
                        <i class="fas fa-times"></i>
                        <span>Not Included</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-sync-alt"></i>
                        <span>180° Sonar Rotation</span>
                    </div>
                </div>

                <div class="feature-row">
                    <div class="feature-info">
                        <div class="feature-icon">
                            <i class="fas fa-microchip"></i>
                        </div>
                        <span class="feature-name">Bridge</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-microchip"></i>
                        <span>BRIDGE</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-microchip"></i>
                        <span>BRIDGE</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-microchip"></i>
                        <span>BRIDGE</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-microchip"></i>
                        <span>BRIDGE</span>
                    </div>
                </div>

                <div class="feature-row">
                    <div class="feature-info">
                        <div class="feature-icon">
                            <i class="fas fa-video"></i>
                        </div>
                        <span class="feature-name">Camera Rotation</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-video"></i>
                        <span>260° Camera Rotation</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-video"></i>
                        <span>220° Camera Rotation</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-video"></i>
                        <span>215° Camera Rotation</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-video"></i>
                        <span>270° Camera Rotation</span>
                    </div>
                </div>

                <div class="feature-row">
                    <div class="feature-info">
                        <div class="feature-icon">
                            <i class="fas fa-wave-square"></i>
                        </div>
                        <span class="feature-name">Sensor Pod</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-wave-square"></i>
                        <span>SensorPod+</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-wave-square"></i>
                        <span>SensorPod+</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-circle"></i>
                        <span>Sensor Pod</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-circle"></i>
                        <span>Sensor Pod</span>
                    </div>
                </div>

                <div class="feature-row">
                    <div class="feature-info">
                        <div class="feature-icon">
                            <i class="fas fa-arrow-down"></i>
                        </div>
                        <span class="feature-name">DVL Compatible</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-arrow-down"></i>
                        <span>DVL Compatible</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-arrow-down"></i>
                        <span>DVL Compatible</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-arrow-down"></i>
                        <span>DVL Compatible</span>
                    </div>
                    <div class="feature-cell not-included">
                        <i class="fas fa-times"></i>
                        <span>Not Included</span>
                    </div>
                </div>
            </div>

            <!-- Physical Specifications Section -->
            <div class="feature-section">
                <h5 class="section-title">Physical Specifications</h5>
                
                <!-- Column Headers -->
                <div class="feature-row">
                    <div class="column-header">Feature</div>
                    <div class="column-header">REVOLUTION</div>
                    <div class="column-header">PIVOT</div>
                    <div class="column-header">PHOTON</div>
                    <div class="column-header">DTG3</div>
                </div>
                
                <div class="feature-row">
                    <div class="feature-info">
                        <div class="feature-icon">
                            <i class="fas fa-battery-full"></i>
                        </div>
                        <span class="feature-name">Batteries</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-battery-full"></i>
                        <span>Swappable Batteries</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-battery-full"></i>
                        <span>Swappable Batteries</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-battery-full"></i>
                        <span>Swappable Batteries (optional)</span>
                    </div>
                    <div class="feature-cell not-included">
                        <i class="fas fa-times"></i>
                        <span>Not Included</span>
                    </div>
                </div>

                <div class="feature-row">
                    <div class="feature-info">
                        <div class="feature-icon">
                            <i class="fas fa-water"></i>
                        </div>
                        <span class="feature-name">Depth Rating</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-water"></i>
                        <span>Depth Rating 305 m (1000 ft)</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-water"></i>
                        <span>Depth Rating 305 m (1000 ft)</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-water"></i>
                        <span>120 m (400 ft)</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-water"></i>
                        <span>Depth Rating 200 m (656 ft)</span>
                    </div>
                </div>

                <div class="feature-row">
                    <div class="feature-info">
                        <div class="feature-icon">
                            <i class="fas fa-weight-hanging"></i>
                        </div>
                        <span class="feature-name">Weight</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-weight-hanging"></i>
                        <span>Weighs 33.0 kg (72.7 lbs)</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-weight-hanging"></i>
                        <span>Weighs 23.6 kg (52.0 lbs)</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-weight-hanging"></i>
                        <span>Weighs 11.8 kg (26.1 lbs)</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-weight-hanging"></i>
                        <span>Weighs 8.5 kg (18.7 lbs)</span>
                    </div>
                </div>

                <div class="feature-row">
                    <div class="feature-info">
                        <div class="feature-icon">
                            <i class="fas fa-fan"></i>
                        </div>
                        <span class="feature-name">Thrusters</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-fan"></i>
                        <span>6 Thrusters</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-fan"></i>
                        <span>6 Thrusters</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-fan"></i>
                        <span>6 Thrusters</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-fan"></i>
                        <span>3 Thrusters</span>
                    </div>
                </div>
            </div>

            <!-- Additional Features Section -->
            <div class="feature-section">
                <h5 class="section-title">Additional Features</h5>
                
                <!-- Column Headers -->
                <div class="feature-row">
                    <div class="column-header">Feature</div>
                    <div class="column-header">REVOLUTION</div>
                    <div class="column-header">PIVOT</div>
                    <div class="column-header">PHOTON</div>
                    <div class="column-header">DTG3</div>
                </div>
                
                <div class="feature-row">
                    <div class="feature-info">
                        <div class="feature-icon">
                            <i class="fas fa-wrench"></i>
                        </div>
                        <span class="feature-name">Grabber Rotation</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-wrench"></i>
                        <span>260° Grabber Rotation</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-wrench"></i>
                        <span>97° Grabber Rotation</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-wrench"></i>
                        <span>Optional Grabber</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-wrench"></i>
                        <span>Optional Grabber</span>
                    </div>
                </div>

                <div class="feature-row">
                    <div class="feature-info">
                        <div class="feature-icon">
                            <i class="fas fa-ruler"></i>
                        </div>
                        <span class="feature-name">Laser Scaler</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-ruler"></i>
                        <span>Laser Scaler (100 mm)</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-ruler"></i>
                        <span>Laser Scaler (30 mm)</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-ruler"></i>
                        <span>Laser Scaler (30 mm)</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-ruler"></i>
                        <span>Laser Scaler (25 mm)</span>
                    </div>
                </div>

                <div class="feature-row">
                    <div class="feature-info">
                        <div class="feature-icon">
                            <i class="fas fa-link"></i>
                        </div>
                        <span class="feature-name">Tether Length / Range</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-link"></i>
                        <span>300 m (to 2 km)</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-link"></i>
                        <span>Tether Length 100 m (up to 400 m)</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-link"></i>
                        <span>Tether Length 100 m (up to 400 m)</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-link"></i>
                        <span>Tether Length 100 m (up to 400 m)</span>
                    </div>
                </div>

                <div class="feature-row">
                    <div class="feature-info">
                        <div class="feature-icon">
                            <i class="fas fa-bolt"></i>
                        </div>
                        <span class="feature-name">Direct Power</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-bolt"></i>
                        <span>Direct Power</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-bolt"></i>
                        <span>Direct Power</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-bolt"></i>
                        <span>Direct Power</span>
                    </div>
                    <div class="feature-cell not-included">
                        <i class="fas fa-times"></i>
                        <span>Not Included</span>
                    </div>
                </div>
            </div>

            <!-- Camera Features Section -->
            <div class="feature-section">
                <h5 class="section-title">Camera Features</h5>
                
                <!-- Column Headers -->
                <div class="feature-row">
                    <div class="column-header">Feature</div>
                    <div class="column-header">REVOLUTION</div>
                    <div class="column-header">PIVOT</div>
                    <div class="column-header">PHOTON</div>
                    <div class="column-header">DTG3</div>
                </div>
                
                <div class="feature-row">
                    <div class="feature-info">
                        <div class="feature-icon">
                            <i class="fas fa-camera"></i>
                        </div>
                        <span class="feature-name">Camera Optimization with 4k Camera</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-camera"></i>
                        <span>Camera Optimization with 4k Camera</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-camera"></i>
                        <span>Camera Optimization with 4k Camera</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-camera"></i>
                        <span>Camera Optimization with 4k Camera</span>
                    </div>
                    <div class="feature-cell included">
                        <i class="fas fa-camera"></i>
                        <span>Optional 4k Camera</span>
                    </div>
                </div>
            </div>

            <div class="comparison-actions">
                <button class="btn btn-primary" onclick="closeSalesModal();">
                    <i class="fas fa-arrow-left"></i> Back to ROV Systems
                </button>
            </div>
        </div>
    `;
    
    // Force modal to be visible with explicit styles
    modal.style.display = 'flex';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100%';
    modal.style.height = '100%';
    modal.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
    modal.style.zIndex = '10001';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    
    // Also ensure the modal content is visible
    const modalContent = modal.querySelector('.modal-content');
    if (modalContent) {
        modalContent.style.maxHeight = '90vh';
        modalContent.style.overflow = 'auto';
        modalContent.style.backgroundColor = 'white';
        modalContent.style.position = 'relative';
        modalContent.style.zIndex = '10002';
    }
    
    console.log('Modal should be visible now. Display:', modal.style.display, 'Z-index:', modal.style.zIndex);
    console.log('Modal element:', modal);
    console.log('Modal computed styles:', window.getComputedStyle(modal));
}



function showFinalStep() {
    const stepsContainer = document.getElementById('journeySteps');
    journeyState.currentStep++;
    
    const finalHtml = `
        <div class="step" id="step${journeyState.currentStep}" style="animation-delay: 0.1s">
            <div class="step-header">
                <div class="step-number">✓</div>
                <div class="step-title">
                    <h2>Your MarineStream Journey is Complete!</h2>
                    <p>Review your selections and request a detailed quote</p>
                </div>
            </div>
            <div style="text-align: center; padding: 2rem;">
                <div class="ship-icon" style="font-size: 4rem; color: var(--accent-color); margin-bottom: 1rem;">
                    <i class="fas fa-check-circle"></i>
                </div>
                <p style="font-size: 1.2rem; color: var(--text-medium); margin-bottom: 2rem;">
                    Perfect! We've charted your course. Your custom solution is ready.
                </p>
                <div class="case-studies">
                    <div class="case-study-card">
                        <div class="case-study-image">
                            <i class="fas fa-clipboard-check"></i>
                        </div>
                        <div class="case-study-content">
                            <h4 class="case-study-title">Review Your Summary</h4>
                            <p class="case-study-description">See all your selected solutions and estimated investment range.</p>
                        </div>
                    </div>
                    <div class="case-study-card">
                        <div class="case-study-image">
                            <i class="fas fa-paper-plane"></i>
                        </div>
                        <div class="case-study-content">
                            <h4 class="case-study-title">Request Detailed Quote</h4>
                            <p class="case-study-description">Get a comprehensive quote with personalized recommendations.</p>
                        </div>
                    </div>
                </div>
                <div style="margin-top: 2rem;">
                    <button class="btn btn-primary" onclick="showSummaryModal()" style="padding: 1rem 2rem; font-size: 1.1rem;">
                        <i class="fas fa-clipboard-check"></i>
                        Review & Request Quote
                    </button>
                </div>
            </div>
        </div>
    `;
    
    stepsContainer.insertAdjacentHTML('beforeend', finalHtml);
    document.getElementById(`step${journeyState.currentStep}`).scrollIntoView({ behavior: 'smooth' });
    
    // Update progress to 100%
    updateProgress();
}

function updateSummary() {
    // This function is now used for the summary modal
    populateSummaryModal();
}

function populateSummaryModal() {
    const selectedItems = document.getElementById('selectedItems');
    const summaryTotalRange = document.getElementById('summaryTotalRange');
    const quoteNumber = document.getElementById('quoteNumber');
    
    // Update quote number
    quoteNumber.textContent = journeyState.quoteNumber;
    
    // Clear and populate selected items
    selectedItems.innerHTML = '';
    
    let minTotal = 0;
    let maxTotal = 0;
    
    journeyState.selections.forEach(item => {
        const itemHtml = `
            <div class="selected-item">
                <span class="selected-item-name">${item.title}</span>
                <span class="selected-item-price">${item.price}</span>
            </div>
        `;
        selectedItems.insertAdjacentHTML('beforeend', itemHtml);
        
        // Parse price range
        if (item.price !== 'Custom Quote') {
            const matches = item.price.match(/\$?([\d,]+)/g);
            if (matches && matches.length >= 1) {
                const min = parseInt(matches[0].replace(/[$,]/g, ''));
                minTotal += min;
                if (matches.length >= 2) {
                    const max = parseInt(matches[1].replace(/[$,]/g, ''));
                    maxTotal += max;
                } else {
                    maxTotal += min;
                }
            }
        }
    });
    
    // Update total range
    if (minTotal > 0) {
        summaryTotalRange.textContent = `$${minTotal.toLocaleString()} - $${maxTotal.toLocaleString()}`;
    } else {
        summaryTotalRange.textContent = 'Custom Quote';
    }
}



function addNavDot() {
    // Navigation dots removed for simplified UI
    console.log('Navigation dot would be added here');
}

function updateContactMessage() {
    const message = document.getElementById('message');
    const journey = journeyState.selections.map(s => s.title).join(' → ');
    message.value = `My MarineStream Journey: ${journey}\n\nI'm interested in learning more about these solutions for my maritime operations.`;
}

// Summary Modal Functions
function showSummaryModal() {
    const modal = document.getElementById('summaryModal');
    if (modal) {
        // Populate the modal with current selections
        populateSummaryModal();
        
        // Show the modal
        modal.style.display = 'flex';
        modal.classList.add('active');
        document.body.classList.add('modal-open');
        document.documentElement.classList.add('modal-open');
        
        // Add smooth entrance animation
        setTimeout(() => {
            modal.style.opacity = '1';
        }, 10);
    }
}

function hideSummaryModal() {
    const modal = document.getElementById('summaryModal');
    if (modal) {
        modal.style.opacity = '0';
        modal.classList.remove('active');
        document.body.classList.remove('modal-open');
        document.documentElement.classList.remove('modal-open');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }
}

// Initialize summary modal functionality
document.addEventListener('DOMContentLoaded', function() {
    initSummaryModal();
});

function initSummaryModal() {
    const summaryModal = document.getElementById('summaryModal');
    const summaryCloseBtn = document.querySelector('.summary-close-btn');
    const quoteRequestForm = document.getElementById('quoteRequestForm');
    
    if (!summaryModal) return;
    
    // Handle close button
    if (summaryCloseBtn) {
        summaryCloseBtn.addEventListener('click', () => {
            hideSummaryModal();
        });
    }
    
    // Handle form submission
    if (quoteRequestForm) {
        quoteRequestForm.addEventListener('submit', handleQuoteRequest);
    }
    
    // Close modal when clicking outside
    summaryModal.addEventListener('click', (e) => {
        if (e.target === summaryModal) {
            hideSummaryModal();
        }
    });
    
    // Handle escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && summaryModal.style.display === 'flex') {
            hideSummaryModal();
        }
    });
}

function handleQuoteRequest(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = form.querySelector('.quote-submit-btn');
    const formData = new FormData(form);
    
    // Show loading state
    form.classList.add('loading');
    submitBtn.disabled = true;
    submitBtn.classList.add('loading');
    
    try {
        // Validate required fields
        const name = formData.get('name');
        const company = formData.get('company');
        const email = formData.get('email');
        const consent = formData.get('consent');
        
        if (!name || !company || !email || !consent) {
            throw new Error('Please fill in all required fields and agree to receive communications.');
        }
        
        // Validate email
        if (!isValidEmail(email)) {
            throw new Error('Please enter a valid email address.');
        }
        
        // Prepare data
        const data = {
            quoteNumber: journeyState.quoteNumber,
            name: name,
            company: company,
            email: email,
            phone: formData.get('phone') || null,
            role: formData.get('role') || null,
            message: formData.get('message') || null,
            journey: journeyState.selections,
            estimatedRange: document.getElementById('summaryTotalRange').textContent
        };
        
        // In production, this would send to your backend
        console.log('Quote request submission:', data);
        
        // Show success modal
        hideSummaryModal();
        setTimeout(() => {
            showQuoteSuccessModal();
        }, 300);
        
    } catch (error) {
        console.error('Quote request error:', error);
        showQuoteRequestError(error.message || 'An error occurred. Please try again.');
    } finally {
        // Remove loading state
        form.classList.remove('loading');
        submitBtn.disabled = false;
        submitBtn.classList.remove('loading');
    }
}

function showQuoteRequestError(message) {
    const modalBody = document.querySelector('.summary-modal-body');
    if (modalBody) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'quote-error';
        errorDiv.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <span>${message}</span>
            </div>
        `;
        
        // Insert error message at the top of the form
        const form = modalBody.querySelector('.quote-form');
        if (form) {
            form.insertBefore(errorDiv, form.firstChild);
            
            // Remove error message after 5 seconds
            setTimeout(() => {
                if (errorDiv.parentNode) {
                    errorDiv.remove();
                }
            }, 5000);
        }
    }
}

// Form Handler (legacy - now handled by summary modal)
document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            showSummaryModal();
        });
    }
});

// Quote Success Modal Functions
function showQuoteSuccessModal() {
    const modal = document.getElementById('quoteSuccessModal');
    if (modal) {
        modal.style.display = 'flex';
        modal.classList.add('active');
        document.body.classList.add('modal-open');
        document.documentElement.classList.add('modal-open');
        
        // Add smooth entrance animation
        setTimeout(() => {
            modal.style.opacity = '1';
        }, 10);
    }
}

function hideQuoteSuccessModal() {
    const modal = document.getElementById('quoteSuccessModal');
    if (modal) {
        modal.style.opacity = '0';
        modal.classList.remove('active');
        document.body.classList.remove('modal-open');
        document.documentElement.classList.remove('modal-open');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }
}

// Initialize quote system functionality
document.addEventListener('DOMContentLoaded', function() {
    initQuoteSuccessModal();
    initQuoteReviewModal();
    initQuoteSubmissionForm();
    updateQuoteDisplay(); // Initialize quote button display
    
    // Test function for debugging
    window.testQuoteSystem = function() {
        console.log('Testing quote system...');
        console.log('Quote state:', quoteState);
        console.log('Quote button:', document.getElementById('quoteButton'));
        addToQuote('test-item', 'Test Product', '$1,000', 'Test Category', {test: true});
    };
});

function initQuoteSuccessModal() {
    const quoteSuccessModal = document.getElementById('quoteSuccessModal');
    const quoteSuccessCloseBtn = document.querySelector('.quote-success-close-btn');
    
    if (!quoteSuccessModal) return;
    
    // Handle close button
    if (quoteSuccessCloseBtn) {
        quoteSuccessCloseBtn.addEventListener('click', () => {
            hideQuoteSuccessModal();
        });
    }
    
    // Close modal when clicking outside
    quoteSuccessModal.addEventListener('click', (e) => {
        if (e.target === quoteSuccessModal) {
            hideQuoteSuccessModal();
        }
    });
    
    // Handle escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && quoteSuccessModal.style.display === 'flex') {
            hideQuoteSuccessModal();
        }
    });
}

function initQuoteReviewModal() {
    const quoteReviewModal = document.getElementById('quoteReviewModal');
    const quoteReviewCloseBtn = document.querySelector('.quote-review-close-btn');
    
    if (!quoteReviewModal) return;
    
    // Handle close button
    if (quoteReviewCloseBtn) {
        quoteReviewCloseBtn.addEventListener('click', () => {
            hideQuoteReviewModal();
        });
    }
    
    // Close modal when clicking outside
    quoteReviewModal.addEventListener('click', (e) => {
        if (e.target === quoteReviewModal) {
            hideQuoteReviewModal();
        }
    });
    
    // Handle escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && quoteReviewModal.style.display === 'flex') {
            hideQuoteReviewModal();
        }
    });
}

function initQuoteSubmissionForm() {
    const quoteSubmissionForm = document.getElementById('quoteSubmissionForm');
    
    if (!quoteSubmissionForm) return;
    
    // Handle form submission
    quoteSubmissionForm.addEventListener('submit', (e) => {
        e.preventDefault();
        submitQuote();
    });
}

// Close modal when clicking outside
document.getElementById('detailModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeSalesModal();
    }
});

// --- Newsletter Subscribe Modal Logic (copied/adapted from blog.js) ---
// --- Unified Modal System Integration ---
// All auto-popup and cookie logic removed - modal only shows on user request

// Initialize subscribe modal functionality
document.addEventListener('DOMContentLoaded', function() {
    initSubscribeModal();
});

/**
 * Initialize subscribe modal functionality
 */
function initSubscribeModal() {
    const subscribeModal = document.getElementById('subscribe-modal');
    const subscribeForm = document.getElementById('subscribe-form');
    const subscribeCloseBtn = document.querySelector('.subscribe-close-btn');
    const subscribeCancelBtn = document.querySelector('.subscribe-cancel-btn');
    
    if (!subscribeModal || !subscribeForm) return;
    
    // Handle form submission
    subscribeForm.addEventListener('submit', handleSubscribeSubmit);
    
    // Handle close button
    if (subscribeCloseBtn) {
        subscribeCloseBtn.addEventListener('click', () => {
            hideSubscribeModal();
        });
    }
    
    // Handle cancel button
    if (subscribeCancelBtn) {
        subscribeCancelBtn.addEventListener('click', () => {
            hideSubscribeModal();
        });
    }
    
    // Close modal when clicking outside
    subscribeModal.addEventListener('click', (e) => {
        if (e.target === subscribeModal) {
            hideSubscribeModal();
        }
    });
    
    // Handle escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && subscribeModal.style.display === 'flex') {
            hideSubscribeModal();
        }
    });
}


window.showQuoteSuccessModal = showQuoteSuccessModal;
window.hideQuoteSuccessModal = hideQuoteSuccessModal;
window.showSummaryModal = showSummaryModal;
window.hideSummaryModal = hideSummaryModal;

// Initialize page when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('Sales page loaded');
    
    // Initialize modals
    initSummaryModal();
    initQuoteSuccessModal();
    initSubscribeModal();
    
    // Update progress (removed progress bar functionality)
    updateProgress();
    
    // Add navigation dots (removed for simplified UI)
    addNavDot();
});

// Enhanced Mobile JavaScript Functionality

// Mobile-specific utility functions
function isMobileDevice() {
    return window.innerWidth <= 768;
}

function isSmallMobileDevice() {
    return window.innerWidth <= 479;
}

// Enhanced mobile touch handling
function addMobileTouchHandlers() {
    if (!isMobileDevice()) return;
    
    // Add touch feedback to choice cards
    const choiceCards = document.querySelectorAll('.choice-card');
    choiceCards.forEach(card => {
        card.addEventListener('touchstart', function() {
            this.style.transform = 'scale(0.98)';
        });
        
        card.addEventListener('touchend', function() {
            this.style.transform = '';
        });
    });
    
    // Add touch feedback to buttons
    const buttons = document.querySelectorAll('.btn-learn-more, .quote-button, .product-learn-more, .product-model .btn, .form-actions .btn');
    buttons.forEach(button => {
        button.addEventListener('touchstart', function() {
            this.style.transform = 'scale(0.95)';
        });
        
        button.addEventListener('touchend', function() {
            this.style.transform = '';
        });
    });
    
    // Add touch feedback to modal close buttons
    const closeButtons = document.querySelectorAll('.modal-close, .quote-review-close-btn, .quote-success-close-btn');
    closeButtons.forEach(button => {
        button.addEventListener('touchstart', function() {
            this.style.transform = 'scale(0.9)';
        });
        
        button.addEventListener('touchend', function() {
            this.style.transform = '';
        });
    });
}

// Enhanced mobile modal handling
function enhanceMobileModals() {
    if (!isMobileDevice()) return;
    
    // Prevent body scroll when modal is open
    function preventBodyScroll() {
        document.body.style.overflow = 'hidden';
        document.body.style.position = 'fixed';
        document.body.style.width = '100%';
    }
    
    function restoreBodyScroll() {
        document.body.style.overflow = '';
        document.body.style.position = '';
        document.body.style.width = '';
    }
    
    // Enhanced modal open
    const originalShowProductDetails = window.showProductDetails;
    window.showProductDetails = function(productId) {
        preventBodyScroll();
        originalShowProductDetails.call(this, productId);
    };
    
    // Enhanced modal close
    const originalCloseSalesModal = window.closeSalesModal;
    window.closeSalesModal = function() {
        restoreBodyScroll();
        originalCloseSalesModal.call(this);
    };
    
    // Enhanced quote review modal
    const originalShowQuoteReviewModal = window.showQuoteReviewModal;
    window.showQuoteReviewModal = function() {
        preventBodyScroll();
        originalShowQuoteReviewModal.call(this);
    };
    
    const originalHideQuoteReviewModal = window.hideQuoteReviewModal;
    window.hideQuoteReviewModal = function() {
        restoreBodyScroll();
        originalHideQuoteReviewModal.call(this);
    };
    
    // Enhanced quote success modal
    const originalShowQuoteSuccessModal = window.showQuoteSuccessModal;
    window.showQuoteSuccessModal = function() {
        preventBodyScroll();
        originalShowQuoteSuccessModal.call(this);
    };
    
    const originalHideQuoteSuccessModal = window.hideQuoteSuccessModal;
    window.hideQuoteSuccessModal = function() {
        restoreBodyScroll();
        originalHideQuoteSuccessModal.call(this);
    };
}

// Enhanced mobile form handling
function enhanceMobileForms() {
    if (!isMobileDevice()) return;
    
    // Improve form field focus on mobile
    const formFields = document.querySelectorAll('input, select, textarea');
    formFields.forEach(field => {
        field.addEventListener('focus', function() {
            // Scroll to field on focus
            setTimeout(() => {
                this.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'center' 
                });
            }, 300);
        });
    });
    
    // Enhanced mobile form validation
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            const requiredFields = form.querySelectorAll('[required]');
            let isValid = true;
            
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    isValid = false;
                    field.style.borderColor = '#e53e3e';
                    
                    // Show mobile-friendly error
                    const errorMsg = document.createElement('div');
                    errorMsg.className = 'mobile-error-message';
                    errorMsg.textContent = 'This field is required';
                    errorMsg.style.cssText = `
                        color: #e53e3e;
                        font-size: 0.8rem;
                        margin-top: 0.25rem;
                        display: flex;
                        align-items: center;
                        gap: 0.25rem;
                    `;
                    
                    // Remove existing error message
                    const existingError = field.parentNode.querySelector('.mobile-error-message');
                    if (existingError) {
                        existingError.remove();
                    }
                    
                    field.parentNode.appendChild(errorMsg);
                } else {
                    field.style.borderColor = '';
                    const existingError = field.parentNode.querySelector('.mobile-error-message');
                    if (existingError) {
                        existingError.remove();
                    }
                }
            });
            
            if (!isValid) {
                e.preventDefault();
                // Show mobile-friendly notification
                showMobileNotification('Please fill in all required fields', 'error');
            }
        });
    });
}

// Enhanced mobile notifications
function showMobileNotification(message, type = 'info') {
    if (!isMobileDevice()) return;
    
    const notification = document.createElement('div');
    notification.className = `mobile-notification mobile-notification-${type}`;
    notification.innerHTML = `
        <div class="mobile-notification-content">
            <i class="fas fa-${type === 'error' ? 'exclamation-circle' : type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        left: 10px;
        right: 10px;
        background: ${type === 'error' ? '#FEE2E2' : type === 'success' ? '#D1FAE5' : '#DBEAFE'};
        color: ${type === 'error' ? '#DC2626' : type === 'success' ? '#065F46' : '#1E40AF'};
        padding: 1rem;
        border-radius: 0.5rem;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        z-index: 10000;
        font-size: 0.9rem;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        animation: slideInDown 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutUp 0.3s ease-out';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

// Enhanced mobile quote system
function enhanceMobileQuoteSystem() {
    if (!isMobileDevice()) return;
    
    // Improve quote button visibility on mobile
    const quoteButton = document.getElementById('quoteButton');
    if (quoteButton) {
        // Make quote button sticky on mobile
        quoteButton.style.position = 'sticky';
        quoteButton.style.top = '60px';
        quoteButton.style.zIndex = '100';
        quoteButton.style.backgroundColor = 'var(--accent-color)';
        quoteButton.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
    }
    
    // Enhanced mobile quote confirmation
    const originalShowQuoteConfirmation = window.showQuoteConfirmation;
    window.showQuoteConfirmation = function(productName) {
        if (isMobileDevice()) {
            showMobileNotification(`${productName} added to quote`, 'success');
        } else {
            originalShowQuoteConfirmation.call(this, productName);
        }
    };
    
    // Enhanced mobile floating notification
    const originalShowFloatingNotification = window.showFloatingNotification;
    window.showFloatingNotification = function(productName) {
        if (isMobileDevice()) {
            // Use mobile notification instead of floating notification
            showMobileNotification(`${productName} added to quote`, 'success');
        } else {
            originalShowFloatingNotification.call(this, productName);
        }
    };
}

// Enhanced mobile scroll handling
function enhanceMobileScroll() {
    if (!isMobileDevice()) return;
    
    // Smooth scroll for anchor links
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Prevent zoom on double tap
    let lastTouchEnd = 0;
    document.addEventListener('touchend', function(event) {
        const now = (new Date()).getTime();
        if (now - lastTouchEnd <= 300) {
            event.preventDefault();
        }
        lastTouchEnd = now;
    }, false);
}

// Enhanced mobile keyboard handling
function enhanceMobileKeyboard() {
    if (!isMobileDevice()) return;
    
    // Handle viewport changes when keyboard appears
    let initialViewportHeight = window.innerHeight;
    
    window.addEventListener('resize', function() {
        const currentHeight = window.innerHeight;
        const heightDifference = initialViewportHeight - currentHeight;
        
        if (heightDifference > 150) {
            // Keyboard is likely open
            document.body.style.height = `${currentHeight}px`;
            document.body.style.overflow = 'hidden';
        } else {
            // Keyboard is likely closed
            document.body.style.height = '';
            document.body.style.overflow = '';
        }
    });
    
    // Focus management for mobile
    const focusableElements = document.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Tab') {
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            
            if (e.shiftKey && document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            } else if (!e.shiftKey && document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        }
    });
}

// Initialize all mobile enhancements
function initializeMobileEnhancements() {
    if (!isMobileDevice()) return;
    
    console.log('Initializing mobile enhancements for sales page');
    
    addMobileTouchHandlers();
    enhanceMobileModals();
    enhanceMobileForms();
    enhanceMobileQuoteSystem();
    enhanceMobileScroll();
    enhanceMobileKeyboard();
    
    // Add mobile-specific CSS classes
    document.body.classList.add('mobile-device');
    if (isSmallMobileDevice()) {
        document.body.classList.add('small-mobile-device');
    }
}

// Enhanced mobile quote display
function updateQuoteDisplay() {
    const quoteCount = quoteState.items.length;
    const quoteButton = document.getElementById('quoteButton');
    
    console.log('Updating quote display, count:', quoteCount);
    console.log('Quote button found:', !!quoteButton);
    
    if (quoteButton) {
        // Create the button content with a badge
        let buttonContent = `
            <i class="fas fa-shopping-cart"></i>
            <span>Quote</span>
        `;
        
        // Add badge if there are items
        if (quoteCount > 0) {
            buttonContent += `<span class="quote-badge">${quoteCount}</span>`;
        }
        
        quoteButton.innerHTML = buttonContent;
        
        if (quoteCount > 0) {
            quoteButton.classList.add('has-items');
            quoteButton.style.background = 'var(--success)';
            
            // Enhanced mobile quote button animation
            if (isMobileDevice()) {
                quoteButton.style.animation = 'pulse 2s infinite';
                quoteButton.style.transform = 'scale(1.05)';
            }
            
            console.log('Quote button updated with items');
        } else {
            quoteButton.classList.remove('has-items');
            quoteButton.style.background = 'var(--accent-color)';
            
            // Reset mobile animations
            if (isMobileDevice()) {
                quoteButton.style.animation = '';
                quoteButton.style.transform = '';
            }
            
            console.log('Quote button updated without items');
        }
    } else {
        console.error('Quote button not found!');
    }
    
    console.log('Quote display updated:', quoteCount, 'items');
}

// Initialize mobile enhancements when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeMobileEnhancements();
    initializeCarousels(); // Add carousel initialization
});

// Initialize carousels function
function initializeCarousels() {
    // Initialize all product carousels
    const carouselIds = ['crawler-systems', 'diving-systems', 'filters-systems', 'software-systems', 'handtools-systems'];
    
    carouselIds.forEach((carouselId, index) => {
        setTimeout(() => {
            startProductAutoScroll(carouselId);
        }, 1000 + (index * 200)); // Stagger the initialization
    });
}

// Re-initialize mobile enhancements on window resize
let resizeTimeout;
window.addEventListener('resize', function() {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(function() {
        initializeMobileEnhancements();
    }, 250);
});

// Reusable Tab System
function createTabSystem(tabs, activeTab = 0) {
    const tabContainer = document.createElement('div');
    tabContainer.className = 'tab-system';
    
    const tabHeaders = document.createElement('div');
    tabHeaders.className = 'tab-headers';
    
    const tabContent = document.createElement('div');
    tabContent.className = 'tab-content';
    
    tabs.forEach((tab, index) => {
        const tabHeader = document.createElement('button');
        tabHeader.className = `tab-header ${index === activeTab ? 'active' : ''}`;
        tabHeader.setAttribute('data-tab', index);
        tabHeader.innerHTML = `
            <i class="${tab.icon}"></i>
            <span>${tab.title}</span>
        `;
        
        const tabPanel = document.createElement('div');
        tabPanel.className = `tab-panel ${index === activeTab ? 'active' : ''}`;
        tabPanel.setAttribute('data-tab', index);
        tabPanel.innerHTML = tab.content;
        
        tabHeaders.appendChild(tabHeader);
        tabContent.appendChild(tabPanel);
    });
    
    tabContainer.appendChild(tabHeaders);
    tabContainer.appendChild(tabContent);
    
    // Add tab switching functionality
    tabHeaders.addEventListener('click', (e) => {
        if (e.target.closest('.tab-header')) {
            const clickedTab = e.target.closest('.tab-header');
            const tabIndex = parseInt(clickedTab.getAttribute('data-tab'));
            
            // Update active states
            tabHeaders.querySelectorAll('.tab-header').forEach(header => {
                header.classList.remove('active');
            });
            tabContent.querySelectorAll('.tab-panel').forEach(panel => {
                panel.classList.remove('active');
            });
            
            clickedTab.classList.add('active');
            tabContent.querySelector(`[data-tab="${tabIndex}"]`).classList.add('active');
        }
    });
    
    return tabContainer;
}

// Full-Screen Tab System
function createFullscreenTabSystem(tabs, activeTab = 0) {
    const tabContainer = document.createElement('div');
    tabContainer.className = 'fullscreen-tab-system';
    
    const tabHeaders = document.createElement('div');
    tabHeaders.className = 'fullscreen-tab-headers';
    
    const tabContent = document.createElement('div');
    tabContent.className = 'fullscreen-tab-content';
    
    tabs.forEach((tab, index) => {
        const tabHeader = document.createElement('button');
        tabHeader.className = `fullscreen-tab-header ${index === activeTab ? 'active' : ''}`;
        tabHeader.setAttribute('data-tab', index);
        tabHeader.innerHTML = `
            <i class="${tab.icon}"></i>
            <span>${tab.title}</span>
        `;
        
        const tabPanel = document.createElement('div');
        tabPanel.className = `fullscreen-tab-panel ${index === activeTab ? 'active' : ''}`;
        tabPanel.setAttribute('data-tab', index);
        tabPanel.innerHTML = tab.content;
        
        tabHeaders.appendChild(tabHeader);
        tabContent.appendChild(tabPanel);
    });
    
    tabContainer.appendChild(tabHeaders);
    tabContainer.appendChild(tabContent);
    
    // Add tab switching functionality
    tabHeaders.addEventListener('click', (e) => {
        if (e.target.closest('.fullscreen-tab-header')) {
            const clickedTab = e.target.closest('.fullscreen-tab-header');
            const tabIndex = parseInt(clickedTab.getAttribute('data-tab'));
            
            // Update active states
            tabHeaders.querySelectorAll('.fullscreen-tab-header').forEach(header => {
                header.classList.remove('active');
            });
            tabContent.querySelectorAll('.fullscreen-tab-panel').forEach(panel => {
                panel.classList.remove('active');
            });
            
            clickedTab.classList.add('active');
            tabContent.querySelector(`[data-tab="${tabIndex}"]`).classList.add('active');
        }
    });
    
    return tabContainer;
}

// Carousel Functions
let carouselIntervals = {};

function changeSlide(rovKey, direction) {
    const carousel = document.querySelector(`[data-rov="${rovKey}"]`);
    if (!carousel) return;
    
    const slides = carousel.querySelectorAll('.carousel-slide');
    const dots = carousel.querySelectorAll('.carousel-dot');
    const activeSlide = carousel.querySelector('.carousel-slide.active');
    const activeDot = carousel.querySelector('.carousel-dot.active');
    
    if (!activeSlide) return;
    
    let currentIndex = parseInt(activeSlide.getAttribute('data-slide'));
    let newIndex = currentIndex + direction;
    
    // Handle wrap-around
    if (newIndex < 0) {
        newIndex = slides.length - 1;
    } else if (newIndex >= slides.length) {
        newIndex = 0;
    }
    
    // Update active states
    activeSlide.classList.remove('active');
    activeDot.classList.remove('active');
    
    slides[newIndex].classList.add('active');
    dots[newIndex].classList.add('active');
}

function startAutoScroll(rovKey) {
    const carousel = document.querySelector(`[data-rov="${rovKey}"]`);
    if (!carousel) return;
    
    const slides = carousel.querySelectorAll('.carousel-slide');
    if (slides.length <= 1) return; // Don't auto-scroll if only one image
    
    // Clear existing interval if any
    if (carouselIntervals[rovKey]) {
        clearInterval(carouselIntervals[rovKey]);
    }
    
    // Start auto-scroll every 3 seconds
    carouselIntervals[rovKey] = setInterval(() => {
        changeSlide(rovKey, 1);
    }, 3000);
}

function stopAutoScroll(rovKey) {
    if (carouselIntervals[rovKey]) {
        clearInterval(carouselIntervals[rovKey]);
        delete carouselIntervals[rovKey];
    }
}

function goToSlide(rovKey, slideIndex) {
    const carousel = document.querySelector(`[data-rov="${rovKey}"]`);
    if (!carousel) return;
    
    const slides = carousel.querySelectorAll('.carousel-slide');
    const dots = carousel.querySelectorAll('.carousel-dot');
    
    // Remove active class from all slides and dots
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    // Add active class to selected slide and dot
    slides[slideIndex].classList.add('active');
    dots[slideIndex].classList.add('active');
}

// Product Carousel Functions
function changeProductSlide(carouselId, direction) {
    const carousel = document.querySelector(`[data-carousel="${carouselId}"]`);
    if (!carousel) return;
    
    const slides = carousel.querySelectorAll('.carousel-slide');
    const activeSlide = carousel.querySelector('.carousel-slide.active');
    
    if (!activeSlide) return;
    
    let currentIndex = parseInt(activeSlide.getAttribute('data-slide'));
    let newIndex = currentIndex + direction;
    
    // Handle wrap-around
    if (newIndex < 0) {
        newIndex = slides.length - 1;
    } else if (newIndex >= slides.length) {
        newIndex = 0;
    }
    
    // Update active states
    activeSlide.classList.remove('active');
    slides[newIndex].classList.add('active');
}

function startProductAutoScroll(carouselId) {
    const carousel = document.querySelector(`[data-carousel="${carouselId}"]`);
    if (!carousel) return;
    
    const slides = carousel.querySelectorAll('.carousel-slide');
    if (slides.length <= 1) return;
    
    // Clear existing interval if any
    if (carouselIntervals[carouselId]) {
        clearInterval(carouselIntervals[carouselId]);
    }
    
    // Start auto-scroll every 2.5 seconds (faster than ROV tabs)
    carouselIntervals[carouselId] = setInterval(() => {
        changeProductSlide(carouselId, 1);
    }, 2500);
}

function stopProductAutoScroll(carouselId) {
    if (carouselIntervals[carouselId]) {
        clearInterval(carouselIntervals[carouselId]);
        delete carouselIntervals[carouselId];
    }
}

// ROV Data Configuration
const rovModels = {
    revolution: {
        name: 'Revolution ROV',
        icon: 'fas fa-rocket',
        price: 'Starting from: $75,000',
        description: 'Ultimate inspection platform with 6 thrusters and 305m depth rating',
        specs: {
            'Depth Rating': '305m (1000ft)',
            'Thrusters': '6',
            'Weight': '55 lbs',
            'Battery Life': 'Up to 6 Hrs',
            'Camera Rotation': '260°',
            'Sonar Rotation': '260°',
            'NAV Package': 'Available'
        },
        features: [
            'Advanced 6-thruster propulsion system',
            'Extended battery life for long operations',
            'Full 260° camera and sonar rotation',
            'Professional inspection capabilities',
            'Compatible with all MarineStream platforms'
        ],
        image: 'assets/rov/revolution-rov.jpg'
    },
    pivot: {
        name: 'Pivot ROV',
        icon: 'fas fa-sync-alt',
        price: 'Starting from: $33,000',
        description: 'Versatile mid-range solution with 270° camera rotation',
        specs: {
            'Depth Rating': '305m (1000ft)',
            'Thrusters': '6',
            'Weight': '35 lbs',
            'Battery Life': '2 to 3 Hrs',
            'Camera Rotation': '220°',
            'Sonar Rotation': '97°',
            'NAV Package': 'Available'
        },
        features: [
            'Balanced performance and portability',
            '270° camera rotation for comprehensive inspection',
            'Efficient power management',
            'Ideal for routine maintenance operations',
            'Easy deployment and recovery'
        ],
        image: 'assets/rov/pivot-rov.jpg'
    },
    photon: {
        name: 'Photon ROV',
        icon: 'fas fa-lightbulb',
        price: 'Starting from: $25,000',
        description: 'Compact inspection unit with ultra-portable design',
        specs: {
            'Depth Rating': '120m (400ft)',
            'Thrusters': '6',
            'Weight': '25.4 lbs',
            'Battery Life': '2 to 3 Hrs',
            'Camera Rotation': '220°',
            'Sonar Rotation': '0°',
            'NAV Package': 'Available'
        },
        features: [
            'Ultra-portable design for easy transport',
            'Perfect for shallow water operations',
            'Cost-effective inspection solution',
            'Quick deployment capabilities',
            'Ideal for rapid assessment missions'
        ],
        image: 'assets/rov/photon-rov.jpg'
    },
    dtg3: {
        name: 'DTG3 ROV',
        icon: 'fas fa-cog',
        price: 'Starting from: $16,000',
        description: 'Advanced deep-water inspection and intervention platform',
        specs: {
            'Depth Rating': '3000m (9840ft)',
            'Thrusters': '8',
            'Weight': '120 lbs',
            'Battery Life': 'Up to 8 Hrs',
            'Camera Rotation': '360°',
            'Sonar Rotation': '360°',
            'NAV Package': 'Standard'
        },
        features: [
            'Deep-water capability up to 3000m',
            'Advanced 8-thruster propulsion system',
            '360° full rotation capabilities',
            'Extended operational range',
            'Professional intervention capabilities',
            'Compatible with advanced tooling systems'
        ],
        image: 'assets/rov/dtg3-rov.jpg'
    }
};

function createROVTabContent(rovKey) {
    const rov = rovModels[rovKey];
    
    // Define carousel images for each ROV model
    const carouselImages = {
        revolution: [
            './assets/rov/Revolution1.png',
            './assets/rov/Revolution2.png',
            './assets/rov/Revolution3.png',
            './assets/rov/Revolution4.png'
        ],
        pivot: [
            './assets/rov/Pivot1.png',
            './assets/rov/Pivot2.png',
            './assets/rov/Pivot3.png',
            './assets/rov/Pivot4.png',
            './assets/rov/Pivot5.png'
        ],
        photon: [
            './assets/rov/Photon1.png',
            './assets/rov/Photon2.png',
            './assets/rov/Photon3.png',
            './assets/rov/Photon4.png'
        ],
        dtg3: [
            './assets/rov/dtg31.png',
            './assets/rov/dtg32.png',
            './assets/rov/dtg33.png',
            './assets/rov/dtg34.png'
        ]
    };
    
    const images = carouselImages[rovKey] || [];
    
    return `
        <div class="rov-tab-content">
            <div class="rov-header">
                <div class="rov-icon">
                    <i class="${rov.icon}"></i>
                </div>
                <div class="rov-info">
                    <h3>${rov.name}</h3>
                    <p class="rov-description">${rov.description}</p>
                    <div class="rov-price">${rov.price}</div>
                </div>
            </div>
            
            <div class="rov-content">
                <div class="rov-media">
                    <div class="rov-carousel" data-rov="${rovKey}" onmouseenter="stopAutoScroll('${rovKey}')" onmouseleave="startAutoScroll('${rovKey}')">
                        <div class="carousel-container">
                            ${images.map((image, index) => `
                                <div class="carousel-slide ${index === 0 ? 'active' : ''}" data-slide="${index}">
                                    <img src="${image}" alt="${rov.name} - Image ${index + 1}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                    <div class="carousel-placeholder" style="display: none;">
                                        <i class="${rov.icon}"></i>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                        
                        ${images.length > 1 ? `
                            <div class="carousel-auto-scroll-indicator">
                                <i class="fas fa-play"></i> Auto
                            </div>
                            <button class="carousel-btn carousel-prev" onclick="changeSlide('${rovKey}', -1); stopAutoScroll('${rovKey}'); setTimeout(() => startAutoScroll('${rovKey}'), 5000);">
                                <i class="fas fa-chevron-left"></i>
                            </button>
                            <button class="carousel-btn carousel-next" onclick="changeSlide('${rovKey}', 1); stopAutoScroll('${rovKey}'); setTimeout(() => startAutoScroll('${rovKey}'), 5000);">
                                <i class="fas fa-chevron-right"></i>
                            </button>
                            
                            <div class="carousel-dots">
                                ${images.map((_, index) => `
                                    <span class="carousel-dot ${index === 0 ? 'active' : ''}" onclick="goToSlide('${rovKey}', ${index}); stopAutoScroll('${rovKey}'); setTimeout(() => startAutoScroll('${rovKey}'), 5000);"></span>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                </div>
                
                <div class="rov-details">
                    <div class="rov-specs">
                        <h4>Technical Specifications</h4>
                        <div class="specs-grid">
                            ${Object.entries(rov.specs).map(([key, value]) => `
                                <div class="spec-item">
                                    <span class="spec-label">${key}</span>
                                    <span class="spec-value">${value}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="rov-features">
                        <h4>Key Features</h4>
                        <ul class="features-list">
                            ${rov.features.map(feature => `
                                <li><i class="fas fa-check"></i> ${feature}</li>
                            `).join('')}
                        </ul>
                    </div>
                    
                    <div class="rov-price">
                        <span class="price-text">${rov.price}</span>
                        <button class="contact-btn-inline" onclick="openContactModal()" title="Contact Our Team">
                            <i class="fas fa-phone"></i>
                        </button>
                    </div>
                    
                    <div class="rov-actions">
                        <button class="btn btn-primary add-to-quote-btn" onclick="console.log('ROV button clicked for ${rov.name}'); addToQuote('${rovKey}-rov', '${rov.name}', '${rov.price}', 'ROV Systems', {model: '${rov.name}'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                        <button class="btn btn-secondary compare-btn" onclick="showROVComparison()">
                            <i class="fas fa-chart-bar"></i> Compare Models
                        </button>

                    </div>
                </div>
            </div>
        </div>
    `;
}

function createCrawlerTabContent() {
    // Define carousel images for crawler
    const carouselImages = [
        './assets/crawler/cliin1.png',
        './assets/crawler/cliin2.png',
        './assets/crawler/cliin3.png',
        './assets/crawler/cliin4.png'
    ];
    
    return `
        <div class="crawler-tab-content">
            <div class="crawler-hero">
                <div class="crawler-hero-content">
                    <h2>CLIIN Magnetic Crawler</h2>
                    <div class="crawler-price">Starting from: Starting from $300,000</div>
                    <p>CLIIN Robotics' magnetic crawler is a versatile system suitable for an endless number of applications.</p>
                    <p>The robot is no larger than a regular check-in suitcase and equipped with strong magnets to ensure adhesion and a tooling plate for attaching any sort of tool or gear on top.</p>
                    <p>The robot is fit for industrial cleaning and inspection jobs which require working in heights, and with your own customised tools, the robot can simplify jobs across industries. It will make it easier to access hard-to-reach areas and can improve safety and reduce manpower.</p>
                </div>
                <div class="crawler-hero-media">
                    <div class="crawler-carousel" data-crawler="robotic-crawler" onmouseenter="stopCrawlerAutoScroll('robotic-crawler')" onmouseleave="startCrawlerAutoScroll('robotic-crawler')">
                        <div class="carousel-container">
                            ${carouselImages.map((image, index) => `
                                <div class="carousel-slide ${index === 0 ? 'active' : ''}" data-slide="${index}">
                                    <img src="${image}" alt="CLIIN Magnetic Crawler - Image ${index + 1}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                    <div class="carousel-placeholder" style="display: none;">
                                        <i class="fas fa-spider"></i>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                        
                        ${carouselImages.length > 1 ? `
                            <div class="carousel-auto-scroll-indicator">
                                <i class="fas fa-play"></i> Auto
                            </div>
                            <button class="carousel-btn carousel-prev" onclick="changeCrawlerSlide('robotic-crawler', -1); stopCrawlerAutoScroll('robotic-crawler'); setTimeout(() => startCrawlerAutoScroll('robotic-crawler'), 5000);">
                                <i class="fas fa-chevron-left"></i>
                            </button>
                            <button class="carousel-btn carousel-next" onclick="changeCrawlerSlide('robotic-crawler', 1); stopCrawlerAutoScroll('robotic-crawler'); setTimeout(() => startCrawlerAutoScroll('robotic-crawler'), 5000);">
                                <i class="fas fa-chevron-right"></i>
                            </button>
                            
                            <div class="carousel-dots">
                                ${carouselImages.map((_, index) => `
                                    <span class="carousel-dot ${index === 0 ? 'active' : ''}" onclick="goToCrawlerSlide('robotic-crawler', ${index}); stopCrawlerAutoScroll('robotic-crawler'); setTimeout(() => startCrawlerAutoScroll('robotic-crawler'), 5000);"></span>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
            
            <div class="crawler-sections">
                <div class="crawler-section">
                    <div class="crawler-actions">
                        <button class="btn btn-primary add-to-quote-btn" onclick="addToQuote('cliin-crawler', 'CLIIN Magnetic Crawler', 'Starting from Starting from $300,000', 'Crawler Systems', {model: 'CLIIN Magnetic Crawler'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                </div>
                
                <div class="crawler-section">
                    <h4>Technical Data</h4>
                    <div class="technical-specs">
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-broom"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Cleaning Capacity</h5>
                                <p>Covers 500-800 m²/h.</p>
                            </div>
                        </div>
                        
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-weight-hanging"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Weight</h5>
                                <p>89 kg.</p>
                            </div>
                        </div>
                        
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-ruler-combined"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Dimensions</h5>
                                <p>L747 mm x W562 mm x H310 mm.</p>
                            </div>
                        </div>
                        
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-bolt"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Power Requirements</h5>
                                <p>Operates on 100-240 V, 13 A+ at 50-60 Hz with a High-Pressure System.</p>
                            </div>
                        </div>
                        
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-shield-alt"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Pressure Resistance</h5>
                                <p>Successfully passed submersion tests up to 60 meters in repeated cycles, crash testing at depths exceeding 100 meters, and IP69K high-pressure steam washing.</p>
                            </div>
                        </div>
                        
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-clock"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Submersible Endurance</h5>
                                <p>Proven reliability with over 4,000 hours of continuous underwater operation.</p>
                            </div>
                        </div>
                        
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-arrow-up"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Vertical Lifting Capacity</h5>
                                <p>Capable of lifting up to 250 kg vertically.</p>
                            </div>
                        </div>
                        
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-cog"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Impressive Torque</h5>
                                <p>Boasts a peak torque of +1,800 Nm, surpassing that of modern electric cars.</p>
                            </div>
                        </div>
                        
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-hammer"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Durable Construction</h5>
                                <p>Crafted in Denmark from advanced, non-corrosive materials including duplex stainless steel, titanium, carbon glass, reinforced polymers, ensuring long-lasting performance and resistance to chemicals.</p>
                            </div>
                        </div>
                        
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-exclamation-triangle"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Impact Testing</h5>
                                <p>Achieved IK10 rating. Tested with a 1000 g mass dropped from 400 mm onto light-transmitting parts, and from 700 mm onto connectors.</p>
                            </div>
                        </div>
                        
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-thermometer-half"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Extreme Temperatures</h5>
                                <p>The robot was tested for 672 hours at 80°C and for 24 hours at -25°C.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Crawler Carousel Functions
function changeCrawlerSlide(crawlerKey, direction) {
    const carousel = document.querySelector(`[data-crawler="${crawlerKey}"]`);
    if (!carousel) return;
    
    const slides = carousel.querySelectorAll('.carousel-slide');
    const dots = carousel.querySelectorAll('.carousel-dot');
    const activeSlide = carousel.querySelector('.carousel-slide.active');
    const activeDot = carousel.querySelector('.carousel-dot.active');
    
    if (!activeSlide) return;
    
    let currentIndex = parseInt(activeSlide.getAttribute('data-slide'));
    let newIndex = currentIndex + direction;
    
    // Handle wrap-around
    if (newIndex < 0) {
        newIndex = slides.length - 1;
    } else if (newIndex >= slides.length) {
        newIndex = 0;
    }
    
    // Update active states
    activeSlide.classList.remove('active');
    if (activeDot) activeDot.classList.remove('active');
    
    slides[newIndex].classList.add('active');
    if (dots[newIndex]) dots[newIndex].classList.add('active');
}

function startCrawlerAutoScroll(crawlerKey) {
    const carousel = document.querySelector(`[data-crawler="${crawlerKey}"]`);
    if (!carousel) return;
    
    const slides = carousel.querySelectorAll('.carousel-slide');
    if (slides.length <= 1) return;
    
    // Clear existing interval if any
    if (carouselIntervals[crawlerKey]) {
        clearInterval(carouselIntervals[crawlerKey]);
    }
    
    // Start auto-scroll every 3 seconds
    carouselIntervals[crawlerKey] = setInterval(() => {
        changeCrawlerSlide(crawlerKey, 1);
    }, 3000);
}

function stopCrawlerAutoScroll(crawlerKey) {
    if (carouselIntervals[crawlerKey]) {
        clearInterval(carouselIntervals[crawlerKey]);
        delete carouselIntervals[crawlerKey];
    }
}

function goToCrawlerSlide(crawlerKey, slideIndex) {
    const carousel = document.querySelector(`[data-crawler="${crawlerKey}"]`);
    if (!carousel) return;
    
    const slides = carousel.querySelectorAll('.carousel-slide');
    const dots = carousel.querySelectorAll('.carousel-dot');
    
    // Remove active class from all slides and dots
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    // Add active class to selected slide and dot
    slides[slideIndex].classList.add('active');
    if (dots[slideIndex]) dots[slideIndex].classList.add('active');
}

function createDivingTabContent() {
    // Define carousel images for diving helmets
    const carouselImages = [
        './assets/Dive/KirbyMorganDiamond.jpg',
        './assets/Dive/KirbyMorgan97.jpg',
        './assets/Dive/SuperLite17B.jpg',
        './assets/Dive/SuperLite27.jpg',
        './assets/Dive/KirbyMorgan37.jpg',
        './assets/Dive/KirbyMorgan37SS.jpg'
    ];
    
    return `
        <div class="diving-tab-content">
            <div class="diving-hero">
                <div class="diving-hero-content">
                    <h2>Kirby Morgan® Helmets</h2>
                    <div class="diving-price">$15,000 - $25,000</div>
                    <p>Professional diving helmets designed for commercial diving operations. Our comprehensive range of Kirby Morgan® helmets provides superior performance, comfort, and reliability in challenging underwater environments.</p>
                </div>
                <div class="diving-hero-media">
                    <div class="diving-carousel" data-diving="dive-helmets" onmouseenter="stopDivingAutoScroll('dive-helmets')" onmouseleave="startDivingAutoScroll('dive-helmets')">
                        <div class="carousel-container">
                            ${carouselImages.map((image, index) => `
                                <div class="carousel-slide ${index === 0 ? 'active' : ''}" data-slide="${index}">
                                    <img src="${image}" alt="Kirby Morgan Helmet - Image ${index + 1}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                    <div class="carousel-placeholder" style="display: none;">
                                        <i class="fas fa-hard-hat"></i>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                        
                        ${carouselImages.length > 1 ? `
                            <div class="carousel-auto-scroll-indicator">
                                <i class="fas fa-play"></i> Auto
                            </div>
                            <button class="carousel-btn carousel-prev" onclick="changeDivingSlide('dive-helmets', -1); stopDivingAutoScroll('dive-helmets'); setTimeout(() => startDivingAutoScroll('dive-helmets'), 5000);">
                                <i class="fas fa-chevron-left"></i>
                            </button>
                            <button class="carousel-btn carousel-next" onclick="changeDivingSlide('dive-helmets', 1); stopDivingAutoScroll('dive-helmets'); setTimeout(() => startDivingAutoScroll('dive-helmets'), 5000);">
                                <i class="fas fa-chevron-right"></i>
                            </button>
                            
                            <div class="carousel-dots">
                                ${carouselImages.map((_, index) => `
                                    <span class="carousel-dot ${index === 0 ? 'active' : ''}" onclick="goToDivingSlide('dive-helmets', ${index}); stopDivingAutoScroll('dive-helmets'); setTimeout(() => startDivingAutoScroll('dive-helmets'), 5000);"></span>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
            
            <div class="diving-sections">
                <div class="diving-section">
                    <div class="diving-actions">
                        <button class="btn btn-primary add-to-quote-btn" onclick="addToQuote('kirby-morgan-helmets', 'Kirby Morgan® Helmets', '$15,000 - $25,000', 'Diving Equipment', {model: 'Kirby Morgan® Helmets'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                </div>
                
                <div class="diving-section">
                    <h4>Available Helmet Models</h4>
                    <div class="helmet-models">
                        <div class="helmet-model">
                            <h5>Kirby Morgan Diamond®</h5>
                            <p>The Kirby Morgan Diamond® is specially designed to be part of a surface supply and exhaust return diving system.</p>
                        </div>
                        
                        <div class="helmet-model">
                            <h5>Kirby Morgan 97</h5>
                            <p>The Kirby Morgan 97 features the 455 Balanced Regulator. The 455 is an all stainless steel regulator with superior breathing performance.</p>
                        </div>
                        
                        <div class="helmet-model">
                            <h5>SuperLite 17B</h5>
                            <p>The SL 17B Helmet set the working standard for the commercial diving industry worldwide.</p>
                        </div>
                        
                        <div class="helmet-model">
                            <h5>SuperLite 27</h5>
                            <p>The SuperLite 27 gives the working diver a compact, reliable and extremely comfortable helmet.</p>
                        </div>
                        
                        <div class="helmet-model">
                            <h5>SuperLite 17C</h5>
                            <p>For the diver that demands the rigorously tested, best selling larger shell of the SuperLite® 17C coupled with the versatility of mounting brackets and port side cheek weight, the SL 17C is the ideal fit.</p>
                        </div>
                        
                        <div class="helmet-model">
                            <h5>Kirby Morgan 57</h5>
                            <p class="discontinued">No longer in Production. Spares are available.</p>
                            <p>The Kirby Morgan 57 features our SuperFlow® 450 Stainless Balanced Regulator.</p>
                        </div>
                        
                        <div class="helmet-model">
                            <h5>Kirby Morgan 47</h5>
                            <p class="discontinued">No longer in Production. Spares are available.</p>
                            <p>The Kirby Morgan 47 features the high performance, all stainless steel REX regulator.</p>
                        </div>
                        
                        <div class="helmet-model">
                            <h5>Kirby Morgan 77</h5>
                            <p class="discontinued">No longer in Production. Spares are available.</p>
                            <p>Kirby Morgan 77 features the all stainless steel REX regulator, as well as a stainless sideblock, helmet ring, handle, and other key components.</p>
                        </div>
                        
                        <div class="helmet-model">
                            <h5>KM 37</h5>
                            <p>The Kirby Morgan 37 continues our tradition of providing the highest quality and superior performance.</p>
                        </div>
                        
                        <div class="helmet-model">
                            <h5>Kirby Morgan 37SS</h5>
                            <p>For the diver who wants an all metal helmet, with the sleek style of the 37, the stainless steel KM 37SS helmet is the way to go.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Diving Carousel Functions
function changeDivingSlide(divingKey, direction) {
    const carousel = document.querySelector(`[data-diving="${divingKey}"]`);
    if (!carousel) return;
    
    const slides = carousel.querySelectorAll('.carousel-slide');
    const dots = carousel.querySelectorAll('.carousel-dot');
    const activeSlide = carousel.querySelector('.carousel-slide.active');
    const activeDot = carousel.querySelector('.carousel-dot.active');
    
    if (!activeSlide) return;
    
    let currentIndex = parseInt(activeSlide.getAttribute('data-slide'));
    let newIndex = currentIndex + direction;
    
    // Handle wrap-around
    if (newIndex < 0) {
        newIndex = slides.length - 1;
    } else if (newIndex >= slides.length) {
        newIndex = 0;
    }
    
    // Update active states
    activeSlide.classList.remove('active');
    if (activeDot) activeDot.classList.remove('active');
    
    slides[newIndex].classList.add('active');
    if (dots[newIndex]) dots[newIndex].classList.add('active');
}

function startDivingAutoScroll(divingKey) {
    const carousel = document.querySelector(`[data-diving="${divingKey}"]`);
    if (!carousel) return;
    
    const slides = carousel.querySelectorAll('.carousel-slide');
    if (slides.length <= 1) return;
    
    // Clear existing interval if any
    if (carouselIntervals[divingKey]) {
        clearInterval(carouselIntervals[divingKey]);
    }
    
    // Start auto-scroll every 3 seconds
    carouselIntervals[divingKey] = setInterval(() => {
        changeDivingSlide(divingKey, 1);
    }, 3000);
}

function stopDivingAutoScroll(divingKey) {
    if (carouselIntervals[divingKey]) {
        clearInterval(carouselIntervals[divingKey]);
        delete carouselIntervals[divingKey];
    }
}

function goToDivingSlide(divingKey, slideIndex) {
    const carousel = document.querySelector(`[data-diving="${divingKey}"]`);
    if (!carousel) return;
    
    const slides = carousel.querySelectorAll('.carousel-slide');
    const dots = carousel.querySelectorAll('.carousel-dot');
    
    // Remove active class from all slides and dots
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    // Add active class to selected slide and dot
    slides[slideIndex].classList.add('active');
    if (dots[slideIndex]) dots[slideIndex].classList.add('active');
}

function createFiltersTabContent() {
    const carouselImages = [
        './assets/filterUnit.jpg'
    ];
    return `
        <div class="filters-tab-content">
            <div class="filters-hero">
                <div class="filters-hero-content">
                    <h2>Marine Water Treatment Systems</h2>
                    <div class="filters-price">$500,000 +</div>
                    <p>Advanced filtration and water treatment solutions designed for marine operations. Our systems ensure compliance with environmental regulations while maintaining operational efficiency in challenging maritime environments.</p>
                </div>
                <div class="filters-hero-media">
                    <div class="filters-carousel" data-filters="water-treatment" onmouseenter="stopFiltersAutoScroll('water-treatment')" onmouseleave="startFiltersAutoScroll('water-treatment')">
                        <div class="carousel-container">
                            ${carouselImages.map((image, index) => `
                                <div class="carousel-slide ${index === 0 ? 'active' : ''}" data-slide="${index}">
                                    <img src="${image}" alt="Water Treatment System - Image ${index + 1}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                    <div class="carousel-placeholder" style="display: none;">
                                        <i class="fas fa-filter"></i>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                        ${carouselImages.length > 1 ? `
                            <div class="carousel-auto-scroll-indicator">
                                <i class="fas fa-play"></i> Auto
                            </div>
                            <button class="carousel-btn carousel-prev" onclick="changeFiltersSlide('water-treatment', -1); stopFiltersAutoScroll('water-treatment'); setTimeout(() => startFiltersAutoScroll('water-treatment'), 5000);">
                                <i class="fas fa-chevron-left"></i>
                            </button>
                            <button class="carousel-btn carousel-next" onclick="changeFiltersSlide('water-treatment', 1); stopFiltersAutoScroll('water-treatment'); setTimeout(() => startFiltersAutoScroll('water-treatment'), 5000);">
                                <i class="fas fa-chevron-right"></i>
                            </button>
                            <div class="carousel-dots">
                                ${carouselImages.map((_, index) => `
                                    <span class="carousel-dot ${index === 0 ? 'active' : ''}" onclick="goToFiltersSlide('water-treatment', ${index}); stopFiltersAutoScroll('water-treatment'); setTimeout(() => startFiltersAutoScroll('water-treatment'), 5000);"></span>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
            <div class="filters-sections">
                <div class="filters-section">
                    <div class="filters-actions">
                        <button class="btn btn-primary add-to-quote-btn" onclick="addToQuote('water-treatment-system', 'Marine Water Treatment Systems', '$500,000 +', 'Filtration Systems', {model: 'Marine Water Treatment Systems'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                </div>
                <div class="filters-section">
                    <h4>System Features</h4>
                    <div class="technical-specs">
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-water"></i>
                            </div>
                            <div class="spec-content">
                                <h5>IMO Compliant In-Water Cleaning</h5>
                                <p>An in-water cleaning system aligned with the IMO In-Water Cleaning global standards</p>
                            </div>
                        </div>
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-box"></i>
                            </div>
                            <div class="spec-content">
                                <h5>20' Container System</h5>
                                <p>A single 20' container with 10μ filtration and water processing unit with UV treatment capability</p>
                            </div>
                        </div>
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-globe"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Globally Deployable</h5>
                                <p>Globally deployable, designed for operation from wharf side or suitable support vessel</p>
                            </div>
                        </div>
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-tools"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Versatile Operation</h5>
                                <p>Designed for versatile use with manual hand tools or ROVs, effectively meeting hull and niche area cleaning needs</p>
                            </div>
                        </div>
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-shield-alt"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Biosecurity Specification</h5>
                                <p>A multifaceted system with tailored compatible tooling capable of cleaning to biosecurity specification</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function createSoftwareTabContent() {
    const carouselImages = [
        './assets/software/marinestreamMock1.png'
    ];
    return `
        <div class="software-tab-content">
            <div class="software-hero">
                <div class="software-hero-content">
                    <h2>MarineStream Digital Platform</h2>
                    <div class="software-price">Contact for Pricing</div>
                    <p>Comprehensive digital management platform for marine operations. Our software solutions provide real-time monitoring, compliance tracking, and operational efficiency for modern maritime businesses.</p>
                </div>
                <div class="software-hero-media">
                    <div class="software-carousel" data-software="digital-management" onmouseenter="stopSoftwareAutoScroll('digital-management')" onmouseleave="startSoftwareAutoScroll('digital-management')">
                        <div class="carousel-container">
                            ${carouselImages.map((image, index) => `
                                <div class="carousel-slide ${index === 0 ? 'active' : ''}" data-slide="${index}">
                                    <img src="${image}" alt="MarineStream Platform - Image ${index + 1}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                    <div class="carousel-placeholder" style="display: none;">
                                        <i class="fas fa-laptop"></i>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                        ${carouselImages.length > 1 ? `
                            <div class="carousel-auto-scroll-indicator">
                                <i class="fas fa-play"></i> Auto
                            </div>
                            <button class="carousel-btn carousel-prev" onclick="changeSoftwareSlide('digital-management', -1); stopSoftwareAutoScroll('digital-management'); setTimeout(() => startSoftwareAutoScroll('digital-management'), 5000);">
                                <i class="fas fa-chevron-left"></i>
                            </button>
                            <button class="carousel-btn carousel-next" onclick="changeSoftwareSlide('digital-management', 1); stopSoftwareAutoScroll('digital-management'); setTimeout(() => startSoftwareAutoScroll('digital-management'), 5000);">
                                <i class="fas fa-chevron-right"></i>
                            </button>
                            <div class="carousel-dots">
                                ${carouselImages.map((_, index) => `
                                    <span class="carousel-dot ${index === 0 ? 'active' : ''}" onclick="goToSoftwareSlide('digital-management', ${index}); stopSoftwareAutoScroll('digital-management'); setTimeout(() => startSoftwareAutoScroll('digital-management'), 5000);"></span>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
            <div class="software-sections">
                <div class="software-section">
                    <div class="software-actions">
                        <button class="btn btn-primary add-to-quote-btn" onclick="addToQuote('marinestream-platform', 'MarineStream Digital Platform', 'Contact for Pricing', 'Software Platform', {model: 'MarineStream Digital Platform'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                </div>
                <div class="software-section">
                    <h4>Platform Features</h4>
                    <div class="technical-specs">
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-eye"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Real-Time Monitoring</h5>
                                <p>Live tracking of equipment performance and operational metrics</p>
                            </div>
                        </div>
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-file-alt"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Compliance Management</h5>
                                <p>Automated regulatory compliance tracking and reporting</p>
                            </div>
                        </div>
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-mobile-alt"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Mobile Access</h5>
                                <p>Full mobile compatibility for field operations and remote access</p>
                            </div>
                        </div>
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-chart-bar"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Analytics Dashboard</h5>
                                <p>Advanced analytics and reporting for operational insights</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function createHandToolsTabContent() {
    const carouselImages = [
        './assets/handTools/NylonPushTool.jpg',
        './assets/handTools/NylonPullTool.jpg',
        './assets/handTools/PuPullTool.jpg',
        './assets/handTools/PuPushTool.jpg'
    ];
    return `
        <div class="handtools-tab-content">
            <div class="handtools-hero">
                <div class="handtools-hero-content">
                    <h2>Professional Marine Hand Tools</h2>
                    <div class="handtools-price">$5,000 - $15,000</div>
                    <p>Specialized hand tools and equipment designed for marine inspection, cleaning, and maintenance operations. Our comprehensive tool range is engineered for demanding marine environments and professional applications.</p>
                </div>
                <div class="handtools-hero-media">
                    <div class="handtools-carousel" data-handtools="specialized-tools" onmouseenter="stopHandToolsAutoScroll('specialized-tools')" onmouseleave="startHandToolsAutoScroll('specialized-tools')">
                        <div class="carousel-container">
                            ${carouselImages.map((image, index) => `
                                <div class="carousel-slide ${index === 0 ? 'active' : ''}" data-slide="${index}">
                                    <img src="${image}" alt="Marine Hand Tool - Image ${index + 1}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                    <div class="carousel-placeholder" style="display: none;">
                                        <i class="fas fa-tools"></i>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                        ${carouselImages.length > 1 ? `
                            <div class="carousel-auto-scroll-indicator">
                                <i class="fas fa-play"></i> Auto
                            </div>
                            <button class="carousel-btn carousel-prev" onclick="changeHandToolsSlide('specialized-tools', -1); stopHandToolsAutoScroll('specialized-tools'); setTimeout(() => startHandToolsAutoScroll('specialized-tools'), 5000);">
                                <i class="fas fa-chevron-left"></i>
                            </button>
                            <button class="carousel-btn carousel-next" onclick="changeHandToolsSlide('specialized-tools', 1); stopHandToolsAutoScroll('specialized-tools'); setTimeout(() => startHandToolsAutoScroll('specialized-tools'), 5000);">
                                <i class="fas fa-chevron-right"></i>
                            </button>
                            <div class="carousel-dots">
                                ${carouselImages.map((_, index) => `
                                    <span class="carousel-dot ${index === 0 ? 'active' : ''}" onclick="goToHandToolsSlide('specialized-tools', ${index}); stopHandToolsAutoScroll('specialized-tools'); setTimeout(() => startHandToolsAutoScroll('specialized-tools'), 5000);"></span>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
            <div class="handtools-sections">
                <div class="handtools-section">
                    <div class="handtools-actions">
                        <button class="btn btn-primary add-to-quote-btn" onclick="addToQuote('marine-hand-tools', 'Professional Marine Hand Tools', '$5,000 - $15,000', 'Hand Tools', {model: 'Professional Marine Hand Tools'})">
                            <i class="fas fa-plus"></i> Add to Quote
                        </button>
                    </div>
                </div>
                <div class="handtools-section">
                    <h4>Tool Categories</h4>
                    <div class="technical-specs">
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-hand-paper"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Inspection Tools</h5>
                                <p>Specialized tools for marine inspection and assessment operations</p>
                            </div>
                        </div>
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-broom"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Cleaning Equipment</h5>
                                <p>Professional cleaning tools designed for marine environments</p>
                            </div>
                        </div>
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-wrench"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Maintenance Tools</h5>
                                <p>Durable tools for marine maintenance and repair operations</p>
                            </div>
                        </div>
                        <div class="spec-item">
                            <div class="spec-icon">
                                <i class="fas fa-shield-alt"></i>
                            </div>
                            <div class="spec-content">
                                <h5>Safety Equipment</h5>
                                <p>Safety tools and equipment for marine operations</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Filters Carousel Functions
function changeFiltersSlide(filtersKey, direction) {
    const carousel = document.querySelector(`[data-filters="${filtersKey}"]`);
    if (!carousel) return;
    
    const slides = carousel.querySelectorAll('.carousel-slide');
    const dots = carousel.querySelectorAll('.carousel-dot');
    const activeSlide = carousel.querySelector('.carousel-slide.active');
    const activeIndex = parseInt(activeSlide.getAttribute('data-slide'));
    
    let newIndex = activeIndex + direction;
    if (newIndex < 0) newIndex = slides.length - 1;
    if (newIndex >= slides.length) newIndex = 0;
    
    goToFiltersSlide(filtersKey, newIndex);
}

function startFiltersAutoScroll(filtersKey) {
    if (filtersIntervals[filtersKey]) return;
    
    filtersIntervals[filtersKey] = setInterval(() => {
        const carousel = document.querySelector(`[data-filters="${filtersKey}"]`);
        if (carousel) {
            const activeSlide = carousel.querySelector('.carousel-slide.active');
            const slides = carousel.querySelectorAll('.carousel-slide');
            const activeIndex = parseInt(activeSlide.getAttribute('data-slide'));
            const nextIndex = (activeIndex + 1) % slides.length;
            goToFiltersSlide(filtersKey, nextIndex);
        }
    }, 4000);
}

function stopFiltersAutoScroll(filtersKey) {
    if (filtersIntervals[filtersKey]) {
        clearInterval(filtersIntervals[filtersKey]);
        delete filtersIntervals[filtersKey];
    }
}

function goToFiltersSlide(filtersKey, slideIndex) {
    const carousel = document.querySelector(`[data-filters="${filtersKey}"]`);
    if (!carousel) return;
    
    const slides = carousel.querySelectorAll('.carousel-slide');
    const dots = carousel.querySelectorAll('.carousel-dot');
    
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    slides[slideIndex].classList.add('active');
    if (dots[slideIndex]) dots[slideIndex].classList.add('active');
}

// Software Carousel Functions
function changeSoftwareSlide(softwareKey, direction) {
    const carousel = document.querySelector(`[data-software="${softwareKey}"]`);
    if (!carousel) return;
    
    const slides = carousel.querySelectorAll('.carousel-slide');
    const dots = carousel.querySelectorAll('.carousel-dot');
    const activeSlide = carousel.querySelector('.carousel-slide.active');
    const activeIndex = parseInt(activeSlide.getAttribute('data-slide'));
    
    let newIndex = activeIndex + direction;
    if (newIndex < 0) newIndex = slides.length - 1;
    if (newIndex >= slides.length) newIndex = 0;
    
    goToSoftwareSlide(softwareKey, newIndex);
}

function startSoftwareAutoScroll(softwareKey) {
    if (softwareIntervals[softwareKey]) return;
    
    softwareIntervals[softwareKey] = setInterval(() => {
        const carousel = document.querySelector(`[data-software="${softwareKey}"]`);
        if (carousel) {
            const activeSlide = carousel.querySelector('.carousel-slide.active');
            const slides = carousel.querySelectorAll('.carousel-slide');
            const activeIndex = parseInt(activeSlide.getAttribute('data-slide'));
            const nextIndex = (activeIndex + 1) % slides.length;
            goToSoftwareSlide(softwareKey, nextIndex);
        }
    }, 4000);
}

function stopSoftwareAutoScroll(softwareKey) {
    if (softwareIntervals[softwareKey]) {
        clearInterval(softwareIntervals[softwareKey]);
        delete softwareIntervals[softwareKey];
    }
}

function goToSoftwareSlide(softwareKey, slideIndex) {
    const carousel = document.querySelector(`[data-software="${softwareKey}"]`);
    if (!carousel) return;
    
    const slides = carousel.querySelectorAll('.carousel-slide');
    const dots = carousel.querySelectorAll('.carousel-dot');
    
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    slides[slideIndex].classList.add('active');
    if (dots[slideIndex]) dots[slideIndex].classList.add('active');
}

// Hand Tools Carousel Functions
function changeHandToolsSlide(handtoolsKey, direction) {
    const carousel = document.querySelector(`[data-handtools="${handtoolsKey}"]`);
    if (!carousel) return;
    
    const slides = carousel.querySelectorAll('.carousel-slide');
    const dots = carousel.querySelectorAll('.carousel-dot');
    const activeSlide = carousel.querySelector('.carousel-slide.active');
    const activeIndex = parseInt(activeSlide.getAttribute('data-slide'));
    
    let newIndex = activeIndex + direction;
    if (newIndex < 0) newIndex = slides.length - 1;
    if (newIndex >= slides.length) newIndex = 0;
    
    goToHandToolsSlide(handtoolsKey, newIndex);
}

function startHandToolsAutoScroll(handtoolsKey) {
    if (handtoolsIntervals[handtoolsKey]) return;
    
    handtoolsIntervals[handtoolsKey] = setInterval(() => {
        const carousel = document.querySelector(`[data-handtools="${handtoolsKey}"]`);
        if (carousel) {
            const activeSlide = carousel.querySelector('.carousel-slide.active');
            const slides = carousel.querySelectorAll('.carousel-slide');
            const activeIndex = parseInt(activeSlide.getAttribute('data-slide'));
            const nextIndex = (activeIndex + 1) % slides.length;
            goToHandToolsSlide(handtoolsKey, nextIndex);
        }
    }, 4000);
}

function stopHandToolsAutoScroll(handtoolsKey) {
    if (handtoolsIntervals[handtoolsKey]) {
        clearInterval(handtoolsIntervals[handtoolsKey]);
        delete handtoolsIntervals[handtoolsKey];
    }
}

function goToHandToolsSlide(handtoolsKey, slideIndex) {
    const carousel = document.querySelector(`[data-handtools="${handtoolsKey}"]`);
    if (!carousel) return;
    
    const slides = carousel.querySelectorAll('.carousel-slide');
    const dots = carousel.querySelectorAll('.carousel-dot');
    
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    slides[slideIndex].classList.add('active');
    if (dots[slideIndex]) dots[slideIndex].classList.add('active');
}

// Initialize interval objects
const filtersIntervals = {};
const softwareIntervals = {};
const handtoolsIntervals = {};

// Full-Screen Content Creation Functions
function createFullscreenROVTabContent(rovKey) {
    const rovData = {
        revolution: {
            name: 'Revolution ROV',
            description: 'Advanced inspection and maintenance ROV with 6-thruster propulsion system',
            price: 'From $45,000',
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
            price: 'From $35,000',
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
            price: 'From $26,000',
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
            price: 'From $16,000',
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
    
    const rov = rovData[rovKey];
    if (!rov) return '';
    
    const specsHtml = rov.specs.map(spec => `
        <div class="fullscreen-spec-item">
            <div class="fullscreen-spec-icon">
                <i class="${spec.icon}"></i>
            </div>
            <div class="fullscreen-spec-content">
                <h5>${spec.title}</h5>
                <p>${spec.value}</p>
            </div>
        </div>
    `).join('');
    
    const featuresHtml = rov.features.map(feature => `
        <li><i class="fas fa-check"></i>${feature}</li>
    `).join('');
    
    const carouselHtml = `
        <div class="rov-carousel" data-rov="${rovKey}">
            <div class="carousel-container">
                ${rov.images.map((image, index) => `
                    <div class="carousel-slide ${index === 0 ? 'active' : ''}" data-slide="${index}">
                        <img src="${image.startsWith('/assets/') ? image : image.replace('./assets/', '/assets/')}" alt="${rov.name} - Image ${index + 1}" loading="lazy">
                    </div>
                `).join('')}
            </div>
            <button class="carousel-btn carousel-prev" onclick="changeSlide('${rovKey}', -1)">
                <i class="fas fa-chevron-left"></i>
            </button>
            <button class="carousel-btn carousel-next" onclick="changeSlide('${rovKey}', 1)">
                <i class="fas fa-chevron-right"></i>
            </button>
            <div class="carousel-dots">
                ${rov.images.map((_, index) => `
                    <button class="carousel-dot ${index === 0 ? 'active' : ''}" onclick="goToSlide('${rovKey}', ${index})"></button>
                `).join('')}
            </div>
        </div>
    `;
    
    return `
        <div class="fullscreen-rov-content">
            <div class="fullscreen-rov-media">
                ${carouselHtml}
            </div>
            <div class="fullscreen-rov-details">
                <div class="fullscreen-rov-header">
                    <div class="fullscreen-rov-icon">
                        <i class="fas fa-robot"></i>
                    </div>
                    <div class="fullscreen-rov-info">
                        <h3>${rov.name}</h3>
                        <p class="fullscreen-rov-description">${rov.description}</p>
                        <div class="fullscreen-rov-price">${rov.price}</div>
                    </div>
                </div>
                
                <div class="fullscreen-specs-grid">
                    ${specsHtml}
                </div>
                
                <div class="technical-specs">
                    <h4>Key Features</h4>
                    <ul class="fullscreen-features-list">
                        ${featuresHtml}
                    </ul>
                </div>
                
                <div class="fullscreen-rov-actions">
                    <button class="fullscreen-add-to-quote-btn" onclick="addToQuote('${rovKey}', '${rov.name}', '${rov.price}', 'ROV Systems')">
                        <i class="fas fa-plus"></i>
                        ADD TO QUOTE
                    </button>

                </div>
            </div>
        </div>
    `;
}

function createFullscreenCrawlerTabContent() {
    return `
        <div class="fullscreen-rov-content">
            <div class="fullscreen-rov-media">
                <div class="crawler-carousel" data-crawler="robotic-crawler">
                    <div class="carousel-container">
                        <div class="carousel-slide active" data-slide="0">
                            <img src="/assets/crawler/cliin1.png" alt="Robotic Crawler - Image 1" loading="lazy">
                        </div>
                        <div class="carousel-slide" data-slide="1">
                            <img src="/assets/crawler/cliin2.png" alt="Robotic Crawler - Image 2" loading="lazy">
                        </div>
                        <div class="carousel-slide" data-slide="2">
                            <img src="/assets/crawler/cliin3.png" alt="Robotic Crawler - Image 3" loading="lazy">
                        </div>
                        <div class="carousel-slide" data-slide="3">
                            <img src="/assets/crawler/cliin4.png" alt="Robotic Crawler - Image 4" loading="lazy">
                        </div>
                    </div>
                    <button class="carousel-btn carousel-prev" onclick="changeCrawlerSlide('robotic-crawler', -1)">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <button class="carousel-btn carousel-next" onclick="changeCrawlerSlide('robotic-crawler', 1)">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                    <div class="carousel-dots">
                        <button class="carousel-dot active" onclick="goToCrawlerSlide('robotic-crawler', 0)"></button>
                        <button class="carousel-dot" onclick="goToCrawlerSlide('robotic-crawler', 1)"></button>
                        <button class="carousel-dot" onclick="goToCrawlerSlide('robotic-crawler', 2)"></button>
                        <button class="carousel-dot" onclick="goToCrawlerSlide('robotic-crawler', 3)"></button>
                    </div>
                </div>
            </div>
            <div class="fullscreen-rov-details">
                <div class="fullscreen-rov-header">
                    <div class="fullscreen-rov-icon">
                        <i class="fas fa-spider"></i>
                    </div>
                    <div class="fullscreen-rov-info">
                        <h3>Robotic Crawler</h3>
                        <p class="fullscreen-rov-description">Advanced magnetic crawler system for industrial cleaning and inspection operations.</p>
                        <div class="fullscreen-rov-price">From Starting from $300,000</div>
                    </div>
                </div>
                
                <div class="fullscreen-specs-grid">
                    <div class="fullscreen-spec-item">
                        <div class="fullscreen-spec-icon">
                            <i class="fas fa-magnet"></i>
                        </div>
                        <div class="fullscreen-spec-content">
                            <h5>Magnetic System</h5>
                            <p>Advanced magnetic adhesion</p>
                        </div>
                    </div>
                    <div class="fullscreen-spec-item">
                        <div class="fullscreen-spec-icon">
                            <i class="fas fa-tools"></i>
                        </div>
                        <div class="fullscreen-spec-content">
                            <h5>Tooling</h5>
                            <p>Customizable cleaning tools</p>
                        </div>
                    </div>
                    <div class="fullscreen-spec-item">
                        <div class="fullscreen-spec-icon">
                            <i class="fas fa-battery-full"></i>
                        </div>
                        <div class="fullscreen-spec-content">
                            <h5>Battery Life</h5>
                            <p>Up to 8 hours operation</p>
                        </div>
                    </div>
                    <div class="fullscreen-spec-item">
                        <div class="fullscreen-spec-icon">
                            <i class="fas fa-weight"></i>
                        </div>
                        <div class="fullscreen-spec-content">
                            <h5>Weight</h5>
                            <p>75 lbs</p>
                        </div>
                    </div>
                </div>
                
                <div class="technical-specs">
                    <h4>Key Features</h4>
                    <ul class="fullscreen-features-list">
                        <li><i class="fas fa-check"></i>Advanced magnetic adhesion system</li>
                        <li><i class="fas fa-check"></i>Customizable cleaning tooling</li>
                        <li><i class="fas fa-check"></i>Precision control and navigation</li>
                        <li><i class="fas fa-check"></i>Extended battery life</li>
                        <li><i class="fas fa-check"></i>Compatible with MarineStream software</li>
                    </ul>
                </div>
                
                <div class="fullscreen-rov-actions">
                    <button class="fullscreen-add-to-quote-btn" onclick="addToQuote('crawler', 'Robotic Crawler', 'From Starting from $300,000', 'Cleaning Systems')">
                        <i class="fas fa-plus"></i>
                        ADD TO QUOTE
                    </button>
                </div>
            </div>
        </div>
    `;
}

function createFullscreenDivingTabContent() {
    return `
        <div class="fullscreen-rov-content">
            <div class="fullscreen-rov-media">
                <div class="diving-carousel" data-diving="dive-helmets">
                    <div class="carousel-container">
                        <div class="carousel-slide active" data-slide="0">
                            <img src="/assets/Dive/KirbyMorgan37.jpg" alt="Dive Helmet - Image 1" loading="lazy">
                        </div>
                        <div class="carousel-slide" data-slide="1">
                            <img src="/assets/Dive/KirbyMorgan37SS.jpg" alt="Dive Helmet - Image 2" loading="lazy">
                        </div>
                        <div class="carousel-slide" data-slide="2">
                            <img src="/assets/Dive/KirbyMorgan97.jpg" alt="Dive Helmet - Image 3" loading="lazy">
                        </div>
                        <div class="carousel-slide" data-slide="3">
                            <img src="/assets/Dive/KirbyMorganDiamond.jpg" alt="Dive Helmet - Image 4" loading="lazy">
                        </div>
                    </div>
                    <button class="carousel-btn carousel-prev" onclick="changeDivingSlide('dive-helmets', -1)">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <button class="carousel-btn carousel-next" onclick="changeDivingSlide('dive-helmets', 1)">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                    <div class="carousel-dots">
                        <button class="carousel-dot active" onclick="goToDivingSlide('dive-helmets', 0)"></button>
                        <button class="carousel-dot" onclick="goToDivingSlide('dive-helmets', 1)"></button>
                        <button class="carousel-dot" onclick="goToDivingSlide('dive-helmets', 2)"></button>
                        <button class="carousel-dot" onclick="goToDivingSlide('dive-helmets', 3)"></button>
                    </div>
                </div>
            </div>
            <div class="fullscreen-rov-details">
                <div class="fullscreen-rov-header">
                    <div class="fullscreen-rov-icon">
                        <i class="fas fa-hard-hat"></i>
                    </div>
                    <div class="fullscreen-rov-info">
                        <h3>Professional Dive Helmets</h3>
                        <p class="fullscreen-rov-description">Advanced diving helmets and safety systems for commercial diving operations.</p>
                        <div class="fullscreen-rov-price">From $15,000</div>
                    </div>
                </div>
                
                <div class="fullscreen-specs-grid">
                    <div class="fullscreen-spec-item">
                        <div class="fullscreen-spec-icon">
                            <i class="fas fa-shield-alt"></i>
                        </div>
                        <div class="fullscreen-spec-content">
                            <h5>Safety</h5>
                            <p>Advanced safety systems</p>
                        </div>
                    </div>
                    <div class="fullscreen-spec-item">
                        <div class="fullscreen-spec-icon">
                            <i class="fas fa-microphone"></i>
                        </div>
                        <div class="fullscreen-spec-content">
                            <h5>Communication</h5>
                            <p>Integrated comms system</p>
                        </div>
                    </div>
                    <div class="fullscreen-spec-item">
                        <div class="fullscreen-spec-icon">
                            <i class="fas fa-eye"></i>
                        </div>
                        <div class="fullscreen-spec-content">
                            <h5>Visibility</h5>
                            <p>Enhanced visibility</p>
                        </div>
                    </div>
                    <div class="fullscreen-spec-item">
                        <div class="fullscreen-spec-icon">
                            <i class="fas fa-weight"></i>
                        </div>
                        <div class="fullscreen-spec-content">
                            <h5>Weight</h5>
                            <p>Optimized for comfort</p>
                        </div>
                    </div>
                </div>
                
                <div class="technical-specs">
                    <h4>Key Features</h4>
                    <ul class="fullscreen-features-list">
                        <li><i class="fas fa-check"></i>Advanced safety and communication systems</li>
                        <li><i class="fas fa-check"></i>Enhanced visibility and comfort</li>
                        <li><i class="fas fa-check"></i>Professional grade construction</li>
                        <li><i class="fas fa-check"></i>Compatible with all diving equipment</li>
                        <li><i class="fas fa-check"></i>Certified for commercial use</li>
                    </ul>
                </div>
                
                <div class="fullscreen-rov-actions">
                    <button class="fullscreen-add-to-quote-btn" onclick="addToQuote('helmets', 'Professional Dive Helmets', 'From $15,000', 'Diving Equipment')">
                        <i class="fas fa-plus"></i>
                        ADD TO QUOTE
                    </button>
                    <button class="fullscreen-compare-btn" onclick="showComparison()">
                        <i class="fas fa-list"></i>
                        COMPARE MODELS
                    </button>

                </div>
            </div>
        </div>
    `;
}

// Close full-screen modal function
function closeFullscreenModal() {
    const modal = document.getElementById('fullscreenModal');
    if (modal) {
        modal.style.display = 'none';
    }
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
        mainContent.style.display = 'block';
    }
}


