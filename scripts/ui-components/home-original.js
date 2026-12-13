// Home Page Components (Search functionality moved to search.js and home-wrapper.js)

        // URL Router for category pages
        class CategoryRouter {
            constructor() {
                this.init();
            }

            init() {
                // Check URL parameters on page load
                const urlParams = new URLSearchParams(window.location.search);
                const category = urlParams.get('category');

                if (category) {
                    this.showCategoryPage(category);
                }
            }

            async showCategoryPage(categoryId) {
                // Wait for search data to be available
                let attempts = 0;
                while ((!window.jsonSearchInterface || !window.jsonSearchInterface.searchData) && attempts < 20) {
                    await new Promise(resolve => setTimeout(resolve, 100));
                    attempts++;
                }

                if (!window.jsonSearchInterface || !window.jsonSearchInterface.searchData) {
                    return;
                }

                // Parse URL parameters and get current interface language
                const urlParams = new URLSearchParams(window.location.search);
                const currentCountry = urlParams.get('country') || 'saudi-arabia';
                const currentLang = urlParams.get('lang') || window.jsonSearchInterface?.currentLanguage || 'ar';
                const translations = window.jsonSearchInterface.getTranslations();
                const t = translations[currentLang] || translations.ar;

                // Clear search input
                const searchInput = document.getElementById('search-input');
                if (searchInput) searchInput.value = '';

                // Show main content
                const mainContent = document.getElementById('main-content');
                const resultsSection = document.getElementById('results-section');
                if (mainContent) {
                    mainContent.style.visibility = 'visible';
                    mainContent.style.opacity = '1';
                }
                if (resultsSection) {
                    resultsSection.classList.remove('active');
                }

                // Hide categories section
                const categoriesSection = document.getElementById('categories-section');
                if (categoriesSection) {
                    categoriesSection.style.display = 'none';
                }

                // Hide recent searches
                const recentSearches = document.querySelector('.recent-searches');
                if (recentSearches) {
                    recentSearches.style.display = 'none';
                }

                // Show category listing
                const categoryListing = document.getElementById('category-listing');
                if (categoryListing) {
                    categoryListing.style.display = 'block';
                    categoryListing.style.opacity = '1';
                }

                // Try to match subcategory ID with config
                const config = window.CategoryConfig.CATEGORY_CONFIG;
                let categoryName = null;
                let parentCategoryKey = null;
                let subcategoryKey = categoryId;

                // Search through all categories and subcategories
                for (const [catKey, catConfig] of Object.entries(config)) {
                    if (catConfig.subcategories) {
                        for (const [subKey, subConfig] of Object.entries(catConfig.subcategories)) {
                            if (subKey === categoryId) {
                                parentCategoryKey = catKey;
                                subcategoryKey = subKey;

                                // Get language-specific names
                                if (currentLang === 'en') {
                                    categoryName = subConfig.en || subConfig.ar;
                                } else if (currentLang === 'nl') {
                                    categoryName = subConfig.nl || subConfig.en || subConfig.ar;
                                } else if (currentLang === 'es') {
                                    categoryName = subConfig.es || subConfig.en || subConfig.ar;
                                } else {
                                    categoryName = subConfig.ar;
                                }
                                break;
                            }
                        }
                    }
                    if (categoryName) break;
                }

                if (!categoryName) {
                    categoryName = categoryId; // Fallback to ID if not found
                }

                // Filter experiences using universal category key system
                const filteredExperiences = window.jsonSearchInterface.searchData.experiences.filter(exp => {
                    // Method 1: Use category_key if available (universal approach)
                    if (exp.category_key) {
                        const expCategoryKey = exp.category_key.split('.').slice(0, 2).join('.');
                        const searchKey = parentCategoryKey ? `${parentCategoryKey}.${subcategoryKey}` : subcategoryKey;
                        return expCategoryKey === searchKey;
                    }

                    // Method 2: Fallback to path matching for legacy data
                    if (!parentCategoryKey || !config[parentCategoryKey]) return false;

                    const subcategoryConfig = config[parentCategoryKey].subcategories[subcategoryKey];
                    if (!subcategoryConfig) return false;

                    const searchPath = subcategoryConfig.path;
                    if (exp.category_path_ar) {
                        const normalizedPath = exp.category_path_ar.replace(/>/g, '→');
                        return normalizedPath === searchPath;
                    }

                    return false;
                });

                // Store globally for sorting
                window.currentCategoryId = categoryId;
                window.currentCategoryName = categoryName;

                // Sort experiences
                const sortedExperiences = this.sortExperiences(filteredExperiences, 'date-desc');

                // Update UI with filtered experiences
                this.renderCategoryPage(categoryId, categoryName, sortedExperiences, currentLang, t);
            }

            sortExperiences(experiences, sortType) {
                const sorted = [...experiences];

                switch(sortType) {
                    case 'date-desc':
                        return sorted.sort((a, b) => {
                            const dateA = new Date(a.processing_date || a.created_date || a.release_date || 0);
                            const dateB = new Date(b.processing_date || b.created_date || b.release_date || 0);
                            return dateB - dateA;
                        });
                    case 'date-asc':
                        return sorted.sort((a, b) => {
                            const dateA = new Date(a.processing_date || a.created_date || a.release_date || 0);
                            const dateB = new Date(b.processing_date || b.created_date || b.release_date || 0);
                            return dateA - dateB;
                        });
                    case 'alpha-asc':
                        return sorted.sort((a, b) => a.title.localeCompare(b.title, 'ar'));
                    case 'alpha-desc':
                        return sorted.sort((a, b) => b.title.localeCompare(a.title, 'ar'));
                    default:
                        return sorted;
                }
            }

            renderCategoryPage(categoryId, categoryName, experiences, currentLang, translations) {
                // Use the complete original implementation - revert back to working code
                console.log('Starting renderCategoryPage with proper parameters');

                // Set global variables for filtering
                window.currentExperiences = experiences;
                if (!window.originalExperiences) {
                    window.originalExperiences = experiences;
                }
                window.currentCategoryName = categoryId;

                // Update page title dynamically
                const siteName = currentLang === 'ar' ? 'كتاب النور' :
                                currentLang === 'en' ? 'An\'Nur Encyclopedia' : 'An\'Nur Encyclopedie';
                document.title = `${categoryName} - ${siteName}`;

                // Hide main content, show category listing
                const header = document.querySelector('.header');
                const searchSection = document.querySelector('.search-section');
                const mainContent = document.querySelector('.main-content');

                if (header) header.style.display = 'none';
                if (searchSection) searchSection.style.display = 'none';
                if (mainContent) mainContent.style.display = 'none';

                // Create basic category listing for now
                const categoryListing = document.createElement('div');
                categoryListing.id = 'category-listing';
                categoryListing.innerHTML = `
                    <div style="padding: 20px;">
                        <h2>${categoryName}</h2>
                        <p>${experiences.length} ${currentLang === 'ar' ? 'تجربة' : 'experiences'}</p>
                        <div class="experiences-list">
                            ${experiences.map(exp => `
                                <div style="padding: 10px; border-bottom: 1px solid #eee; cursor: pointer;"
                                     onclick="window.location.href='e.html?id=${exp.id}&lang=${currentLang}'">
                                    <div style="font-weight: bold;">${exp.title}</div>
                                    <div style="color: #666; font-size: 0.9em;">${exp.voice?.name_arabic || exp.voice?.name || 'مجهول'}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;

                document.querySelector('.container').appendChild(categoryListing);
            }
        }

        // Sorting function for experiences
        function sortExperiences(experiences, sortType) {
            const sorted = [...experiences];

            switch(sortType) {
                case 'date-desc':
                    return sorted.sort((a, b) => {
                        const dateA = new Date(a.processing_date || a.created_date || a.release_date || 0);
                        const dateB = new Date(b.processing_date || b.created_date || b.release_date || 0);
                        return dateB - dateA;
                    });
                case 'date-asc':
                    return sorted.sort((a, b) => {
                        const dateA = new Date(a.processing_date || a.created_date || a.release_date || 0);
                        const dateB = new Date(b.processing_date || b.created_date || b.release_date || 0);
                        return dateA - dateB;
                    });
                case 'alpha-asc':
                    return sorted.sort((a, b) => a.title.localeCompare(b.title, 'ar'));
                case 'alpha-desc':
                    return sorted.sort((a, b) => b.title.localeCompare(a.title, 'ar'));
                default:
                    return sorted;
            }
        }

        // Sort dropdown handler
        function handleSortChange(selectElement) {
            const sortType = selectElement.value;

            if (window.currentCategoryName && window.jsonSearchInterface) {
                const urlParams = new URLSearchParams(window.location.search);
                const currentLang = urlParams.get('lang') || 'ar';
                const translations = window.jsonSearchInterface?.getTranslations() || {};
                const t = translations[currentLang] || translations.ar || {};

                // Get current filtered experiences
                const config = window.CategoryConfig.CATEGORY_CONFIG;
                let parentCategoryKey = null;
                let subcategoryKey = window.currentCategoryId;

                // Find the parent category
                for (const [catKey, catConfig] of Object.entries(config)) {
                    if (catConfig.subcategories && catConfig.subcategories[window.currentCategoryId]) {
                        parentCategoryKey = catKey;
                        break;
                    }
                }

                // Filter experiences
                const filteredExperiences = window.jsonSearchInterface.searchData.experiences.filter(exp => {
                    if (exp.category_key) {
                        const expCategoryKey = exp.category_key.split('.').slice(0, 2).join('.');
                        const searchKey = parentCategoryKey ? `${parentCategoryKey}.${subcategoryKey}` : subcategoryKey;
                        return expCategoryKey === searchKey;
                    }

                    if (!parentCategoryKey || !config[parentCategoryKey]) return false;
                    const subcategoryConfig = config[parentCategoryKey].subcategories[subcategoryKey];
                    if (!subcategoryConfig) return false;

                    const searchPath = subcategoryConfig.path;
                    if (exp.category_path_ar) {
                        const normalizedPath = exp.category_path_ar.replace(/>/g, '→');
                        return normalizedPath === searchPath;
                    }

                    return false;
                });

                // Sort and render
                const sortedExperiences = sortExperiences(filteredExperiences, sortType);

                // Get category name
                let categoryName = window.currentCategoryName;
                if (!categoryName && parentCategoryKey && subcategoryKey) {
                    const subConfig = config[parentCategoryKey].subcategories[subcategoryKey];
                    if (subConfig) {
                        if (exp.category_key) {
                            // Extract display name from category_key
                            const parts = exp.category_key.split('.');
                            const config = window.CategoryConfig.CATEGORY_CONFIG;
                            const currentLang = window.jsonSearchInterface?.currentLanguage || 'ar';

                            // Extract the category type name
                            if (parts.length >= 2) {
                                const mainCategory = config[parts[0]];
                                const subCategory = mainCategory?.subcategories?.[parts[1]];

                                if (subCategory) {
                                    // Get language-specific name
                                    if (currentLang === 'en') {
                                        categoryName = subCategory.en || subCategory.ar;
                                    } else if (currentLang === 'nl') {
                                        categoryName = subCategory.nl || subCategory.en || subCategory.ar;
                                    } else if (currentLang === 'es') {
                                        categoryName = subCategory.es || subCategory.en || subCategory.ar;
                                    } else {
                                        categoryName = subCategory.ar;
                                    }
                                }
                            }
                        }
                    }
                }

                window.categoryRouter.renderCategoryPage(window.currentCategoryName, categoryName, sortedExperiences, currentLang, t);
            }
        }

        // Initialize when DOM is ready
        let jsonSearchInterface;
        let categoryRouter;

        document.addEventListener('DOMContentLoaded', () => {
            initializeStyleToggle();
            initLanguagePicker();

            // Initialize search interface from home-wrapper.js
            jsonSearchInterface = new JSONSearchInterface();
            jsonSearchInterface.init();
            window.jsonSearchInterface = jsonSearchInterface; // Make globally available

            // Initialize router after search interface
            categoryRouter = new CategoryRouter();
            window.categoryRouter = categoryRouter;

            // Initialize account tooltip
            initAccountTooltip();

            // Trigger fade-in animation after content is loaded
            setTimeout(() => {
                document.body.classList.add('content-loaded');
            }, 500); // Delay to ensure all content is loaded
        });

        // Helper function to open experience
        function openExperience(id) {
            if (window.jsonSearchInterface) {
                window.jsonSearchInterface.openExperience(id);
            }
        }

        // Style toggle functionality (moved from inline)
        function initializeStyleToggle() {
            const body = document.body;
            const button = document.getElementById('style-toggle-btn');

            // Check for saved preference or default to historical
            const currentStyle = localStorage.getItem('preferredStyle') || 'historical';

            if (currentStyle === 'historical') {
                body.classList.add('historical-theme');
                body.classList.remove('modern-theme');
            } else {
                body.classList.add('modern-theme');
                body.classList.remove('historical-theme');
            }

            // Update button text using current language
            if (jsonSearchInterface && button) {
                const t = jsonSearchInterface.getTranslations()[jsonSearchInterface.currentLanguage] ||
                         jsonSearchInterface.getTranslations().ar;
                const isHistorical = body.classList.contains('historical-theme');
                button.textContent = isHistorical ? t.modernMode : t.historicalMode;
            }

            // Add click event listener to the button
            if (button) {
                button.addEventListener('click', toggleStyle);
            }
        }

        function toggleStyle() {
            const body = document.body;
            const button = document.getElementById('style-toggle-btn');

            if (body.classList.contains('historical-theme')) {
                body.classList.remove('historical-theme');
                body.classList.add('modern-theme');
                localStorage.setItem('preferredStyle', 'modern');
            } else {
                body.classList.remove('modern-theme');
                body.classList.add('historical-theme');
                localStorage.setItem('preferredStyle', 'historical');
            }

            // Update button text
            if (jsonSearchInterface && button) {
                const t = jsonSearchInterface.getTranslations()[jsonSearchInterface.currentLanguage] ||
                         jsonSearchInterface.getTranslations().ar;
                const isHistorical = body.classList.contains('historical-theme');
                button.textContent = isHistorical ? t.modernMode : t.historicalMode;
            }
        }

        // Language picker functionality
        function initLanguagePicker() {
            const picker = document.querySelector('.language-picker');
            if (!picker) return;

            const trigger = picker.querySelector('.language-trigger');
            const dropdown = picker.querySelector('.language-dropdown');
            const options = picker.querySelectorAll('.language-option');

            // Set initial language display
            const urlParams = new URLSearchParams(window.location.search);
            const currentLang = urlParams.get('lang') || 'ar';
            updateLanguageDisplay(currentLang);

            // Toggle dropdown
            trigger?.addEventListener('click', (e) => {
                e.stopPropagation();
                picker.classList.toggle('open');
            });

            // Close dropdown when clicking outside
            document.addEventListener('click', (e) => {
                if (!picker.contains(e.target)) {
                    picker.classList.remove('open');
                }
            });

            // Handle language selection
            options.forEach(option => {
                option.addEventListener('click', () => {
                    const lang = option.dataset.lang;
                    const urlParams = new URLSearchParams(window.location.search);

                    if (lang === 'ar') {
                        urlParams.delete('lang');
                    } else {
                        urlParams.set('lang', lang);
                    }

                    const newUrl = urlParams.toString() ?
                        `${window.location.pathname}?${urlParams.toString()}` :
                        window.location.pathname;

                    window.location.href = newUrl;
                });
            });
        }

        function updateLanguageDisplay(lang) {
            const picker = document.querySelector('.language-picker');
            if (!picker) return;

            picker.setAttribute('data-current', lang);

            // Update active state
            const options = picker.querySelectorAll('.language-option');
            options.forEach(option => {
                option.classList.toggle('active', option.dataset.lang === lang);
            });
        }

        function initAccountTooltip() {
            const accountToggle = document.querySelector('.account-toggle');
            const tooltip = accountToggle?.querySelector('.tooltip');

            if (!accountToggle || !tooltip) return;

            accountToggle.addEventListener('mouseenter', () => {
                showAccountTooltip(tooltip, accountToggle);
            });

            accountToggle.addEventListener('mouseleave', () => {
                hideAccountTooltip(tooltip);
            });
        }

        function showAccountTooltip(tooltip, target) {
            const rect = target.getBoundingClientRect();
            const tooltipHeight = 30;

            // Detect if RTL
            const isRTL = document.documentElement.dir === 'rtl' ||
                         document.documentElement.lang === 'ar';

            // Position tooltip above the element
            let leftPos;
            if (isRTL) {
                leftPos = rect.right - tooltip.offsetWidth;
            } else {
                leftPos = rect.left;
            }

            const topPos = rect.top - tooltipHeight - 5;

            tooltip.style.position = 'fixed';
            tooltip.style.left = leftPos + 'px';
            tooltip.style.top = topPos + 'px';
            tooltip.classList.add('show');
        }

        function hideAccountTooltip(tooltip) {
            tooltip.classList.remove('show');
        }