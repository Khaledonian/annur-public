/**
 * Transition Overlay System for Annur.ai
 * Provides a glossy white overlay effect for mindful page transitions
 */

class TransitionOverlay {
    constructor() {
        this.overlay = null;
        this.isTransitioning = false;
        this.init();
    }

    init() {
        this.createOverlay();
        this.setupNavigationHandlers();
        this.handlePageLoad();
    }

    createOverlay() {
        // Create overlay element
        this.overlay = document.createElement('div');
        this.overlay.id = 'transition-overlay';
        this.overlay.innerHTML = `
            <div class="overlay-content">
                <div class="glossy-effect"></div>
            </div>
        `;
        
        // Add styles
        const style = document.createElement('style');
        style.textContent = `
            #transition-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 9999;
                pointer-events: none;
                opacity: 0;
                background: rgba(255, 255, 255, 0.95);
                backdrop-filter: blur(8px);
                -webkit-backdrop-filter: blur(8px);
                transition: opacity 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
            }
            
            /* Historical theme overlay */
            body.historical-theme #transition-overlay {
                background: #D7BC98 url('images/classical-parchment.png');
                background-size: cover;
                background-position: center;
                backdrop-filter: blur(8px);
                -webkit-backdrop-filter: blur(8px);
            }
            
            #transition-overlay.active {
                pointer-events: all;
                opacity: 1;
            }
            
            .overlay-content {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 100px;
                height: 100px;
            }
            
            .glossy-effect {
                width: 100%;
                height: 100%;
                background: linear-gradient(
                    135deg,
                    rgba(255, 255, 255, 0.8) 0%,
                    rgba(255, 255, 255, 0.4) 50%,
                    rgba(255, 255, 255, 0.8) 100%
                );
                border-radius: 50%;
                box-shadow: 
                    0 0 30px rgba(255, 255, 255, 0.6),
                    inset 0 0 30px rgba(255, 255, 255, 0.4);
                animation: glossyPulse 2s ease-in-out infinite;
            }
            
            /* Historical theme glossy effect */
            body.historical-theme .glossy-effect {
                display: none;
            }
            
            @keyframes glossyPulse {
                0%, 100% {
                    transform: scale(1);
                    opacity: 0.8;
                }
                50% {
                    transform: scale(1.1);
                    opacity: 1;
                }
            }
            
            /* Fade in animation */
            #transition-overlay.fade-in {
                animation: fadeIn 1s ease-out forwards;
            }
            
            /* Fade out animation */
            #transition-overlay.fade-out {
                animation: fadeOut 1s ease-out forwards;
            }
            
            @keyframes fadeIn {
                from {
                    opacity: 0;
                    backdrop-filter: blur(0px);
                    -webkit-backdrop-filter: blur(0px);
                }
                to {
                    opacity: 1;
                    backdrop-filter: blur(8px);
                    -webkit-backdrop-filter: blur(8px);
                }
            }
            
            @keyframes fadeOut {
                from {
                    opacity: 1;
                    backdrop-filter: blur(8px);
                    -webkit-backdrop-filter: blur(8px);
                }
                to {
                    opacity: 0;
                    backdrop-filter: blur(0px);
                    -webkit-backdrop-filter: blur(0px);
                }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(this.overlay);
    }

    setupNavigationHandlers() {
        // Intercept clicks on navigable elements
        document.addEventListener('click', (e) => {
            const clickedElement = e.target.closest('[onclick], a[href]');
            
            if (clickedElement) {
                let targetUrl = null;
                
                // Check for onclick handlers
                if (clickedElement.onclick) {
                    const onclickStr = clickedElement.onclick.toString();
                    
                    // Extract showExperience calls
                    const experienceMatch = onclickStr.match(/showExperience\('([^']+)'/);
                    if (experienceMatch) {
                        targetUrl = `e.html?id=${experienceMatch[1]}`;
                    }
                    
                    // Skip showCategory calls - these are handled separately
                    const categoryMatch = onclickStr.match(/showCategory\('([^']+)'/);
                    if (categoryMatch) {
                        return; // Category navigation handled by category-cards.js
                    }
                    
                    // Extract window.location assignments
                    const locationMatch = onclickStr.match(/window\.location\s*=\s*['"`]([^'"`]+)['"`]/);
                    if (locationMatch) {
                        const url = locationMatch[1];
                        // Skip same-page category navigation (contains ?category=)
                        if (!url.includes('?category=')) {
                            targetUrl = url;
                        }
                    }
                }
                
                // Check for href attributes on links
                if (!targetUrl && clickedElement.href && clickedElement.tagName === 'A') {
                    try {
                        const url = new URL(clickedElement.href);
                        const currentUrl = new URL(window.location);
                        
                        // Only use transition for actual page changes (different HTML files)
                        if (url.hostname === currentUrl.hostname) {
                            // Check if it's a different HTML page
                            const urlPath = url.pathname.split('?')[0];
                            const currentPath = currentUrl.pathname.split('?')[0];
                            
                            // Skip same-page category navigation
                            if (url.href.includes('?category=') && urlPath === currentPath) {
                                return;
                            }
                            
                            // Only trigger transition for different HTML pages
                            if (urlPath !== currentPath && urlPath.endsWith('.html')) {
                                targetUrl = clickedElement.href;
                            }
                        }
                    } catch (e) {
                        // Invalid URL, skip
                    }
                }
                
                // If we found a target, prevent default and navigate with transition
                if (targetUrl) {
                    e.preventDefault();
                    e.stopPropagation();
                    this.navigateWithTransition(targetUrl);
                    return false;
                }
            }
        });
    }

    navigateWithTransition(url) {
        if (this.isTransitioning) return;

        this.isTransitioning = true;
        this.showOverlay();

        // Navigate after fade completes
        setTimeout(() => {
            window.location.href = url;
        }, 800);
    }

    showOverlay() {
        this.overlay.classList.remove('fade-out');
        this.overlay.classList.add('active', 'fade-in');
    }

    hideOverlay() {
        this.overlay.classList.remove('fade-in');
        this.overlay.classList.add('fade-out');
        
        setTimeout(() => {
            this.overlay.classList.remove('active', 'fade-out');
            this.overlay.style.opacity = '0';
            this.isTransitioning = false;
        }, 800);
    }

    handlePageLoad() {
        // Only show overlay on actual page loads, not category navigation
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.has('category')) {
            return; // Skip overlay for category pages
        }

        // Skip overlay if coming from internal navigation
        if (document.referrer && this.isInternalReferrer(document.referrer)) {
            return;
        }

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.startInitialOverlay();
            });
        } else {
            this.startInitialOverlay();
        }
    }
    
    startInitialOverlay() {
        // Apply saved theme before showing overlay
        const savedTheme = localStorage.getItem('preferredStyle');
        if (savedTheme === 'historical') {
            document.body.classList.add('historical-theme');
        }

        this.overlay.classList.add('active');
        this.overlay.style.opacity = '1';

        // Start fade out after brief pause
        setTimeout(() => {
            this.hideOverlay();
        }, 400);
    }

    isInternalReferrer(referrer) {
        try {
            const referrerUrl = new URL(referrer);
            const currentUrl = new URL(window.location);
            return referrerUrl.hostname === currentUrl.hostname;
        } catch {
            return false;
        }
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.transitionOverlay = new TransitionOverlay();
    });
} else {
    window.transitionOverlay = new TransitionOverlay();
}