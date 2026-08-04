// Footer Component - Single Source of Truth
// Modern, compact footer design for MarineStream

function createFooter() {
    // Use absolute paths that work from any location
    // Your server serves static files from root, so absolute paths work everywhere
    const currentPath = window.location.pathname;
    const isHomePage = currentPath === '/' || currentPath === '' || currentPath.endsWith('index.html');
    
    return `
    <footer class="main-footer">
        <div class="container">
            <div class="footer-content">
                <div class="footer-brand">
                    <div class="footer-logo">
                        <img src="/assets/marinestream_logo_white.png" alt="MarineStream Logo" onerror="this.src='/assets/logo.png'; this.onerror=null;">
                        <div class="brand-text">
                            <h3>MarineStream</h3>
                            <span>Marine Technology Solutions</span>
                        </div>
                    </div>
                    <p>Revolutionising underwater monitoring and biofouling management with cutting-edge technology.</p>
                </div>
                
                <div class="footer-nav">
                    <div class="nav-column">
                        <h4>Solutions</h4>
                        <ul>
                            <li><a href="${isHomePage ? '#about' : '/#about'}">About</a></li>
                            <li><a href="/core-pages/equipment-products.html">Equipment</a></li>
                            <li><a href="/core-pages/consultation-training.html">Training</a></li>
                        </ul>
                    </div>
                    
                    <div class="nav-column">
                        <h4>Company</h4>
                        <ul>
                            <li><a href="/core-pages/meet-the-team.html">Team</a></li>
                            <li><a href="/core-pages/blog.html">Blog</a></li>
                            <li><a href="/core-pages/sales.html">Sales</a></li>
                            <li><a href="${isHomePage ? '#contact' : '/#contact'}">Contact</a></li>
                        </ul>
                    </div>
                    
                    <div class="nav-column">
                        <h4>Tools</h4>
                        <ul>
                            <li><a href="/core-pages/rov-autoconnect.html">ROV AutoConnect</a></li>
                            <li><a href="/interactive-tools/hullCalc.html">Hull Calculator</a></li>
                            <li><a href="/interactive-tools/bfmpGen.html">BFMP Generator</a></li>
                            <li><a href="https://mathew-harvey.github.io/BiofoulingIdGuide/" target="_blank" rel="noopener noreferrer">Biofouling identification</a></li>
                        </ul>
                    </div>
                </div>
            </div>
            
            <div class="footer-bottom">
                <div class="footer-bottom-content">
                    <div class="copyright">
                        <p>© 2025 MarineStream. All rights reserved.</p>
                    </div>
                    <div class="footer-links-bottom">
                        <a href="https://franmarine.com.au" target="_blank" rel="noopener noreferrer">A division of Franmarine</a>
                        <span class="divider">|</span>
                        <a href="/core-pages/privacy.html">Privacy Policy</a>
                    </div>
                </div>
            </div>
        </div>
    </footer>
    `;
}

// Function to insert footer into the page
function insertFooter() {
    // Try multiple possible footer container IDs
    const footerContainer = document.getElementById('footer-placeholder') || 
                           document.getElementById('main-footer') ||
                           document.getElementById('footer-container');
    
    if (footerContainer && !footerContainer.hasAttribute('data-footer-loaded')) {
        footerContainer.innerHTML = createFooter();
        footerContainer.setAttribute('data-footer-loaded', 'true');
    }
}

// Prevent multiple executions
if (!window.footerInitialized) {
    window.footerInitialized = true;
    
    // Auto-insert footer when DOM is loaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', insertFooter);
    } else {
        insertFooter();
    }
} 