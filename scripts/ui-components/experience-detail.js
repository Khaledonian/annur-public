        // Experience Detail Page JavaScript
        class ExperienceDetailPage {
            constructor() {
                this.experienceData = null;
                this.searchData = null;
                this.experienceId = null;
                this.audioPlayer = null;
                this.init();
            }

            async init() {
                // Get experience ID from URL parameters
                const urlParams = new URLSearchParams(window.location.search);
                this.experienceId = urlParams.get('id');
                
                if (!this.experienceId) {
                    this.showError('لم يتم تحديد التجربة. يرجى الرجوع والمحاولة مرة أخرى.');
                    return;
                }

                if (window.CategoryConfig && window.CategoryConfig.loadCategoryConfig) {
                    await window.CategoryConfig.loadCategoryConfig();
                }

                await this.loadData();
                this.renderExperience();
                this.initializeAudioPlayer();
                
                // Update rating tooltip with loaded data
                setTimeout(() => {
                    updateRatingTooltip();
                }, 100);
                
                // Translate UI based on URL language parameter
                const currentLang = new URLSearchParams(window.location.search).get('lang') || 'ar';
                
                // Debug: Check what data we loaded
                
                // Set direction once on both elements
                const direction = (currentLang === 'ar' || currentLang === 'ur') ? 'rtl' : 'ltr';
                document.documentElement.setAttribute('dir', direction);
                document.body.setAttribute('dir', direction);
                
                if (currentLang !== 'ar') {
                    await translateContent(currentLang);
                    if (currentLang !== 'ur') await translateUI(currentLang);
                    else await translateUI('ur');
                }

                // Final title correction: always use language-appropriate title
                if (currentLang !== 'ar' && this.experienceData) {
                    const titleEl = document.getElementById('experience-title');
                    const d = this.experienceData;
                    const langTitle = currentLang === 'nl' ? (d.title_nl || d.english_title) :
                                      currentLang === 'es' ? (d.title_es || d.english_title) :
                                      currentLang === 'ur' ? (d.title_ur || d.english_title) :
                                      currentLang === 'hi' ? (d.title_hi || d.english_title) :
                                      currentLang === 'tl' ? (d.title_tl || d.english_title) :
                                      currentLang === 'bn' ? (d.title_bn || d.english_title) :
                                      currentLang === 'ml' ? (d.title_ml || d.english_title) :
                                      d.english_title;
                    if (titleEl && langTitle) {
                        titleEl.textContent = langTitle;
                    }
                }
            }

            async loadData() {
                try {
                    // Detect country and language from URL parameters
                    const urlParams = new URLSearchParams(window.location.search);
                    const country = urlParams.get('country') || 'saudi-arabia'; // Default country
                    const language = urlParams.get('lang') || (country === 'saudi-arabia' ? 'ar' : 'en'); // Default language per country
                    
                    // Generate data file path based on country and language
                    const dataFile = `data/${country}/${language}.json`;
                    
                    // Load search data to find the experience
                    const response = await fetch(`${dataFile}?nocache=${Date.now()}&r=${Math.random()}`, {
                        cache: 'no-cache',
                        headers: {
                            'Cache-Control': 'no-cache, no-store, must-revalidate',
                            'Pragma': 'no-cache',
                            'Expires': '0'
                        }
                    });
                    if (!response.ok) {
                        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                    }
                    
                    this.searchData = await response.json();
                    
                    // Check if the ID is a numeric unique_id or traditional experience_id
                    const isUniqueId = /^\d+$/.test(this.experienceId);
                    let basicExp;
                    
                    if (isUniqueId) {
                        // Search by unique_id - need to check each experience file
                        basicExp = await this.findExperienceByUniqueId(this.experienceId);
                    } else {
                        // Traditional lookup by experience_id
                        basicExp = this.searchData.experiences.find(exp => exp.id === this.experienceId);
                    }
                    
                    if (!basicExp) {
                        throw new Error('التجربة غير موجودة');
                    }

                    // Use the complete experience data from the language-specific JSON file
                    // This eliminates the double-read system leakage - one read for all languages
                    this.experienceData = basicExp;
                    
                    // Load available_languages and source_url from the main experience file
                    try {
                        // Get voice ID directly from the voice object
                        const voiceId = basicExp.voice.id;
                        
                        // Load voice.json to get proper name based on language
                        const voicePath = `voices/${voiceId}/voice.json`;
                        const voiceResponse = await fetch(voicePath);
                        if (voiceResponse.ok) {
                            const voiceData = await voiceResponse.json();
                            const currentLang = new URLSearchParams(window.location.search).get('lang') || 'ar';
                            
                            // Replace voice object with proper name based on language
                            if (voiceData.name) {
                                // Use language-specific name if available, fallback to Arabic
                                const voiceName = voiceData.name[currentLang] || voiceData.name['ar'];
                                if (voiceName) {
                                    // Replace the voice object with just the name string
                                    basicExp.voice.name = voiceName;
                                }
                            }
                        }
                        
                        const mainExpPath = `voices/${voiceId}/experiences/${basicExp.id}/_experience.json?v=4`;
                        const mainExpResponse = await fetch(mainExpPath);
                        
                        if (mainExpResponse.ok) {
                            const mainExpData = await mainExpResponse.json();
                            
                            // Store available languages - detect from content object
                            let availableLanguages = [];
                            if (mainExpData.content && typeof mainExpData.content === 'object') {
                                // Dynamically detect available languages from content object keys
                                availableLanguages = Object.keys(mainExpData.content);
                            } else {
                                // Fallback for old structure - also check for individual language files
                                availableLanguages = ['ar']; // Always has Arabic
                                if (mainExpData.english_content) availableLanguages.push('en');
                                if (mainExpData.dutch_content) availableLanguages.push('nl');
                                if (mainExpData.japanese_content) availableLanguages.push('ja');
                                if (mainExpData.spanish_content) availableLanguages.push('es');
                                
                                // Check for individual language files in the experience directory
                                const voiceId = basicExp.voice.id;
                                const experienceId = basicExp.id;
                                const languagesToCheck = ['en', 'nl', 'es', 'ja'];
                                
                                for (const lang of languagesToCheck) {
                                    if (!availableLanguages.includes(lang)) {
                                        try {
                                            const langFileResponse = await fetch(`voices/${voiceId}/experiences/${experienceId}/${lang}.json`);
                                            if (langFileResponse.ok) {
                                                availableLanguages.push(lang);
                                            }
                                        } catch (e) {
                                            // Language file doesn't exist, continue
                                        }
                                    }
                                }
                            }
                            
                            if (availableLanguages && availableLanguages.length > 0) {
                                // Store languages globally for access
                                window.currentAvailableLanguages = availableLanguages;
                                
                                // Update language picker immediately with delay to ensure it's initialized
                                setTimeout(() => {
                                    if (window.updateLanguageList && typeof window.updateLanguageList === 'function') {
                                        window.updateLanguageList(availableLanguages);
                                    }
                                }, 200);
                            }
                            
                            // Store source_url from main experience file (check both source_url and youtube_url)
                            if (mainExpData.source_url) {
                                this.experienceData.source_url = mainExpData.source_url;
                            } else if (mainExpData.youtube_url) {
                                this.experienceData.source_url = mainExpData.youtube_url;
                            }
                            
                            // Store verifier from main experience file
                            if (mainExpData.verifier) {
                                this.experienceData.verifier = mainExpData.verifier;
                            }
                            
                            // Store rating from main experience file
                            if (mainExpData.rating) {
                                this.experienceData.rating = mainExpData.rating;
                            }
                            
                            // Use content from main experience file instead of snippet
                            if (mainExpData.content) {
                                this.experienceData.content = mainExpData.content;
                            }

                            // Merge title translations from main experience file
                            if (mainExpData.english_title) {
                                this.experienceData.english_title = mainExpData.english_title;
                            }
                            if (mainExpData.title_nl) {
                                this.experienceData.title_nl = mainExpData.title_nl;
                            }
                            if (mainExpData.title_es) {
                                this.experienceData.title_es = mainExpData.title_es;
                            }
                            if (mainExpData.title_ur) {
                                this.experienceData.title_ur = mainExpData.title_ur;
                            }
                            if (mainExpData.title_hi) {
                                this.experienceData.title_hi = mainExpData.title_hi;
                            }
                            if (mainExpData.title_tl) {
                                this.experienceData.title_tl = mainExpData.title_tl;
                            }
                            if (mainExpData.title_bn) {
                                this.experienceData.title_bn = mainExpData.title_bn;
                            }
                            if (mainExpData.title_ml) {
                                this.experienceData.title_ml = mainExpData.title_ml;
                            }
                            
                            // Load complete voice data for author tooltip
                            try {
                                const voiceResponse = await fetch(`voices/${voiceId}/voice.json`);
                                if (voiceResponse.ok) {
                                    const completeVoiceData = await voiceResponse.json();
                                    this.experienceData.voice = completeVoiceData;
                                }
                            } catch (voiceError) {
                                // Keep existing basic voice data if loading fails
                            }
                        } else {
                        }
                    } catch (error) {
                    }
                    
                } catch (error) {
                    this.showError(`خطأ في تحميل البيانات: ${error.message}`);
                }
            }

            async findExperienceByUniqueId(uniqueId) {
                // Search through all experiences to find one with matching unique_id
                for (const basicExp of this.searchData.experiences) {
                    try {
                        const response = await fetch(`voices/${basicExp.voice.id}/experiences/${basicExp.id}/_experience.json?v=4`);
                        if (response.ok) {
                            const fullExpData = await response.json();
                            if (fullExpData.unique_id === uniqueId) {
                                // Found matching experience, return basic data for consistency
                                return basicExp;
                            }
                        }
                    } catch (error) {
                        // Skip this experience if it fails to load
                        continue;
                    }
                }
                return null; // No matching experience found
            }

            renderExperience() {
                if (!this.experienceData) return;

                const exp = this.experienceData;

                // Generate description from content (first 160 chars)
                const description = this.generateDescription(exp);
                
                // Get current URL - support both unique_id and experience_id URLs
                const currentUrl = window.location.href;
                const canonicalUrl = exp.unique_id ? `${window.location.origin}/${exp.unique_id}` : currentUrl;

                // Resolve page language
                const urlLangForMeta = new URLSearchParams(window.location.search).get('lang') || 'ar';

                // Resolve language-appropriate title
                const langTitleMap = { nl: exp.title_nl, es: exp.title_es, ur: exp.title_ur, hi: exp.title_hi, tl: exp.title_tl, bn: exp.title_bn, ml: exp.title_ml };
                const pageTitleText = urlLangForMeta === 'ar' ? exp.title : (langTitleMap[urlLangForMeta] || exp.english_title || exp.title);
                const siteName = urlLangForMeta === 'ar' ? 'كتاب النور' : 'Annur.ai';
                const authorName = (urlLangForMeta === 'ar' || !exp.voice.name_english) ? exp.voice.name_arabic : exp.voice.name_english;

                // Update basic page meta
                document.getElementById('page-title').textContent = `${pageTitleText} - ${siteName}`;
                document.getElementById('page-description').content = description;
                const langTagKey = urlLangForMeta === 'ar' ? 'tags' : `tags_${urlLangForMeta}`;
                const langTags = (exp[langTagKey] || exp.tags_en || exp.tags || []).join(', ');
                document.getElementById('page-keywords').content = `${pageTitleText}, ${langTags}`;
                document.getElementById('page-voice').content = authorName;

                // Update og:locale
                const ogLocaleMap = { ar: 'ar_SA', en: 'en_US', nl: 'nl_NL', es: 'es_ES', ur: 'ur_PK', hi: 'hi_IN', tl: 'tl_PH', bn: 'bn_BD', ml: 'ml_IN', ja: 'ja_JP' };
                const ogLocaleEl = document.getElementById('og-locale');
                if (ogLocaleEl) ogLocaleEl.content = ogLocaleMap[urlLangForMeta] || 'ar_SA';

                // Generate social media image URL
                const socialImageUrl = this.generateSocialImageUrl(exp, canonicalUrl);

                // Update Open Graph meta tags
                document.getElementById('og-title').content = pageTitleText;
                document.getElementById('og-description').content = description;
                document.getElementById('og-url').content = canonicalUrl;
                document.getElementById('og-image').content = socialImageUrl;
                document.getElementById('og-image-alt').content = `${authorName}: ${pageTitleText}`;

                // Update Twitter Card meta tags
                document.getElementById('twitter-title').content = pageTitleText;
                document.getElementById('twitter-description').content = description;
                document.getElementById('twitter-image').content = socialImageUrl;
                document.getElementById('twitter-image-alt').content = `${authorName}: ${pageTitleText}`;

                // Update Article meta tags
                const articleAuthorEl = document.getElementById('article-author');
                if (articleAuthorEl) articleAuthorEl.content = authorName;
                document.getElementById('article-published').content = exp.release_date;
                const articleSection = urlLangForMeta === 'ar' ? exp.category_path_ar : (exp.category_path || exp.category_path_ar);
                document.getElementById('article-section').content = articleSection;
                document.getElementById('article-tags').content = langTags || articleSection;

                // Update canonical URL
                document.getElementById('canonical-url').href = canonicalUrl;

                // Add hreflang alternate links
                document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(el => el.remove());
                const hreflangLangs = ['ar', 'en', 'nl', 'es', 'ur', 'hi', 'tl', 'bn', 'ml', 'ja'];
                const baseHref = canonicalUrl.split('?')[0];
                hreflangLangs.forEach(lang => {
                    const link = document.createElement('link');
                    link.rel = 'alternate';
                    link.hreflang = lang;
                    link.href = `${baseHref}?lang=${lang}`;
                    document.head.appendChild(link);
                });
                const xdefault = document.createElement('link');
                xdefault.rel = 'alternate';
                xdefault.hreflang = 'x-default';
                xdefault.href = baseHref;
                document.head.appendChild(xdefault);

                // Update structured data
                this.updateStructuredData(exp, description, canonicalUrl, urlLangForMeta, pageTitleText, authorName, langTags, articleSection);

                // Update breadcrumb navigation based on language
                const pageLang = document.querySelector('.language-picker')?.dataset.current || document.documentElement.lang || 'ar';
                // Generate category path from category_key using categories.json translations
                let categoryPath = exp.category_key ? this.getCategoryPath(exp.category_key, pageLang) : '';
                if (!categoryPath) {
                    categoryPath = pageLang === 'ar' ? exp.category_path_ar : exp.category_path;
                }
                this.renderBreadcrumb(categoryPath, pageLang);

                // Update experience title
                const urlLang = new URLSearchParams(window.location.search).get('lang') || 'ar';
                const displayTitle = urlLang === 'ar' ? exp.title :
                    urlLang === 'nl' ? (exp.title_nl || exp.english_title || exp.title) :
                    urlLang === 'es' ? (exp.title_es || exp.english_title || exp.title) :
                    (exp.english_title || exp.title);
                document.getElementById('experience-title').innerHTML = displayTitle;

                // Update meta information
                this.renderMetaInfo(exp);

                // Update content
                this.renderContent(exp);

                // Update print meta line
                const printMetaLine = document.getElementById('print-meta-line');
                const currentLang = document.querySelector('.language-picker')?.dataset.current || 'ar';
                // Extract author name using same logic as renderMetaInfo
                const printAuthorName = exp.voice.name && exp.voice.name[currentLang] ?
                    exp.voice.name[currentLang] :
                    (currentLang !== 'ar' && exp.voice.name && exp.voice.name['en'] ? exp.voice.name['en'] :
                     exp.voice.name && exp.voice.name['ar'] ? exp.voice.name['ar'] : 'Unknown');
                const authorInfo = (!printAuthorName || printAuthorName === 'unknown') ? '' : `${printAuthorName} | `;
                const linkText = currentLang === 'ar' ? 'الرابط' : (currentLang === 'nl' ? 'Link' : 'Link');
                const pageUrl = window.location.href;
                printMetaLine.innerHTML = `${authorInfo}${this.formatDate(exp.release_date)} | <a href="${pageUrl}" style="color: #004d99; text-decoration: underline;">${linkText}</a>`;
                
                // Update language picker based on available languages (already handled globally)
            }

            getCategoryPath(categoryKey, lang = 'ar') {
                // Extract categories from category key (e.g., "money.entrepreneurship.contracting")
                const keys = categoryKey.split('.');
                const path = [];
                
                let currentCategory = CATEGORY_CONFIG;
                for (const key of keys) {
                    if (currentCategory[key]) {
                        const categoryName = currentCategory[key][lang] || currentCategory[key]['ar'] || key;
                        path.push(categoryName);
                        currentCategory = currentCategory[key].subcategories || {};
                    }
                }
                
                return path.join(' → ');
            }

            renderBreadcrumb(categoryPath, lang = 'ar') {
                const breadcrumbNav = document.getElementById('breadcrumb-nav');
                
                if (!categoryPath) {
                    const homeText = lang === 'ar' ? 'الرئيسية' : (lang === 'nl' ? 'Thuis' : 'Home');
                    breadcrumbNav.innerHTML = `<div class="nav-item"><span class="nav-link" onclick="goToHomeWithTransition()">${homeText}</span></div>`;
                    return;
                }

                // Split category path and create breadcrumb
                const categories = categoryPath.split(' → ');
                let breadcrumbHtml = '';
                
                categories.forEach((category, index) => {
                    if (index === categories.length - 1) {
                        // Last item (current category)
                        breadcrumbHtml += `<span class="nav-item" style="--depth: ${index};"><span class="nav-link">${category}</span></span>`;
                    } else if (index === categories.length - 2) {
                        // Second to last (Business) - go back one step with transition
                        breadcrumbHtml += `<span class="nav-item" style="--depth: ${index};"><span class="nav-link" onclick="goBackWithTransition(1)">${category}</span></span>`;
                    } else {
                        // First level (Money) - go back two steps with transition
                        breadcrumbHtml += `<span class="nav-item" style="--depth: ${index};"><span class="nav-link" onclick="goBackWithTransition(2)">${category}</span></span>`;
                    }
                });

                breadcrumbNav.innerHTML = breadcrumbHtml;
            }

            getCategoryKey(categoryName) {
                // Map Arabic category names to URL keys
                const categoryMap = {
                    'المال': 'money',
                    'الأعمال': 'business',
                    'ريادة الأعمال': 'entrepreneurship',
                    'العقار': 'real-estate',
                    'الوظائف': 'jobs',
                    'التوفير': 'saving',
                    'السيارات': 'vehicles',
                    'الصحة': 'health',
                    'الجسدية': 'physical',
                    'التغذية': 'nutrition',
                    'الطب البديل': 'alternative-medicine',
                    'الحياة': 'personal',
                    'الوعي': 'awareness',
                    'السفر': 'tourism',
                    'البوسنة': 'bosnia',
                    'ألمانيا': 'germany',
                    'الحياة العملية': 'life-navigation',
                    'الطرق العملية': 'practical-guides',
                    'التعامل مع الدوائر': 'system-navigation',
                    'الاستهلاك': 'consumer-protection',
                    'بين البلدان': 'cross-border',
                    'العامود الفقري': 'spinal-injury'
                };
                return categoryMap[categoryName] || 'home';
            }

            renderMetaInfo(exp) {
                // Author with link to voice page - hide entire row if author is 'unknown'
                const voiceElement = document.getElementById('voice-name');
                const voiceRow = voiceElement.closest('tr');
                
                // Get current language from URL parameter
                const urlParams = new URLSearchParams(window.location.search);
                const pageLang = urlParams.get('lang') || 'ar';
                
                // Check for unknown author (handle various formats)
                // For Dutch/other languages, fallback to English if not available
                const authorName = exp.voice.name && exp.voice.name[pageLang] ? 
                    exp.voice.name[pageLang] : 
                    (pageLang !== 'ar' && exp.voice.name && exp.voice.name['en'] ? exp.voice.name['en'] :
                     exp.voice.name && exp.voice.name['ar'] ? exp.voice.name['ar'] : 'Unknown');
                    
                const isUnknownAuthor = !authorName || 
                                      authorName.toLowerCase().trim() === 'unknown' || 
                                      authorName.trim() === '' ||
                                      authorName === 'unknown';
                
                if (isUnknownAuthor) {
                    voiceRow.style.display = 'none';
                } else {
                    voiceRow.style.display = '';
                    const currentLang = urlParams.get('lang') || 'ar';
                    const escapedTitle = exp.title.replace(/'/g, "\\'").replace(/"/g, '\\"').replace(/<[^>]*>/g, '');
                    voiceElement.innerHTML = `<a href="voice-profile.html?id=${exp.voice.id}&lang=${currentLang}" onclick="navigateToAuthor(event, 'voice-profile.html?id=${exp.voice.id}&lang=${currentLang}', '${escapedTitle}', window.location.href);">${authorName}</a>`;
                }

                // Source link
                const sourceLink = document.getElementById('source-link');
                if (exp.source_url) {
                    sourceLink.href = exp.source_url;
                    // Extract domain name for display
                    try {
                        const url = new URL(exp.source_url);
                        let displayName = url.hostname.replace('www.', '');
                        // Remove TLD (.com, .org, .net, etc.) and capitalize first letter
                        displayName = displayName.split('.')[0];
                        displayName = displayName.charAt(0).toUpperCase() + displayName.slice(1);
                        
                        // Hardcoded fixes for specific platforms
                        if (exp.source_url.includes('annur.ai')) {
                            displayName = 'Annur.ai';
                        } else if (exp.source_url.includes('community.stkfupm')) {
                            displayName = 'STKFUPM';
                        } else if (exp.source_url.includes('youtu.be') || exp.source_url.includes('youtube.com')) {
                            displayName = 'YouTube';
                        } else if (exp.source_url.includes('adslgate.com')) {
                            displayName = 'ADSLGate';
                        }
                        
                        sourceLink.textContent = displayName;
                    } catch (e) {
                        sourceLink.textContent = 'المصدر';
                    }
                } else if (exp.youtube_id) {
                    sourceLink.href = `https://youtu.be/${exp.youtube_id}`;
                    sourceLink.textContent = 'YouTube';
                } else {
                    sourceLink.href = '#';
                    sourceLink.textContent = 'غير محدد';
                }

                // Duration info - HIDDEN
                const durationInfo = document.getElementById('duration-info');
                const durationRow = durationInfo.closest('tr');
                durationRow.style.display = 'none';

                // Publish date
                const publishDate = document.getElementById('publish-date');
                const currentLang = document.querySelector('.language-picker')?.dataset.current || 'ar';
                const relativeTime = this.getRelativeTime(exp.release_date, currentLang);
                publishDate.innerHTML = `<span style="font-weight: 400;">${this.formatDate(exp.release_date)}<br><small style="color: #3d2914; font-size: 12px; font-weight: 700;">${relativeTime}</small></span>`;

                // Version number
                const versionElement = document.getElementById('version');
                if (versionElement) {
                    versionElement.innerHTML = exp.version || '1';
                }
                
                // Verifier (السند)
                const sanadElement = document.getElementById('sanad');
                const verifierRow = document.getElementById('verifier-row');
                
                if (sanadElement && exp.verifier) {
                    // Show verifier row and load verifier voice data to get name
                    if (verifierRow) {
                        verifierRow.style.display = 'table-row';
                    }
                    this.loadVerifierName(exp.verifier, sanadElement);
                }
            }
            
            async loadVerifierName(verifierId, sanadElement) {
                try {
                    if (!verifierId || !sanadElement) {
                        sanadElement.innerHTML = 'غير محدد';
                        return;
                    }
                    
                    const response = await fetch(`voices/${verifierId}/voice.json`);
                    if (!response.ok) {
                        throw new Error(`Failed to fetch verifier data: ${response.status}`);
                    }
                    
                    const verifierVoice = await response.json();
                    
                    // Store verifier data for tooltips
                    this.verifierData = verifierVoice;
                    
                    // Get language from URL parameter
                    const urlParams = new URLSearchParams(window.location.search);
                    const currentLang = urlParams.get('lang') || 'ar';
                    const verifierName = verifierVoice.name && verifierVoice.name[currentLang] ? 
                        verifierVoice.name[currentLang] : 
                        (currentLang !== 'ar' && verifierVoice.name && verifierVoice.name['en'] ? verifierVoice.name['en'] :
                         verifierVoice.name && verifierVoice.name['ar'] ? verifierVoice.name['ar'] : null);
                    
                    if (!verifierName) {
                        sanadElement.innerHTML = 'غير محدد';
                        return;
                    }
                    
                    // Display verifier name as bold, clickable link (like author style but without underline)
                    const escapedVerifierName = verifierName.replace(/'/g, "\\'").replace(/"/g, '\\"').replace(/<[^>]*>/g, '');
                    sanadElement.innerHTML = `<strong><a href="voice-profile.html?id=${verifierId}&lang=${currentLang}" onclick="navigateToAuthor(event, 'voice-profile.html?id=${verifierId}&lang=${currentLang}', '${escapedVerifierName}', window.location.href);" style="color: inherit; text-decoration: none;">${verifierName}</a></strong>`;
                } catch (error) {
                    sanadElement.innerHTML = 'غير محدد';
                }
            }

            renderContent(exp) {
                const contentElement = document.getElementById('experience-content');
                
                // Get current page language
                const urlParams = new URLSearchParams(window.location.search);
                const currentLang = urlParams.get('lang') || 'ar';
                
                // Handle both old flat structure and new nested structure
                let contentToRender = null;
                if (typeof exp.content === 'object') {
                    // New nested structure - use current language or fallback to Arabic
                    contentToRender = exp.content[currentLang] || exp.content.ar || exp.content.en;
                } else if (typeof exp.content === 'string') {
                    // Old flat structure (fallback)
                    contentToRender = exp.content;
                }
                
                if (contentToRender) {
                    // Convert escaped characters to proper HTML
                    let formattedContent = contentToRender
                        .replace(/\\n/g, '\n')      // Convert escaped newlines
                        .replace(/\\"/g, '"')       // Convert escaped quotes
                        .replace(/\\&quot;/g, '"')  // Convert HTML entity quotes
                        .replace(/\\\\/g, '\\')     // Convert double backslashes
                        .replace(/\n\n+<table/g, '\n<table')  // Remove extra newlines before tables
                        .replace(/<\/table>\n\n+/g, '</table>\n')  // Remove extra newlines after tables
                        .replace(/\n\n+/g, '</p><p>')  // Multiple newlines = paragraph break
                        .replace(/\n/g, '<br>');  // Single newline = line break
                    
                    // Clean up empty paragraphs around tables
                    formattedContent = formattedContent
                        .replace(/<p><\/p>/g, '')  // Remove empty paragraphs
                        .replace(/<p>\s*<table/g, '<table')  // Remove paragraph before table
                        .replace(/<\/table>\s*<\/p>/g, '</table>')  // Remove paragraph after table
                        .replace(/<\/table><p><\/p>/g, '</table>')  // Remove empty paragraph after table
                        .replace(/<br><br><table/g, '<br><table')  // Remove extra breaks before tables
                        .replace(/<\/table><br><br>/g, '</table><br>');  // Remove extra breaks after tables
                    
                    // Wrap in paragraph tags if not already
                    if (!formattedContent.startsWith('<p>')) {
                        formattedContent = '<p>' + formattedContent + '</p>';
                    }
                    
                    contentElement.innerHTML = formattedContent;
                } else {
                    contentElement.innerHTML = '<p>المحتوى غير متوفر حالياً.</p>';
                }
            }

            formatDate(dateString) {
                if (!dateString) return 'غير محدد';
                
                try {
                    const date = new Date(dateString);
                    const day = date.getDate().toString().padStart(2, '0');
                    const month = (date.getMonth() + 1).toString().padStart(2, '0');
                    const year = date.getFullYear();
                    return `${day} / ${month} / ${year}`;
                } catch (error) {
                    return dateString;
                }
            }

            formatArabicMinutes(minutes) {
                if (!minutes || minutes === 0) return 'أقل من دقيقة';
                
                // Keep Latin numerals
                const latinNumber = minutes.toString();
                
                // Apply Arabic grammar rules for minutes
                if (minutes === 1) {
                    return 'دقيقة';
                } else if (minutes === 2) {
                    return 'دقيقتان';
                } else if (minutes >= 3 && minutes <= 10) {
                    return `${latinNumber} دقائق`;
                } else if (minutes >= 11 && minutes <= 99) {
                    return `${latinNumber} دقيقة`;
                } else if (minutes >= 100) {
                    return `${latinNumber} دقيقة`;
                }
                
                return `${latinNumber} دقيقة`;
            }

            getRelativeTime(dateString, lang = 'ar') {
                if (!dateString) return '';
                
                try {
                    const date = new Date(dateString);
                    const now = new Date();
                    const diffMs = now - date;
                    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
                    
                    // More accurate month and year calculation
                    const diffMonths = (now.getFullYear() - date.getFullYear()) * 12 + (now.getMonth() - date.getMonth());
                    const diffYears = Math.floor(diffMonths / 12);
                    
                    if (lang === 'en') {
                        // English version
                        if (diffDays < 7) {
                            return diffDays === 0 ? 'today' : 
                                   diffDays === 1 ? 'yesterday' :
                                   `${diffDays} days `;
                        } else if (diffDays < 30) {
                            const weeks = Math.floor(diffDays / 7);
                            return weeks === 1 ? '1 week ' :
                                   `${weeks} weeks `;
                        } else if (diffMonths < 12) {
                            return diffMonths === 1 ? '1 month ' :
                                   `${diffMonths} months `;
                        } else {
                            const remainingMonths = diffMonths % 12;
                            
                            if (remainingMonths === 0) {
                                return diffYears === 1 ? '1 year ' :
                                       `${diffYears} years `;
                            } else {
                                const yearText = diffYears === 1 ? '1 year' : `${diffYears} years`;
                                const monthText = remainingMonths === 1 ? '1 month' : `${remainingMonths} months`;
                                return `${yearText} and ${monthText} `;
                            }
                        }
                    } else if (lang === 'nl') {
                        // Dutch version
                        if (diffDays < 7) {
                            return diffDays === 0 ? 'vandaag' : 
                                   diffDays === 1 ? 'gisteren' :
                                   `${diffDays} dagen geleden`;
                        } else if (diffDays < 30) {
                            const weeks = Math.floor(diffDays / 7);
                            return weeks === 1 ? '1 week geleden' :
                                   `${weeks} weken geleden`;
                        } else if (diffMonths < 12) {
                            return diffMonths === 1 ? '1 maand geleden' :
                                   `${diffMonths} maanden geleden`;
                        } else {
                            const remainingMonths = diffMonths % 12;
                            
                            if (remainingMonths === 0) {
                                return diffYears === 1 ? '1 jaar geleden' :
                                       `${diffYears} jaar geleden`;
                            } else {
                                const yearText = diffYears === 1 ? '1 jaar' : `${diffYears} jaar`;
                                const monthText = remainingMonths === 1 ? '1 maand' : `${remainingMonths} maanden`;
                                return `${yearText} en ${monthText} geleden`;
                            }
                        }
                    } else if (lang === 'es') {
                        // Spanish version
                        if (diffDays < 7) {
                            return diffDays === 0 ? 'hoy' : 
                                   diffDays === 1 ? 'ayer' :
                                   `hace ${diffDays} días`;
                        } else if (diffDays < 30) {
                            const weeks = Math.floor(diffDays / 7);
                            return weeks === 1 ? 'hace 1 semana' :
                                   `hace ${weeks} semanas`;
                        } else if (diffMonths < 12) {
                            return diffMonths === 1 ? 'hace 1 mes' :
                                   `hace ${diffMonths} meses`;
                        } else {
                            const remainingMonths = diffMonths % 12;
                            
                            if (remainingMonths === 0) {
                                return diffYears === 1 ? 'hace 1 año' :
                                       `hace ${diffYears} años`;
                            } else {
                                const yearText = diffYears === 1 ? '1 año' : `${diffYears} años`;
                                const monthText = remainingMonths === 1 ? '1 mes' : `${remainingMonths} meses`;
                                return `hace ${yearText} y ${monthText}`;
                            }
                        }
                    } else if (lang === 'ur') {
                        if (diffDays < 7) return diffDays === 0 ? 'آج' : diffDays === 1 ? 'کل' : `${diffDays} دن پہلے`;
                        else if (diffDays < 30) { const w = Math.floor(diffDays/7); return w === 1 ? '1 ہفتہ پہلے' : `${w} ہفتے پہلے`; }
                        else if (diffMonths < 12) return diffMonths === 1 ? '1 مہینہ پہلے' : `${diffMonths} مہینے پہلے`;
                        else { const r = diffMonths%12; return r === 0 ? (diffYears===1?'1 سال پہلے':`${diffYears} سال پہلے`) : `${diffYears} سال اور ${r} مہینے پہلے`; }
                    } else if (lang === 'hi') {
                        if (diffDays < 7) return diffDays === 0 ? 'आज' : diffDays === 1 ? 'कल' : `${diffDays} दिन पहले`;
                        else if (diffDays < 30) { const w = Math.floor(diffDays/7); return w === 1 ? '1 सप्ताह पहले' : `${w} सप्ताह पहले`; }
                        else if (diffMonths < 12) return diffMonths === 1 ? '1 महीना पहले' : `${diffMonths} महीने पहले`;
                        else { const r = diffMonths%12; return r === 0 ? (diffYears===1?'1 साल पहले':`${diffYears} साल पहले`) : `${diffYears} साल और ${r} महीने पहले`; }
                    } else if (lang === 'tl') {
                        if (diffDays < 7) return diffDays === 0 ? 'ngayon' : diffDays === 1 ? 'kahapon' : `${diffDays} araw na ang nakalipas`;
                        else if (diffDays < 30) { const w = Math.floor(diffDays/7); return `${w} linggo na ang nakalipas`; }
                        else if (diffMonths < 12) return `${diffMonths} buwan na ang nakalipas`;
                        else { const r = diffMonths%12; return r === 0 ? `${diffYears} taon na ang nakalipas` : `${diffYears} taon at ${r} buwan na ang nakalipas`; }
                    } else if (lang === 'bn') {
                        if (diffDays < 7) return diffDays === 0 ? 'আজ' : diffDays === 1 ? 'গতকাল' : `${diffDays} দিন আগে`;
                        else if (diffDays < 30) { const w = Math.floor(diffDays/7); return `${w} সপ্তাহ আগে`; }
                        else if (diffMonths < 12) return `${diffMonths} মাস আগে`;
                        else { const r = diffMonths%12; return r === 0 ? `${diffYears} বছর আগে` : `${diffYears} বছর ${r} মাস আগে`; }
                    } else if (lang === 'ml') {
                        if (diffDays < 7) return diffDays === 0 ? 'ഇന്ന്' : diffDays === 1 ? 'ഇന്നലെ' : `${diffDays} ദിവസം മുമ്പ്`;
                        else if (diffDays < 30) { const w = Math.floor(diffDays/7); return `${w} ആഴ്ച മുമ്പ്`; }
                        else if (diffMonths < 12) return `${diffMonths} മാസം മുമ്പ്`;
                        else { const r = diffMonths%12; return r === 0 ? `${diffYears} വർഷം മുമ്പ്` : `${diffYears} വർഷം ${r} മാസം മുമ്പ്`; }
                    } else {
                        // Arabic version (original)
                        if (diffDays < 7) {
                            return diffDays === 0 ? 'اليوم' :
                                   diffDays === 1 ? 'أمس' :
                                   diffDays === 2 ? 'يومين' :
                                   `${diffDays} أيام`;
                        } else if (diffDays < 30) {
                            const weeks = Math.floor(diffDays / 7);
                            return weeks === 1 ? 'أسبوع' :
                                   weeks === 2 ? 'أسبوعين' :
                                   `${weeks} أسابيع`;
                        } else if (diffMonths < 12) {
                            return diffMonths === 1 ? 'شهر' :
                                   diffMonths === 2 ? 'شهرين' :
                                   diffMonths >= 3 && diffMonths <= 10 ? `${diffMonths} أشهر` :
                                   `${diffMonths} شهراً`;
                        } else {
                            const remainingMonths = diffMonths % 12;
                            
                            if (remainingMonths === 0) {
                                // Exact years
                                return diffYears === 1 ? 'سنة' :
                                       diffYears === 2 ? 'سنتين' :
                                       diffYears >= 3 && diffYears <= 10 ? `${diffYears} سنوات` :
                                       `${diffYears} سنة`;
                            } else {
                                // Years and months combination
                                const yearText = diffYears === 1 ? 'سنة' :
                                               diffYears === 2 ? 'سنتين' :
                                               diffYears >= 3 && diffYears <= 10 ? `${diffYears} سنوات` :
                                               `${diffYears} سنة`;
                                               
                                const monthText = remainingMonths === 1 ? 'شهر' :
                                                remainingMonths === 2 ? 'شهرين' :
                                                remainingMonths >= 3 && remainingMonths <= 10 ? `${remainingMonths} أشهر` :
                                                `${remainingMonths} شهراً`;
                                                
                                return `${yearText} و ${monthText}`;
                            }
                        }
                    }
                } catch (error) {
                    return '';
                }
            }

            generateDescription(exp) {
                if (!exp.content) return `تجربة ${exp.voice.name_arabic} في ${exp.title}`;
                
                const urlParams = new URLSearchParams(window.location.search);
                const currentLang = urlParams.get('lang') || 'ar';
                
                let contentToExtract;
                if (typeof exp.content === 'object') {
                    contentToExtract = exp.content[currentLang] || exp.content.ar || exp.content.en || '';
                } else {
                    contentToExtract = exp.content;
                }
                
                // Remove HTML tags and get first 160 characters
                const textContent = contentToExtract.replace(/<[^>]*>/g, '').trim();
                const description = textContent.length > 160 
                    ? textContent.substring(0, 157) + '...' 
                    : textContent;
                
                return description || `تجربة ${exp.voice.name_arabic} في ${exp.title}`;
            }

            generateSocialImageUrl(exp, canonicalUrl) {
                // Use the existing _social.jpg file for this experience
                const baseUrl = window.location.origin;
                
                if (exp.voice && exp.voice.id) {
                    const voiceId = exp.voice.id;
                    
                    // Get YouTube ID from experience_id or extract from directory name
                    let youtubeId = exp.youtube_id;
                    if (!youtubeId && exp.experience_id) {
                        // Extract YouTube ID from the end of experience_id (after last hyphen)
                        const parts = exp.experience_id.split('-');
                        youtubeId = parts[parts.length - 1];
                    }
                    
                    // Try multiple possible directory names
                    const experienceId = exp.experience_id || exp.id || '';
                    if (experienceId) {
                        return `${baseUrl}/voices/${voiceId}/experiences/${experienceId}/_social.jpg`;
                    }
                    
                    // Fallback: try using the current page ID from URL
                    const urlParams = new URLSearchParams(window.location.search);
                    const pageId = urlParams.get('id');
                    if (pageId) {
                        return `${baseUrl}/voices/${voiceId}/experiences/${pageId}/_social.jpg`;
                    }
                }
                
                // Fallback to default image if no specific social image exists
                return `${baseUrl}/images/share.png`;
            }

            updateStructuredData(exp, description, canonicalUrl, lang, headline, authorName, keywords, articleSection) {
                lang = lang || 'ar';
                headline = headline || exp.title;
                authorName = authorName || exp.voice.name_arabic;
                articleSection = articleSection || exp.category_path_ar;

                const socialImageUrl = this.generateSocialImageUrl(exp, canonicalUrl);
                const publisherName = lang === 'ar' ? 'كتاب النور' : 'Annur.ai';

                const structuredData = {
                    "@context": "https://schema.org",
                    "@type": "Article",
                    "headline": headline,
                    "description": description,
                    "image": socialImageUrl,
                    "author": {
                        "@type": "Person",
                        "name": authorName
                    },
                    "publisher": {
                        "@type": "Organization",
                        "name": publisherName,
                        "url": "https://annur.ai",
                        "logo": {
                            "@type": "ImageObject",
                            "url": `${window.location.origin}/images/النور.png`
                        }
                    },
                    "datePublished": exp.release_date,
                    "dateModified": exp.process_date || exp.processing_date || exp.release_date,
                    "mainEntityOfPage": {
                        "@type": "WebPage",
                        "@id": canonicalUrl
                    },
                    "articleSection": articleSection,
                    "inLanguage": lang,
                    "url": canonicalUrl,
                    "wordCount": exp.content_word_count || 0,
                    "timeRequired": `PT${exp.content_read_time || 1}M`,
                    "keywords": keywords || ''
                };

                document.getElementById('structured-data').textContent = JSON.stringify(structuredData, null, 2);
            }

            showError(message) {
                const contentElement = document.getElementById('experience-content');
                contentElement.innerHTML = `<div class="error">${message}</div>`;
            }

            initializeAudioPlayer() {
                if (!this.experienceData) return;

                // Check if audio file exists (try m4a first, fall back to mp3)
                const audioPathM4a = `voices/${this.experienceData.voice.id}/experiences/${this.experienceData.id}/_audio.m4a`;
                const audioPathMp3 = `voices/${this.experienceData.voice.id}/experiences/${this.experienceData.id}/_audio.mp3`;

                fetch(audioPathM4a, { method: 'HEAD' })
                    .then(response => {
                        if (response.ok) {
                            this.setupCleanAudioPlayer(audioPathM4a);
                        } else {
                            return fetch(audioPathMp3, { method: 'HEAD' }).then(r => {
                                if (r.ok) this.setupCleanAudioPlayer(audioPathMp3);
                            });
                        }
                    })
                    .catch(() => {
                        // Audio file doesn't exist, keep player hidden
                    });
            }

            setupCleanAudioPlayer(audioPath) {
                const audioContainer = document.getElementById('clean-audio-player');
                const audioElement = document.getElementById('clean-audio-element');
                const playIcon = document.getElementById('clean-play-icon');
                const pauseIcon = document.getElementById('clean-pause-icon');
                const canvas = document.getElementById('clean-waveform-canvas');
                const progressOverlay = document.getElementById('clean-progress-overlay');
                const timeDisplay = document.getElementById('clean-time-display');

                // Set audio source and show player
                audioElement.src = audioPath;
                audioContainer.style.display = 'flex';

                // Generate waveform - ensure it's drawn after a brief delay to handle theme detection
                setTimeout(() => {
                    this.drawCleanWaveform(canvas);
                }, 50);

                const loadingIcon = document.getElementById('clean-loading-icon');

                const setLoading = (on) => {
                    if (on) {
                        playIcon.style.display = 'none';
                        pauseIcon.style.display = 'none';
                        loadingIcon.style.display = 'block';
                        canvas.classList.add('buffering');
                    } else {
                        loadingIcon.style.display = 'none';
                        canvas.classList.remove('buffering');
                    }
                };

                audioElement.addEventListener('waiting', () => setLoading(true));
                audioElement.addEventListener('canplay', () => setLoading(false));
                audioElement.addEventListener('playing', () => {
                    setLoading(false);
                    playIcon.style.display = 'none';
                    pauseIcon.style.display = 'block';
                });

                // Global function for play/pause
                window.toggleCleanAudio = () => {
                    if (audioElement.paused) {
                        setLoading(true);
                        audioElement.play().catch(() => setLoading(false));
                        playIcon.style.display = 'none';
                        pauseIcon.style.display = 'none';
                    } else {
                        audioElement.pause();
                        setLoading(false);
                        playIcon.style.display = 'block';
                        pauseIcon.style.display = 'none';
                    }
                };

                // Add click handler for seeking on waveform
                const waveformContainer = document.getElementById('waveform-container');
                waveformContainer.addEventListener('click', (event) => {
                    if (audioElement.duration) {
                        const rect = waveformContainer.getBoundingClientRect();
                        const clickX = event.clientX - rect.left;
                        const percentage = clickX / rect.width;
                        const seekTime = percentage * audioElement.duration;
                        audioElement.currentTime = seekTime;
                        
                        // Update waveform immediately
                        const progress = (seekTime / audioElement.duration) * 100;
                        this.drawCleanWaveform(canvas, progress);
                    }
                });

                // Update progress
                audioElement.addEventListener('timeupdate', () => {
                    if (audioElement.duration) {
                        const progress = (audioElement.currentTime / audioElement.duration) * 100;
                        this.drawCleanWaveform(canvas, progress);
                        timeDisplay.textContent = this.formatTime(audioElement.duration - audioElement.currentTime);
                    }
                });

                // Load metadata
                audioElement.addEventListener('loadedmetadata', () => {
                    timeDisplay.textContent = this.formatTime(audioElement.duration);
                    // Ensure waveform is drawn with proper theme detection
                    setTimeout(() => {
                        this.drawCleanWaveform(canvas, 0);
                    }, 100);
                });

                // Reset when audio ends
                audioElement.addEventListener('ended', () => {
                    playIcon.style.display = 'block';
                    pauseIcon.style.display = 'none';
                    this.drawCleanWaveform(canvas, 0);
                    timeDisplay.textContent = this.formatTime(0);
                });
            }

            generateWaveform() {
                const waveformBars = document.getElementById('waveform-bars');
                const barCount = 40;
                
                // Clear existing bars
                waveformBars.innerHTML = '';
                
                // Generate random waveform heights (simulate audio analysis)
                for (let i = 0; i < barCount; i++) {
                    const bar = document.createElement('div');
                    bar.className = 'waveform-bar';
                    
                    // Create realistic waveform pattern
                    const normalizedPos = i / barCount;
                    const waveHeight = Math.sin(normalizedPos * Math.PI * 3) * 0.5 + 0.5; // Wave pattern
                    const randomVariation = Math.random() * 0.4 + 0.3; // Add some randomness
                    const height = Math.max(10, waveHeight * randomVariation * 100);
                    
                    bar.style.height = `${height}%`;
                    waveformBars.appendChild(bar);
                }
            }

            updateWaveformBars(progress) {
                const bars = document.querySelectorAll('.waveform-bar');
                const activeBarCount = Math.floor((progress / 100) * bars.length);
                
                bars.forEach((bar, index) => {
                    if (index < activeBarCount) {
                        bar.classList.add('active');
                    } else {
                        bar.classList.remove('active');
                    }
                });
            }

            resetWaveformBars() {
                const bars = document.querySelectorAll('.waveform-bar');
                bars.forEach(bar => bar.classList.remove('active'));
            }

            animateWaveform(isPlaying) {
                const bars = document.querySelectorAll('.waveform-bar');
                
                if (isPlaying) {
                    // Add subtle animation when playing
                    bars.forEach((bar, index) => {
                        const delay = index * 50;
                        setTimeout(() => {
                            bar.style.transform = 'scaleY(1.1)';
                            setTimeout(() => {
                                bar.style.transform = 'scaleY(1)';
                            }, 200);
                        }, delay);
                    });
                } else {
                    // Reset animation
                    bars.forEach(bar => {
                        bar.style.transform = 'scaleY(1)';
                    });
                }
            }

            formatTime(seconds) {
                if (isNaN(seconds)) return '0:00';
                const minutes = Math.floor(seconds / 60);
                const remainingSeconds = Math.floor(seconds % 60);
                return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
            }

            drawCleanWaveform(canvas, progress = 0) {
                const ctx = canvas.getContext('2d');
                
                // Set canvas size
                const rect = canvas.getBoundingClientRect();
                
                // Check if canvas has proper dimensions
                if (rect.width === 0 || rect.height === 0) {
                    // Canvas not properly sized yet, try again later
                    setTimeout(() => this.drawCleanWaveform(canvas, progress), 100);
                    return;
                }
                
                canvas.width = rect.width * window.devicePixelRatio;
                canvas.height = rect.height * window.devicePixelRatio;
                ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
                
                const width = rect.width;
                const height = rect.height;
                const barCount = Math.floor(width / 2.5);
                const barWidth = 2;
                const gap = 0.5;
                
                ctx.clearRect(0, 0, width, height);
                
                // Store amplitudes for consistent drawing
                if (!this.waveformAmplitudes) {
                    this.waveformAmplitudes = [];
                    for (let i = 0; i < barCount; i++) {
                        const position = i / barCount;
                        let amplitude;
                        
                        // Speech typically has varied amplitude with some quiet sections
                        if (position < 0.05 || position > 0.95) {
                            amplitude = Math.random() * 0.2 + 0.1;
                        } else if (position > 0.15 && position < 0.85) {
                            amplitude = Math.random() * 0.8 + 0.2;
                        } else {
                            amplitude = Math.random() * 0.5 + 0.2;
                        }
                        
                        amplitude *= (Math.sin(position * Math.PI * 8) * 0.3 + 1);
                        amplitude = Math.min(1, Math.max(0.1, amplitude));
                        this.waveformAmplitudes[i] = amplitude;
                    }
                }
                
                // Draw bars with progress coloring
                const progressBarIndex = Math.floor((progress / 100) * barCount);
                
                for (let i = 0; i < barCount; i++) {
                    // Set color based on progress and theme
                    const isModernTheme = document.body.classList.contains('modern-theme');
                    
                    if (i < progressBarIndex) {
                        ctx.fillStyle = isModernTheme ? '#555' : '#876F4D'; // Progress color
                    } else {
                        ctx.fillStyle = isModernTheme ? '#ccc' : '#f5e7d6'; // Default color - lighter gray for modern
                    }
                    
                    const barHeight = this.waveformAmplitudes[i] * (height - 8);
                    const x = i * (barWidth + gap);
                    const y = (height - barHeight) / 2;
                    
                    ctx.fillRect(x, y, barWidth, barHeight);
                }
            }
        }

        // Navigation functions
        function goToHome() {
            const currentHost = window.location.origin;
            window.location.href = `${currentHost}/`;
        }

        function goToHomeWithTransition() {
            const urlParams = new URLSearchParams(window.location.search);
            const currentLang = urlParams.get('lang') || 'ar';

            let homeUrl = `${window.location.origin}/?lang=${currentLang}`;

            if (window.transitionOverlay && window.transitionOverlay.navigateWithTransition) {
                window.transitionOverlay.navigateWithTransition(homeUrl);
            } else {
                window.location.href = homeUrl;
            }
        }

        async function getCategoryKeyFromBreadcrumb() {
            // Get the second-to-last breadcrumb item (the category we want to go back to)
            const breadcrumbNav = document.getElementById('breadcrumb-nav');
            if (!breadcrumbNav) return null;

            const navItems = breadcrumbNav.querySelectorAll('.nav-item');
            if (navItems.length < 2) return null;

            // Get the second-to-last item's text (the category name)
            const categoryText = navItems[navItems.length - 2].textContent.trim();

            try {
                // Fetch categories from JSON
                const response = await fetch('scripts/config/categories.json');
                const categories = await response.json();

                const urlParams = new URLSearchParams(window.location.search);
                const currentLang = urlParams.get('lang') || 'ar';

                // Search through all main categories and their subcategories
                function searchInCategory(categoryObj, categoryKey = null) {
                    // Check if this category's translation matches
                    if (categoryObj.translations && categoryObj.translations[currentLang] === categoryText) {
                        return categoryKey;
                    }

                    // Search in subcategories
                    if (categoryObj.subcategories) {
                        for (const [subKey, subObj] of Object.entries(categoryObj.subcategories)) {
                            const result = searchInCategory(subObj, subKey);
                            if (result) return result;
                        }
                    }

                    return null;
                }

                // Search through all main categories
                for (const [mainKey, mainObj] of Object.entries(categories)) {
                    const result = searchInCategory(mainObj, mainKey);
                    if (result) return result;
                }
            } catch (error) {
                console.error('Failed to load categories:', error);
            }

            return null;
        }

        async function goBackWithTransition(steps) {
            const urlParams = new URLSearchParams(window.location.search);
            const currentLang = urlParams.get('lang') || 'ar';

            let targetUrl;

            if (steps === 1) {
                // Go to category page - need to get category from breadcrumb
                const categoryKey = await getCategoryKeyFromBreadcrumb() || 'business';
                targetUrl = `/?category=${categoryKey}&country=saudi-arabia&lang=${currentLang}`;
            } else {
                // Go to home page
                targetUrl = `/?lang=${currentLang}`;
            }

            if (window.transitionOverlay && window.transitionOverlay.navigateWithTransition) {
                window.transitionOverlay.navigateWithTransition(targetUrl);
            } else {
                window.location.href = targetUrl;
            }
        }

        function goToSearch() {
            const currentHost = window.location.origin;
            window.location.href = `${currentHost}/`;
        }

        function goToCategory(categoryKey) {
            // Navigate to category page on current domain, not forcing annur.ai
            const currentHost = window.location.origin;
            window.location.href = `/?category=${categoryKey}`;
        }

        function shareExperience() {
            // Get the proper experience URL to share
            const exp = window.experienceDetailPage?.experienceData;
            const shareUrl = exp?.id
                ? `${window.location.origin}/${exp.id}`
                : window.location.href;
            
            // Copy URL to clipboard - social platforms will use OG meta tags automatically
            copyToClipboardWithNotification(shareUrl);
        }

        function copyToClipboardWithNotification(url) {
            // Use the silent fallback method to avoid Mac popup
            fallbackCopyToClipboard(url);
        }

        function fallbackCopyToClipboard(text) {
            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.position = 'fixed';
            textArea.style.left = '-999999px';
            textArea.style.top = '-999999px';
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            try {
                document.execCommand('copy');
                showShareNotification();
            } catch (err) {
            }
            document.body.removeChild(textArea);
        }

        function showShareNotification() {
            const notification = document.getElementById('share-notification');
            
            // Set notification text based on current language
            const currentLang = new URLSearchParams(window.location.search).get('lang') || 'ar';
            const messages = {
                'ar': 'تم نسخ الرابط',
                'en': 'Link copied',
                'nl': 'Link gekopieerd'
            };
            
            notification.textContent = messages[currentLang] || messages['ar'];
            notification.classList.add('show');
            
            setTimeout(() => {
                notification.classList.remove('show');
            }, 2000);
        }

        function navigateToAuthor(event, voiceUrl, experienceTitle, experienceUrl) {
            event.preventDefault();
            // Store current experience info in sessionStorage
            sessionStorage.setItem('returnExperience', JSON.stringify({
                title: experienceTitle,
                url: experienceUrl
            }));
            // Direct navigation (transition overlay disabled)
            window.location.href = voiceUrl;
        }

        // Style toggle functionality
        let currentStyle = localStorage.getItem('preferredStyle') || 'historical'; // Default to historical style

        function toggleStyle() {
            const button = document.getElementById('style-toggle-btn');
            const body = document.body;
            const metaTable = document.querySelector('.meta-table');
            const toolsTables = document.querySelectorAll('.tools-table');
            const currentLang = document.documentElement.lang || 'en';
            
            if (currentStyle === 'historical') {
                // Switch to modern style
                currentStyle = 'modern';
                button.textContent = currentLang === 'ar' ? button.dataset.arHistorical : button.dataset.enHistorical;
                button.style.setProperty('color', '#784911', 'important');
                button.style.setProperty('font-weight', 'bold', 'important');
                button.style.setProperty('font-size', '13px', 'important');
                
                // Apply modern styling - use CSS classes
                body.style.overflow = '';  // Reset overflow
                body.style.height = '';     // Reset height
                body.classList.add('modern-theme');
                body.classList.remove('historical-theme');
                
                // Apply modern theme classes to tables
                if (metaTable) metaTable.classList.add('modern-theme');
                toolsTables.forEach(table => table.classList.add('modern-theme'));
                
                // Redraw canvas if audio is playing
                const canvas = document.getElementById('clean-waveform-canvas');
                const audioElement = document.getElementById('clean-audio-element');
                if (canvas && audioElement && window.experienceDetailPage && window.experienceDetailPage.drawCleanWaveform) {
                    const progress = audioElement.duration ? (audioElement.currentTime / audioElement.duration) * 100 : 0;
                    window.experienceDetailPage.drawCleanWaveform(canvas, progress);
                }
                
                // Store preference
                localStorage.setItem('preferredStyle', 'modern');
                
            } else {
                // Switch to historical style
                currentStyle = 'historical';
                button.textContent = currentLang === 'ar' ? button.dataset.arModern : button.dataset.enModern;
                button.style.setProperty('color', '#000', 'important');
                button.style.setProperty('font-weight', 'bold', 'important');
                
                // Apply historical styling - use CSS classes
                body.classList.add('historical-theme');
                body.classList.remove('modern-theme');
                
                // Remove modern theme classes from tables
                if (metaTable) metaTable.classList.remove('modern-theme');
                toolsTables.forEach(table => table.classList.remove('modern-theme'));
                
                // Redraw canvas if audio is playing
                const canvas = document.getElementById('clean-waveform-canvas');
                const audioElement = document.getElementById('clean-audio-element');
                if (canvas && audioElement && window.experienceDetailPage && window.experienceDetailPage.drawCleanWaveform) {
                    const progress = audioElement.duration ? (audioElement.currentTime / audioElement.duration) * 100 : 0;
                    window.experienceDetailPage.drawCleanWaveform(canvas, progress);
                }
                
                // Store preference
                localStorage.setItem('preferredStyle', 'historical');
            }
        }

        // Font customization functions
        let currentFontSize = 19; // Default font size

        function changeFontFamily() {
            const fontSelector = document.getElementById('font-selector');
            if (!fontSelector) return;

            const selectedFont = fontSelector.value;
            const contentElement = document.getElementById('experience-content');
            const titleElement = document.getElementById('experience-title');

            // Check if font already includes fallback
            const fontFamily = selectedFont.includes(',') ? selectedFont : `"${selectedFont}", sans-serif`;

            // Apply font to content if it exists
            if (contentElement) {
                contentElement.style.fontFamily = fontFamily;
            }

            // Apply font to title only if not in LTR mode (preserve Sorts Mill Goudy for non-Arabic)
            if (titleElement && document.body.dir !== 'ltr') {
                titleElement.style.fontFamily = fontFamily;
            }

            // Apply font to the selector itself to show current selection
            fontSelector.style.fontFamily = fontFamily;

            // Save preference (only if font is not empty)
            if (selectedFont && selectedFont.trim() !== '') {
                localStorage.setItem('preferredFont', selectedFont);
            }
        }

        function increaseFontSize() {
            if (currentFontSize < 32) {
                currentFontSize += 1;
                applyFontSize();
            }
        }

        function decreaseFontSize() {
            if (currentFontSize > 12) {
                currentFontSize -= 1;
                applyFontSize();
            }
        }

        function applyFontSize() {
            const contentElement = document.getElementById('experience-content');
            const titleElement = document.getElementById('experience-title');
            const displayElement = document.getElementById('font-size-display');
            
            // Apply font size to content and title if they exist
            if (contentElement) {
                contentElement.style.fontSize = `${currentFontSize}px`;
            }
            if (titleElement) {
                titleElement.style.fontSize = `${Math.round(currentFontSize * 1.42)}px`; // Title is ~1.42x larger
            }
            
            // Update display if it exists
            if (displayElement) {
                displayElement.textContent = currentFontSize;
            }
            
            // Save preference
            localStorage.setItem('preferredFontSize', currentFontSize);
        }

        function initializeFontPreferences() {
            // Load saved font family
            const savedFont = localStorage.getItem('preferredFont');
            const fontSelector = document.getElementById('font-selector');
            if (savedFont) {
                fontSelector.value = savedFont;
                changeFontFamily();
            } else {
                // Apply default font to selector
                const defaultFont = fontSelector.value;
                const fontFamily = defaultFont.includes(',') ? defaultFont : `"${defaultFont}", sans-serif`;
                fontSelector.style.fontFamily = fontFamily;
            }
            
            // Load saved font size
            const savedFontSize = localStorage.getItem('preferredFontSize');
            const displayElement = document.getElementById('font-size-display');
            
            if (savedFontSize) {
                currentFontSize = parseInt(savedFontSize);
                applyFontSize();
            } else {
                // Set default font size display
                if (displayElement) {
                    displayElement.textContent = currentFontSize;
                }
            }
        }

        // Load saved style preference on page load
        function initializeStyle() {
            const button = document.getElementById('style-toggle-btn');
            const body = document.body;
            
            if (currentStyle === 'modern') {
                // Apply modern theme
                body.classList.add('modern-theme');
                body.classList.remove('historical-theme');
                const metaTable = document.querySelector('.meta-table');
                const toolsTables = document.querySelectorAll('.tools-table');
                if (metaTable) metaTable.classList.add('modern-theme');
                toolsTables.forEach(table => table.classList.add('modern-theme'));
            } else {
                // Apply historical theme
                body.classList.add('historical-theme');
                body.classList.remove('modern-theme');
                button.style.color = '#555';
                button.style.fontWeight = 'normal';
            }
        }

        // Wikipedia-style Language Picker (UI only)
        function initLanguagePicker() {
            const picker = document.querySelector('.language-picker');
            if (!picker) return;
            
            // Get current language from URL
            const urlParams = new URLSearchParams(window.location.search);
            const currentLang = urlParams.get('lang') || document.documentElement.lang || 'en';
            
            // Set picker current language
            picker.dataset.current = currentLang;
            
            const trigger = document.querySelector('.language-trigger');
            const options = document.querySelectorAll('.language-option');
            // Toggle dropdown
            trigger.addEventListener('click', (e) => {
                e.stopPropagation();
                picker.classList.toggle('open');
            });

            // Close dropdown when clicking outside
            document.addEventListener('click', (e) => {
                if (!picker.contains(e.target)) {
                    picker.classList.remove('open');
                }
            });

            // Language option selection with translation
            options.forEach(option => {
                option.addEventListener('click', async () => {
                    const selectedLang = option.dataset.lang;
                    
                    // Redirect to URL with new language parameter
                    const urlParams = new URLSearchParams(window.location.search);
                    urlParams.set('lang', selectedLang);
                    
                    // Preserve existing URL parameters (like experience ID)
                    const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
                    window.location.href = newUrl;
                });
            });
            
            // Function to update language list based on current selection and available languages
            function updateLanguageList(availableLanguages = null) {
                const currentLang = picker.dataset.current;
                options.forEach(option => {
                    const optionLang = option.dataset.lang;
                    
                    // Hide current language
                    if (optionLang === currentLang) {
                        option.style.display = 'none';
                        option.classList.add('active');
                        return;
                    }
                    
                    // Show/hide based on available languages
                    if (availableLanguages && availableLanguages.length > 0) {
                        if (availableLanguages.includes(optionLang)) {
                            option.style.display = 'flex';
                            option.classList.remove('active');
                        } else {
                            option.style.display = 'none';
                            option.classList.remove('active');
                        }
                    } else {
                        // Default: show all except current
                        option.style.display = 'flex';
                        option.classList.remove('active');
                    }
                });
                
                // Update trigger text with count - preserve existing count if no new data
                const trigger = picker.querySelector('.language-trigger span');
                if (trigger) {
                    if (availableLanguages && availableLanguages.length > 0) {
                        // Show count of alternatives (total - current language)
                        const alternativeCount = availableLanguages.length - 1;
                        if (alternativeCount > 0) {
                            trigger.textContent = `Language (${alternativeCount})`;
                            picker.style.display = 'block';
                        } else {
                            // Hide language picker if no alternative languages
                            picker.style.display = 'none';
                        }
                    } else {
                        // Hide language picker if no available languages data
                        picker.style.display = 'none';
                    }
                }
            }
            
            // Make updateLanguageList globally accessible
            window.updateLanguageList = updateLanguageList;
            
            // Check for pending languages and update if available, otherwise initialize normally
            if (window.pendingLanguages && Array.isArray(window.pendingLanguages)) {
                updateLanguageList(window.pendingLanguages);
                window.pendingLanguages = null;
            } else {
                // Initialize the language list with default behavior
                updateLanguageList();
            }
        }
        
        // Update font options based on language
        function updateFontOptions(lang) {
            const fontSelector = document.getElementById('font-selector');
            if (!fontSelector) return;
            
            let defaultFont;
            if (lang === 'ar') {
                // Arabic fonts
                defaultFont = "IBM Plex Sans Arabic, sans-serif";
                fontSelector.innerHTML = `
                    <option value="IBM Plex Sans Arabic, sans-serif">خط النسخ العربي</option>
                    <option value="Majalla, sans-serif">مجلة</option>
                    <option value="Arial, sans-serif">الكوفي العربي</option>
                    <option value="Amiri, serif">أميري</option>
                `;
            } else {
                // Latin fonts
                defaultFont = "IBM Plex Sans";
                fontSelector.innerHTML = `
                    <option value="IBM Plex Sans">IBM Plex Sans</option>
                    <option value="Georgia">Georgia</option>
                    <option value="Times New Roman">Times New Roman</option>
                    <option value="Crimson Text">Crimson Text</option>
                    <option value="Sorts Mill Goudy">Sorts Mill Goudy</option>
                `;
            }
            
            // Check for saved font preference first
            const savedFont = localStorage.getItem('preferredFont');
            let fontToUse = savedFont || defaultFont;

            // Verify saved font exists in current language options
            fontSelector.value = fontToUse;
            if (fontSelector.selectedIndex === -1) {
                // Saved font doesn't exist in current language options, use default
                fontToUse = defaultFont;
                fontSelector.value = fontToUse;
            }
            const fontFamily = fontToUse.includes(',') ? fontToUse : `"${fontToUse}", sans-serif`;
            fontSelector.style.fontFamily = fontFamily;

            // Apply to content elements immediately if they exist
            const contentElement = document.getElementById('experience-content');
            const titleElement = document.getElementById('experience-title');
            if (contentElement) {
                contentElement.style.fontFamily = fontFamily;
            }
            if (titleElement && document.body.dir !== 'ltr') {
                titleElement.style.fontFamily = fontFamily;
            }
            changeFontFamily();
        }
        
        // Update UI elements based on language
        function updateUILanguage(lang) {
            // Update theme toggle button
            const themeToggleBtn = document.getElementById('style-toggle-btn');
            if (themeToggleBtn) {
                const isModern = currentStyle === 'modern';
                const labelKey = isModern ? (lang === 'ar' ? 'arHistorical' : 'enHistorical') 
                                         : (lang === 'ar' ? 'arModern' : 'enModern');
                themeToggleBtn.textContent = themeToggleBtn.dataset[labelKey];
            }
            
            // Update font options based on language
            updateFontOptions(lang);
            
            // Update language picker trigger label
            const languageTrigger = document.querySelector('.language-trigger span');
            if (languageTrigger) {
                const labelKey = lang === 'ar' ? 'ar' : 'en';
                languageTrigger.textContent = languageTrigger.dataset[labelKey];
            }
            
            // Update search input placeholder for language (table positioning already handled in HTML)
            const searchInput = document.getElementById('search-input');

            if (lang === 'ar') {
                if (searchInput) {
                    searchInput.placeholder = 'ابحث عن المعرفة';
                    searchInput.style.direction = 'rtl';
                }
            } else if (lang === 'ur') {
                if (searchInput) {
                    searchInput.placeholder = 'علم تلاش کریں';
                    searchInput.style.direction = 'rtl';
                }
            } else if (lang === 'hi') {
                if (searchInput) { searchInput.placeholder = 'ज्ञान खोजें'; searchInput.style.direction = 'ltr'; }
            } else if (lang === 'tl') {
                if (searchInput) { searchInput.placeholder = 'Maghanap ng kaalaman'; searchInput.style.direction = 'ltr'; }
            } else if (lang === 'bn') {
                if (searchInput) { searchInput.placeholder = 'জ্ঞান অনুসন্ধান করুন'; searchInput.style.direction = 'ltr'; }
            } else if (lang === 'ml') {
                if (searchInput) { searchInput.placeholder = 'അറിവ് തിരയുക'; searchInput.style.direction = 'ltr'; }
            } else {
                if (searchInput) {
                    searchInput.placeholder = 'Search for knowledge';
                    searchInput.style.direction = 'ltr';
                }
            }
            
            // Note: Language options always show in native form, no translation needed
        }
        
        // Translation functionality
        async function translateContent(targetLang) {
            const titleElement = document.getElementById('experience-title');
            const contentElement = document.getElementById('experience-content');
            const currentExp = window.experienceDetailPage?.experienceData;
            
            if (!currentExp) return;
            
            // Show loading state (removed opacity changes)
            
            try {
                if (targetLang === 'ar' || targetLang === 'ur') {
                    titleElement.style.direction = 'rtl';
                    contentElement.style.direction = 'rtl';
                    if (targetLang === 'ar') {
                        titleElement.textContent = currentExp.title;
                        const arabicContent = currentExp.content?.ar || currentExp.content;
                        contentElement.innerHTML = formatContent(arabicContent);
                    } else {
                        titleElement.textContent = currentExp.title_ur || currentExp.english_title || currentExp.title;
                        const urduContent = currentExp.content?.ur || currentExp.content?.ar || currentExp.content;
                        contentElement.innerHTML = formatContent(urduContent);
                    }
                } else {
                    // Switch to LTR for content only
                    titleElement.style.direction = 'ltr';
                    contentElement.style.direction = 'ltr';

                    titleElement.textContent = currentExp.english_title || currentExp.title;

                    // Use the appropriate language content from nested structure
                    const langContent = currentExp.content?.[targetLang] || currentExp.content?.ar || currentExp.content;
                    contentElement.innerHTML = formatContent(langContent);
                }
                
                // Reapply saved font preferences after content is loaded
                const savedFont = localStorage.getItem('preferredFont');
                if (savedFont) {
                    const fontFamily = savedFont.includes(',') ? savedFont : `"${savedFont}", sans-serif`;
                    if (contentElement) {
                        contentElement.style.fontFamily = fontFamily;
                    }
                    if (titleElement && document.body.dir !== 'ltr') {
                        titleElement.style.fontFamily = fontFamily;
                    }
                }

                // Restore opacity with animation
                // Removed opacity animation
                
            } catch (error) {
                // Removed opacity reset
            }
        }
        
        
        // Strip HTML tags
        function stripHtml(html) {
            const tmp = document.createElement('div');
            tmp.innerHTML = html.replace(/\\n/g, '\n');
            return tmp.textContent || tmp.innerText || '';
        }
        
        // Translate UI elements
        async function translateUI(targetLang) {
            const uiTexts = {
                ar: {
                    print: 'طباعة',
                    share: 'مشاركة',
                    source: 'المصدر',
                    author: 'المؤلف',
                    published: 'النشر',
                    processing: 'المعالجة',
                    version: 'النسخة',
                    verifier: 'السند',
                    quality: 'التقدير',
                    home: 'الرئيسية'
                },
                en: {
                    print: 'Print',
                    share: 'Share', 
                    source: 'Source',
                    author: 'Author',
                    published: 'Published',
                    processing: 'Processing',
                    version: 'Version',
                    verifier: 'Verifier',
                    quality: 'Rating',
                    home: 'Home'
                },
                es: {
                    print: 'Imprimir',
                    share: 'Compartir',
                    source: 'Fuente', 
                    author: 'Autor',
                    published: 'Publicado',
                    processing: 'Procesamiento',
                    version: 'Versión',
                    verifier: 'Verificador',
                    quality: 'Calidad',
                    home: 'Inicio'
                },
                nl: {
                    print: 'Printen',
                    share: 'Delen',
                    source: 'Bron',
                    author: 'Auteur', 
                    published: 'Gepubliceerd',
                    processing: 'Verwerking',
                    version: 'Versie',
                    verifier: 'Verificateur',
                    quality: 'Beoordeling',
                    home: 'Home'
                },
                ja: {
                    print: '印刷',
                    share: '共有',
                    source: 'ソース',
                    author: '著者',
                    published: '公開日',
                    processing: '処理',
                    version: 'バージョン',
                    verifier: '検証者',
                    quality: '品質',
                    home: 'ホーム'
                },
                ur: {
                    print: 'پرنٹ',
                    share: 'شیئر',
                    source: 'ماخذ',
                    author: 'مصنف',
                    published: 'اشاعت',
                    processing: 'پروسیسنگ',
                    version: 'ورژن',
                    verifier: 'تصدیق کار',
                    quality: 'درجہ بندی',
                    home: 'ہوم'
                },
                hi: {
                    print: 'प्रिंट',
                    share: 'साझा करें',
                    source: 'स्रोत',
                    author: 'लेखक',
                    published: 'प्रकाशित',
                    processing: 'प्रक्रिया',
                    version: 'संस्करण',
                    verifier: 'सत्यापक',
                    quality: 'रेटिंग',
                    home: 'होम'
                },
                tl: {
                    print: 'I-print',
                    share: 'Ibahagi',
                    source: 'Pinagmulan',
                    author: 'May-akda',
                    published: 'Nailathala',
                    processing: 'Pagpoproseso',
                    version: 'Bersyon',
                    verifier: 'Beripikahe',
                    quality: 'Rating',
                    home: 'Tahanan'
                },
                bn: {
                    print: 'প্রিন্ট',
                    share: 'শেয়ার',
                    source: 'উৎস',
                    author: 'লেখক',
                    published: 'প্রকাশিত',
                    processing: 'প্রক্রিয়াকরণ',
                    version: 'সংস্করণ',
                    verifier: 'যাচাইকারী',
                    quality: 'রেটিং',
                    home: 'হোম'
                },
                ml: {
                    print: 'പ്രിന്റ്',
                    share: 'പങ്കിടുക',
                    source: 'ഉറവിടം',
                    author: 'രചയിതാവ്',
                    published: 'പ്രസിദ്ധീകരിച്ചത്',
                    processing: 'പ്രോസസ്സിംഗ്',
                    version: 'പതിപ്പ്',
                    verifier: 'പരിശോധകൻ',
                    quality: 'റേറ്റിംഗ്',
                    home: 'ഹോം'
                }
            };
            
            const texts = uiTexts[targetLang] || uiTexts.en;
            
            // Update print/share buttons
            document.querySelectorAll('.tools-table .meta-label').forEach(label => {
                const text = label.textContent.trim();
                if (text === 'طباعة' || text === 'Print') {
                    label.textContent = texts.print;
                }
                if (text === 'مشاركة' || text === 'Share') {
                    label.textContent = texts.share;
                }
            });
            
            // Update metadata labels
            document.querySelectorAll('.meta-label').forEach(label => {
                const text = label.textContent.trim();
                if (text === 'المصدر' || text === 'Source') label.textContent = texts.source;
                if (text === 'المؤلف' || text === 'Author') label.textContent = texts.author;
                if (text === 'النشر' || text === 'Published') label.textContent = texts.published;
                if (text === 'المعالجة' || text === 'Processing') label.textContent = texts.processing;
                if (text === 'النسخة' || text === 'Version') label.textContent = texts.version;
                if (text === 'السند' || text === 'Verifier' || text === 'Verificateur') label.textContent = texts.verifier;
                if (text === 'التقدير' || text === 'Rating' || text === 'Beoordeling') label.textContent = texts.quality;
            });
            
            // Update relative time in publish date
            const experienceData = window.experienceDetailPage?.experienceData;
            if (experienceData && experienceData.release_date) {
                const publishDate = document.getElementById('publish-date');
                if (publishDate) {
                    const relativeTime = window.experienceDetailPage.getRelativeTime(experienceData.release_date, targetLang);
                    const formatDate = window.experienceDetailPage.formatDate(experienceData.release_date);
                    publishDate.innerHTML = `<span style="font-weight: 400;">${formatDate}<br><small style="color: #3d2914; font-size: 12px; font-weight: 700;">${relativeTime}</small></span>`;
                }
                
                // Update print meta line
                const printMetaLine = document.getElementById('print-meta-line');
                if (printMetaLine) {
                    const currentPageUrl = window.location.href;
                    // Extract author name using same logic as renderMetaInfo  
                    const authorName = experienceData.voice.name && experienceData.voice.name[targetLang] ? 
                        experienceData.voice.name[targetLang] : 
                        (targetLang !== 'ar' && experienceData.voice.name && experienceData.voice.name['en'] ? experienceData.voice.name['en'] :
                         experienceData.voice.name && experienceData.voice.name['ar'] ? experienceData.voice.name['ar'] : 'Unknown');
                    const authorInfo = (!authorName || authorName === 'unknown') ? '' : `${authorName} | `;
                    const linkText = targetLang === 'ar' ? 'الرابط' : (targetLang === 'nl' ? 'Link' : 'Link');
                    printMetaLine.innerHTML = `${authorInfo}${window.experienceDetailPage.formatDate(experienceData.release_date)} | <a href="${currentPageUrl}" style="color: #004d99; text-decoration: underline;">${linkText}</a>`;
                }
            }
        }
        
        // Format content for display
        function formatContent(content) {
            if (!content) return '';
            return content
                .replace(/\\n/g, '<br>')
                .replace(/\n/g, '<br>');
        }

        // Rating tooltip functions
        function showRatingTooltip(event) {
            const tooltip = document.getElementById('rating-tooltip');
            
            // Update tooltip content with actual rating data
            updateRatingTooltip();
            
            // Use smart positioning for rating tooltip too
            positionTooltipSmart(tooltip, event.target);
            
            // Force opacity as fallback for CSS transition issues
            tooltip.style.setProperty('opacity', '1', 'important');
            tooltip.style.setProperty('transform', 'translateY(0)', 'important');
            tooltip.style.setProperty('visibility', 'visible', 'important');
            
            console.log('DEBUG Tooltip Position:', {
                left: tooltip.style.left,
                top: tooltip.style.top,
                hasShowClass: tooltip.classList.contains('show'),
                opacity: window.getComputedStyle(tooltip).opacity,
                visibility: window.getComputedStyle(tooltip).visibility,
                zIndex: window.getComputedStyle(tooltip).zIndex,
                tooltipContent: tooltip.innerHTML.substring(0, 100)
            });
        }
        
        function updateRatingTooltip() {
            const ratingRow = document.getElementById('rating-row');
            
            // Debug: Log what we're finding for rating data
            console.log('DEBUG Rating Data:', {
                hasExperienceDetailPage: !!window.experienceDetailPage,
                hasExperienceData: !!(window.experienceDetailPage && window.experienceDetailPage.experienceData),
                experienceDataKeys: window.experienceDetailPage && window.experienceDetailPage.experienceData ? Object.keys(window.experienceDetailPage.experienceData) : 'none',
                ratingData: window.experienceDetailPage && window.experienceDetailPage.experienceData && window.experienceDetailPage.experienceData.rating ? window.experienceDetailPage.experienceData.rating : 'no rating found'
            });
            
            if (!window.experienceDetailPage || !window.experienceDetailPage.experienceData || !window.experienceDetailPage.experienceData.rating) {
                // Remove rating row entirely if no rating data exists
                if (ratingRow) {
                    ratingRow.remove();
                }
                return;
            }
            
            const rating = window.experienceDetailPage.experienceData.rating;
            
            // Convert numeric scores to display format
            function getScoreText(score) {
                const currentLang = new URLSearchParams(window.location.search).get('lang') || 'ar';
                
                if (currentLang === 'ar') {
                    // Arabic: Show text labels
                    if (score >= 4.5) return 'ممتاز';
                    if (score >= 4.0) return 'جيد جداً';  
                    return 'جيد';
                } else if (currentLang === 'en') {
                    // English: Show text labels
                    if (score >= 4.5) return 'Excellent';
                    if (score >= 4.0) return 'Very Good';
                    if (score >= 3.0) return 'Good';
                    if (score >= 2.0) return 'Acceptable';
                    return 'Weak';
                } else if (currentLang === 'nl') {
                    // Dutch: Show text labels
                    if (score >= 4.5) return 'Uitstekend';
                    if (score >= 4.0) return 'Zeer Goed';
                    if (score >= 3.0) return 'Goed';
                    if (score >= 2.0) return 'Acceptabel';
                    return 'Zwak';
                } else {
                    // Fallback: Show numeric score
                    return score.toString();
                }
            }
            
            // Get CSS class for score
            function getScoreClass(score) {
                if (score >= 4.5) return 'criterion-excellent';
                if (score >= 4.0) return 'criterion-very-good';
                return 'criterion-good';
            }
            
            // Update overall rating display
            const qualityElement = document.getElementById('quality-assessment');
            const ratingLabel = document.getElementById('rating-label');
            const currentLang = new URLSearchParams(window.location.search).get('lang') || 'ar';
            
            if (qualityElement && rating.score) {
                qualityElement.textContent = getScoreText(rating.score);
            }
            
            // Update rating label based on language
            if (ratingLabel) {
                const ratingLabels = { ar: 'التقدير', nl: 'Beoordeling', es: 'Calificación', ur: 'درجہ بندی', hi: 'रेटिंग', tl: 'Rating', bn: 'রেটিং', ml: 'റേറ്റിംഗ്' };
                ratingLabel.textContent = ratingLabels[currentLang] || 'Rating';
            }
            
            // Update tooltip header
            const tooltipHeader = document.querySelector('.rating-tooltip-header');
            
            const headerTexts = {
                ar: 'تفاصيل التقدير',
                en: 'Rating Details',
                nl: 'Beoordeling Details',
                es: 'Detalles de Calificación',
                ur: 'درجہ بندی کی تفصیلات',
                hi: 'रेटिंग विवरण',
                tl: 'Mga Detalye ng Rating',
                bn: 'রেটিং বিবরণ',
                ml: 'റേറ്റിംഗ് വിശദാംശങ്ങൾ'
            };
            
            if (tooltipHeader) {
                tooltipHeader.textContent = headerTexts[currentLang] || headerTexts.ar;
            }
            
            // Update tooltip content
            const criteriaContainer = document.querySelector('.rating-criteria');
            if (criteriaContainer) {
                
                const criteriaNames = {
                    ar: {
                        depth: 'عمق المحتوى',
                        language: 'جودة اللغة',
                        rarity: 'ندرة المعلومة',
                        practical: 'القيمة العملية',
                        clarity: 'وضوح العرض'
                    },
                    en: {
                        depth: 'Content Depth',
                        language: 'Language Quality',
                        rarity: 'Information Rarity',
                        practical: 'Practical Value',
                        clarity: 'Presentation Clarity'
                    },
                    nl: {
                        depth: 'Inhoud Diepte',
                        language: 'Taal Kwaliteit', 
                        rarity: 'Informatie Zeldzaamheid',
                        practical: 'Praktische Waarde',
                        clarity: 'Presentatie Duidelijkheid'
                    },
                    es: {
                        depth: 'Profundidad del Contenido',
                        language: 'Calidad del Idioma',
                        rarity: 'Rareza de la Información',
                        practical: 'Valor Práctico',
                        clarity: 'Claridad de Presentación'
                    },
                    ur: {
                        depth: 'مواد کی گہرائی',
                        language: 'زبان کا معیار',
                        rarity: 'معلومات کی ندرت',
                        practical: 'عملی قدر',
                        clarity: 'پیشکش کی وضاحت'
                    },
                    hi: {
                        depth: 'सामग्री की गहराई',
                        language: 'भाषा गुणवत्ता',
                        rarity: 'जानकारी की दुर्लभता',
                        practical: 'व्यावहारिक मूल्य',
                        clarity: 'प्रस्तुति स्पष्टता'
                    },
                    tl: {
                        depth: 'Lalim ng Nilalaman',
                        language: 'Kalidad ng Wika',
                        rarity: 'Bihirang Impormasyon',
                        practical: 'Praktikal na Halaga',
                        clarity: 'Kalinawan ng Pagtatanghal'
                    },
                    bn: {
                        depth: 'বিষয়বস্তুর গভীরতা',
                        language: 'ভাষার মান',
                        rarity: 'তথ্যের বিরলতা',
                        practical: 'ব্যবহারিক মূল্য',
                        clarity: 'উপস্থাপনার স্পষ্টতা'
                    },
                    ml: {
                        depth: 'ഉള്ളടക്ക ആഴം',
                        language: 'ഭാഷാ ഗുണനിലവാരം',
                        rarity: 'വിവരങ്ങളുടെ അപൂർവത',
                        practical: 'പ്രായോഗിക മൂല്യം',
                        clarity: 'അവതരണ വ്യക്തത'
                    }
                };
                
                const names = criteriaNames[currentLang] || criteriaNames.ar;
                
                const criteria = [
                    { key: 'depth', name: names.depth },
                    { key: 'language', name: names.language },
                    { key: 'rarity', name: names.rarity },
                    { key: 'practical', name: names.practical },
                    { key: 'clarity', name: names.clarity }
                ];
                
                const criteriaHTML = criteria.map(criterion => {
                    const score = rating[criterion.key] || 0;
                    const scoreText = getScoreText(score);
                    const scoreClass = getScoreClass(score);
                    
                    return `
                        <div class="rating-criterion">
                            <span class="criterion-name">${criterion.name}</span>
                            <span class="criterion-score ${scoreClass}">${scoreText}</span>
                        </div>
                    `;
                }).join('');
                
                console.log('DEBUG Criteria HTML:', {
                    criteriaCount: criteria.length,
                    htmlLength: criteriaHTML.length,
                    sampleHTML: criteriaHTML.substring(0, 200)
                });
                
                criteriaContainer.innerHTML = criteriaHTML;
            }
        }
        
        function hideRatingTooltip() {
            const tooltip = document.getElementById('rating-tooltip');
            tooltip.classList.remove('show');
            tooltip.style.removeProperty('opacity');
            tooltip.style.removeProperty('transform');
            tooltip.style.removeProperty('visibility');
        }

        // Author tooltip functions
        function showAuthorTooltip(event) {
            const tooltip = document.getElementById('author-tooltip');
            // Reset display in case it was hidden
            tooltip.style.display = 'block';
            updateAuthorTooltip();
            // Only position if tooltip wasn't hidden by updateAuthorTooltip
            if (tooltip.style.display !== 'none') {
                positionTooltipSmart(tooltip, event.target);
            }
        }

        function hideAuthorTooltip() {
            const tooltip = document.getElementById('author-tooltip');
            tooltip.classList.remove('show');
            tooltip.style.removeProperty('opacity');
            tooltip.style.removeProperty('visibility');
        }

        // Verifier tooltip functions
        function showVerifierTooltip(event) {
            const tooltip = document.getElementById('verifier-tooltip');
            // Reset display in case it was hidden
            tooltip.style.display = 'block';
            updateVerifierTooltip();
            // Only position if tooltip wasn't hidden by updateVerifierTooltip
            if (tooltip.style.display !== 'none') {
                positionTooltipSmart(tooltip, event.target);
            }
        }

        function hideVerifierTooltip() {
            const tooltip = document.getElementById('verifier-tooltip');
            tooltip.classList.remove('show');
            tooltip.style.removeProperty('opacity');
            tooltip.style.removeProperty('visibility');
        }

        // Smart tooltip positioning function
        function positionTooltipSmart(tooltip, target) {
            const rect = target.getBoundingClientRect();
            const margin = 8;
            
            // Calculate position - center horizontally on target
            tooltip.style.position = 'fixed';
            tooltip.style.visibility = 'hidden'; // Hide temporarily to measure
            tooltip.style.display = 'block';
            
            // Get actual tooltip dimensions
            const tooltipRect = tooltip.getBoundingClientRect();
            const tooltipWidth = tooltipRect.width;
            const tooltipHeight = tooltipRect.height || 40;
            
            // Center horizontally on the target
            let leftPos = rect.left + (rect.width / 2) - (tooltipWidth / 2);
            
            // Adjust if going off screen horizontally
            if (leftPos < 10) {
                leftPos = 10;
            } else if (leftPos + tooltipWidth > window.innerWidth - 10) {
                leftPos = window.innerWidth - tooltipWidth - 10;
            }
            
            tooltip.style.left = leftPos + 'px';
            
            // Check if there's enough space above
            if (rect.top - tooltipHeight - margin > 0) {
                // Position above
                tooltip.style.top = (rect.top - tooltipHeight - margin) + 'px';
                tooltip.classList.remove('tooltip-below');
            } else {
                // Position below if not enough space above
                tooltip.style.top = (rect.bottom + margin) + 'px';
                tooltip.classList.add('tooltip-below');
            }
            
            // Show the tooltip
            tooltip.style.visibility = 'visible';
            tooltip.style.zIndex = '9999';
            tooltip.classList.add('show');
            tooltip.style.setProperty('opacity', '1', 'important');
        }
        
        // Common tooltip positioning function for rating
        function positionTooltip(tooltip, event) {
            const rect = event.target.getBoundingClientRect();
            const tooltipWidth = 280;
            const tooltipHeight = 150;
            const isRTL = document.body.dir === 'rtl';
            
            let leftPos, topPos;
            
            if (isRTL) {
                leftPos = rect.right + 10;
                if (leftPos + tooltipWidth > window.innerWidth) {
                    leftPos = rect.left - tooltipWidth - 10;
                }
            } else {
                leftPos = rect.left - tooltipWidth - 10;
                if (leftPos < 10) {
                    leftPos = rect.right + 10;
                }
            }
            
            leftPos = Math.max(10, Math.min(leftPos, window.innerWidth - tooltipWidth - 10));
            topPos = rect.top - tooltipHeight - 10;
            if (topPos < 10) {
                topPos = rect.bottom + 10;
            }
            
            tooltip.style.position = 'fixed';
            tooltip.style.left = leftPos + 'px';
            tooltip.style.top = topPos + 'px';
            tooltip.style.zIndex = '9999';
            
            tooltip.classList.add('show');
            tooltip.style.setProperty('opacity', '1', 'important');
            tooltip.style.setProperty('transform', 'translateY(0)', 'important');
            tooltip.style.setProperty('visibility', 'visible', 'important');
        }

        // Update author tooltip content
        function updateAuthorTooltip() {
            const currentLang = new URLSearchParams(window.location.search).get('lang') || 'ar';
            const contentElement = document.getElementById('author-info');

            if (contentElement && window.experienceDetailPage && window.experienceDetailPage.experienceData) {
                const voiceData = window.experienceDetailPage.experienceData.voice;
                if (voiceData && voiceData.information) {
                    // Try current language first, then fallback to English, then hide
                    let content = voiceData.information[currentLang] || voiceData.information['en'];
                    if (content) {
                        contentElement.innerHTML = `<div style="margin: 0; color: #333; font-size: 13px; font-weight: normal;">${content}</div>`;
                    } else {
                        // Hide tooltip if no content available
                        const tooltip = document.getElementById('author-tooltip');
                        if (tooltip) {
                            tooltip.style.display = 'none';
                            return;
                        }
                    }
                } else {
                    // Hide tooltip if no information available
                    const tooltip = document.getElementById('author-tooltip');
                    if (tooltip) {
                        tooltip.style.display = 'none';
                        return;
                    }
                }
            }
        }

        // Update verifier tooltip content
        function updateVerifierTooltip() {
            const currentLang = new URLSearchParams(window.location.search).get('lang') || 'ar';
            const contentElement = document.getElementById('verifier-info');

            if (contentElement && window.experienceDetailPage && window.experienceDetailPage.verifierData) {
                const verifierData = window.experienceDetailPage.verifierData;
                if (verifierData && verifierData.information) {
                    // Try current language first, then fallback to English, then hide
                    let content = verifierData.information[currentLang] || verifierData.information['en'];
                    if (content) {
                        contentElement.innerHTML = `<div style="margin: 0; color: #333; font-size: 13px; font-weight: normal;">${content}</div>`;
                    } else {
                        // Hide tooltip if no content available
                        const tooltip = document.getElementById('verifier-tooltip');
                        if (tooltip) {
                            tooltip.style.display = 'none';
                            return;
                        }
                    }
                } else {
                    // Hide tooltip if no information available
                    const tooltip = document.getElementById('verifier-tooltip');
                    if (tooltip) {
                        tooltip.style.display = 'none';
                        return;
                    }
                }
            }
        }

        // Initialize when DOM is ready
        document.addEventListener('DOMContentLoaded', () => {
            window.experienceDetailPage = new ExperienceDetailPage();
            initializeStyle();
            initLanguagePicker();

            // Initialize search functionality
            if (typeof SearchInterface !== 'undefined') {
                window.searchInterface = new SearchInterface();
                window.searchInterface.init().then(() => {
                    // Update placeholder after initialization (disabled - handled by translateUI)
                    // window.searchInterface.updatePlaceholder();
                });
            }

            // Font preferences are now handled during font initialization
            
            // Initialize font preferences after a short delay to ensure elements are ready
            setTimeout(() => {
                // Get language from URL first, then fallback to document lang
                const urlParams = new URLSearchParams(window.location.search);
                const currentLang = urlParams.get('lang') || document.documentElement.lang || 'en';
                
                // Update document language attributes to match URL
                document.documentElement.lang = currentLang;
                document.body.dir = (currentLang === 'ar' || currentLang === 'ur') ? 'rtl' : 'ltr';
                
                initializeFontPreferences();
                updateUILanguage(currentLang);
                
                // Update language picker list to hide current language
                const picker = document.querySelector('.language-picker');
                if (picker && picker.dataset.current && window.updateLanguageList) {
                    // Use stored available languages if available
                    const availableLanguages = window.currentAvailableLanguages || null;
                    window.updateLanguageList(availableLanguages);
                }
            }, 100);
            
            // Add content-loaded class immediately (animations disabled)
            document.body.classList.add('content-loaded');
        });
