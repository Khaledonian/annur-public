// Category Cards System - Clean replacement for SVG tree visualization
class CategoryCardsSystem {
    constructor() {
        this.currentView = 'main'; // 'main' or 'subcategory'
        this.currentCategory = null;
        this.searchData = null;
        this.categoryData = {};
        this.subcategoryData = {};
        
        // No color management - let CSS handle all styling
        // Removed color management to prevent JS from overriding CSS
    }
    
    async init() {
        await this.waitForSearchData();
        this.calculateCategoryCounts();
        this.render();
        this.setupEventListeners();
        
        // Ensure recent searches is visible on initial load
        const recentSearches = document.querySelector('.recent-searches');
        if (recentSearches) {
            recentSearches.style.opacity = '0.6';
            recentSearches.style.visibility = 'visible';
        }
    }
    
    async waitForSearchData() {
        let attempts = 0;
        while ((!window.jsonSearchInterface || !window.jsonSearchInterface.searchData) && attempts < 50) {
            await new Promise(resolve => setTimeout(resolve, 200));
            attempts++;
        }
        
        if (!window.jsonSearchInterface || !window.jsonSearchInterface.searchData) {
            console.warn('⚠️ Search data unavailable - cards may show incorrect counts');
            return;
        }
        
        this.searchData = window.jsonSearchInterface.searchData;
        
    }
    
    calculateCategoryCounts() {
        if (!this.searchData) {
            console.warn('No search data available for category counts');
            return;
        }
        
        const experiences = this.searchData.experiences;
        const config = window.CategoryConfig.CATEGORY_CONFIG;
        
        // Calculate total experiences
        this.totalExperiences = experiences.length;
        
        // Calculate main category counts using universal approach
        Object.entries(config).forEach(([key, categoryConfig]) => {
            const categoryExperiences = experiences.filter(exp => {
                // Method 1: Use category_key if available (universal approach)
                if (exp.category_key) {
                    return exp.category_key.startsWith(key);
                }
                // Method 2: Fallback to path matching for legacy data
                if (exp.category_path_ar) {
                    const normalizedPath = exp.category_path_ar.replace(/>/g, '→');
                    return normalizedPath.startsWith(categoryConfig.nameArabic);
                }
                return false;
            });
            
            if (categoryExperiences.length > 0) {
            }
            
            // Get language-specific name
            const currentLang = window.jsonSearchInterface?.currentLanguage || 'ar';
            let categoryName = categoryConfig.ar;
            if (currentLang === 'en' && categoryConfig.en) {
                categoryName = categoryConfig.en;
            } else if (currentLang === 'nl' && categoryConfig.nl) {
                categoryName = categoryConfig.nl;
            } else if (currentLang === 'es' && categoryConfig.es) {
                categoryName = categoryConfig.es;
            }
            
            this.categoryData[key] = {
                name: categoryName,
                experiences: categoryExperiences.length,
                order: categoryConfig.treeOrder
            };
            
            // Calculate subcategory counts
            this.subcategoryData[key] = {};
            Object.entries(categoryConfig.subcategories || {}).forEach(([subKey, subConfig]) => {
                const subCategoryExperiences = experiences.filter(exp => {
                    // Method 1: Use category_key if available
                    if (exp.category_key) {
                        return exp.category_key === `${key}.${subKey}` ||
                               exp.category_key.startsWith(`${key}.${subKey}.`);
                    }
                    // Method 2: Fallback to path matching
                    if (exp.category_path_ar) {
                        const normalizedPath = exp.category_path_ar.replace(/>/g, '→');
                        return normalizedPath.startsWith(subConfig.path);
                    }
                    return false;
                });
                
                // Get language-specific subcategory name
                let subcategoryName = subConfig.ar;
                if (currentLang === 'en' && subConfig.en) {
                    subcategoryName = subConfig.en;
                } else if (currentLang === 'nl' && subConfig.nl) {
                    subcategoryName = subConfig.nl;
                } else if (currentLang === 'es' && subConfig.es) {
                    subcategoryName = subConfig.es;
                }
                
                this.subcategoryData[key][subKey] = {
                    name: subcategoryName,
                    experiences: subCategoryExperiences.length,
                    order: subConfig.subcategoryOrder
                };
            });
        });
    }
    
    formatExperienceCount(count) {
        // Get current language from the interface
        const currentLang = window.jsonSearchInterface?.currentLanguage || 'ar';
        const translations = window.jsonSearchInterface?.getTranslations() || {};
        const t = translations[currentLang] || translations.ar || {};
        
        if (currentLang === 'ar') {
            if (count === 0) return '٠ معلومة';
            if (count === 1) return 'معلومة واحدة';
            if (count === 2) return 'معلومتين';
            if (count >= 3 && count <= 10) return `${count} معلومات`;
            return `${count} معلومة`;
        } else if (currentLang === 'en') {
            if (count === 0) return '0 experiences';
            if (count === 1) return '1 experience';
            return `${count} experiences`;
        } else if (currentLang === 'nl') {
            if (count === 0) return '0 ervaringen';
            if (count === 1) return '1 ervaring';
            return `${count} ervaringen`;
        } else if (currentLang === 'es') {
            if (count === 0) return '0 experiencias';
            if (count === 1) return '1 experiencia';
            return `${count} experiencias`;
        } else {
            // Fallback for other languages
            if (count === 0) return '0 experiences';
            if (count === 1) return t.experienceCount || '1 experience';
            return `${count} ${t.experienceCountPlural || 'experiences'}`;
        }
    }
    
    render() {
        if (this.currentView === 'main') {
            this.renderMainCategories();
        } else {
            this.renderSubcategories();
        }
    }
    
    renderMainCategories() {
        // Update main count badge
        const mainBadge = document.getElementById('main-count-badge');
        if (mainBadge) {
            mainBadge.textContent = this.formatExperienceCount(this.totalExperiences);
        }
        
        const currentLang = window.jsonSearchInterface?.currentLanguage || 'ar';
        const sortedCategories = Object.entries(this.categoryData)
            .filter(([key, data]) => data.experiences > 0)
            .sort(([,a], [,b]) => {
                return currentLang === 'ar' ? b.experiences - a.experiences : a.experiences - b.experiences;
            });
        
        // Render category cards
        const container = document.getElementById('category-cards');
        if (!container) return;
        
        container.innerHTML = sortedCategories.map(([key, data]) => `
            <div class="category-card" data-category="${key}">
                <img src="images/book.png" class="card-book-icon" alt="">
                <div class="category-name">${data.name}</div>
                <div class="category-count">${this.formatExperienceCount(data.experiences)}</div>
            </div>
        `).join('');
        
        // Add click handlers
        container.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', () => {
                const category = card.dataset.category;
                // Always drill down to subcategories - never go directly to e.html
                this.drillDownToCategory(category);
            });
        });
    }
    
    renderSubcategories() {
        const categoryData = this.categoryData[this.currentCategory];
        const subcategories = this.subcategoryData[this.currentCategory];
        
        if (!categoryData || !subcategories) return;
        
        // Update header
        const mainCount = document.querySelector('.main-count');
        if (mainCount) {
            mainCount.textContent = categoryData.name;
        }
        
        const mainBadge = document.getElementById('main-count-badge');
        if (mainBadge) {
            mainBadge.textContent = this.formatExperienceCount(categoryData.experiences);
        }
        
        const currentLang = window.jsonSearchInterface?.currentLanguage || 'ar';
        const sortedSubcategories = Object.entries(subcategories)
            .filter(([key, data]) => data.experiences > 0)
            .sort(([,a], [,b]) => {
                return currentLang === 'ar' ? b.experiences - a.experiences : a.experiences - b.experiences;
            });
        
        // Render subcategory cards
        const container = document.getElementById('category-cards');
        if (!container) return;
        
        // Back button will be added after cards are rendered
        
        // Add fade transition
        container.style.opacity = '0';
        setTimeout(() => {
            container.innerHTML = sortedSubcategories.map(([key, data]) => `
                <div class="category-card subcategory-card" data-subcategory="${key}">
                    <img src="images/book.png" class="card-book-icon" alt="">
                    <div class="category-name">${data.name}</div>
                    <div class="category-count">${this.formatExperienceCount(data.experiences)}</div>
                </div>
            `).join('');
            
            container.style.transition = 'opacity 0.3s ease';
            container.style.opacity = '1';
            
            // Add click handlers for subcategories
            container.querySelectorAll('.subcategory-card').forEach(card => {
                card.addEventListener('click', () => {
                    const subcategory = card.dataset.subcategory;
                    // Always navigate to subcategory listing - never go directly to e.html
                    this.navigateToSubcategory(subcategory);
                });
            });
            
            // Add back button below cards
            const categoriesSection = document.getElementById('categories-section');
            let backButton = document.querySelector('.back-to-main');
            if (!backButton && categoriesSection) {
                backButton = document.createElement('div');
                backButton.className = 'back-to-main';
                
                // Get language-specific back button text
                const currentLang = window.jsonSearchInterface?.currentLanguage || 'ar';
                let backText = '→ العودة'; // Default Arabic
                if (currentLang === 'en') {
                    backText = '← Back';
                } else if (currentLang === 'nl') {
                    backText = '← Terug';
                } else if (currentLang === 'es') {
                    backText = '← Atrás';
                }
                
                backButton.innerHTML = backText;
                backButton.style.marginTop = '40px';
                categoriesSection.appendChild(backButton);
                
                backButton.addEventListener('click', () => this.backToMain());
            }
        }, 100);
    }
    
    drillDownToCategory(categoryKey) {
        this.currentView = 'subcategory';
        this.currentCategory = categoryKey;
        
        // Hide recent searches (Latest Information) to avoid overlap with back button
        const recentSearches = document.querySelector('.recent-searches');
        if (recentSearches) {
            document.body.style.overflowY = 'hidden'; // Prevent scrollbar during animation
            recentSearches.style.transition = 'transform 1s ease';
            recentSearches.style.transform = 'translateX(-50%) translateY(100%)';
        }
        
        this.render();
    }
    
    backToMain() {
        this.currentView = 'main';
        this.currentCategory = null;
        
        // Reset main category name based on current language
        const mainCount = document.querySelector('.main-count');
        if (mainCount) {
            const currentLang = window.jsonSearchInterface?.currentLanguage || 'ar';
            let countryName = 'السعودية'; // Default Arabic
            if (currentLang === 'en') {
                countryName = 'Saudi Arabia';
            } else if (currentLang === 'nl') {
                countryName = 'Saoedi-Arabië';
            } else if (currentLang === 'es') {
                countryName = 'Arabia Saudí';
            }
            mainCount.textContent = countryName;
        }
        
        // Remove back button
        const backButton = document.querySelector('.back-to-main');
        if (backButton) {
            backButton.remove();
        }
        
        // Show recent searches
        const recentSearches = document.querySelector('.recent-searches');
        if (recentSearches) {
            recentSearches.style.transition = 'transform 1s ease';
            recentSearches.style.transform = 'translateX(-50%) translateY(0px)';
            // Restore scrollbar after animation
            setTimeout(() => {
                document.body.style.overflowY = 'auto';
            }, 1000);
        }
        
        this.render();
    }
    
    navigateToSubcategory(subcategoryKey) {
        const urlParams = new URLSearchParams(window.location.search);
        const currentCountry = urlParams.get('country') || 'saudi-arabia';

        // Get current language from the interface, not just URL
        const currentLang = window.jsonSearchInterface?.currentLanguage || 'ar';

        let categoryUrl = `/?category=${subcategoryKey}&country=${currentCountry}`;
        // Only add lang parameter if it's not Arabic (default for saudi-arabia)
        if (currentLang && currentLang !== 'ar') {
            categoryUrl += `&lang=${currentLang}`;
        }

        // Use transition overlay if available
        if (window.transitionOverlay && window.transitionOverlay.navigateWithTransition) {
            window.transitionOverlay.navigateWithTransition(categoryUrl);
        } else {
            window.location.href = categoryUrl;
        }
    }
    
    setupEventListeners() {
        // Click outside to go back
        document.addEventListener('click', (e) => {
            if (this.currentView === 'subcategory') {
                const categoriesSection = document.getElementById('categories-section');
                const isClickInside = categoriesSection && categoriesSection.contains(e.target);
                
                if (!isClickInside) {
                    this.backToMain();
                }
            }
        });
    }
}

// Initialize when DOM is ready
let categoryCardsSystem;
document.addEventListener('DOMContentLoaded', () => {
    categoryCardsSystem = new CategoryCardsSystem();
    
    // Wait a bit for JSONSearchInterface to be created
    setTimeout(() => {
        categoryCardsSystem.init();
    }, 500);
    
    window.categoryCardsSystem = categoryCardsSystem; // Make globally available
});