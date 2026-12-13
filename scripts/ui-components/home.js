// Complete original working implementation restored from index.html
// This replaces the broken modular system with the proven working code

// JSON-based Search Interface
class JSONSearchInterface {
    constructor() {
        this.searchData = null;
        this.searchInput = document.getElementById('search-input');
        this.mainContent = document.getElementById('main-content');
        this.resultsSection = document.getElementById('results-section');
        this.resultsCount = document.getElementById('results-count');
        this.resultsList = document.getElementById('results-list');
        this.searchDelay = null;
        this.currentCountry = 'saudi-arabia';
        this.currentLanguage = 'ar';
        this.translations = this.getTranslations();

        this.init();
    }

    getTranslations() {
        return {
            ar: {
                pageTitle: 'موسوعة النور - الموسوعة السعودية للحكمة والتجارب',
                ogTitle: 'موسوعة النور - الموسوعة السعودية للحكمة والتجارب',
                ogDescription: 'منصة تجمع التجارب الحقيقية من البشر حول المال والصحة والحياة عبر الثقافات المختلفة',
                ogSiteName: 'موسوعة النور',
                siteTitle: 'موسوعة النور للحكمة والتجارب',
                searchPlaceholder: 'جرب: استيراد سيارة، بناء بيت، علاج التأتأة...',
                backToMain: 'العودة للرئيسي',
                accounts: 'الحساب',
                introduction: 'لمحة',
                mainMenu: 'التواصل',
                latestInfo: 'أحدث المعلومات',
                experienceCount: 'معلومة واحدة',
                experienceCountPlural: 'معلومة',
                countryName: 'السعودية',
                about: 'عن الموسوعة',
                historicalMode: 'النمط التاريخي',
                modernMode: 'النمط العصري'
            },
            en: {
                pageTitle: 'Encyclopedia of Wisdom and Experiences - Annur',
                ogTitle: 'Annur - Real Search',
                ogDescription: 'A platform that collects real experiences from people about money, health, and life across different cultures',
                ogSiteName: 'Annur',
                siteTitle: 'Encyclopedia of Wisdom and Experiences',
                searchPlaceholder: 'Try: importing a car, building a house, treating stuttering...',
                backToMain: 'Back to Main',
                accounts: 'Account',
                introduction: 'Contact',
                mainMenu: 'Contact',
                about: 'About',
                latestInfo: 'Latest Information',
                experienceCount: 'one experience',
                experienceCountPlural: 'experiences',
                countryName: 'Saudi Arabia',
                about: 'About',
                comingSoon: 'Coming Soon',
                historicalMode: 'Historical Mode',
                modernMode: 'Modern Mode'
            },
            nl: {
                pageTitle: 'Encyclopedie van Wijsheid en Ervaringen - Annur',
                ogTitle: 'Annur - Echte Zoektocht',
                ogDescription: 'Een platform dat echte ervaringen verzamelt van mensen over geld, gezondheid en leven in verschillende culturen',
                ogSiteName: 'Annur',
                siteTitle: 'Encyclopedie van Wijsheid en Ervaringen',
                searchPlaceholder: 'Probeer: auto importeren, huis bouwen, stotteren behandelen...',
                backToMain: 'Terug naar Hoofdmenu',
                accounts: 'Account',
                introduction: 'Contact',
                mainMenu: 'Contact',
                about: 'Over',
                latestInfo: 'Laatste Informatie',
                experienceCount: 'één ervaring',
                experienceCountPlural: 'ervaringen',
                countryName: 'Saoedi-Arabië',
                why: 'Waarom?',
                comingSoon: 'Binnenkort Beschikbaar',
                historicalMode: 'Historische Modus',
                modernMode: 'Moderne Modus'
            },
            es: {
                pageTitle: 'Enciclopedia de Sabiduría y Experiencias - Annur',
                ogTitle: 'Annur - Búsqueda Real',
                ogDescription: 'Una plataforma que recopila experiencias reales de personas sobre dinero, salud y vida en diferentes culturas',
                ogSiteName: 'Annur',
                siteTitle: 'Enciclopedia de Sabiduría y Experiencias',
                searchPlaceholder: 'Prueba: importar un coche, construir una casa, tratar tartamudez...',
                backToMain: 'Volver al Principal',
                accounts: 'Cuenta',
                introduction: 'Contacto',
                mainMenu: 'Contacto',
                about: 'Acerca de',
                latestInfo: 'Información Más Reciente',
                experienceCount: 'una experiencia',
                experienceCountPlural: 'experiencias',
                countryName: 'Arabia Saudí',
                why: '¿Por qué?',
                comingSoon: 'Próximamente',
                historicalMode: 'Modo Histórico',
                modernMode: 'Modo Moderno'
            }
        };
    }

    async init() {
        // Detect country and language from URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        this.currentCountry = urlParams.get('country') || 'saudi-arabia';
        this.currentLanguage = urlParams.get('lang') || (this.currentCountry === 'saudi-arabia' ? 'ar' : 'en');

        // Translate the UI
        this.translateUI();

        await this.loadSearchData();
        this.setupEventListeners();
    }

    translateUI() {
        const t = this.translations[this.currentLanguage] || this.translations.ar;

        // Update page title and meta tags
        const pageTitle = document.getElementById('page-title');
        if (pageTitle) pageTitle.textContent = t.pageTitle;

        // Update Open Graph meta tags
        const ogTitle = document.getElementById('og-title');
        const ogDescription = document.getElementById('og-description');
        const ogSiteName = document.getElementById('og-site-name');
        const ogLocale = document.getElementById('og-locale');

        if (ogTitle) ogTitle.setAttribute('content', t.ogTitle);
        if (ogDescription) ogDescription.setAttribute('content', t.ogDescription);
        if (ogSiteName) ogSiteName.setAttribute('content', t.ogSiteName);
        if (ogLocale) {
            const locale = this.currentLanguage === 'ar' ? 'ar_SA' :
                          this.currentLanguage === 'en' ? 'en_US' :
                          this.currentLanguage === 'nl' ? 'nl_NL' : 'es_ES';
            ogLocale.setAttribute('content', locale);
        }

        // Update Twitter meta tags
        const twitterTitle = document.getElementById('twitter-title');
        const twitterDescription = document.getElementById('twitter-description');

        if (twitterTitle) twitterTitle.setAttribute('content', t.ogTitle);
        if (twitterDescription) twitterDescription.setAttribute('content', t.ogDescription);

        // Update meta description
        const metaDescription = document.getElementById('meta-description');
        if (metaDescription) metaDescription.setAttribute('content', t.ogDescription);

        // Update HTML language and direction
        document.documentElement.lang = this.currentLanguage;
        document.documentElement.dir = this.currentLanguage === 'ar' ? 'rtl' : 'ltr';

        // Translate main title
        document.querySelector('.main-title').textContent = t.siteTitle;

        // Translate search placeholder
        this.searchInput.placeholder = t.searchPlaceholder;

        // Translate navigation elements (safely)
        const accountsNav = document.querySelector('.account-toggle');
        const contactNav = document.querySelector('a[href="contact.html"]');
        const whyNav = document.querySelector('a[href="why.html"]');

        if (accountsNav) {
            accountsNav.firstChild.textContent = t.accounts;
            accountsNav.setAttribute('dir', this.currentLanguage === 'ar' ? 'rtl' : 'ltr');
            // Update tooltip
            const tooltip = accountsNav.querySelector('.tooltip');
            if (tooltip) {
                tooltip.textContent = t.comingSoon;
            }
        }
        if (contactNav) {
            contactNav.textContent = t.mainMenu;
            contactNav.setAttribute('dir', this.currentLanguage === 'ar' ? 'rtl' : 'ltr');
            // Pass current language parameter to contact page
            if (this.currentLanguage === 'ar') {
                contactNav.href = 'contact.html';
            } else {
                contactNav.href = `contact.html?lang=${this.currentLanguage}`;
            }
        }
        if (whyNav) {
            whyNav.textContent = t.about;
            whyNav.setAttribute('dir', this.currentLanguage === 'ar' ? 'rtl' : 'ltr');
            // Update href to include language parameter
            if (this.currentLanguage !== 'ar') {
                whyNav.href = `why.html?lang=${this.currentLanguage}`;
            }
        }

        // Translate latest info title
        const latestInfoTitle = document.getElementById('latest-info-title');
        if (latestInfoTitle) latestInfoTitle.textContent = t.latestInfo;

        // Translate country name in main section
        const mainCountElement = document.querySelector('.main-count');
        if (mainCountElement && (mainCountElement.textContent.trim() === 'السعودية' || mainCountElement.textContent.trim() === 'Saudi Arabia')) {
            mainCountElement.textContent = t.countryName;
        }

        // Translate mode picker button
        const modePickerBtn = document.getElementById('style-toggle-btn');
        if (modePickerBtn) {
            // Check current mode and set appropriate text
            const isHistorical = document.body.classList.contains('historical-theme');
            modePickerBtn.textContent = isHistorical ? t.modernMode : t.historicalMode;
        }

        // Translate experience count badge
        const countBadge = document.getElementById('main-count-badge');
        if (countBadge) {
            const currentText = countBadge.textContent.trim();

            // Extract number from current text
            const numberMatch = currentText.match(/\d+/);
            const number = numberMatch ? parseInt(numberMatch[0]) : 0;

            // Translate based on count
            if (number === 1) {
                countBadge.textContent = t.experienceCount;
            } else {
                countBadge.textContent = `${number} ${t.experienceCountPlural}`;
            }
        }

        // Set text direction and font family
        if (this.currentLanguage === 'ar') {
            document.documentElement.setAttribute('dir', 'rtl');
            document.documentElement.setAttribute('lang', 'ar');
            this.searchInput.style.fontFamily = "'IBM Plex Sans Arabic', sans-serif";
        } else {
            document.documentElement.setAttribute('dir', 'ltr');
            document.documentElement.setAttribute('lang', this.currentLanguage);
            this.searchInput.style.fontFamily = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
        }
    }

    async loadSearchData() {
        try {
            // Detect country and language from URL parameters
            const urlParams = new URLSearchParams(window.location.search);
            const country = urlParams.get('country') || 'saudi-arabia'; // Default country
            const language = urlParams.get('lang') || (country === 'saudi-arabia' ? 'ar' : 'en'); // Default language per country

            // Generate data file path based on country and language
            const dataFile = `data/${country}/${language}.json`;

            // Add cache-busting timestamp to force reload of updated data
            const timestamp = new Date().getTime();
            const response = await fetch(`${dataFile}?v=${timestamp}`);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            this.searchData = await response.json();

            // Load categories
            this.displayCategories(this.searchData.categories);

            // Load recent experiences (sorted by date, latest first)
            const sortedExperiences = this.searchData.experiences
                .filter(exp => exp.processing_date || exp.created_date || exp.release_date)
                .sort((a, b) => {
                    const dateA = new Date(a.created_date || a.processing_date || a.release_date);
                    const dateB = new Date(b.created_date || b.processing_date || b.release_date);
                    return dateB - dateA; // Latest first
                });
            this.displayRecentExperiences(sortedExperiences.slice(0, 8));

            // Update main count badge with actual experience count
            const countBadge = document.getElementById('main-count-badge');
            if (countBadge && this.searchData.experiences) {
                const count = this.searchData.experiences.length;
                const t = this.translations[this.currentLanguage] || this.translations.ar;

                if (count === 1) {
                    countBadge.textContent = t.experienceCount;
                } else {
                    countBadge.textContent = `${count} ${t.experienceCountPlural}`;
                }
            }

            // Hide stats
            document.getElementById('stats-display').style.display = 'none';
        } catch (error) {
            // Don't show error messages to prevent UI jumping
            document.getElementById('category-tags').innerHTML = '';
            document.getElementById('recent-experiences').innerHTML = '';
        }
    }

    setupEventListeners() {
        this.searchInput.addEventListener('input', (e) => this.handleSearch(e));
        this.searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.performSearch(this.searchInput.value);
            }
        });

        // Clear search when clicking outside container
        document.addEventListener('click', (e) => {
            const container = document.querySelector('.container');
            if (container && !container.contains(e.target)) {
                this.searchInput.value = '';
                this.showMainContent();
            }
        });

        // Add event delegation for dynamically created elements
        document.addEventListener('click', (e) => {
            // Handle result item clicks
            const resultItem = e.target.closest('.result-item[data-experience-id]');
            if (resultItem) {
                e.preventDefault();
                const experienceId = resultItem.dataset.experienceId;
                this.openExperience(experienceId);
                return;
            }

            // Handle category tag clicks
            const categoryTag = e.target.closest('.category-tag[data-search-term]');
            if (categoryTag) {
                e.preventDefault();
                const searchTerm = categoryTag.dataset.searchTerm;
                this.searchFor(searchTerm);
                return;
            }

            // Handle recent experience tag clicks
            const experienceTag = e.target.closest('.recent-experience-tag[data-search-term]');
            if (experienceTag) {
                e.preventDefault();
                const searchTerm = experienceTag.dataset.searchTerm;
                this.searchFor(searchTerm);
                return;
            }


            // Handle back button
            const backBtn = e.target.closest('.back-to-main[data-action="back"]');
            if (backBtn) {
                e.preventDefault();
                // Apply transition overlay if available
                if (window.transitionOverlay && window.transitionOverlay.navigateWithTransition) {
                    window.transitionOverlay.navigateWithTransition(window.location.pathname);
                } else {
                    window.history.back();
                }
                return;
            }

            // Handle experience navigation in category view
            const expNav = e.target.closest('[data-experience-nav]');
            if (expNav) {
                e.preventDefault();
                const expId = expNav.dataset.experienceNav;
                const lang = expNav.dataset.lang || 'ar';
                const url = `e.html?id=${encodeURIComponent(expId)}&lang=${lang}`;
                if (window.transitionOverlay) {
                    window.transitionOverlay.navigateWithTransition(url);
                } else {
                    window.location.href = url;
                }
                return;
            }
        });

        // Handle style toggle button
        const styleToggle = document.getElementById('style-toggle-btn');
        if (styleToggle) {
            styleToggle.addEventListener('click', () => {
                if (typeof toggleStyle === 'function') {
                    toggleStyle();
                }
            });
        }
    }

    handleSearch(e) {
        const query = e.target.value.trim();

        clearTimeout(this.searchDelay);

        if (query.length === 0) {
            this.showMainContent();
            return;
        }

        // Search as user types (with delay)
        if (query.length >= 2) {
            this.searchDelay = setTimeout(() => {
                this.performSearch(query);
            }, 300);
        }
    }

    performSearch(query) {
        if (!this.searchData) {
            this.showError('البيانات غير محملة. يرجى إعادة تحميل الصفحة.');
            return;
        }

        try {
            // Hide header permanently once search starts
            document.querySelector('.header').classList.add('hidden');

            // Show loading silently
            this.mainContent.style.opacity = '0';
            this.mainContent.style.visibility = 'hidden';
            this.resultsSection.classList.add('active');
            this.resultsCount.textContent = '';
            this.resultsList.innerHTML = '';

            // Perform search
            const results = this.searchExperiences(query);

            // Display results
            const t = this.getTranslations()[this.currentLanguage];
            const isRTL = this.currentLanguage === 'ar';

            // Set results section direction
            this.resultsSection.style.direction = isRTL ? 'rtl' : 'ltr';
            this.resultsSection.style.textAlign = isRTL ? 'right' : 'left';

            // Set results count direction
            this.resultsCount.style.direction = isRTL ? 'rtl' : 'ltr';
            this.resultsCount.style.textAlign = isRTL ? 'right' : 'left';

            if (results.length === 0) {
                const noResultsText = this.currentLanguage === 'ar' ?
                    `لم نجد أي نتائج لـ "${query}"` :
                    this.currentLanguage === 'en' ?
                    `No results found for "${query}"` :
                    `Geen resultaten gevonden voor "${query}"`;
                this.resultsCount.textContent = noResultsText;
                this.resultsList.innerHTML = '';
            } else {
                // Update results count with language-specific format
                const countText = this.currentLanguage === 'ar' ?
                    `تم العثور على ${this.getArabicCount(results.length)} لـ "${query}"` :
                    this.currentLanguage === 'en' ?
                    `Found ${results.length} ${results.length === 1 ? 'result' : 'results'} for "${query}"` :
                    `${results.length} ${results.length === 1 ? 'resultaat' : 'resultaten'} gevonden voor "${query}"`;
                this.resultsCount.textContent = countText;

                let resultsHtml = '';
                results.forEach(result => {
                    const displayTitle = (this.currentLanguage !== 'ar' && result.english_title) ? result.english_title : result.title;
                    const highlightedTitle = this.highlightText(displayTitle, query);
                    // Create short preview (strip HTML and limit to 250 characters for 2-3 lines)
                    const resultContent = (this.currentLanguage === 'en' && result.content_english) ? result.content_english :
                                         (this.currentLanguage === 'nl' && result.content_dutch) ? result.content_dutch :
                                         result.content;
                    const contentPreview = resultContent ?
                        resultContent.replace(/<[^>]*>/g, '').substring(0, 250) + '...' : '';
                    const highlightedContent = contentPreview ? this.highlightText(contentPreview, query) : '';

                    // Get author name based on language
                    const _rawName = this.currentLanguage === 'ar'
                        ? (result.voice.name_arabic || result.voice.name || result.voice.name_english || '')
                        : (result.voice.name_english || result.voice.name_arabic || result.voice.name || '');
                    const authorName = _rawName;
                    const byText = this.currentLanguage === 'ar' ? '' :
                                  this.currentLanguage === 'en' ? 'by' : 'door';

                    const itemDirection = isRTL ? 'rtl' : 'ltr';
                    const itemAlign = isRTL ? 'right' : 'left';

                    resultsHtml += `
                        <div class="result-item" data-experience-id="${result.id}" style="direction: ${itemDirection} !important; text-align: ${itemAlign} !important;">
                            <div class="result-title" style="direction: ${itemDirection} !important; text-align: ${itemAlign} !important;">${highlightedTitle}</div>
                            <div class="result-meta" style="direction: ${itemDirection} !important; text-align: ${itemAlign} !important;">
                                ${authorName !== 'unknown' && authorName !== 'undefined' ? `<span>${byText} ${this.highlightText(authorName, query)}</span>` : ''}
                            </div>
                            ${highlightedContent ? `<div class="result-content-preview" style="direction: ${itemDirection} !important; text-align: ${itemAlign} !important;">${highlightedContent}</div>` : ''}
                        </div>
                    `;
                });
                this.resultsList.innerHTML = resultsHtml;
            }

        } catch (error) {
            this.showError(`حدث خطأ أثناء البحث: ${error.message}`);
        }
    }

    searchExperiences(query) {
        if (!query.trim()) return [];

        const searchTerms = query.toLowerCase().split(/\s+/);
        const results = [];

        this.searchData.experiences.forEach(exp => {
            let score = 0;

            // Search in title (highest weight)
            searchTerms.forEach(term => {
                if (exp.title.toLowerCase().includes(term)) score += 10;
                if (exp.english_title && exp.english_title.toLowerCase().includes(term)) score += 10;
            });

            // Search in category path
            searchTerms.forEach(term => {
                if (exp.category_path_ar && exp.category_path_ar.toLowerCase().includes(term)) score += 5;
            });

            // Search in content
            searchTerms.forEach(term => {
                if (exp.content && exp.content.toLowerCase().includes(term)) score += 3;
                if (exp.content_english && exp.content_english.toLowerCase().includes(term)) score += 3;
                if (exp.content_dutch && exp.content_dutch.toLowerCase().includes(term)) score += 3;
            });

            // Search in voice name
            searchTerms.forEach(term => {
                if ((exp.voice.name_arabic || exp.voice.name || '').toLowerCase().includes(term)) score += 2;
                if ((exp.voice.name_english || '').toLowerCase().includes(term)) score += 2;
            });

            if (score > 0) {
                results.push({ ...exp, _score: score });
            }
        });

        // Sort by relevance score
        results.sort((a, b) => b._score - a._score);

        return results;
    }

    getMainCategory(categoryPath) {
        const undefinedText = {
            ar: 'غير محدد',
            en: 'Uncategorized',
            nl: 'Ongecategoriseerd'
        };

        if (!categoryPath) return undefinedText[this.currentLanguage] || undefinedText.en;

        // Split by arrow and get the last part (main category)
        const parts = categoryPath.split('→').map(part => part.trim());
        return parts[parts.length - 1] || undefinedText[this.currentLanguage] || undefinedText.en;
    }

    getArabicCount(count) {
        if (count === 0) return 'لا توجد نتائج';
        if (count === 1) return 'معلومة واحدة';
        if (count === 2) return 'معلومتين';
        if (count >= 3 && count <= 10) return `${count} معلومات`;
        return `${count} معلومة`;
    }

    highlightText(text, query) {
        if (!text || !query) return text;

        const searchTerms = query.split(/\s+/).filter(term => term.length > 1);
        let highlightedText = text;

        searchTerms.forEach(term => {
            // Escape special regex characters in the search term
            const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

            // Simple case-insensitive replacement for all occurrences
            const regex = new RegExp(`(${escapedTerm})`, 'gi');
            highlightedText = highlightedText.replace(regex, '<span class="highlight">$1</span>');
        });

        return highlightedText;
    }

    showMainContent() {
        // Reset page title to default
        document.title = 'An\'Nur Encyclopedia - موسوعة النور';

        this.mainContent.style.opacity = '1';
        this.mainContent.style.visibility = 'visible';
        this.resultsSection.classList.remove('active');

        // Clear results content to prevent scroll issues
        this.resultsList.innerHTML = '';
        this.resultsCount.textContent = '';
    }

    showError(message) {
        this.mainContent.style.opacity = '0';
        this.mainContent.style.visibility = 'hidden';
        this.resultsSection.classList.add('active');
        this.resultsCount.textContent = 'خطأ';
        this.resultsList.innerHTML = `<div class="error">${message}</div>`;
    }

    resetToHome() {
        // Reset page title to default
        document.title = 'An\'Nur Encyclopedia - موسوعة النور';

        // Remove category listing if it exists
        const categoryListing = document.getElementById('category-listing');
        if (categoryListing) {
            // Allow language picker to transition in smoothly before removing category page
            setTimeout(() => {
                categoryListing.remove();
            }, 50);
        }

        // Show main content elements
        document.querySelector('.header').style.display = 'block';
        document.querySelector('.search-section').style.display = 'block';
        document.querySelector('.main-content').style.display = 'block';

        // Reset search interface
        this.showMainContent();
        this.searchInput.value = '';

        // Clear URL parameters
        const url = new URL(window.location);
        url.search = '';
        window.history.replaceState({}, '', url);
    }

    displayCategories(categories) {
        const container = document.getElementById('category-tags');
        if (!container) return;

        if (categories && Array.isArray(categories)) {
            const html = categories.map(cat =>
                `<div class="category-tag" data-search-term="${cat.name_arabic}">${cat.name_arabic} (${cat.experience_count})</div>`
            ).join('');
            container.innerHTML = html;
        } else {
            container.innerHTML = '';
        }
    }

    displayRecentExperiences(experiences) {
        const container = document.getElementById('recent-experiences');
        const html = experiences.slice(0, 6).map(exp =>
            `<div class="recent-experience-tag" data-search-term="${exp.title}" title="${exp.title}">${exp.title.substring(0, 30)}...</div>`
        ).join('');
        container.innerHTML = html;
    }

    searchFor(query) {
        this.searchInput.value = query;
        this.performSearch(query);
    }

    openExperience(id) {
        const experience = this.searchData.experiences.find(exp => exp.id === id);
        if (experience) {
            // Navigate to experience detail page with language parameter
            const url = `e.html?id=${encodeURIComponent(id)}&lang=${this.currentLanguage}`;

            // Use transition overlay if available
            if (window.transitionOverlay) {
                window.transitionOverlay.navigateWithTransition(url);
            } else {
                window.location.href = url;
            }
        }
    }
}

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
        // Prevent double execution
        if (this.isRendering) {
            return;
        }
        this.isRendering = true;

        // Wait for search data to be available
        let attempts = 0;
        while ((!window.jsonSearchInterface || !window.jsonSearchInterface.searchData) && attempts < 20) {
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }

        if (!window.jsonSearchInterface || !window.jsonSearchInterface.searchData) {
            this.isRendering = false;
            return;
        }

        // Parse URL parameters and get current interface language
        const urlParams = new URLSearchParams(window.location.search);
        const currentCountry = urlParams.get('country') || 'saudi-arabia';
        const currentLang = urlParams.get('lang') || window.jsonSearchInterface?.currentLanguage || 'ar';
        const translations = window.jsonSearchInterface.getTranslations();
        const t = translations[currentLang] || translations.ar;

        // Get category name using universal system
        const config = window.CategoryConfig.CATEGORY_CONFIG;
        let categoryName = categoryId;
        let categoryKey = categoryId;

        // Handle subcategory IDs (like 'business' from 'money.business')
        if (categoryId.includes('.')) {
            const parts = categoryId.split('.');
            const mainKey = parts[0];
            const subKey = parts[1];

            if (config[mainKey] && config[mainKey].subcategories[subKey]) {
                const subConfig = config[mainKey].subcategories[subKey];
                categoryName = subConfig[currentLang] || subConfig.ar;
                categoryKey = categoryId;
            }
        } else {
            // Handle main category or standalone subcategory
            for (const [mainKey, mainConfig] of Object.entries(config)) {
                if (mainKey === categoryId) {
                    // Main category
                    categoryName = mainConfig[currentLang] || mainConfig.ar;
                    categoryKey = categoryId;
                    break;
                } else if (mainConfig.subcategories && mainConfig.subcategories[categoryId]) {
                    // Subcategory referred by its key only
                    const subConfig = mainConfig.subcategories[categoryId];
                    categoryName = subConfig[currentLang] || subConfig.ar;
                    categoryKey = `${mainKey}.${categoryId}`;
                    break;
                }
            }
        }

        // Filter experiences using universal category key system
        const filteredExperiences = window.jsonSearchInterface.searchData.experiences.filter(exp => {
            // Method 1: Use category_key if available (universal approach)
            if (exp.category_key) {
                return exp.category_key === categoryKey || exp.category_key.startsWith(`${categoryKey}.`);
            }
            // Method 2: Fallback to legacy Arabic path matching
            if (exp.category_path_ar) {
                // For legacy data, we need to map back to Arabic paths
                const legacyPaths = {
                    'money': 'المال',
                    'business': 'المال → التجارة',
                    'entrepreneurship': 'المال → ريادة الأعمال',
                    'real-estate': 'المال → العقار',
                    'jobs': 'المال → الوظائف'
                };
                const expectedPath = legacyPaths[categoryId];
                if (expectedPath) {
                    return exp.category_path_ar.startsWith(expectedPath);
                }
            }
            return false;
        });

        // Sort experiences
        const sortedExperiences = this.sortExperiences(filteredExperiences, 'date-desc');

        // Update UI with filtered experiences
        this.renderCategoryPage(categoryId, categoryName, sortedExperiences, currentLang, t);

        // Reset rendering flag
        this.isRendering = false;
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

        // First, ensure we have a clean state by removing any existing category listing
        const existingListing = document.getElementById('category-listing');
        if (existingListing) {
            existingListing.remove();
        }

        // Set global variables for filtering
        window.currentExperiences = experiences;
        // Only set originalExperiences if it doesn't exist (preserve the original full dataset)
        if (!window.originalExperiences) {
            // Only set originalExperiences if it doesn't exist (preserve the original full dataset)
            if (!window.originalExperiences) {
                window.originalExperiences = experiences;
            }
        }
        window.currentCategoryName = categoryId;
        window.categoryRouter = this;

        // Update page title dynamically - just use category name
        document.title = categoryName;

        // Extract unique types and authors with counts from ALL original experiences
        // This ensures dropdowns always show all available options regardless of current filter
        const allExperiences = window.originalExperiences || experiences;
        const typeCounts = new Map();
        const authorCounts = new Map();

        allExperiences.forEach(exp => {
            // Extract category type
            if (exp.category_key) {
                const parts = exp.category_key.split('.');
                const config = window.CategoryConfig.CATEGORY_CONFIG;

                if (parts.length >= 3) {
                    const [mainKey, subKey, subSubKey] = parts;
                    if (config[mainKey]?.subcategories?.[subKey]?.subcategories?.[subSubKey]) {
                        const subSubConfig = config[mainKey].subcategories[subKey].subcategories[subSubKey];
                        const typeName = subSubConfig[currentLang] || subSubConfig.ar;
                        if (typeName) {
                            typeCounts.set(typeName, (typeCounts.get(typeName) || 0) + 1);
                        }
                    }
                } else if (parts.length >= 2) {
                    const [mainKey, subKey] = parts;
                    if (config[mainKey]?.subcategories?.[subKey]) {
                        const subConfig = config[mainKey].subcategories[subKey];
                        const typeName = subConfig[currentLang] || subConfig.ar;
                        if (typeName) {
                            typeCounts.set(typeName, (typeCounts.get(typeName) || 0) + 1);
                        }
                    }
                }
            }

            // Extract author names
            const authorName = (exp.voice.name_arabic || exp.voice.name) === 'unknown' ?
                (exp.source_url && exp.source_url.includes('stkfupm.com') ? 'STKFUPM' :
                 exp.source_url && (exp.source_url.includes('youtube.com') || exp.source_url.includes('youtu.be')) ? 'YouTube' :
                 exp.source_url ? new URL(exp.source_url).hostname.replace('www.', '') : '—') :
                (exp.voice.name_arabic || exp.voice.name);
            if (authorName && authorName !== '—') {
                authorCounts.set(authorName, (authorCounts.get(authorName) || 0) + 1);
            }
        });

        // Build header columns based on language
        let headerColumns = '';
        // Single unified header structure - CSS handles ordering
        const labelMap = {
            ar: { author: 'الكاتب', type: 'النوع', date: 'التاريخ', duration: 'المدة', newest: 'الأحدث', oldest: 'الأقدم', longest: 'الأطول', shortest: 'الأقصر' },
            en: { author: 'Author', type: 'Type', date: 'Date', duration: 'Duration', newest: 'Newest', oldest: 'Oldest', longest: 'Longest', shortest: 'Shortest' },
            nl: { author: 'Auteur', type: 'Type', date: 'Datum', duration: 'Duur', newest: 'Nieuwste', oldest: 'Oudste', longest: 'Langste', shortest: 'Kortste' },
            es: { author: 'Autor', type: 'Tipo', date: 'Fecha', duration: 'Duración', newest: 'Más reciente', oldest: 'Más antiguo', longest: 'Más largo', shortest: 'Más corto' }
        };
        const labels = labelMap[currentLang] || labelMap.ar;

        headerColumns = `
            <div class="exp-author-column">
                <select onchange="sortExperiences('author', this.value)" style="width: 100%; padding: 0.3rem 0.5rem; border: none; background: transparent; font-size: 0.85rem; color: #6c757d; text-align: center;">
                    <option value="">${labels.author}</option>
                    ${Array.from(authorCounts.entries()).sort(([,a], [,b]) => b - a).map(([author, count]) => `<option value="${author}">${author} (${count})</option>`).join('')}
                </select>
            </div>
            <div class="exp-type-column">
                <select onchange="sortExperiences('type', this.value)" style="width: 100%; padding: 0.3rem 0.5rem; border: none; background: transparent; font-size: 0.85rem; color: #6c757d; text-align: center;">
                    <option value="">${labels.type}</option>
                    ${Array.from(typeCounts.entries()).sort(([,a], [,b]) => b - a).map(([type, count]) => `<option value="${type}">${type} (${count})</option>`).join('')}
                </select>
            </div>
            <div class="exp-date-column">
                <select onchange="sortExperiences('date', this.value)" style="width: 100%; padding: 0.3rem 0.5rem; border: none; background: transparent; font-size: 0.85rem; color: #6c757d; text-align: center;">
                    <option value="">${labels.date}</option>
                    <option value="newest">${labels.newest}</option>
                    <option value="oldest">${labels.oldest}</option>
                </select>
            </div>
            <div class="exp-duration-column">
                <select onchange="sortExperiences('duration', this.value)" style="width: 100%; padding: 0.3rem 0.5rem; border: none; background: transparent; font-size: 0.85rem; color: #6c757d; text-align: center;">
                    <option value="">${labels.duration}</option>
                    <option value="longest">${labels.longest}</option>
                    <option value="shortest">${labels.shortest}</option>
                </select>
            </div>`;

        // Hide main content, show category listing (keep nav visible) - with proper state management
        const header = document.querySelector('.header');
        const searchSection = document.querySelector('.search-section');
        const mainContent = document.querySelector('.main-content');
        const styleToggle = document.getElementById('style-toggle-btn');
        const languagePicker = document.querySelector('.language-picker');

        if (header) header.style.display = 'none';
        if (searchSection) searchSection.style.display = 'none';
        if (mainContent) mainContent.style.display = 'none';
        if (styleToggle) styleToggle.style.display = 'none';
        if (languagePicker) languagePicker.style.display = 'none';

        // Override container width for category pages
        const container = document.querySelector('.container');
        container.style.maxWidth = 'none';
        container.style.width = '100%';

        // Check if all authors are unknown
        const allAuthorsUnknown = experiences.every(exp => (exp.voice.name_arabic || exp.voice.name) === 'unknown');

        // Create category listing
        const categoryListing = document.createElement('div');
        categoryListing.id = 'category-listing';
        // Check if modern theme is active
        const isModernTheme = document.body.classList.contains('modern-theme');
        const tableBackground = isModernTheme
            ? 'background: rgba(255, 255, 255, 0.6);'
            : 'background: rgba(255, 255, 255, 0.5);';

        categoryListing.innerHTML = `
            <div style="margin: 0 50px; padding-bottom: 140px;">
                <!-- Enhanced table container -->
                <div style="${tableBackground} backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); margin-top: 2rem;">
                    <!-- Custom scrollbar styles -->
                    <style>
                        #category-listing .scrollable-content::-webkit-scrollbar {
                            width: 10px;
                        }

                        #category-listing .scrollable-content::-webkit-scrollbar-track {
                            background: #f8f9fa;
                            border-radius: 10px;
                            margin: 10px 0;
                        }

                        #category-listing .scrollable-content::-webkit-scrollbar-thumb {
                            background: #dee2e6;
                            border-radius: 10px;
                            border: 2px solid #f8f9fa;
                        }

                        #category-listing .scrollable-content::-webkit-scrollbar-thumb:hover {
                            background: #ced4da;
                        }
                    </style>

                    <!-- Filter header -->
                    <div class="experiences-grid-header" dir="${currentLang === 'ar' ? 'rtl' : 'ltr'}">
                        <div style="display: flex; align-items: center; width: 100%; min-width: 0;">
                            <h1 style="color: #2c3e50; font-size: clamp(1rem, 2.5vw, 1.3rem); font-weight: 600; margin: 0; font-family: 'IBM Plex Sans Arabic', sans-serif; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${categoryName} ${experiences.length}</h1>
                        </div>
                        ${headerColumns}
                    </div>

                    <!-- Experiences list container -->
                    <div class="scrollable-content" style="overflow-x: hidden;">
                        <div style="direction: ${currentLang === 'ar' ? 'rtl' : 'ltr'}; padding-${currentLang === 'ar' ? 'right' : 'left'}: 10px;">
${experiences.map((exp, index) => {
                            // Extract type from category path based on current language
                            let categoryType = '—';
                            if (exp.category_key) {
                                // Use universal category system
                                const parts = exp.category_key.split('.');
                                const config = window.CategoryConfig.CATEGORY_CONFIG;

                                if (parts.length >= 3) {
                                    // 3-level category: main.sub.subsub
                                    const mainKey = parts[0];
                                    const subKey = parts[1];
                                    const subSubKey = parts[2];

                                    if (config[mainKey] &&
                                        config[mainKey].subcategories &&
                                        config[mainKey].subcategories[subKey] &&
                                        config[mainKey].subcategories[subKey].subcategories &&
                                        config[mainKey].subcategories[subKey].subcategories[subSubKey]) {

                                        const subSubConfig = config[mainKey].subcategories[subKey].subcategories[subSubKey];
                                        categoryType = subSubConfig[currentLang] || subSubConfig.ar;
                                    }
                                } else if (parts.length >= 2) {
                                    // 2-level category: main.sub
                                    const mainKey = parts[0];
                                    const subKey = parts[1];

                                    if (config[mainKey] && config[mainKey].subcategories && config[mainKey].subcategories[subKey]) {
                                        const subConfig = config[mainKey].subcategories[subKey];
                                        categoryType = subConfig[currentLang] || subConfig.ar;
                                    }
                                }
                            } else if (exp.category_path_ar) {
                                // Fallback to Arabic path for legacy data
                                const parts = exp.category_path_ar.split(' → ');
                                if (parts.length >= 3) {
                                    categoryType = parts[2]; // Third part is the type
                                }
                            }

                            // Build row columns - single structure, CSS handles ordering
                            const authorName = currentLang === 'ar' ?
                                ((exp.voice.name_arabic || exp.voice.name) === 'unknown' ? 'مصدر' : (exp.voice.name_arabic || exp.voice.name)) :
                                ((exp.voice.name_english || exp.voice.name_arabic || exp.voice.name) === 'unknown' ? 'Source' : (exp.voice.name_english || exp.voice.name_arabic || exp.voice.name));

                            const _mins1 = exp.content_read_time || exp.reading_time_minutes;
                            const durationText = currentLang === 'ar' ?
                                (_mins1 ? (_mins1 === 1 ? 'دقيقة' : _mins1 === 2 ? 'دقيقتان' : _mins1 <= 10 ? `${_mins1} دقائق` : `${_mins1} دقيقة`) : '—') :
                                (_mins1 ? `${_mins1} min` : '—');

                            const rowColumns = '<div class="exp-author-column">' + authorName + '</div>' +
                                              '<div class="exp-type-column">' + categoryType + '</div>' +
                                              '<div class="exp-date-column">' + (exp.release_date ? new Date(exp.release_date).getFullYear() : '—') + '</div>' +
                                              '<div class="exp-duration-column">' + durationText + '</div>';

                            // Build title based on language
                            let title = exp.title;
                            if (currentLang === 'en' && exp.english_title) {
                                title = exp.english_title;
                            } else if (currentLang === 'nl' && (exp.dutch_title || exp.english_title)) {
                                title = exp.dutch_title || exp.english_title;
                            }

                            // Build content preview based on language
                            let content = '';
                            if (currentLang === 'en' && exp.content_english) {
                                content = exp.content_english;
                            } else if (currentLang === 'nl' && exp.content_dutch) {
                                content = exp.content_dutch;
                            } else if (exp.content) {
                                content = exp.content;
                            }
                            const contentPreview = content ? content.replace(/<[^>]*>/g, '').substring(0, Math.floor(Math.random() * 50) + 80) + '...' : '';

                            return '<div class="experiences-grid-row" dir="' + (currentLang === 'ar' ? 'rtl' : 'ltr') + '" ' +
                                   'data-experience-nav="' + exp.id + '" data-lang="' + currentLang + '">' +
                                   '<div class="exp-title-column">' +
                                   '<h3 style="font-size: 1rem; font-weight: 600; color: #2c3e50; margin-bottom: 0.3rem; line-height: 1.4;">' + title + '</h3>' +
                                   '<p style="font-size: 0.85rem; color: #6c757d; line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin: 0;">' + contentPreview + '</p>' +
                                   '</div>' + rowColumns + '</div>';
                        }).join('')}
                        </div>
                    </div>
                </div>

                <!-- Back button -->
                <div style="text-align: center; margin: 60px 0 40px 0;">
                    <a href="javascript:void(0)" class="back-to-main" data-action="back">${currentLang === 'ar' ? '← رجوع' : currentLang === 'en' ? '← Back' : '← Terug'}</a>
                </div>
            </div>
        `;

        // Clear container first
        container.innerHTML = '';
        container.appendChild(categoryListing);

        // Force visibility and override CSS animation delays
        container.style.display = 'block';
        container.style.visibility = 'visible';
        container.style.opacity = '1';

        // Ensure category listing is immediately visible
        categoryListing.style.opacity = '1';
        categoryListing.style.display = 'block';

        // Apply content-loaded class to ensure CSS animations work
        document.body.classList.add('content-loaded');
    }
}

// Global sorting and filtering function
window.sortExperiences = function(field, value) {
    if (!window.currentExperiences || !window.jsonSearchInterface) return;

    const urlParams = new URLSearchParams(window.location.search);
    const currentLang = urlParams.get('lang') || 'ar';
    const translations = window.jsonSearchInterface.getTranslations();
    const t = translations[currentLang] || translations.ar;

    let filtered = [...(window.originalExperiences || window.currentExperiences)];

    if (value) {
        if (field === 'author') {
            filtered = filtered.filter(exp => {
                const authorName = currentLang === 'ar' ?
                    ((exp.voice.name_arabic || exp.voice.name) === 'unknown' ? 'مصدر' : (exp.voice.name_arabic || exp.voice.name)) :
                    ((exp.voice.name_english || exp.voice.name_arabic || exp.voice.name) === 'unknown' ? 'Source' : (exp.voice.name_english || exp.voice.name_arabic || exp.voice.name));
                return authorName === value;
            });
        } else if (field === 'type') {
            filtered = filtered.filter(exp => {
                if (exp.category_key) {
                    const parts = exp.category_key.split('.');
                    const config = window.CategoryConfig.CATEGORY_CONFIG;

                    if (parts.length >= 3) {
                        const [mainKey, subKey, subSubKey] = parts;
                        if (config[mainKey]?.subcategories?.[subKey]?.subcategories?.[subSubKey]) {
                            const subSubConfig = config[mainKey].subcategories[subKey].subcategories[subSubKey];
                            return (subSubConfig[currentLang] || subSubConfig.ar) === value;
                        }
                    } else if (parts.length >= 2) {
                        const [mainKey, subKey] = parts;
                        if (config[mainKey]?.subcategories?.[subKey]) {
                            const subConfig = config[mainKey].subcategories[subKey];
                            return (subConfig[currentLang] || subConfig.ar) === value;
                        }
                    }
                }
                return false;
            });
        } else if (field === 'date') {
            if (value === 'newest') {
                filtered = filtered.sort((a, b) => {
                    const dateA = new Date(a.processing_date || a.created_date || a.release_date || 0);
                    const dateB = new Date(b.processing_date || b.created_date || b.release_date || 0);
                    return dateB - dateA;
                });
            } else if (value === 'oldest') {
                filtered = filtered.sort((a, b) => {
                    const dateA = new Date(a.processing_date || a.created_date || a.release_date || 0);
                    const dateB = new Date(b.processing_date || b.created_date || b.release_date || 0);
                    return dateA - dateB;
                });
            }
        } else if (field === 'duration') {
            if (value === 'longest') {
                filtered = filtered.sort((a, b) => (b.content_read_time || 0) - (a.content_read_time || 0));
            } else if (value === 'shortest') {
                filtered = filtered.sort((a, b) => (a.content_read_time || 0) - (b.content_read_time || 0));
            }
        }
    }

    // Update the displayed content manually
    const categoryListing = document.getElementById('category-listing');
    if (categoryListing) {
        // Find the scrollable content container and update it
        const scrollableContent = categoryListing.querySelector('.scrollable-content');
        if (scrollableContent) {
            // Generate new content HTML for filtered experiences
            const newContent = filtered.map((exp, index) => {
                // Extract category type
                let categoryType = '—';
                if (exp.category_key) {
                    const parts = exp.category_key.split('.');
                    const config = window.CategoryConfig.CATEGORY_CONFIG;

                    if (parts.length >= 3) {
                        const [mainKey, subKey, subSubKey] = parts;
                        if (config[mainKey]?.subcategories?.[subKey]?.subcategories?.[subSubKey]) {
                            const subSubConfig = config[mainKey].subcategories[subKey].subcategories[subSubKey];
                            categoryType = subSubConfig[currentLang] || subSubConfig.ar;
                        }
                    } else if (parts.length >= 2) {
                        const [mainKey, subKey] = parts;
                        if (config[mainKey]?.subcategories?.[subKey]) {
                            const subConfig = config[mainKey].subcategories[subKey];
                            categoryType = subConfig[currentLang] || subConfig.ar;
                        }
                    }
                }

                // Build author name
                const authorName = currentLang === 'ar' ?
                    ((exp.voice.name_arabic || exp.voice.name) === 'unknown' ? 'مصدر' : (exp.voice.name_arabic || exp.voice.name)) :
                    ((exp.voice.name_english || exp.voice.name_arabic || exp.voice.name) === 'unknown' ? 'Source' : (exp.voice.name_english || exp.voice.name_arabic || exp.voice.name));

                // Get title
                let title = exp.title;
                if (currentLang === 'en' && exp.title_english) {
                    title = exp.title_english;
                } else if (currentLang === 'nl' && exp.title_dutch) {
                    title = exp.title_dutch;
                }

                // Get content preview
                let content = '';
                if (currentLang === 'en' && exp.content_english) {
                    content = exp.content_english;
                } else if (currentLang === 'nl' && exp.content_dutch) {
                    content = exp.content_dutch;
                } else if (exp.content) {
                    content = exp.content;
                }
                const contentPreview = content ? content.replace(/<[^>]*>/g, '').substring(0, 80) + '...' : '';

                const _mins2 = exp.content_read_time;
                const durationText = _mins2 ?
                    (currentLang === 'ar' ? (_mins2 === 1 ? 'دقيقة' : _mins2 === 2 ? 'دقيقتان' : _mins2 <= 10 ? `${_mins2} دقائق` : `${_mins2} دقيقة`) :
                     currentLang === 'en' ? `${_mins2} min` :
                     currentLang === 'nl' ? `${_mins2} min` :
                     currentLang === 'es' ? `${_mins2} min` :
                     `${_mins2} min`) : '—';

                return `
                    <div class="experiences-grid-row" dir="${currentLang === 'ar' ? 'rtl' : 'ltr'}"
                         data-experience-nav="${exp.id}" data-lang="${currentLang}">
                        <div class="exp-title-column">
                            <h3 style="font-size: 1rem; font-weight: 600; color: #2c3e50; margin-bottom: 0.3rem; line-height: 1.4;">${title}</h3>
                            <p style="font-size: 0.85rem; color: #6c757d; line-height: 1.3; margin: 0;">${contentPreview}</p>
                        </div>
                        <div class="exp-author-column">${authorName}</div>
                        <div class="exp-type-column">${categoryType}</div>
                        <div class="exp-date-column">${exp.release_date ? new Date(exp.release_date).getFullYear() : '—'}</div>
                        <div class="exp-duration-column">${durationText}</div>
                    </div>
                `;
            }).join('');

            // Update the content
            const contentContainer = scrollableContent.querySelector('div[style*="direction"]');
            if (contentContainer) {
                contentContainer.innerHTML = newContent;
            }
        }
    }
};

// Export for global use
window.JSONSearchInterface = JSONSearchInterface;
window.CategoryRouter = CategoryRouter;