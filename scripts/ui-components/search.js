// Modular Search Component - Extracted from home.js
class SearchInterface {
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
        this.translations = this.initTranslations();
    }

    initTranslations() {
        return {
            ar: {
                siteTitle: 'الموسوعة السعودية للحكمة والتجارب',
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
                siteTitle: 'Saudi Encyclopedia of Wisdom and Experiences',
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
                siteTitle: 'Saoedische Encyclopedie van Wijsheid en Ervaringen',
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
                siteTitle: 'Enciclopedia Saudí de Sabiduría y Experiencias',
                searchPlaceholder: 'Prueba: importar auto, construir casa, tratar tartamudez...',
                backToMain: 'Volver al Menú Principal',
                accounts: 'Cuenta',
                introduction: 'Contacto',
                mainMenu: 'Contacto',
                about: 'Acerca de',
                latestInfo: 'Información Reciente',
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

    async init(options = {}) {
        // Detect country and language from URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        this.currentCountry = urlParams.get('country') || 'saudi-arabia';
        this.currentLanguage = urlParams.get('lang') || (this.currentCountry === 'saudi-arabia' ? 'ar' : 'en');

        // Override with provided options
        if (options.country) this.currentCountry = options.country;
        if (options.language) this.currentLanguage = options.language;

        await this.loadSearchData();
        this.setupEventListeners();
    }

    async loadSearchData() {
        try {
            const response = await fetch(`data/${this.currentCountry}/${this.currentLanguage}.json`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            this.searchData = await response.json();
            console.log('✅ Search data loaded:', this.searchData?.experiences?.length, 'experiences');
        } catch (error) {
            console.error('❌ Failed to load search data:', error);
            this.showError('فشل في تحميل البيانات. يرجى إعادة تحميل الصفحة.');
        }
    }

    setupEventListeners() {
        if (!this.searchInput) return;

        this.searchInput.addEventListener('input', (e) => this.handleSearch(e));
        this.searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.performSearch(this.searchInput.value);
            }
        });

        // Clear search when clicking outside container
        document.addEventListener('click', (e) => {
            // Check if click is outside both search input and results section
            const isOutsideSearch = !this.searchInput?.contains(e.target) && e.target !== this.searchInput;
            const isOutsideResults = !this.resultsSection?.contains(e.target);

            if (isOutsideSearch && isOutsideResults) {
                // Hide results if they are currently visible
                if (this.resultsSection && this.resultsSection.classList.contains('active')) {
                    this.resultsSection.classList.remove('active');

                    // Clear results content
                    if (this.resultsList) this.resultsList.innerHTML = '';
                    if (this.resultsCount) this.resultsCount.textContent = '';

                    // Reset searchbar to original state
                    if (this.searchInput) {
                        this.searchInput.value = '';
                        this.searchInput.blur(); // Remove focus
                    }
                }

                // Also clear search if input is empty
                if (this.searchInput && this.searchInput.value === '') {
                    this.showMainContent();
                }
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
                if (this.searchFor) {
                    this.searchFor(searchTerm);
                }
                return;
            }

            // Handle recent experience tag clicks
            const experienceTag = e.target.closest('.recent-experience-tag[data-search-term]');
            if (experienceTag) {
                e.preventDefault();
                const searchTerm = experienceTag.dataset.searchTerm;
                if (this.searchFor) {
                    this.searchFor(searchTerm);
                }
                return;
            }
        });
    }

    handleSearch(e) {
        const query = e.target.value.trim();

        // Clear previous timeout
        if (this.searchDelay) {
            clearTimeout(this.searchDelay);
        }

        if (query === '') {
            this.showMainContent();
            return;
        }

        // Debounce search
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
            // Hide main content and show results
            if (this.mainContent) {
                this.mainContent.style.transition = 'opacity 0.3s ease, visibility 0.3s ease';
                this.mainContent.style.opacity = '0';
                setTimeout(() => {
                    this.mainContent.style.visibility = 'hidden';
                }, 300);
            }

            // Show results section
            if (this.resultsSection) {
                this.resultsSection.classList.add('active');
            }

            // Perform search
            const results = this.searchExperiences(query);
            this.displayResults(results, query);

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
                if (exp.title.toLowerCase().includes(term)) {
                    score += 10;
                }
            });

            // Search in category path
            searchTerms.forEach(term => {
                if (exp.category_path_ar && exp.category_path_ar.toLowerCase().includes(term)) {
                    score += 5;
                }
            });

            // Search in content
            searchTerms.forEach(term => {
                if (exp.content && exp.content.toLowerCase().includes(term)) {
                    score += 3;
                }
            });

            // Search in voice name
            searchTerms.forEach(term => {
                if ((exp.voice.name_arabic || exp.voice.name || '').toLowerCase().includes(term)) {
                    score += 2;
                }
            });

            if (score > 0) {
                results.push({ ...exp, _score: score });
            }
        });

        // Sort by relevance score
        results.sort((a, b) => b._score - a._score);

        return results;
    }

    displayResults(results, query) {
        if (!this.resultsCount || !this.resultsList) return;

        const isRTL = this.currentLanguage === 'ar';

        // Set results section direction
        if (this.resultsSection) {
            this.resultsSection.style.direction = isRTL ? 'rtl' : 'ltr';
            this.resultsSection.style.textAlign = isRTL ? 'right' : 'left';
        }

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
                const highlightedTitle = this.highlightText(result.title, query);
                // Create short preview
                const contentPreview = result.content ?
                    result.content.replace(/<[^>]*>/g, '').substring(0, 250) + '...' : '';
                const highlightedContent = contentPreview ? this.highlightText(contentPreview, query) : '';

                // Get author name based on language
                const authorName = result.voice.name_english || result.voice.name_arabic || result.voice.name || '';
                const highlightedAuthorName = this.highlightText(authorName, query);
                const byText = this.currentLanguage === 'ar' ? '' :
                              this.currentLanguage === 'en' ? 'by' : 'door';

                const itemDirection = isRTL ? 'rtl' : 'ltr';
                const itemAlign = isRTL ? 'right' : 'left';

                resultsHtml += `
                    <div class="result-item" data-experience-id="${result.id}" style="direction: ${itemDirection} !important; text-align: ${itemAlign} !important;">
                        <div class="result-title" style="direction: ${itemDirection} !important; text-align: ${itemAlign} !important;">${highlightedTitle}</div>
                        <div class="result-meta" style="direction: ${itemDirection} !important; text-align: ${itemAlign} !important;">
                            ${authorName !== 'unknown' && authorName !== 'undefined' ? `<span>${byText} ${highlightedAuthorName}</span>` : ''}
                        </div>
                        ${highlightedContent ? `<div class="result-content-preview" style="direction: ${itemDirection} !important; text-align: ${itemAlign} !important;">${highlightedContent}</div>` : ''}
                    </div>
                `;
            });
            this.resultsList.innerHTML = resultsHtml;

            // Add click handlers for results
            this.resultsList.querySelectorAll('.result-item').forEach(item => {
                item.addEventListener('click', () => {
                    const experienceId = item.dataset.experienceId;
                    this.openExperience(experienceId);
                });
            });
        }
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
            const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(`(${escapedTerm})`, 'gi');
            highlightedText = highlightedText.replace(regex, '<span class="highlight">$1</span>');
        });

        return highlightedText;
    }

    showMainContent() {
        // Hide results section
        if (this.resultsSection) {
            this.resultsSection.classList.remove('active');
        }

        // Clear results content
        if (this.resultsList) this.resultsList.innerHTML = '';
        if (this.resultsCount) this.resultsCount.textContent = '';

        // Show main content
        if (this.mainContent) {
            this.mainContent.style.transition = 'opacity 0.3s ease, visibility 0.3s ease';
            this.mainContent.style.visibility = 'visible';
            setTimeout(() => {
                this.mainContent.style.opacity = '1';
            }, 50);
        }
    }

    openExperience(id) {
        const experience = this.searchData.experiences.find(exp => exp.id === id);
        if (experience) {
            const urlParams = new URLSearchParams();
            urlParams.set('id', id);  // Use 'id' parameter instead of 'experience'
            urlParams.set('lang', this.currentLanguage);  // Always include language parameter

            const targetUrl = `e.html?${urlParams.toString()}`;

            // Use transition overlay if available
            if (window.transitionOverlay && typeof window.transitionOverlay.navigateWithTransition === 'function') {
                window.transitionOverlay.navigateWithTransition(targetUrl);
            } else {
                window.location.href = targetUrl;
            }
        }
    }

    showError(message) {
        console.error('Search Error:', message);
        if (this.resultsCount) {
            this.resultsCount.textContent = message;
        }
    }

    // Public method to update search placeholder based on language
    updatePlaceholder() {
        if (this.searchInput) {
            const t = this.translations[this.currentLanguage] || this.translations.ar;
            this.searchInput.placeholder = t.searchPlaceholder;
        }
    }

    // Public method to get current language
    getCurrentLanguage() {
        return this.currentLanguage;
    }

    // Public method to get translations
    getTranslations() {
        return this.translations;
    }

    // Method to trigger search from category tags (can be overridden)
    searchFor(query) {
        if (this.searchInput) {
            this.searchInput.value = query;
            this.performSearch(query);
        }
    }
}

// Make SearchInterface available globally
window.SearchInterface = SearchInterface;