// Country-based language detection (one-time only for first visit)
(function() {
    // Check if user has a saved language preference
    const savedLang = localStorage.getItem('preferred_language');
    if (savedLang) {
        // User has chosen a language before, respect their choice
        const urlParams = new URLSearchParams(window.location.search);
        if (!urlParams.has('lang')) {
            urlParams.set('lang', savedLang);
            window.location.search = urlParams.toString();
        }
        return;
    }
    
    // Check if already auto-detected (first visit only)
    if (localStorage.getItem('auto_detected') === 'true') {
        return; // Already auto-detected once
    }
    
    // Only run on homepage without language parameter
    if (window.location.pathname !== '/' || window.location.search.includes('lang=')) {
        // If user manually selected a language, save it
        const urlParams = new URLSearchParams(window.location.search);
        const lang = urlParams.get('lang');
        if (lang) {
            localStorage.setItem('preferred_language', lang);
        }
        return;
    }
    
    // Arabic-speaking countries (only countries where Arabic is primary language)
    const arabicCountries = [
        'SA', 'AE', 'EG', 'JO', 'LB', 'SY', 'IQ', 'KW', 'BH', 'OM',
        'QA', 'YE', 'PS', 'LY', 'TN', 'DZ', 'MA', 'SD', 'MR', 'SO', 'DJ', 'KM'
    ];
    
    // Dutch-speaking countries
    const dutchCountries = ['NL', 'BE', 'SR'];

    // Spanish-speaking countries
    const spanishCountries = [
        'ES', 'MX', 'AR', 'CO', 'PE', 'VE', 'CL', 'EC', 'GT', 'CU',
        'BO', 'DO', 'HN', 'PY', 'SV', 'NI', 'CR', 'PA', 'UY', 'GQ'
    ];

    // Get user's country using free IP geolocation API
    fetch('https://ipapi.co/json/')
        .then(response => response.json())
        .then(data => {
            const countryCode = data.country_code;
            const countryName = data.country_name ? data.country_name.toLowerCase().replace(/\s+/g, '-') : 'unknown';

            let detectedLang = 'ar'; // Default to Arabic

            if (spanishCountries.includes(countryCode)) {
                detectedLang = 'es';
            } else if (dutchCountries.includes(countryCode)) {
                detectedLang = 'nl';
            } else if (!arabicCountries.includes(countryCode)) {
                detectedLang = 'en';
            }
            
            // Mark as auto-detected (one-time only)
            localStorage.setItem('auto_detected', 'true');
            localStorage.setItem('detected_country', countryCode);
            localStorage.setItem('detected_timestamp', new Date().toISOString());
            
            // Redirect with detected language (always use saudi-arabia for now)
            window.location.href = `https://www.annur.ai/?lang=${detectedLang}&country=saudi-arabia`;
        })
        .catch(error => {
            console.error('Language detection failed:', error);
            // Mark as detected even on error to prevent repeated attempts
            localStorage.setItem('auto_detected', 'true');
            // Default to English with Saudi Arabia for unknown locations
            window.location.href = 'https://www.annur.ai/?lang=en&country=saudi-arabia';
        });
})();