// Minimal Search Wrapper for Home Page - Uses SearchInterface from search.js
class JSONSearchInterface extends SearchInterface {
    constructor() {
        super();
    }

    // Override init to add home-specific functionality
    async init() {
        // Call parent init first
        await super.init();

        // Then add home-specific UI translations
        this.translateHomeUI();

        // Display categories
        if (this.searchData && this.searchData.categories) {
            this.displayCategories(this.searchData.categories);
        }

        // Display recent experiences
        if (this.searchData && this.searchData.experiences) {
            this.displayRecentExperiences();
        }
    }

    // Home-specific UI translations
    translateHomeUI() {
        const t = this.translations[this.currentLanguage] || this.translations.ar;

        // Translate main title
        const mainTitle = document.querySelector('.main-title');
        if (mainTitle) {
            mainTitle.textContent = t.siteTitle;
        }

        // Translate navigation elements
        const accountsNav = document.querySelector('.account-toggle');
        const contactNav = document.querySelector('a[href="contact.html"]');
        const whyNav = document.querySelector('a[href="why.html"]');

        if (accountsNav) {
            accountsNav.firstChild.textContent = t.accounts;
            accountsNav.setAttribute('dir', this.currentLanguage === 'ar' ? 'rtl' : 'ltr');
            const tooltip = accountsNav.querySelector('.tooltip');
            if (tooltip) {
                tooltip.textContent = t.comingSoon || 'Coming Soon';
            }
        }

        if (contactNav) {
            contactNav.textContent = t.mainMenu;
            contactNav.setAttribute('dir', this.currentLanguage === 'ar' ? 'rtl' : 'ltr');
            if (this.currentLanguage === 'ar') {
                contactNav.href = 'contact.html';
            } else {
                contactNav.href = `contact.html?lang=${this.currentLanguage}`;
            }
        }

        if (whyNav) {
            whyNav.textContent = t.about;
            whyNav.setAttribute('dir', this.currentLanguage === 'ar' ? 'rtl' : 'ltr');
            if (this.currentLanguage !== 'ar') {
                whyNav.href = `why.html?lang=${this.currentLanguage}`;
            }
        }

        // Translate latest info title
        const latestInfoTitle = document.getElementById('latest-info-title');
        if (latestInfoTitle) {
            latestInfoTitle.textContent = t.latestInfo;
        }

        // Translate country name in main section
        const mainCountElement = document.querySelector('.main-count');
        if (mainCountElement) {
            mainCountElement.textContent = t.countryName;
        }

        // Translate mode picker button
        const modePickerBtn = document.getElementById('style-toggle-btn');
        if (modePickerBtn) {
            const isHistorical = document.body.classList.contains('historical-theme');
            modePickerBtn.textContent = isHistorical ? t.modernMode : t.historicalMode;
        }

        // Update search placeholder
        this.updatePlaceholder();
    }

    // Display categories on the home page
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

    // Display recent experiences in the home page
    displayRecentExperiences() {
        if (!this.searchData || !this.searchData.experiences) return;

        // Sort by date and get recent ones
        const sortedExperiences = this.searchData.experiences
            .filter(exp => exp.processing_date || exp.created_date || exp.release_date)
            .sort((a, b) => {
                const dateA = new Date(a.created_date || a.processing_date || a.release_date);
                const dateB = new Date(b.created_date || b.processing_date || b.release_date);
                return dateB - dateA; // Latest first
            })
            .slice(0, 8);

        // Display in recent experiences container
        const container = document.getElementById('recent-experiences');
        if (container) {
            const html = sortedExperiences.slice(0, 6).map(exp => {
                const title = exp.title || '';
                let displayTitle;

                if (title.length > 30) {
                    if (this.currentLanguage === 'ar') {
                        // Arabic: ellipsis at beginning
                        displayTitle = '...' + title.substring(title.length - 30);
                    } else {
                        // Non-Arabic: ellipsis at beginning too per user's request
                        displayTitle = '...' + title.substring(0, 30);
                    }
                } else {
                    displayTitle = title;
                }

                return `<div class="recent-experience-tag" data-search-term="${exp.title}" title="${exp.title}">${displayTitle}</div>`;
            }).join('');

            container.innerHTML = html;
        }

        // Update main count badge
        const countBadge = document.getElementById('main-count-badge');
        if (countBadge) {
            const count = this.searchData.experiences.length;
            const t = this.translations[this.currentLanguage] || this.translations.ar;

            if (this.currentLanguage === 'ar') {
                countBadge.textContent = this.getArabicCount(count);
            } else {
                countBadge.textContent = `${count} ${count === 1 ? t.experienceCount : t.experienceCountPlural}`;
            }
        }
    }

    // Method to trigger search from category tags
    searchFor(query) {
        if (this.searchInput) {
            this.searchInput.value = query;
            this.performSearch(query);
        }
    }
}

// Make it available globally
window.JSONSearchInterface = JSONSearchInterface;