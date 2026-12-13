// Category configuration - now loads from categories.json
//
// ⚠️ CRITICAL: When updating categories, update categories.json
// 1. data/search-data.json - Add new categories to the database
// 2. extractor-processor/core/category_manager.py - Update fallback categories
// 3. scripts/config/categories.json - Update category translations and structure
//
// These files are interconnected and MUST stay in sync for the system to work properly.
// CategoryManager reads from search-data.json, ChatGPT formatter uses CategoryManager suggestions.

// Global variable to store loaded config
let CATEGORY_CONFIG = null;

// Load categories from JSON
async function loadCategoryConfig() {
    if (CATEGORY_CONFIG !== null) {
        return CATEGORY_CONFIG;
    }

    try {
        const response = await fetch('scripts/config/categories.json');
        const jsonData = await response.json();

        // Convert JSON structure to match original config format
        CATEGORY_CONFIG = {};

        for (const [mainKey, mainData] of Object.entries(jsonData)) {
            CATEGORY_CONFIG[mainKey] = {
                ...mainData.translations,
                nodeId: mainData.nodeId,
                treeOrder: mainData.treeOrder || 0,
                subcategories: {}
            };

            if (mainData.subcategories) {
                for (const [subKey, subData] of Object.entries(mainData.subcategories)) {
                    CATEGORY_CONFIG[mainKey].subcategories[subKey] = {
                        ...subData.translations,
                        nodeId: subData.nodeId,
                        subcategoryOrder: subData.subcategoryOrder || 0,
                        subcategories: {}
                    };

                    if (subData.subcategories) {
                        for (const [nestedKey, nestedData] of Object.entries(subData.subcategories)) {
                            CATEGORY_CONFIG[mainKey].subcategories[subKey].subcategories[nestedKey] = {
                                ...nestedData.translations,
                                nodeId: nestedData.nodeId,
                                subcategoryOrder: nestedData.subcategoryOrder || 0
                            };
                        }
                    }
                }
            }
        }

        return CATEGORY_CONFIG;
    } catch (error) {
        console.error('Failed to load categories.json, using fallback:', error);
        // Use empty fallback to prevent breaking
        CATEGORY_CONFIG = {};
        return CATEGORY_CONFIG;
    }
}

// Helper functions to generate mappings from config
async function generateCategoryMappings() {
    const config = await loadCategoryConfig();
    const mappings = {};

    // Main category mappings
    Object.entries(config).forEach(([key, categoryConfig]) => {
        mappings[categoryConfig.nodeId] = key;
    });

    // Subcategory mappings (including nested subcategories)
    Object.values(config).forEach(category => {
        Object.entries(category.subcategories || {}).forEach(([subKey, subConfig]) => {
            mappings[subConfig.nodeId] = subKey;
            // Handle nested subcategories (3rd level)
            if (subConfig.subcategories) {
                Object.entries(subConfig.subcategories).forEach(([nestedKey, nestedConfig]) => {
                    mappings[nestedConfig.nodeId] = nestedKey;
                });
            }
        });
    });
    
    return mappings;
}

async function generateCategoryPaths() {
    const config = await loadCategoryConfig();
    const paths = {};

    Object.values(config).forEach(category => {
        Object.entries(category.subcategories || {}).forEach(([subKey, subConfig]) => {
            paths[subKey] = subConfig.path;
            // Handle nested subcategories (3rd level)
            if (subConfig.subcategories) {
                Object.entries(subConfig.subcategories).forEach(([nestedKey, nestedConfig]) => {
                    paths[nestedKey] = nestedConfig.path;
                });
            }
        });
    });
    
    return paths;
}

async function generateCategoryNames(lang = 'ar') {
    const config = await loadCategoryConfig();
    const names = {};

    Object.values(config).forEach(category => {
        Object.entries(category.subcategories || {}).forEach(([subKey, subConfig]) => {
            names[subKey] = subConfig[lang] || subConfig.ar; // fallback to Arabic
            // Handle nested subcategories (3rd level)
            if (subConfig.subcategories) {
                Object.entries(subConfig.subcategories).forEach(([nestedKey, nestedConfig]) => {
                    names[nestedKey] = nestedConfig[lang] || nestedConfig.ar;
                });
            }
        });
    });
    
    return names;
}

async function generateParentMap(lang = 'ar') {
    const config = await loadCategoryConfig();
    const parents = {};

    Object.entries(config).forEach(([parentKey, category]) => {
        Object.entries(category.subcategories || {}).forEach(([subKey, subConfig]) => {
            parents[subKey] = category[lang] || category.ar; // fallback to Arabic
            // Handle nested subcategories (3rd level)
            if (subConfig.subcategories) {
                Object.keys(subConfig.subcategories).forEach(nestedKey => {
                    parents[nestedKey] = subConfig[lang] || subConfig.ar;
                });
            }
        });
    });
    
    return parents;
}

async function generateMainTreeData(lang = 'ar') {
    const config = await loadCategoryConfig();
    const categories = Object.entries(config)
        .sort(([,a], [,b]) => a.treeOrder - b.treeOrder)
        .map(([key, config]) => ({
            id: key,
            name: config[lang] || config.ar, // fallback to Arabic
            children: [{ id: config.nodeId, name: '0', isButton: true }]
        }));
    
    // Country name translations
    const countryNames = {
        'ar': 'السعودية',
        'en': 'Saudi Arabia', 
        'nl': 'Saudi-Arabië',
        'es': 'Arabia Saudí'
    };
    
    return {
        id: 'annur-experiences',
        name: countryNames[lang] || countryNames.ar,
        children: categories
    };
}

async function generateSubcategoryData(lang = 'ar') {
    const config = await loadCategoryConfig();
    const subcategoryData = {};

    Object.entries(config).forEach(([key, categoryConfig]) => {
        if (Object.keys(categoryConfig.subcategories || {}).length > 0) {
            const subcategories = Object.entries(categoryConfig.subcategories)
                .sort(([,a], [,b]) => a.subcategoryOrder - b.subcategoryOrder)
                .map(([subKey, subConfig]) => {
                    // Check if this subcategory has its own subcategories
                    if (subConfig.subcategories && Object.keys(subConfig.subcategories).length > 0) {
                        const nestedSubcategories = Object.entries(subConfig.subcategories)
                            .sort(([,a], [,b]) => a.subcategoryOrder - b.subcategoryOrder)
                            .map(([nestedKey, nestedConfig]) => ({
                                id: nestedKey,
                                name: nestedConfig[lang] || nestedConfig.ar,
                                children: [{ id: nestedConfig.nodeId, name: '0', isButton: true }]
                            }));
                        
                        return {
                            id: subKey,
                            name: subConfig[lang] || subConfig.ar,
                            children: [
                                { id: subConfig.nodeId, name: '0', isButton: true },
                                ...nestedSubcategories
                            ]
                        };
                    } else {
                        return {
                            id: subKey,
                            name: subConfig[lang] || subConfig.ar,
                            children: [{ id: subConfig.nodeId, name: '0', isButton: true }]
                        };
                    }
                });
            
            subcategoryData[key] = {
                id: `${key}-drilled`,
                name: categoryConfig[lang] || categoryConfig.ar,
                children: subcategories
            };
        }
    });
    
    return subcategoryData;
}

// Initialize on load
loadCategoryConfig();

// Export the config and helper functions
window.CategoryConfig = {
    loadCategoryConfig,
    generateCategoryMappings,
    generateCategoryPaths,
    generateCategoryNames,
    generateParentMap,
    generateMainTreeData,
    generateSubcategoryData,
    // Legacy accessor for backwards compatibility
    get CATEGORY_CONFIG() {
        return CATEGORY_CONFIG;
    }
};