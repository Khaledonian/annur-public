/**
 * Bottom Seal Component for Annur.ai
 * Provides consistent bottom seal across all pages with theme support
 */

class BottomSeal {
    constructor() {
        this.init();
    }

    init() {
        this.injectStyles();
        this.createSeal();
        this.createCornerLogo();
    }

    injectStyles() {
        const style = document.createElement('style');
        style.textContent = `
            /* Bottom seal base styles */
            .bottom-seal {
                position: fixed;
                bottom: 0;
                left: 0;
                right: 0;
                height: 10vh;
                display: flex;
                align-items: center;
                justify-content: center;
                background: transparent;
                z-index: 100;
                pointer-events: none;
                opacity: 1;
                /* transition: opacity 1.5s ease-out; */
            }

            /* body.content-loaded .bottom-seal {
                opacity: 1;
                transition-delay: 0.8s;
            } */

            .bottom-seal .line-left,
            .bottom-seal .line-right {
                flex-grow: 1;
                height: 1px;
                background-color: #ddd;
                opacity: 0.3;
                pointer-events: none;
            }

            .bottom-seal .bottom-logo {
                height: 35px;
                width: auto;
                margin: 0 60px;
                opacity: 0.2;
                cursor: pointer;
                pointer-events: auto;
                transition: opacity 0.3s ease;
                filter: brightness(0) saturate(100%) invert(20%) sepia(50%) saturate(1000%) hue-rotate(25deg) brightness(70%) contrast(95%);
            }

            .bottom-seal .bottom-logo:hover {
                opacity: 0.8;
            }

            /* Modern theme - remove brownish overlay */
            body.modern-theme .bottom-seal .bottom-logo {
                filter: none;
            }

            /* Historical/Default theme styles */
            .bottom-seal::after {
                content: '';
                position: absolute;
                top: 5vh;
                left: 0;
                right: 0;
                bottom: -10px;
                background: linear-gradient(to bottom, transparent 0%, #573207a1 100%);
                z-index: -1;
            }

            .bottom-seal::before {
                content: '';
                position: absolute;
                top: 50px;
                left: 0;
                right: 0;
                height: 25px;
                background: none;
                z-index: -1;
            }

            /* Modern theme styles */
            body.modern-theme .bottom-seal {
                background: transparent;
            }

            body.modern-theme .bottom-seal::after {
                content: '';
                position: absolute;
                top: 50px;
                left: 0;
                right: 0;
                bottom: 0;
                background: linear-gradient(to bottom,
                    rgba(255, 255, 255, 0.1) 0%,
                    rgba(255, 255, 255, 0.05) 20%,
                    rgba(255, 255, 255, 0.02) 40%,
                    rgba(255, 255, 255, 0.01) 60%,
                    transparent 100%
                );
                backdrop-filter: blur(10px);
                -webkit-backdrop-filter: blur(10px);
                z-index: -1;
            }

            body.modern-theme .bottom-seal::before {
                content: '';
                position: absolute;
                top: 50px;
                left: 0;
                right: 0;
                height: 25px;
                background: linear-gradient(to bottom,
                    rgba(255, 255, 255, 0.4) 0%,
                    rgba(255, 255, 255, 0.2) 50%,
                    transparent 100%
                );
                opacity: 0;
                animation: glossyShine 3s ease-in-out infinite;
                z-index: -1;
            }

            @keyframes glossyShine {
                0%, 100% {
                    opacity: 0;
                    transform: translateY(0);
                }
                50% {
                    opacity: 0.6;
                    transform: translateY(5px);
                }
            }

            /* Bottom seal tooltip */
            .bottom-seal-tooltip {
                position: fixed;
                background: #fff;
                border: 1px solid #bbb;
                border-radius: 12px;
                padding: 10px 18px;
                font-size: 13px;
                color: #333;
                box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                z-index: 1000;
                opacity: 0;
                transform: translateY(10px);
                transition: opacity 0.6s ease, transform 0.6s ease;
                white-space: normal;
                max-width: 420px;
                pointer-events: none;
                direction: rtl;
                text-align: center;
                line-height: 1.5;
            }

            .bottom-seal-tooltip.show {
                opacity: 1;
                transform: translateY(0);
            }

            .bottom-seal-tooltip::after {
                content: '';
                position: absolute;
                bottom: -6px;
                left: 50%;
                transform: translateX(-50%) rotate(45deg);
                width: 8px;
                height: 8px;
                background: #fff;
                border-right: 1px solid #bbb;
                border-bottom: 1px solid #bbb;
                z-index: 0;
                border-bottom-right-radius: 2px;
            }

            .bottom-seal-tooltip::before {
                content: '';
                position: absolute;
                bottom: -1px;
                left: 50%;
                transform: translateX(-50%);
                width: 10px;
                height: 2px;
                background: #fff;
                z-index: 1;
                border-left: 1px solid #fff;
                border-right: 1px solid #fff;
            }

            /* Corner logo */
            .corner-logo {
                position: absolute;
                top: 0vw;
                height: 3vw;
                width: auto;
                padding: 2.5vw;
                opacity: 0.5;
                cursor: pointer;
                /* transition: opacity 1.5s ease-out; */
                z-index: 1000;
                pointer-events: auto;
                filter: drop-shadow(0 2px 8px rgba(0,0,0,0.3));
            }

            /* body.content-loaded .corner-logo {
                opacity: 0.5;
                transition-delay: 0.8s;
            } */

            .corner-logo:hover {
                opacity: 0.8 !important;
            }
            
            /* Language-based positioning */
            body[dir="rtl"] .corner-logo,
            html[lang="ar"] .corner-logo {
                left: 2vw;
            }
            
            body[dir="ltr"] .corner-logo,
            html[lang="en"] .corner-logo,
            html[lang="nl"] .corner-logo,
            html[lang="es"] .corner-logo {
                right: 2vw;
            }

            /* Hide corner logo in print mode */
            @media print {
                .corner-logo {
                    display: none !important;
                }
            }

            /* Responsive adjustments */
            @media (max-width: 768px) {
                .bottom-seal .bottom-logo {
                    height: 29px;
                    margin: 0 30px;
                }
                
                .corner-logo {
                    width: 28px;
                    height: 28px;
                    top: 15px;
                }
                
                body[dir="rtl"] .corner-logo,
                html[lang="ar"] .corner-logo {
                    left: 15px;
                }
                
                body[dir="ltr"] .corner-logo,
                html[lang="en"] .corner-logo,
                html[lang="nl"] .corner-logo,
                html[lang="es"] .corner-logo {
                    right: 15px;
                }
            }
        `;
        document.head.appendChild(style);
    }

    createSeal() {
        // Remove any existing seal
        const existingSeal = document.querySelector('.bottom-seal');
        if (existingSeal) {
            existingSeal.remove();
        }

        // Create new seal
        const seal = document.createElement('div');
        seal.className = 'bottom-seal';
        // Store wisdom quotes as class property for reuse
        this.wisdomQuotes = {
            ar: [
                'خيرُ الكلامِ ما قلَّ ودلَّ',
                'إذا رُزِقتَ الفهمَ في المنعِ، صارَ المنعُ عينَ العطاء',
                'وإذا كانت النفوسُ كبارًا تعبت في مرادها الأجسامُ',
                'أحبُّ الصالحين ولستُ منهم لعلي أن أنالَ بهم شفاعة<br>وأكرهُ من تجارتُه المعاصي ولو كنّا سواءً في البضاعة',
                'لكلِّ شيءٍ إذا ما تمَّ نقصانُ<br>فلا يُغرَّ بطيبِ العيشِ إنسانُ<br>هي الأمورُ كما شاهدتَها دُوَلٌ<br>مَن سرَّهُ زمنٌ ساءتهُ أزمانُ',
                'دَعِ الأيامَ تفعلُ ما تشاءُ<br>وطِبْ نفسًا إذا حكمَ القضاءُ',
                'تعلَّمْ فليسَ المرءُ يُولَدُ عالمًا<br>وليسَ أخو علمٍ كمن هو جاهلُ',
                'إذا كنتَ في نعمةٍ فارعَها<br>فإنَّ المعاصيَ تُزيلُ النِّعَم',
                'وما الدهرُ إلا كلعبِ الصبيانِ<br>يوم علينا ويومٌ لنا',
                'صُنِ النفسَ واحمِلها على ما يُزينُها<br>تعِشْ سالمًا والقولُ فيكَ جميلُ',
                'العلمُ في الصغرِ كالنقشِ على الحجر',
                'سافِرْ تجِدْ عِوَضًا عمَّن تُفارقُهُ<br>وانصَبْ فإنَّ لذيذَ العيشِ في النَّصَبِ',
                'ومن يكُ ذا فمٍ مُرٍّ مريضٍ<br>يجِدْ مُرًّا به الماءَ الزُّلالا',
            ],
            en: [
                'The wound is the place where the Light enters you.',
                'Out beyond ideas of wrongdoing and rightdoing, there is a field. I\'ll meet you there.',
                'Yesterday I was clever, so I wanted to change the world. Today I am wise, so I am changing myself.',
                'Be like the flower that gives its fragrance even to the hand that crushes it.',
                'The quality of mercy is not strained; it droppeth as the gentle rain from heaven.',
                'To thine own self be true, and it must follow, as the night the day, thou canst not then be false to any man.',
                'All that glitters is not gold.',
                'He who knows others is wise; he who knows himself is enlightened.',
                'Knowledge without practice is like a tree without fruit.',
                'Do not be too hard, lest you be broken; do not be too soft, lest you be squeezed.',
                'The ink of the scholar is more sacred than the blood of the martyr.',
                'Sell your cleverness and buy bewilderment.',
                'What you seek is seeking you.',
                'The tree that is beside the running water is fresher and gives more fruit.',
                'Travel — it leaves you speechless, then turns you into a storyteller.',
                'A gem cannot be polished without friction, nor a man perfected without trials.',
                'Speak only when your words are more beautiful than silence.',
                'The heart is like a garden: it can grow compassion or fear, resentment or love.',
                'He who does not travel does not know the value of men.',
                'Wash the dust of the world from your soul with wisdom.'
            ],
            nl: [
                'De wonde is de plek waar het licht naar binnen komt.',
                'Gisteren was ik slim en wilde ik de wereld veranderen. Vandaag ben ik wijs en verander ik mezelf.',
                'Wanneer ik wat geld heb, koop ik boeken; als er wat overblijft, koop ik eten en kleren.',
                'Bezint eer gij begint.',
                'Een goed geweten is een zacht kussen.',
                'Wat baat kaars en bril, als de uil niet zien en wil.',
                'Geduld, lijst en tijd doen meer dan kracht of vlijd.',
                'Spreek slechts als uw woorden mooier zijn dan uw zwijgen.',
                'Kennis zonder wijsheid is een lamp in de hand van een blinde.',
                'Wie zichzelf kent, kent de wereld.',
                'Een boom buigt in de storm; een rots breekt.',
                'Het is gemakkelijker een kaars aan te steken dan de duisternis te vervloeken.',
                'De tong heeft geen beenderen, maar kan beenderen breken.',
                'Zoals de dag vergaat, zo vergaat het leven; gebruik het goed.',
                'Rijkdom is niet wat je bezit, maar wat je kunt missen zonder te rouwen.'
            ],
            es: [
                'La vida es sueño, y los sueños, sueños son.',
                'Caminante, no hay camino, se hace camino al andar.',
                'La pluma es la lengua del alma.',
                'Fue sueño ayer; mañana será tierra. Poco antes, nada; y poco después, humo.',
                'Recuerde el alma dormida, avive el seso y despierte, contemplando cómo se pasa la vida.',
                'El que no sabe y sabe que no sabe, ese sabe.',
                'Habla solo cuando tus palabras sean más bellas que el silencio.',
                'La herida es el lugar por donde entra la luz.',
                'No hay camino hacia la felicidad; la felicidad es el camino.',
                'El conocimiento sin sabiduría es una lámpara en manos de un ciego.',
                'Quien se conoce a sí mismo, conoce el mundo.',
                'El corazón ve lo que los ojos no pueden ver.',
                'La paciencia es amarga, pero su fruto es dulce.',
                'Viaja, pues en el viaje hay cinco ventajas: alivio de penas, sustento, ciencia, cortesía y noble compañía.',
                'No son las riquezas las que hacen al hombre rico, sino la sabiduría.'
            ]
        };
        
        seal.innerHTML = `
            <div class="line-left"></div>
            <img src="images/annurion.png" alt="موسوعة النور" class="bottom-logo">
            <div class="line-right"></div>
            <div class="bottom-seal-tooltip"></div>
        `;

        // Add click handler to logo
        const logo = seal.querySelector('.bottom-logo');
        const tooltip = seal.querySelector('.bottom-seal-tooltip');
        
        logo.addEventListener('click', () => {
            const currentPath = window.location.pathname;
            const isHomePage = currentPath === '/' || currentPath.endsWith('/index.html');

            if (!isHomePage) {
                // Get current language and country parameters
                const urlParams = new URLSearchParams(window.location.search);
                const currentLang = urlParams.get('lang') || 'ar';
                const currentCountry = urlParams.get('country') || 'saudi-arabia';

                // Build home URL with language context
                const homeUrl = `index.html?lang=${currentLang}&country=${currentCountry}`;

                // Direct navigation (transition overlay disabled)
                window.location.href = homeUrl;
            }
        });

        // Add tooltip functionality with delay
        let tooltipTimeout;
        
        logo.addEventListener('mouseenter', (event) => {
            tooltipTimeout = setTimeout(() => {
                this.showTooltip(tooltip, event.target);
            }, 250);
        });

        logo.addEventListener('mouseleave', () => {
            clearTimeout(tooltipTimeout);
            this.hideTooltip(tooltip);
        });

        // Append to body
        document.body.appendChild(seal);
    }

    createCornerLogo() {
        // Only show on e.html and voice-profile.html
        const currentPath = window.location.pathname;
        const showOnPages = ['e.html', 'voice-profile.html'];
        const shouldShow = showOnPages.some(page => currentPath.includes(page));
        
        if (!shouldShow) return;

        const cornerLogo = document.createElement('img');
        cornerLogo.src = 'images/annurion.png';
        cornerLogo.alt = 'موسوعة النور';
        cornerLogo.className = 'corner-logo';

        // Set initial position based on language to prevent repositioning flash
        const urlParams = new URLSearchParams(window.location.search);
        const currentLang = urlParams.get('lang') || 'ar';
        if (currentLang === 'ar' || currentLang === 'ur') {
            cornerLogo.style.left = '2vw';
            cornerLogo.style.right = 'auto';
        } else {
            cornerLogo.style.right = '2vw';
            cornerLogo.style.left = 'auto';
        }

        cornerLogo.addEventListener('click', () => {
            // Get current language and country parameters
            const urlParams = new URLSearchParams(window.location.search);
            const currentLang = urlParams.get('lang') || 'ar';
            const currentCountry = urlParams.get('country') || 'saudi-arabia';

            // Build home URL with language context
            const homeUrl = `index.html?lang=${currentLang}&country=${currentCountry}`;

            // Direct navigation (transition overlay disabled)
            window.location.href = homeUrl;
        });

        document.body.appendChild(cornerLogo);
    }

    showTooltip(tooltip, target) {
        // Detect language from URL parameter
        const urlParams = new URLSearchParams(window.location.search);
        const currentLang = urlParams.get('lang') || 'ar'; // Default to Arabic
        
        // Get quotes for current language
        const quotes = this.wisdomQuotes[currentLang] || this.wisdomQuotes.ar;
        
        // Randomize quote content each time tooltip shows
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        tooltip.innerHTML = randomQuote;
        
        // Set text direction based on language
        if (currentLang === 'ar') {
            tooltip.style.direction = 'rtl';
            tooltip.style.textAlign = 'center';
        } else {
            tooltip.style.direction = 'ltr';
            tooltip.style.textAlign = 'center';
        }
        
        const rect = target.getBoundingClientRect();
        const tooltipRect = tooltip.getBoundingClientRect();
        const tooltipWidth = tooltipRect.width || 320;
        const margin = 8;

        // Center horizontally on target
        let leftPos = rect.left + (rect.width / 2) - (tooltipWidth / 2);
        
        // Adjust if going off screen horizontally
        if (leftPos < 10) {
            leftPos = 10;
        } else if (leftPos + tooltipWidth > window.innerWidth - 10) {
            leftPos = window.innerWidth - tooltipWidth - 10;
        }

        // Position above the target (since it's at bottom of screen)
        const topPos = rect.top - tooltipRect.height - margin;

        tooltip.style.left = leftPos + 'px';
        tooltip.style.top = topPos + 'px';
        tooltip.classList.add('show');
    }

    hideTooltip(tooltip) {
        tooltip.classList.remove('show');
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.bottomSeal = new BottomSeal();
    });
} else {
    window.bottomSeal = new BottomSeal();
}