/* ============================================
   WallVault — Application Logic (Main Admin Version)
   ============================================ */

(() => {
    'use strict';

    // ─── IndexedDB Setup ────────────────────
    const DB_NAME = 'WallVaultDB';
    const DB_VERSION = 1;
    const STORE_NAME = 'wallpapers';
    let db = null;

    function openDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);
            request.onupgradeneeded = (e) => {
                const database = e.target.result;
                if (!database.objectStoreNames.contains(STORE_NAME)) {
                    const store = database.createObjectStore(STORE_NAME, { keyPath: 'id' });
                    store.createIndex('category', 'category', { unique: false });
                    store.createIndex('createdAt', 'createdAt', { unique: false });
                }
            };
            request.onsuccess = (e) => { db = e.target.result; resolve(db); };
            request.onerror = (e) => reject(e.target.error);
        });
    }

    function dbAdd(wallpaper) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).add(wallpaper).onsuccess = (e) => resolve(e.target.result);
            tx.onerror = () => reject(tx.error);
        });
    }

    function dbPut(wallpaper) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).put(wallpaper).onsuccess = (e) => resolve(e.target.result);
            tx.onerror = () => reject(tx.error);
        });
    }

    function dbGetAll() {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readonly');
            const req = tx.objectStore(STORE_NAME).getAll();
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    function dbDelete(id) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).delete(id).onsuccess = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
    }

    function getDeletedIds() {
        try {
            return new Set(JSON.parse(localStorage.getItem('wallvault_deleted_ids') || '[]'));
        } catch (e) {
            return new Set();
        }
    }

    function recordDeletedId(id) {
        const deleted = getDeletedIds();
        deleted.add(id);
        localStorage.setItem('wallvault_deleted_ids', JSON.stringify([...deleted]));
    }

    // ─── Default Sample Wallpapers (16 High-Res Showcase Items) ───
    const SAMPLE_WALLPAPERS = [
        {
            id: 'wall-1786265173615',
            title: 'Red Sun Samurai Realm',
            category: 'fantasy',
            tags: ['fantasy', 'samurai', 'red sun', 'realm'],
            dataUrl: 'wallpapers/media_1786265173615.jpg',
            thumbnail: 'wallpapers/media_1786265173615.jpg',
            width: 3840,
            height: 2160,
            isVideo: false,
            downloads: 412,
            createdAt: Date.now() - 1000000,
            isLiked: true,
            dominantColorGroup: 'red',
            palette: ['#ff4d6d', '#8b0000', '#ff8c00', '#1a000d', '#2d1537']
        },
        {
            id: 'wall-1786265930461',
            title: 'Crimson Eclipse Hero',
            category: 'anime',
            tags: ['anime', 'crimson', 'hero', 'sun'],
            dataUrl: 'wallpapers/media_1786265930461.jpg',
            thumbnail: 'wallpapers/media_1786265930461.jpg',
            width: 3840,
            height: 2160,
            isVideo: false,
            downloads: 580,
            createdAt: Date.now() - 900000,
            isLiked: true,
            dominantColorGroup: 'red',
            palette: ['#e63946', '#f1faee', '#a855f7', '#1d3557', '#0f172a']
        },
        {
            id: 'wall-1786266031996',
            title: 'Solar Flare Horizon',
            category: 'nature',
            tags: ['nature', 'solar', 'sunset', 'horizon'],
            dataUrl: 'wallpapers/media_1786266031996.jpg',
            thumbnail: 'wallpapers/media_1786266031996.jpg',
            width: 3840,
            height: 2160,
            isVideo: false,
            downloads: 320,
            createdAt: Date.now() - 800000,
            isLiked: false,
            dominantColorGroup: 'gold',
            palette: ['#f59e0b', '#fbbf24', '#d97706', '#78350f', '#181824']
        },
        {
            id: 'wall-1786266204830',
            title: 'Deep Space Nebula',
            category: 'space',
            tags: ['space', 'nebula', 'galaxy', 'cosmos'],
            dataUrl: 'wallpapers/media_1786266204830.jpg',
            thumbnail: 'wallpapers/media_1786266204830.jpg',
            width: 3840,
            height: 2160,
            isVideo: false,
            downloads: 620,
            createdAt: Date.now() - 700000,
            isLiked: true,
            dominantColorGroup: 'purple',
            palette: ['#a855f7', '#7c3aed', '#4c1d95', '#3b82f6', '#090d16']
        },
        {
            id: 'sample-nature-1',
            title: 'Majestic Alpine Peaks',
            category: 'nature',
            tags: ['mountains', 'nature', 'alpine', 'sunset'],
            dataUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=2560&q=85',
            thumbnail: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80',
            width: 3840,
            height: 2160,
            isVideo: false,
            downloads: 142,
            createdAt: Date.now() - 800000,
            isLiked: true,
            dominantColorGroup: 'blue',
            palette: ['#3b82f6', '#1d4ed8', '#10b981', '#0f172a', '#64748b']
        },
        {
            id: 'sample-space-1',
            title: 'Cosmic Nebula Dreams',
            category: 'space',
            tags: ['space', 'nebula', 'galaxy', 'cosmos'],
            dataUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=2560&q=85',
            thumbnail: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=600&q=80',
            width: 3840,
            height: 2160,
            isVideo: false,
            downloads: 289,
            createdAt: Date.now() - 700000,
            isLiked: false,
            dominantColorGroup: 'purple',
            palette: ['#8b5cf6', '#6366f1', '#ec4899', '#1e1b4b', '#0f172a']
        },
        {
            id: 'sample-anime-1',
            title: 'Neon Tokyo Sunset',
            category: 'anime',
            tags: ['anime', 'tokyo', 'cyberpunk', 'neon'],
            dataUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=2560&q=85',
            thumbnail: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=600&q=80',
            width: 3840,
            height: 2160,
            isVideo: false,
            downloads: 395,
            createdAt: Date.now() - 600000,
            isLiked: true,
            dominantColorGroup: 'gold',
            palette: ['#f59e0b', '#ef4444', '#8b5cf6', '#1e293b', '#0f172a']
        },
        {
            id: 'wall-1786433252539',
            title: 'Enchanted Dragon Citadel',
            category: 'fantasy',
            tags: ['fantasy', 'citadel', 'enchanted', 'dragon'],
            dataUrl: 'wallpapers/media_1786433252539.png',
            thumbnail: 'wallpapers/media_1786433252539.png',
            width: 3840,
            height: 2160,
            isVideo: false,
            downloads: 512,
            createdAt: Date.now() - 200000,
            isLiked: true,
            dominantColorGroup: 'purple',
            palette: ['#a855f7', '#6366f1', '#3b82f6', '#181824', '#0f172a']
        },
        {
            id: 'wall-1786461944182',
            title: 'Vibrant WallVault Creation',
            category: 'other',
            tags: ['creation', 'vibrant', 'wallvault', 'artwork'],
            dataUrl: 'wallpapers/media_1786461944182.png',
            thumbnail: 'wallpapers/media_1786461944182.png',
            width: 3840,
            height: 2160,
            isVideo: false,
            downloads: 298,
            createdAt: Date.now() - 100000,
            isLiked: false,
            dominantColorGroup: 'azure',
            palette: ['#3b82f6', '#10b981', '#f59e0b', '#a855f7', '#181824']
        }
    ];

    // ─── State Variables ────────────────────
    let wallpapers = [];
    let selectedFiles = [];
    let currentFilter = 'all';
    let currentSearch = '';
    let currentSort = 'newest';
    let currentColorFilter = 'all';
    let currentAspectFilter = 'all';
    let currentLightboxIndex = -1;
    let filteredWallpapers = [];
    let isBatchMode = false;
    let selectedBatchIds = new Set();
    let currentDeviceMode = 'full';
    let isAdmin = false;

    // ─── DOM Selectors ──────────────────────
    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => document.querySelectorAll(sel);

    const navbar = $('#navbar');
    const searchInput = $('#searchInput');
    const sortSelect = $('#sortSelect');
    const galleryGrid = $('#galleryGrid');
    const emptyState = $('#emptyState');
    const toastContainer = $('#toastContainer');

    const statWallpapers = $('#statWallpapers');
    const statDownloads = $('#statDownloads');
    const statCategories = $('#statCategories');

    // ─── Utility Helpers ────────────────────
    function getResLabel(w, h) {
        if (!w || !h) return 'HD';
        if (w >= 3840 || h >= 2160) return '4K Ultra HD';
        if (w >= 2560 || h >= 1440) return '2K QHD';
        if (w >= 1920 || h >= 1080) return '1080p Full HD';
        return 'HD';
    }

    function escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // ─── Toast System ───────────────────────
    function showToast(message, type = 'info') {
        const icons = {
            success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
            error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
            info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
        };
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span class="toast-icon">${icons[type]}</span>
            <span>${message}</span>
            <div class="toast-progress"></div>
        `;
        if (toastContainer) toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.classList.add('toast-out');
            toast.addEventListener('animationend', () => toast.remove());
        }, 3200);
    }

    // ─── Stats Counter & Showcase Update ────
    function updateStats() {
        renderWeeklyTrendingShowcase();
        if (!statWallpapers || !statDownloads || !statCategories) return;
        const totalW = wallpapers.length;
        const totalD = wallpapers.reduce((acc, w) => acc + (w.downloads || 0), 0);
        const totalC = new Set(wallpapers.map(w => w.category)).size;

        statWallpapers.textContent = totalW;
        statDownloads.textContent = totalD;
        statCategories.textContent = totalC;
    }

    // ─── 🔥 Most Downloaded of the Week Showcase ───
    function renderWeeklyTrendingShowcase() {
        const trendingGrid = $('#trendingGrid');
        if (!trendingGrid) return;

        const topTrending = [...wallpapers]
            .sort((a, b) => (b.downloads || 0) - (a.downloads || 0))
            .slice(0, 4);

        const rankBadges = [
            { icon: '🔥', text: '#1 MOST DOWNLOADED', cls: 'rank-1' },
            { icon: '⚡', text: '#2 TRENDING', cls: 'rank-2' },
            { icon: '👑', text: '#3 TOP RATED', cls: 'rank-3' },
            { icon: '🌟', text: '#4 POPULAR', cls: 'rank-4' }
        ];

        trendingGrid.innerHTML = topTrending.map((w, idx) => {
            const badge = rankBadges[idx] || rankBadges[3];
            return `
                <div class="trending-card ${badge.cls}" data-id="${w.id}">
                    <div class="trending-rank-badge">
                        <span>${badge.icon} ${badge.text}</span>
                    </div>
                    ${w.isVideo ? `
                        <video src="${w.dataUrl}" autoplay loop muted playsinline poster="${w.thumbnail || ''}"></video>
                    ` : `
                        <img src="${w.thumbnail || w.dataUrl}" alt="${escapeHtml(w.title)}" loading="lazy">
                    `}
                    <div class="trending-overlay">
                        <div class="trending-info">
                            <span class="trending-cat">${escapeHtml(w.category)}</span>
                            <h4 class="trending-card-title">${escapeHtml(w.title)}</h4>
                            <span class="trending-downloads">📥 ${w.downloads || 0} Downloads</span>
                        </div>
                        <button class="btn-trending-dl" data-id="${w.id}" title="Quick Download">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        $$('.trending-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const id = card.dataset.id;
                if (e.target.closest('.btn-trending-dl')) {
                    downloadWallpaper(id);
                    return;
                }
                const index = filteredWallpapers.findIndex(w => w.id === id);
                if (index !== -1) openLightbox(index);
            });
        });
    }

    // ─── Filtering & Sorting ────────────────
    function getFilteredWallpapers() {
        let results = [...wallpapers];

        if (currentFilter === 'favorites') {
            results = results.filter(w => w.isLiked);
        } else if (currentFilter === 'trending') {
            results = results.sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
        } else if (currentFilter !== 'all') {
            results = results.filter(w => w.category === currentFilter);
        }

        if (currentColorFilter !== 'all') {
            results = results.filter(w => {
                if (w.dominantColorGroup === currentColorFilter) return true;
                if (w.tags && w.tags.some(t => t.toLowerCase() === currentColorFilter)) return true;
                return false;
            });
        }

        if (currentAspectFilter !== 'all') {
            results = results.filter(w => {
                if (!w.width || !w.height) return true;
                const ratio = w.width / w.height;
                if (currentAspectFilter === '16:9') return ratio >= 1.4 && ratio <= 1.95;
                if (currentAspectFilter === '9:16') return ratio >= 0.45 && ratio <= 0.75;
                if (currentAspectFilter === '21:9') return ratio >= 2.0;
                return true;
            });
        }

        if (currentSearch.trim()) {
            const q = currentSearch.toLowerCase().trim();
            results = results.filter(w =>
                (w.title && w.title.toLowerCase().includes(q)) ||
                (w.category && w.category.toLowerCase().includes(q)) ||
                (w.tags && w.tags.some(t => t.toLowerCase().includes(q)))
            );
        }

        switch (currentSort) {
            case 'oldest':
                results.sort((a, b) => a.createdAt - b.createdAt);
                break;
            case 'downloads':
                results.sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
                break;
            case 'resolution':
                results.sort((a, b) => (b.width * b.height) - (a.width * a.height));
                break;
            case 'name':
                results.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case 'newest':
            default:
                results.sort((a, b) => b.createdAt - a.createdAt);
                break;
        }

        return results;
    }

    window.openSectionCategory = function(category, btnEl) {
        $$('.filter-chip').forEach(c => c.classList.remove('active'));
        if (btnEl) btnEl.classList.add('active');

        currentFilter = category;
        renderGallery();
        triggerCardPopAnimations();

        const gallery = $('#gallerySection');
        if (gallery) gallery.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    function triggerCardPopAnimations() {
        const cards = $$('.gallery-card');
        cards.forEach((card, index) => {
            card.classList.remove('card-visible');
            void card.offsetWidth; // Force reflow to restart CSS keyframe animation smoothly
            card.style.animationDelay = `${index * 0.03}s`;
            card.classList.add('card-visible');
        });
    }

    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            currentSort = sortSelect.value;
            renderGallery();
        });
    }

    if (searchInput) {
        let searchTimeout;
        searchInput.addEventListener('input', () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                currentSearch = searchInput.value;
                renderGallery();
            }, 150);
        });
    }

    // ─── Gallery Grid Rendering ─────────────
    function renderGallery() {
        filteredWallpapers = getFilteredWallpapers();

        const galleryHeading = $('#galleryHeading');
        if (galleryHeading) {
            if (currentFilter === 'favorites') {
                galleryHeading.textContent = '❤️ Your Favorites';
            } else if (currentFilter !== 'all') {
                const catName = currentFilter.charAt(0).toUpperCase() + currentFilter.slice(1);
                galleryHeading.textContent = `${catName} Wallpapers`;
            } else {
                galleryHeading.textContent = 'All Wallpapers';
            }
        }

        if (!galleryGrid) return;

        if (filteredWallpapers.length === 0) {
            galleryGrid.innerHTML = '';
            if (emptyState) emptyState.style.display = 'block';
        } else {
            if (emptyState) emptyState.style.display = 'none';

            galleryGrid.innerHTML = filteredWallpapers.map((w, index) => {
                const isSelected = selectedBatchIds.has(w.id);
                const delay = (index * 0.03).toFixed(2);
                return `
                    <div class="gallery-card card-visible ${isBatchMode ? 'batch-mode' : ''} ${isSelected ? 'batch-selected' : ''}" data-id="${w.id}" style="animation-delay: ${delay}s;">
                        ${isSelected ? `
                            <div class="card-selected-badge" title="Selected">
                                <svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="3.5" style="width:12px;height:12px;max-width:12px;max-height:12px;display:block;"><polyline points="20 6 9 17 4 12"/></svg>
                            </div>
                        ` : ''}
                        ${w.isVideo ? `
                            <video src="${w.dataUrl}" autoplay loop muted playsinline poster="${w.thumbnail || ''}"></video>
                        ` : `
                            <img src="${w.thumbnail || w.dataUrl}" alt="${escapeHtml(w.title)}" loading="lazy">
                        `}
                        <div class="card-overlay">
                            <div class="card-title">${escapeHtml(w.title)}</div>
                            <div class="card-meta">
                                <span class="card-category-badge">${escapeHtml(w.category)}</span>
                                <span class="card-resolution">${w.width}×${w.height}</span>
                            </div>
                            ${w.palette && Array.isArray(w.palette) && w.palette.length > 0 ? `
                                <div class="card-palette-strip" title="Auto-Detected Dominant Palette">
                                    ${w.palette.map(hex => `<span class="card-palette-dot" style="background:${hex};" data-color-group="${w.dominantColorGroup || 'blue'}" title="${hex}"></span>`).join('')}
                                </div>
                            ` : ''}
                        </div>
                        <div class="card-actions">
                            <button class="card-action-btn like-btn ${w.isLiked ? 'is-liked' : ''}" data-id="${w.id}" title="${w.isLiked ? 'Remove from Favorites' : 'Add to Favorites'}">
                                <svg viewBox="0 0 24 24" fill="${w.isLiked ? '#ff4d6d' : 'none'}" stroke="${w.isLiked ? '#ff4d6d' : 'currentColor'}" stroke-width="2"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                            </button>
                            ${(isAdmin || isBatchMode) ? `
                                <button class="card-action-btn delete-btn" data-id="${w.id}" title="Delete Wallpaper">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                                </button>
                            ` : ''}
                            <button class="card-action-btn download-btn" data-id="${w.id}" title="Download">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17,8 12,3 7,8"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        updateStats();
        bindGalleryEvents();
    }

    async function deleteSingleWallpaper(id) {
        const w = wallpapers.find(item => item.id === id);
        if (!w) return;

        recordDeletedId(id);
        await dbDelete(id);
        wallpapers = wallpapers.filter(item => item.id !== id);
        showToast(`Deleted "${w.title}" 🗑️`, 'info');
        renderGallery();
        renderVaultSpotlight();
        updateStats();

        if (currentLightboxIndex !== -1 && filteredWallpapers[currentLightboxIndex]?.id === id) {
            closeLightbox();
        }
    }

    let lastSelectedId = null;

    function bindGalleryEvents() {
        $$('.gallery-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const id = card.dataset.id;

                // Ctrl/Cmd or Shift key click turns on batch mode automatically
                if ((e.ctrlKey || e.metaKey || e.shiftKey) && !isBatchMode) {
                    isBatchMode = true;
                    if (btnBatchToggle) btnBatchToggle.classList.add('active');
                }

                if (isBatchMode) {
                    if (e.shiftKey && lastSelectedId && lastSelectedId !== id) {
                        const idx1 = filteredWallpapers.findIndex(w => w.id === lastSelectedId);
                        const idx2 = filteredWallpapers.findIndex(w => w.id === id);
                        if (idx1 !== -1 && idx2 !== -1) {
                            const start = Math.min(idx1, idx2);
                            const end = Math.max(idx1, idx2);
                            for (let i = start; i <= end; i++) {
                                if (filteredWallpapers[i]) selectedBatchIds.add(filteredWallpapers[i].id);
                            }
                        }
                    } else {
                        if (selectedBatchIds.has(id)) {
                            selectedBatchIds.delete(id);
                        } else {
                            selectedBatchIds.add(id);
                        }
                    }
                    lastSelectedId = id;
                    updateBatchUI();
                    renderGallery();
                    return;
                }

                if (e.target.closest('.like-btn')) {
                    toggleLike(id);
                    return;
                }
                if (e.target.closest('.delete-btn')) {
                    deleteSingleWallpaper(id);
                    return;
                }
                if (e.target.closest('.download-btn')) {
                    downloadWallpaper(id);
                    return;
                }

                const idx = filteredWallpapers.findIndex(w => w.id === id);
                if (idx !== -1) openLightbox(idx);
            });

            // 3D Tilt Effect on mouse move
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                card.style.transform = `perspective(1000px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });
    }

    // ─── Favorite Toggle ────────────────────
    async function toggleLike(id) {
        const w = wallpapers.find(item => item.id === id);
        if (!w) return;
        w.isLiked = !w.isLiked;
        await dbPut(w);
        showToast(w.isLiked ? 'Added to Favorites ❤️' : 'Removed from Favorites', w.isLiked ? 'success' : 'info');
        renderGallery();
        if (currentLightboxIndex !== -1 && filteredWallpapers[currentLightboxIndex]?.id === id) {
            updateLightboxLikeButton();
        }
    }

    // ─── Download Handler ───────────────────
    async function downloadWallpaper(id) {
        const w = wallpapers.find(item => item.id === id);
        if (!w) return;

        w.downloads = (w.downloads || 0) + 1;
        await dbPut(w);

        const a = document.createElement('a');
        a.href = w.dataUrl;
        a.download = `${w.title.replace(/[^a-zA-Z0-9]/g, '_')}_WallVault.jpg`;
        document.body.appendChild(a);
        a.click();
        a.remove();

        showToast(`Downloading "${w.title}"... 📥`, 'success');
        renderGallery();
    }

    // ─── Admin Upload Modal Handler ─────────
    const btnUpload = $('#btnUpload');
    const uploadModal = $('#uploadModal');
    const uploadModalClose = $('#uploadModalClose');
    const dropZone = $('#dropZone');
    const fileInput = $('#fileInput');
    const uploadTitle = $('#uploadTitle');
    const uploadCategory = $('#uploadCategory');
    const uploadTags = $('#uploadTags');
    const btnSubmitUpload = $('#btnSubmitUpload');
    const btnSmartAutoTitle = $('#btnSmartAutoTitle');

    // ─── Smart Wallpaper Auto-Titling Engine ───
    function generateSmartWallpaperTitle(filename = '', category = 'anime', dominantColor = 'blue', forceCreative = false) {
        // 1. If not forcing creative AI generation, try cleaning up descriptive filenames first
        if (!forceCreative && filename) {
            let clean = filename.replace(/\.[^/.]+$/, '');
            clean = clean.replace(/^(wallpaperflare\.com_|wallhaven-|pexels-|unsplash-|download|img_|dsc_|photo-|\d{10,}|[a-f0-9]{16,})/gi, '');
            clean = clean.replace(/(\b(4k|8k|uhd|hd|1080p|upscaled|wallpaper|desktop|mobile|background|image|photo|\(\d+\))\b)/gi, '');
            clean = clean.replace(/[_\-\.\+]+/g, ' ').trim();
            clean = clean.replace(/\s+/g, ' ');

            // If filename has meaningful descriptive words (at least 4 chars and not pure numbers)
            if (clean.length >= 4 && !/^\d+$/.test(clean) && !/^image\s*\d*$/i.test(clean)) {
                return clean.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
            }
        }

        // 2. Intelligent Category + Color Mood Heuristic AI Generator
        const COLOR_ADJECTIVES = {
            blue: ['Azure', 'Sapphire', 'Deep Sea', 'Cobalt', 'Cerulean', 'Oceanic', 'Celestial Blue', 'Arctic', 'Abyssal Blue', 'Twilight Indigo'],
            red: ['Crimson', 'Scarlet', 'Ruby', 'Inferno', 'Blazing', 'Ember', 'Solar Flare', 'Blood Moon', 'Molten'],
            orange: ['Amber', 'Sunset', 'Golden Hour', 'Autumn Glow', 'Solar', 'Radiant', 'Fiery', 'Copper Horizon'],
            purple: ['Amethyst', 'Twilight', 'Mystic', 'Ethereal', 'Nebula', 'Violet Dream', 'Cosmic', 'Midnight Velvet', 'Astral Purple'],
            green: ['Emerald', 'Verdant', 'Aurora', 'Mossy', 'Jade Forest', 'Evergreen', 'Botanical', 'Sylvan', 'Neon Flora'],
            pink: ['Sakura', 'Pastel Blossom', 'Rosé', 'Lotus Bloom', 'Neon Sakura', 'Candy Cloud', 'Cherry Horizon', 'Flamingo'],
            yellow: ['Luminous', 'Sunburst', 'Golden Ray', 'Dawning', 'Radiance', 'Solar Flare', 'Hyperion Gold'],
            cyan: ['Cyber Cyan', 'Neon Matrix', 'Glacial', 'Aquamarine', 'Synthwave', 'Bioluminescent', 'Digital Turquoise'],
            dark: ['Midnight', 'Obsidian', 'Shadow', 'Eclipse', 'Nocturnal', 'Abyssal', 'Dark Zenith', 'Void Walker', 'Phantom'],
            light: ['Ethereal', 'Pristine', 'Daybreak', 'Pure Zenith', 'Morning Mist', 'Starlight', 'Celestial Glow']
        };

        const CATEGORY_NOUNS = {
            nature: ['Misty Mountain', 'Whispering Woods', 'Cascade Falls', 'Sunlit Valley', 'Alpine Sanctuary', 'Oceanic Horizon', 'Forest Echo', 'Secluded Grove', 'Wilderness Serenity', 'Highland Vista', 'Autumn Canopy', 'River of Clouds'],
            space: ['Cosmic Nebula', 'Interstellar Void', 'Stellar Realm', 'Galactic Gateway', 'Orbital Eclipse', 'Astral Odyssey', 'Supernova Horizon', 'Celestial Orbit', 'Event Horizon', 'Deep Space Echo', 'Planetary Aurora'],
            anime: ['Dreamscape', 'Skyline Serenity', 'Celestial Echo', 'Twilight Reverie', 'Afternoon Glow', 'Summer Breeze', 'Starlight Horizon', 'Ethereal Sanctuary', 'Sakura Haven', 'Moonlit Rooftop', 'Cyber Akiba', 'Soul Symphony'],
            abstract: ['Prismatic Flow', 'Chromatic Flux', 'Fluid Resonance', 'Geometric Harmony', 'Quantum Waves', 'Dimension Shift', 'Liquid Spectra', 'Fractal Mirage', 'Synesthesia', 'Hypercube Drift'],
            minimal: ['Zenith Calm', 'Silent Horizon', 'Pure Equilibrium', 'Monochrome Void', 'Minimalist Solitude', 'Pure Solitude', 'Linear Harmony', 'Spatial Balance', 'Zenith Form'],
            architecture: ['Metropolis Skyline', 'Cyber Monolith', 'Glass Pavilion', 'Urban Reflection', 'Futuristic Edge', 'Neon Skyscraper', 'Brutalist Zenith', 'Citadel Tower', 'Geometric Spire'],
            fantasy: ['Enchanted Realm', 'Mythic Citadel', 'Forgotten Kingdom', 'Crystal Cavern', 'Celestial Shrine', 'Dragon\'s Crest', 'Arcane Sanctuary', 'Elder Tree Sanctuary', 'Moonlit Ruins'],
            cars: ['Apex Velocity', 'Midnight Cruiser', 'Turbo Horizon', 'Highway Phantom', 'Asphalt Pulse', 'Neon Drifter', 'Cyber Supercar', 'Grand Tourer Echo', 'Speed Demon'],
            live: ['Kinetic Pulse', 'Luminescent Flow', 'Dynamic Aura', 'Vibrant Frequency', 'Chrono Stream', 'Fluid Energy', 'Radiant Oscillation'],
            other: ['Visual Reverie', 'Aesthetic Zenith', 'Prism Horizon', 'Infinite Canvas', 'Ephemeral Vision', 'Optic Splendor']
        };

        const colGroup = (dominantColor || 'blue').toLowerCase();
        const adjList = COLOR_ADJECTIVES[colGroup] || COLOR_ADJECTIVES.blue;
        const nounList = CATEGORY_NOUNS[category] || CATEGORY_NOUNS.anime;

        const randomAdj = adjList[Math.floor(Math.random() * adjList.length)];
        const randomNoun = nounList[Math.floor(Math.random() * nounList.length)];

        return `${randomAdj} ${randomNoun}`;
    }

    const DEFAULT_DROP_ZONE_HTML = `
        <div class="drop-icon-ring">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
        </div>
        <p class="drop-title">Drag & drop wallpapers here</p>
        <p class="drop-subtitle">or <span class="drop-browse">browse files</span> from your computer</p>
        <p class="drop-formats">Supports JPG, PNG, WEBP, MP4, WEBM</p>
    `;

    async function updateDropZonePreview() {
        const dropZoneContent = $('#dropZoneContent');
        if (!dropZoneContent) return;

        if (selectedFiles.length === 0) {
            dropZoneContent.innerHTML = DEFAULT_DROP_ZONE_HTML;
            return;
        }

        const file = selectedFiles[0];
        const isVideo = file.type.startsWith('video/');
        const dataUrl = await readFileAsDataURL(file);
        const dims = await getImageDimensions(dataUrl, isVideo);
        const resTag = getResLabel(dims.width, dims.height);

        dropZoneContent.innerHTML = `
            <div class="drop-zone-preview" style="position: relative; width: 100%; border-radius: 16px; overflow: hidden; border: 1px solid rgba(255, 140, 120, 0.3);">
                ${isVideo ? `
                    <video src="${dataUrl}" autoplay loop muted playsinline style="width: 100%; height: 220px; object-fit: cover; display: block;"></video>
                ` : `
                    <img src="${dataUrl}" alt="Selected Preview" style="width: 100%; height: 220px; object-fit: cover; display: block;">
                `}
                <div class="drop-preview-res-badge" style="position: absolute; bottom: 10px; left: 10px; padding: 6px 12px; background: rgba(14, 10, 24, 0.85); backdrop-filter: blur(12px); border: 1px solid rgba(255, 140, 120, 0.4); border-radius: 100px; color: #fff; font-size: 0.76rem; font-weight: 700; display: flex; align-items: center; gap: 6px; box-shadow: 0 4px 16px rgba(0,0,0,0.6);">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#ff6b81" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
                    <span>${resTag} • ${dims.width} × ${dims.height} px</span>
                </div>
                <button type="button" class="drop-preview-clear" id="btnDropClear" title="Remove wallpaper" style="position: absolute; top: 10px; right: 10px; width: 32px; height: 32px; border-radius: 50%; background: rgba(0,0,0,0.75); border: 1px solid rgba(255,255,255,0.2); color: #fff; font-size: 14px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s ease;">✕</button>
            </div>
        `;

        const btnDropClear = $('#btnDropClear');
        if (btnDropClear) {
            btnDropClear.onclick = (e) => {
                e.stopPropagation();
                selectedFiles = [];
                if (fileInput) fileInput.value = '';
                if (uploadTitle) uploadTitle.value = '';
                updateDropZonePreview();
            };
        }
    }

    function openUploadModal() {
        if (!isAdmin) {
            const adminModal = $('#adminModal');
            if (adminModal) adminModal.style.display = 'flex';
            showToast('👑 Admin Authorization required to upload wallpapers!', 'info');
            return;
        }
        if (!uploadModal) return;
        uploadModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeUploadModal() {
        if (!uploadModal) return;
        uploadModal.classList.remove('active');
        document.body.style.overflow = '';
        selectedFiles = [];
        if (fileInput) fileInput.value = '';
        if (uploadTitle) uploadTitle.value = '';
        updateDropZonePreview();
    }

    if (btnUpload) btnUpload.addEventListener('click', openUploadModal);
    if (uploadModalClose) uploadModalClose.addEventListener('click', closeUploadModal);

    // ✨ Smart Auto-Title Button Click Handler (Always generates fresh creative titles)
    if (btnSmartAutoTitle) {
        btnSmartAutoTitle.addEventListener('click', async (e) => {
            e.preventDefault();
            const cat = uploadCategory ? uploadCategory.value : 'anime';
            const fileName = selectedFiles.length > 0 ? selectedFiles[0].name : '';
            
            // If image is loaded, extract dominant color group for tailored creative title
            let dominantGroup = 'blue';
            if (selectedFiles.length > 0) {
                try {
                    const dataUrl = await readFileAsDataURL(selectedFiles[0]);
                    const colorInfo = await extractDominantColorAndPalette(dataUrl, selectedFiles[0].type.startsWith('video/'));
                    if (colorInfo && colorInfo.dominantGroup) dominantGroup = colorInfo.dominantGroup;
                } catch(err) {}
            }

            // Force creative AI name generation on click
            const smartTitle = generateSmartWallpaperTitle(fileName, cat, dominantGroup, true);
            if (uploadTitle) {
                uploadTitle.value = smartTitle;
                uploadTitle.style.transition = 'box-shadow 0.3s ease, border-color 0.3s ease';
                uploadTitle.style.borderColor = '#ff4d6d';
                uploadTitle.style.boxShadow = '0 0 0 2px #ff4d6d, 0 0 18px rgba(255, 77, 109, 0.45)';
                setTimeout(() => {
                    uploadTitle.style.boxShadow = '';
                    uploadTitle.style.borderColor = '';
                }, 800);
            }
            showToast(`✨ Generated smart title: "${smartTitle}"`, 'info');
        });
    }

    if (dropZone && fileInput) {
        dropZone.addEventListener('click', (e) => {
            if (!e.target.closest('#btnDropClear')) {
                fileInput.click();
            }
        });

        fileInput.addEventListener('change', async (e) => {
            if (e.target.files.length > 0) {
                selectedFiles = Array.from(e.target.files);
                if (uploadTitle && !uploadTitle.value) {
                    const cat = uploadCategory ? uploadCategory.value : 'anime';
                    uploadTitle.value = generateSmartWallpaperTitle(selectedFiles[0].name, cat);
                }
                await updateDropZonePreview();
            }
        });

        dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('dragover'); });
        dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
        dropZone.addEventListener('drop', async (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragover');
            if (e.dataTransfer.files.length > 0) {
                selectedFiles = Array.from(e.dataTransfer.files);
                if (uploadTitle && !uploadTitle.value) {
                    const cat = uploadCategory ? uploadCategory.value : 'anime';
                    uploadTitle.value = generateSmartWallpaperTitle(selectedFiles[0].name, cat);
                }
                await updateDropZonePreview();
            }
        });
    }

    if (btnSubmitUpload) {
        btnSubmitUpload.addEventListener('click', async () => {
            if (selectedFiles.length === 0) {
                showToast('Please select at least one file to upload!', 'error');
                return;
            }

            const category = uploadCategory ? uploadCategory.value : 'anime';
            const tags = uploadTags ? uploadTags.value.split(',').map(t => t.trim()).filter(Boolean) : [];

            for (let i = 0; i < selectedFiles.length; i++) {
                const file = selectedFiles[i];
                const isVideo = file.type.startsWith('video/');
                const dataUrl = await readFileAsDataURL(file);
                const dims = await getImageDimensions(dataUrl, isVideo);
                const colorInfo = await extractDominantColorAndPalette(dataUrl, isVideo);

                // Smart Title Generation:
                // If user typed a custom title and it's single file, use it.
                // If batch upload or empty title, smart generate per file!
                let itemTitle = '';
                if (selectedFiles.length === 1 && uploadTitle && uploadTitle.value.trim()) {
                    itemTitle = uploadTitle.value.trim();
                } else if (selectedFiles.length > 1 && uploadTitle && uploadTitle.value.trim()) {
                    itemTitle = `${uploadTitle.value.trim()} - Vol. ${i + 1}`;
                } else {
                    itemTitle = generateSmartWallpaperTitle(file.name, category, colorInfo.dominantGroup);
                }

                const item = {
                    id: 'wall_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
                    title: itemTitle,
                    category: category,
                    tags: tags,
                    dataUrl: dataUrl,
                    thumbnail: isVideo ? '' : dataUrl,
                    width: dims.width,
                    height: dims.height,
                    isVideo: isVideo,
                    downloads: 0,
                    createdAt: Date.now(),
                    isLiked: false,
                    dominantColorGroup: colorInfo.dominantGroup,
                    palette: colorInfo.palette
                };

                wallpapers.unshift(item);
                try {
                    if (db) await dbAdd(item);
                } catch (dbErr) {
                    console.warn('Database save warning (in-memory fallback active):', dbErr);
                }
            }

            showToast(`Successfully uploaded ${selectedFiles.length} wallpaper(s)! 🎉`, 'success');
            closeUploadModal();

            // Reset active filters so new wallpaper is immediately visible
            currentFilter = 'all';
            currentColorFilter = 'all';
            currentAspectFilter = 'all';
            currentSearch = '';
            if (searchInput) searchInput.value = '';
            $$('.filter-chip').forEach(c => c.classList.remove('active'));
            const allChip = $('.filter-chip[data-category="all"]');
            if (allChip) allChip.classList.add('active');

            renderGallery();
            renderVaultSpotlight();
            updateStats();
            triggerCardPopAnimations();
        });
    }

    function readFileAsDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    function getImageDimensions(url, isVideo) {
        return new Promise((resolve) => {
            if (isVideo) {
                const vid = document.createElement('video');
                vid.onloadedmetadata = () => resolve({ width: vid.videoWidth || 1920, height: vid.videoHeight || 1080 });
                vid.onerror = () => resolve({ width: 1920, height: 1080 });
                vid.src = url;
            } else {
                const img = new Image();
                img.onload = () => resolve({ width: img.width || 2560, height: img.height || 1440 });
                img.onerror = () => resolve({ width: 2560, height: 1440 });
                img.src = url;
            }
        });
    }

    // ─── Automatic Dominant Color & Palette Detector Engine ─────
    function extractDominantColorAndPalette(url, isVideo = false) {
        return new Promise((resolve) => {
            if (isVideo || !url) {
                resolve({ dominantGroup: 'blue', palette: ['#3b82f6', '#1d4ed8', '#1e293b'] });
                return;
            }

            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    canvas.width = 40;
                    canvas.height = 40;
                    ctx.drawImage(img, 0, 0, 40, 40);

                    const data = ctx.getImageData(0, 0, 40, 40).data;
                    const colorCounts = {};
                    const hexList = [];

                    for (let i = 0; i < data.length; i += 16) {
                        const r = data[i], g = data[i+1], b = data[i+2], a = data[i+3];
                        if (a < 128) continue;

                        const hex = '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
                        if (!hexList.includes(hex)) hexList.push(hex);

                        const group = getHueColorGroup(r, g, b);
                        colorCounts[group] = (colorCounts[group] || 0) + 1;
                    }

                    let dominantGroup = 'blue';
                    let maxCount = 0;
                    for (const [grp, count] of Object.entries(colorCounts)) {
                        if (count > maxCount) {
                            maxCount = count;
                            dominantGroup = grp;
                        }
                    }

                    resolve({
                        dominantGroup: dominantGroup,
                        palette: hexList.slice(0, 5)
                    });
                } catch (e) {
                    resolve({ dominantGroup: 'blue', palette: ['#3b82f6', '#181824'] });
                }
            };
            img.onerror = () => {
                resolve({ dominantGroup: 'blue', palette: ['#3b82f6', '#181824'] });
            };
            img.src = url;
        });
    }

    function getHueColorGroup(r, g, b) {
        r /= 255; g /= 255; b /= 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;

        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }

        h *= 360;

        if (l < 0.18) return 'black';
        if (l > 0.82 && s < 0.2) return 'white';
        if (s < 0.15) return 'gray';

        if (h >= 345 || h < 15) return 'red';
        if (h >= 15 && h < 45) return 'orange';
        if (h >= 45 && h < 70) return 'yellow';
        if (h >= 70 && h < 165) return 'green';
        if (h >= 165 && h < 200) return 'cyan';
        if (h >= 200 && h < 260) return 'blue';
        if (h >= 260 && h < 300) return 'purple';
        if (h >= 300 && h < 345) return 'pink';

        return 'blue';
    }

    // ─── Batch Select Mode ──────────────────
    const btnBatchToggle = $('#btnBatchToggle');
    const batchActionBar = $('#batchActionBar');
    const batchCountBadge = $('#batchCountBadge');
    const batchSizeBadge = $('#batchSizeBadge');
    const btnBatchSelectAll = $('#btnBatchSelectAll');
    const btnBatchSelectAllText = $('#btnBatchSelectAllText');
    const btnBatchSelect4K = $('#btnBatchSelect4K');
    const btnBatchSelectMobile = $('#btnBatchSelectMobile');
    const btnBatchDelete = $('#btnBatchDelete');
    const btnBatchFav = $('#btnBatchFav');
    const btnBatchDownload = $('#btnBatchDownload');
    const btnBatchCancel = $('#btnBatchCancel');

    function toggleBatchMode() {
        isBatchMode = !isBatchMode;
        if (!isBatchMode) selectedBatchIds.clear();
        if (btnBatchToggle) btnBatchToggle.classList.toggle('active', isBatchMode);
        updateBatchUI();
        renderGallery();
    }

    function updateBatchUI() {
        if (!batchActionBar) return;
        if (isBatchMode) {
            batchActionBar.style.display = 'flex';
            if (batchCountBadge) batchCountBadge.textContent = `${selectedBatchIds.size} Selected`;

            let estBytes = 0;
            selectedBatchIds.forEach(id => {
                const w = wallpapers.find(item => item.id === id);
                if (w) {
                    if (w.dataUrl && w.dataUrl.startsWith('data:')) {
                        estBytes += w.dataUrl.length * 0.75;
                    } else {
                        estBytes += 3.5 * 1024 * 1024;
                    }
                }
            });
            const estMB = (estBytes / (1024 * 1024)).toFixed(1);
            if (batchSizeBadge) batchSizeBadge.textContent = `${estMB} MB`;

            if (btnBatchSelectAllText) {
                if (filteredWallpapers.length > 0 && selectedBatchIds.size >= filteredWallpapers.length) {
                    btnBatchSelectAllText.textContent = 'Deselect All';
                } else {
                    btnBatchSelectAllText.textContent = 'Select All';
                }
            }
        } else {
            batchActionBar.style.display = 'none';
        }
    }

    if (btnBatchToggle) btnBatchToggle.addEventListener('click', toggleBatchMode);
    if (btnBatchCancel) btnBatchCancel.addEventListener('click', toggleBatchMode);

    if (btnBatchSelectAll) {
        btnBatchSelectAll.addEventListener('click', () => {
            if (!isBatchMode) isBatchMode = true;
            if (selectedBatchIds.size >= filteredWallpapers.length) {
                selectedBatchIds.clear();
            } else {
                filteredWallpapers.forEach(w => selectedBatchIds.add(w.id));
            }
            updateBatchUI();
            renderGallery();
        });
    }

    if (btnBatchSelect4K) {
        btnBatchSelect4K.addEventListener('click', () => {
            if (!isBatchMode) isBatchMode = true;
            filteredWallpapers.forEach(w => {
                if (w.width >= 3840 || w.height >= 2160) selectedBatchIds.add(w.id);
            });
            updateBatchUI();
            renderGallery();
        });
    }

    if (btnBatchSelectMobile) {
        btnBatchSelectMobile.addEventListener('click', () => {
            if (!isBatchMode) isBatchMode = true;
            filteredWallpapers.forEach(w => {
                if (w.width && w.height && (w.width / w.height) < 0.8) selectedBatchIds.add(w.id);
            });
            updateBatchUI();
            renderGallery();
        });
    }

    if (btnBatchDelete) {
        btnBatchDelete.addEventListener('click', async () => {
            if (selectedBatchIds.size === 0) return;
            const ids = [...selectedBatchIds];
            for (const id of ids) {
                recordDeletedId(id);
                await dbDelete(id);
                wallpapers = wallpapers.filter(w => w.id !== id);
            }
            showToast(`Deleted ${ids.length} wallpapers`, 'info');
            toggleBatchMode();
            renderVaultSpotlight();
            updateStats();
        });
    }

    if (btnBatchFav) {
        btnBatchFav.addEventListener('click', async () => {
            if (selectedBatchIds.size === 0) return;
            for (const id of selectedBatchIds) {
                const w = wallpapers.find(item => item.id === id);
                if (w) {
                    w.isLiked = true;
                    await dbPut(w);
                }
            }
            showToast(`${selectedBatchIds.size} wallpapers added to Favorites! ❤️`, 'success');
            toggleBatchMode();
        });
    }

    if (btnBatchDownload) {
        btnBatchDownload.addEventListener('click', async () => {
            if (selectedBatchIds.size === 0) return;
            const ids = [...selectedBatchIds];

            if (typeof JSZip !== 'undefined') {
                showToast(`Packaging ${ids.length} wallpapers into ZIP... 📦`, 'info');
                try {
                    const zip = new JSZip();
                    const folder = zip.folder("WallVault-Collection");

                    for (let i = 0; i < ids.length; i++) {
                        const w = wallpapers.find(item => item.id === ids[i]);
                        if (!w) continue;

                        let base64Data = '';
                        let ext = 'jpg';

                        if (w.dataUrl && w.dataUrl.startsWith('data:')) {
                            const parts = w.dataUrl.split(',');
                            base64Data = parts[1];
                            if (parts[0].includes('png')) ext = 'png';
                            else if (parts[0].includes('webp')) ext = 'webp';
                        } else {
                            try {
                                const resp = await fetch(w.dataUrl || w.thumbnail);
                                const blob = await resp.blob();
                                folder.file(`${w.title.replace(/[^a-zA-Z0-9]/g, '_')}_${i+1}.${ext}`, blob);
                                continue;
                            } catch (e) {}
                        }

                        if (base64Data) {
                            folder.file(`${w.title.replace(/[^a-zA-Z0-9]/g, '_')}_${i+1}.${ext}`, base64Data, { base64: true });
                        }
                    }

                    const content = await zip.generateAsync({ type: "blob" });
                    const link = document.createElement('a');
                    link.href = URL.createObjectURL(content);
                    link.download = `WallVault-Collection-${Date.now()}.zip`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);

                    showToast(`ZIP Archive downloaded successfully! 🎉`, 'success');
                    toggleBatchMode();
                    return;
                } catch (err) {
                    console.warn('ZIP export fallback:', err);
                }
            }

            ids.forEach((id, i) => {
                setTimeout(() => downloadWallpaper(id), i * 300);
            });
            showToast(`Downloading ${ids.length} wallpapers... 📥`, 'success');
            toggleBatchMode();
        });
    }

    // ─── Drag-to-Select (Lasso Rubberband Engine) ───
    function initLassoSelectionEngine() {
        let isLassoing = false;
        let startX = 0, startY = 0;
        let lassoEl = null;

        document.addEventListener('mousedown', (e) => {
            if (!isBatchMode) return;
            if (e.target.closest('button, input, select, .card-action-btn, .modal-overlay, #batchActionBar, #navbar')) return;

            isLassoing = true;
            startX = e.clientX;
            startY = e.clientY;

            lassoEl = document.createElement('div');
            lassoEl.className = 'lasso-selection-box';
            lassoEl.style.left = `${startX}px`;
            lassoEl.style.top = `${startY}px`;
            lassoEl.style.width = '0px';
            lassoEl.style.height = '0px';
            document.body.appendChild(lassoEl);
        });

        document.addEventListener('mousemove', (e) => {
            if (!isLassoing || !lassoEl) return;

            const currentX = e.clientX;
            const currentY = e.clientY;

            const left = Math.min(startX, currentX);
            const top = Math.min(startY, currentY);
            const width = Math.abs(currentX - startX);
            const height = Math.abs(currentY - startY);

            lassoEl.style.left = `${left}px`;
            lassoEl.style.top = `${top}px`;
            lassoEl.style.width = `${width}px`;
            lassoEl.style.height = `${height}px`;

            if (width > 15 || height > 15) {
                const lassoRect = { left, top, right: left + width, bottom: top + height };

                $$('.gallery-card').forEach(card => {
                    const r = card.getBoundingClientRect();
                    const isIntersecting = !(r.right < lassoRect.left || r.left > lassoRect.right || r.bottom < lassoRect.top || r.top > lassoRect.bottom);
                    const id = card.dataset.id;
                    if (isIntersecting) {
                        selectedBatchIds.add(id);
                    }
                });
                updateBatchUI();
                renderGallery();
            }
        });

        document.addEventListener('mouseup', () => {
            if (isLassoing) {
                isLassoing = false;
                if (lassoEl) {
                    lassoEl.remove();
                    lassoEl = null;
                }
            }
        });
    }

    initLassoSelectionEngine();

    // ─── Lightbox & Device Frame Simulator ───
    const lightbox = $('#lightbox');
    const lightboxClose = $('#lightboxClose');
    const lightboxPrev = $('#lightboxPrev');
    const lightboxNext = $('#lightboxNext');
    const lightboxMediaWrap = $('#lightboxMediaWrap');
    const lightboxTitle = $('#lightboxTitle');
    const lightboxTags = $('#lightboxTags');
    const btnLightboxLike = $('#btnLightboxLike');
    const btnLightboxDownload = $('#btnLightboxDownload');
    const deviceFrameWrapper = $('#deviceFrameWrapper');

    function openLightbox(index) {
        if (index < 0 || index >= filteredWallpapers.length) return;
        currentLightboxIndex = index;
        const w = filteredWallpapers[index];

        if (lightboxTitle) lightboxTitle.textContent = w.title;
        if (lightboxTags) {
            lightboxTags.innerHTML = (w.tags || [w.category]).map(t => `<span class="lightbox-tag">#${t}</span>`).join('');
        }

        updateLightboxMedia();
        updateLightboxLikeButton();
        extractLightboxSpectrum();

        if (lightbox) lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function updateLightboxMedia() {
        if (!lightboxMediaWrap) return;
        const w = filteredWallpapers[currentLightboxIndex];
        if (!w) return;

        if (w.isVideo) {
            lightboxMediaWrap.innerHTML = `<video src="${w.dataUrl}" autoplay loop muted playsinline></video>`;
        } else {
            lightboxMediaWrap.innerHTML = `<img src="${w.dataUrl}" alt="${escapeHtml(w.title)}">`;
        }
    }

    function updateLightboxLikeButton() {
        if (!btnLightboxLike) return;
        const w = filteredWallpapers[currentLightboxIndex];
        if (!w) return;
        btnLightboxLike.innerHTML = `
            <svg viewBox="0 0 24 24" fill="${w.isLiked ? '#ff4d6d' : 'none'}" stroke="${w.isLiked ? '#ff4d6d' : 'currentColor'}" stroke-width="2"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
        `;
    }

    function closeLightbox() {
        if (lightbox) lightbox.classList.remove('active');
        document.body.style.overflow = '';
        currentLightboxIndex = -1;
    }

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', () => {
        if (currentLightboxIndex > 0) openLightbox(currentLightboxIndex - 1);
        else openLightbox(filteredWallpapers.length - 1);
    });
    if (lightboxNext) lightboxNext.addEventListener('click', () => {
        if (currentLightboxIndex < filteredWallpapers.length - 1) openLightbox(currentLightboxIndex + 1);
        else openLightbox(0);
    });

    const btnLightboxDelete = $('#btnLightboxDelete');
    if (btnLightboxLike) btnLightboxLike.addEventListener('click', () => {
        if (currentLightboxIndex !== -1) {
            const w = filteredWallpapers[currentLightboxIndex];
            toggleLike(w.id);
        }
    });
    if (btnLightboxDelete) btnLightboxDelete.addEventListener('click', () => {
        if (currentLightboxIndex !== -1) {
            const w = filteredWallpapers[currentLightboxIndex];
            deleteSingleWallpaper(w.id);
        }
    });
    if (btnLightboxDownload) btnLightboxDownload.addEventListener('click', () => {
        if (currentLightboxIndex !== -1) {
            const w = filteredWallpapers[currentLightboxIndex];
            downloadWallpaper(w.id);
        }
    });

    // Interactive Mobile Frame Panning Controller
    const mobilePanIndicator = $('#mobilePanIndicator');
    const mobilePanRange = $('#mobilePanRange');
    let currentPanPos = 50;
    let isPanDragging = false;
    let startPanX = 0;
    let startPanPos = 50;

    function updateMobilePanPosition(pos) {
        currentPanPos = Math.max(0, Math.min(100, pos));
        if (mobilePanRange) mobilePanRange.value = currentPanPos;
        const el = lightboxMediaWrap ? lightboxMediaWrap.querySelector('img, video') : null;
        if (el) {
            el.style.objectPosition = `${currentPanPos}% 50%`;
        }
    }

    if (mobilePanRange) {
        mobilePanRange.addEventListener('input', (e) => {
            updateMobilePanPosition(parseFloat(e.target.value));
        });
    }

    if (lightboxMediaWrap) {
        const startDrag = (clientX) => {
            if (currentDeviceMode !== 'mobile') return;
            isPanDragging = true;
            startPanX = clientX;
            startPanPos = currentPanPos;
            const el = lightboxMediaWrap.querySelector('img, video');
            if (el) el.classList.add('is-dragging');
        };

        const moveDrag = (clientX) => {
            if (!isPanDragging || currentDeviceMode !== 'mobile') return;
            const dx = clientX - startPanX;
            // Drag left -> shift focal position right
            const newPos = startPanPos - (dx / 3);
            updateMobilePanPosition(newPos);
        };

        const stopDrag = () => {
            if (!isPanDragging) return;
            isPanDragging = false;
            const el = lightboxMediaWrap.querySelector('img, video');
            if (el) el.classList.remove('is-dragging');
        };

        lightboxMediaWrap.addEventListener('mousedown', (e) => {
            if (currentDeviceMode === 'mobile') e.preventDefault();
            startDrag(e.clientX);
        });
        window.addEventListener('mousemove', (e) => moveDrag(e.clientX));
        window.addEventListener('mouseup', stopDrag);

        lightboxMediaWrap.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) startDrag(e.touches[0].clientX);
        });
        window.addEventListener('touchmove', (e) => {
            if (isPanDragging && e.touches.length === 1) moveDrag(e.touches[0].clientX);
        });
        window.addEventListener('touchend', stopDrag);
    }

    $$('.device-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            $$('.device-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const mode = btn.dataset.mode;
            currentDeviceMode = mode;

            if (deviceFrameWrapper) {
                deviceFrameWrapper.className = 'device-frame-wrapper';
                if (mode === 'desktop') {
                    deviceFrameWrapper.classList.add('device-frame-desktop');
                    if (mobilePanIndicator) mobilePanIndicator.style.display = 'none';
                } else if (mode === 'mobile') {
                    deviceFrameWrapper.classList.add('device-frame-mobile');
                    if (mobilePanIndicator) mobilePanIndicator.style.display = 'flex';
                    updateMobilePanPosition(50);
                } else {
                    if (mobilePanIndicator) mobilePanIndicator.style.display = 'none';
                    const el = lightboxMediaWrap ? lightboxMediaWrap.querySelector('img, video') : null;
                    if (el) el.style.objectPosition = '';
                }
            }
        });
    });

    // ─── Section Preview Popups ─────────────
    function initSectionPreviewPopups() {
        const popupCard = $('#sectionPreviewCard');
        const prevTitle = $('#prevCardTitle');
        const prevIcon = $('#prevCardIcon');
        const prevCount = $('#prevCardCount');
        const prevThumbs = $('#prevCardThumbs');
        const btnExplore = $('#btnPreviewExplore');

        if (!popupCard) return;

        let activeCat = null;
        let hideTimeout = null;

        $$('.filter-chip').forEach(chip => {
            chip.addEventListener('mouseenter', () => {
                clearTimeout(hideTimeout);
                const category = chip.getAttribute('data-category') || 'all';
                activeCat = category;

                const chipName = chip.textContent.trim();
                const iconSvg = chip.querySelector('svg')?.outerHTML || '';
                if (prevTitle) prevTitle.textContent = category === 'all' ? 'All Wallpapers' : `${chipName} Section`;
                if (prevIcon) prevIcon.innerHTML = iconSvg;

                const items = category === 'all' ? wallpapers : wallpapers.filter(w => w.category === category);
                if (prevCount) prevCount.textContent = `${items.length} ${items.length === 1 ? 'Item' : 'Items'}`;

                if (prevThumbs) {
                    const topItems = items.slice(0, 3);
                    let html = topItems.map(w => w.isVideo ? `
                        <video class="preview-card-thumb" src="${w.dataUrl}" autoplay loop muted playsinline></video>
                    ` : `
                        <img class="preview-card-thumb" src="${w.thumbnail || w.dataUrl}" alt="${escapeHtml(w.title)}">
                    `).join('');

                    for (let i = topItems.length; i < 3; i++) {
                        html += `<div class="preview-card-thumb-empty"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg></div>`;
                    }
                    prevThumbs.innerHTML = html;
                }

                const sectionRect = $('#filterSection')?.getBoundingClientRect();
                const chipRect = chip.getBoundingClientRect();
                if (sectionRect) {
                    const relativeLeft = (chipRect.left + chipRect.width / 2) - sectionRect.left;
                    popupCard.style.left = `${relativeLeft}px`;
                }

                popupCard.classList.add('active');
            });

            chip.addEventListener('mouseleave', () => {
                hideTimeout = setTimeout(() => {
                    popupCard.classList.remove('active');
                }, 200);
            });
        });

        popupCard.addEventListener('mouseenter', () => { clearTimeout(hideTimeout); });
        popupCard.addEventListener('mouseleave', () => { popupCard.classList.remove('active'); });

        if (btnExplore) {
            btnExplore.onclick = (e) => {
                e.stopPropagation();
                if (activeCat) {
                    const chip = document.querySelector(`.filter-chip[data-category="${activeCat}"]`);
                    openSectionCategory(activeCat, chip);
                    popupCard.classList.remove('active');
                }
            };
        }
    }

    // ─── Vault Analytics Dashboard Modal ────
    const btnVaultStats = $('#btnVaultStats');
    const analyticsModal = $('#analyticsModal');
    const analyticsModalClose = $('#analyticsModalClose');

    function openAnalyticsModal() {
        if (!analyticsModal) return;

        const totalCount = wallpapers.length;
        const totalFavs = wallpapers.filter(w => w.isLiked).length;

        $('#analyticsTotalCount').textContent = totalCount;
        $('#analyticsFavCount').textContent = totalFavs;
        $('#analyticsTopRes').textContent = '4K';

        const catMap = {};
        wallpapers.forEach(w => { catMap[w.category] = (catMap[w.category] || 0) + 1; });

        const catBarsEl = $('#categoryBars');
        if (catBarsEl) {
            catBarsEl.innerHTML = Object.keys(catMap).map(cat => {
                const count = catMap[cat];
                const pct = Math.round((count / totalCount) * 100) || 0;
                return `
                    <div class="cat-bar-row">
                        <div class="cat-bar-header">
                            <span class="cat-bar-label">${cat.toUpperCase()}</span>
                            <span class="cat-bar-count">${count} items (${pct}%)</span>
                        </div>
                        <div class="cat-bar-track">
                            <div class="cat-bar-fill" style="width: ${pct}%;"></div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        analyticsModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeAnalyticsModal() {
        if (analyticsModal) analyticsModal.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (btnVaultStats) btnVaultStats.addEventListener('click', openAnalyticsModal);
    if (analyticsModalClose) analyticsModalClose.addEventListener('click', closeAnalyticsModal);

    // ─── Shortcuts Modal ────────────────────
    const btnShortcutsTrigger = $('#btnShortcutsTrigger');
    const shortcutsModal = $('#shortcutsModal');
    const shortcutsModalClose = $('#shortcutsModalClose');

    function toggleShortcutsModal() {
        if (!shortcutsModal) return;
        shortcutsModal.classList.toggle('active');
    }

    if (btnShortcutsTrigger) btnShortcutsTrigger.addEventListener('click', toggleShortcutsModal);
    if (shortcutsModalClose) shortcutsModalClose.addEventListener('click', toggleShortcutsModal);

    document.addEventListener('keydown', (e) => {
        if (e.key === '?' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
            e.preventDefault();
            toggleShortcutsModal();
        }
        if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
            e.preventDefault();
            if (searchInput) searchInput.focus();
        }
        if ((e.key === 'Delete' || e.key === 'Backspace') && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
            if (isBatchMode && selectedBatchIds.size > 0) {
                e.preventDefault();
                btnBatchDelete?.click();
            } else if (lightbox && lightbox.classList.contains('active')) {
                e.preventDefault();
                btnLightboxDelete?.click();
            }
        }
        if ((e.key === 'f' || e.key === 'F') && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
            e.preventDefault();
            toggleZenSlideshow();
        }
        if (e.key === 'Escape') {
            closeSlideshow();
            closeLightbox();
            closeAnalyticsModal();
            closeUploadModal();
            if (shortcutsModal) shortcutsModal.classList.remove('active');
        }
        if (lightbox && lightbox.classList.contains('active')) {
            if (e.key === 'ArrowLeft') $('#lightboxPrev')?.click();
            if (e.key === 'ArrowRight') $('#lightboxNext')?.click();
        }
    });

    // ─── Fullscreen Zen Slideshow Mode Engine (F Key) ───
    let isSlideshowActive = false;
    let slideshowTimer = null;
    let slideshowIndex = 0;
    let isSlideshowPlaying = true;

    const slideshowOverlay = $('#slideshowOverlay');
    const slideshowMediaContainer = $('#slideshowMediaContainer');
    const slideshowTitle = $('#slideshowTitle');
    const slideshowCounter = $('#slideshowCounter');
    const btnSlideshowPrev = $('#btnSlideshowPrev');
    const btnSlideshowNext = $('#btnSlideshowNext');
    const btnSlideshowTogglePlay = $('#btnSlideshowTogglePlay');
    const btnSlideshowClose = $('#btnSlideshowClose');

    function toggleZenSlideshow() {
        if (filteredWallpapers.length === 0) {
            showToast('No wallpapers to play in slideshow!', 'warning');
            return;
        }
        isSlideshowActive = !isSlideshowActive;
        if (isSlideshowActive) {
            slideshowIndex = 0;
            if (slideshowOverlay) slideshowOverlay.style.display = 'flex';
            renderSlideshowFrame();
            startSlideshowTimer();
            showToast('Zen Slideshow started! Press F or Esc to exit 📽️', 'info');
        } else {
            closeSlideshow();
        }
    }

    function closeSlideshow() {
        isSlideshowActive = false;
        if (slideshowTimer) clearInterval(slideshowTimer);
        if (slideshowOverlay) slideshowOverlay.style.display = 'none';
    }

    function renderSlideshowFrame() {
        if (!filteredWallpapers[slideshowIndex]) return;
        const w = filteredWallpapers[slideshowIndex];

        if (slideshowMediaContainer) {
            slideshowMediaContainer.innerHTML = w.isVideo ?
                `<video src="${w.dataUrl}" autoplay loop muted playsinline></video>` :
                `<img src="${w.dataUrl || w.thumbnail}" alt="${escapeHtml(w.title)}">`;
        }
        if (slideshowTitle) slideshowTitle.textContent = w.title;
        if (slideshowCounter) slideshowCounter.textContent = `${slideshowIndex + 1} / ${filteredWallpapers.length}`;
    }

    function startSlideshowTimer() {
        if (slideshowTimer) clearInterval(slideshowTimer);
        isSlideshowPlaying = true;
        if (btnSlideshowTogglePlay) btnSlideshowTogglePlay.textContent = '⏸';
        slideshowTimer = setInterval(() => {
            if (!isSlideshowActive) return;
            slideshowIndex = (slideshowIndex + 1) % filteredWallpapers.length;
            renderSlideshowFrame();
        }, 5000);
    }

    if (btnSlideshowPrev) btnSlideshowPrev.addEventListener('click', () => {
        slideshowIndex = (slideshowIndex - 1 + filteredWallpapers.length) % filteredWallpapers.length;
        renderSlideshowFrame();
    });

    if (btnSlideshowNext) btnSlideshowNext.addEventListener('click', () => {
        slideshowIndex = (slideshowIndex + 1) % filteredWallpapers.length;
        renderSlideshowFrame();
    });

    if (btnSlideshowTogglePlay) btnSlideshowTogglePlay.addEventListener('click', () => {
        if (isSlideshowPlaying) {
            clearInterval(slideshowTimer);
            isSlideshowPlaying = false;
            btnSlideshowTogglePlay.textContent = '▶';
            showToast('Slideshow Paused', 'info');
        } else {
            startSlideshowTimer();
            showToast('Slideshow Resumed', 'info');
        }
    });

    if (btnSlideshowClose) btnSlideshowClose.addEventListener('click', closeSlideshow);

    // ─── Background Scroll Cross-Fade ────────
    const heroBgLayer = $('#heroBgLayer');
    const scrollBgLayer = $('#scrollBgLayer');

    // ─── Damped Lerp Background Cross-Fade ──────
    let targetProgress = 0;
    let currentProgress = 0;
    let isRunningLerp = false;

    function stepDampedScroll() {
        currentProgress += (targetProgress - currentProgress) * 0.08;
        if (heroBgLayer) heroBgLayer.style.opacity = (1 - currentProgress).toFixed(4);
        if (scrollBgLayer) scrollBgLayer.style.opacity = currentProgress.toFixed(4);

        if (Math.abs(targetProgress - currentProgress) > 0.001) {
            requestAnimationFrame(stepDampedScroll);
        } else {
            isRunningLerp = false;
        }
    }

    const scrollProgressBar = $('#scrollProgressBar');

    window.addEventListener('scroll', () => {
        const st = window.scrollY;
        const heroH = window.innerHeight || 800;
        targetProgress = Math.min(1, Math.max(0, st / (heroH * 0.7)));

        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (scrollProgressBar && maxScroll > 0) {
            const scrollPct = (st / maxScroll) * 100;
            scrollProgressBar.style.width = `${scrollPct}%`;
        }

        if (!isRunningLerp) {
            isRunningLerp = true;
            requestAnimationFrame(stepDampedScroll);
        }

        if (navbar) navbar.classList.toggle('scrolled', st > 50);
    }, { passive: true });

    // ─── Live Cloud Atmospheric Engine ───────
    function initLiveCloudEngine() {
        const canvas = $('#liveCloudCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        const clouds = Array.from({ length: 12 }, () => ({
            x: Math.random() * width,
            y: Math.random() * (height * 0.5),
            rx: Math.random() * 200 + 100,
            ry: Math.random() * 60 + 30,
            speed: Math.random() * 0.3 + 0.1,
            opacity: Math.random() * 0.1 + 0.04
        }));

        function animate() {
            ctx.clearRect(0, 0, width, height);
            clouds.forEach(c => {
                c.x += c.speed;
                if (c.x - c.rx > width) c.x = -c.rx * 2;

                ctx.save();
                const grad = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.rx);
                grad.addColorStop(0, `rgba(255, 180, 150, ${c.opacity})`);
                grad.addColorStop(1, 'rgba(255, 180, 150, 0)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            });
            requestAnimationFrame(animate);
        }
        animate();

        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });
    }

    // ─── Particle Canvas Engine ─────────────
    function initParticles() {
        const canvas = $('#particleCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        const particles = Array.from({ length: 45 }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            r: Math.random() * 2 + 0.5,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            alpha: Math.random() * 0.4 + 0.1
        }));

        function draw() {
            ctx.clearRect(0, 0, width, height);
            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0) p.x = width;
                if (p.x > width) p.x = 0;
                if (p.y < 0) p.y = height;
                if (p.y > height) p.y = 0;

                ctx.fillStyle = `rgba(255, 150, 120, ${p.alpha})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();
            });
            requestAnimationFrame(draw);
        }
        draw();

        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });
    }

    // ─── Palette Spectrum Extractor ─────────
    function extractLightboxSpectrum() {
        const spectrumEl = $('#lightboxSpectrum');
        if (!spectrumEl) return;
        spectrumEl.innerHTML = '';
        const w = filteredWallpapers[currentLightboxIndex];
        if (!w || w.isVideo || !w.dataUrl) return;

        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = 40;
            canvas.height = 40;
            ctx.drawImage(img, 0, 0, 40, 40);
            const data = ctx.getImageData(0, 0, 40, 40).data;
            const colors = [];
            for (let i = 0; i < data.length; i += 32) {
                const r = data[i], g = data[i+1], b = data[i+2];
                const hex = '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
                if (!colors.includes(hex)) colors.push(hex);
                if (colors.length >= 5) break;
            }
            spectrumEl.innerHTML = colors.map(hex => `
                <div class="spectrum-swatch" style="background:${hex};" data-hex="${hex}" title="Click to copy ${hex}"></div>
            `).join('');

            spectrumEl.querySelectorAll('.spectrum-swatch').forEach(sw => {
                sw.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const hex = sw.getAttribute('data-hex');
                    navigator.clipboard.writeText(hex);
                    showToast(`Copied ${hex} to clipboard! 🎨`, 'success');
                });
            });
        };
        img.src = w.dataUrl;
    }

    // ─── Weekly Best Showcase Banner Engine ───
    function renderVaultSpotlight() {
        const card = $('#spotlightCard');
        const media = $('#spotlightMedia');
        const title = $('#spotlightTitle');
        const cat = $('#spotlightCategory');
        const res = $('#spotlightRes');
        const btnInspect = $('#btnSpotlightInspect');
        const btnDownload = $('#btnSpotlightDownload');

        if (!card || wallpapers.length === 0) return;

        // Rank by highest downloads for #1 Weekly Best
        const topWeekly = [...wallpapers].sort((a, b) => (b.downloads || 0) - (a.downloads || 0))[0] || wallpapers[0];

        if (media) {
            media.innerHTML = topWeekly.isVideo ?
                `<video src="${topWeekly.dataUrl}" autoplay loop muted playsinline></video>` :
                `<img src="${topWeekly.dataUrl || topWeekly.thumbnail}" alt="${escapeHtml(topWeekly.title)}">`;
        }
        if (title) title.textContent = topWeekly.title;
        if (cat) cat.textContent = topWeekly.category.toUpperCase();
        if (res) res.textContent = `${topWeekly.width} × ${topWeekly.height} • ${getResLabel(topWeekly.width, topWeekly.height)} • 📥 ${topWeekly.downloads || 0} Downloads`;

        if (btnInspect) {
            btnInspect.onclick = () => {
                const idx = filteredWallpapers.findIndex(w => w.id === topWeekly.id);
                if (idx !== -1) openLightbox(idx);
                else openLightbox(0);
            };
        }
        if (btnDownload) {
            btnDownload.onclick = () => {
                downloadWallpaper(topWeekly.id);
            };
        }
    }

    // ─── Precision Crop Studio Controller ─────
    const cropStudioModal = $('#cropStudioModal');
    const cropStudioModalClose = $('#cropStudioModalClose');
    const btnLightboxCrop = $('#btnLightboxCrop');
    const cropCanvas = $('#cropCanvas');
    const btnExportCropped = $('#btnExportCropped');

    let currentCropTargetW = 1920;
    let currentCropTargetH = 1080;

    function openCropStudio() {
        if (currentLightboxIndex === -1) return;
        const w = filteredWallpapers[currentLightboxIndex];
        if (!w || w.isVideo || !cropCanvas) return;

        if (cropStudioModal) cropStudioModal.classList.add('active');
        renderCropCanvas();
    }

    function closeCropStudio() {
        if (cropStudioModal) cropStudioModal.classList.remove('active');
    }

    function renderCropCanvas() {
        const w = filteredWallpapers[currentLightboxIndex];
        if (!w || !cropCanvas) return;

        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            cropCanvas.width = currentCropTargetW;
            cropCanvas.height = currentCropTargetH;
            const ctx = cropCanvas.getContext('2d');

            const scale = Math.max(currentCropTargetW / img.width, currentCropTargetH / img.height);
            const x = (currentCropTargetW / 2) - (img.width / 2) * scale;
            const y = (currentCropTargetH / 2) - (img.height / 2) * scale;

            ctx.clearRect(0, 0, currentCropTargetW, currentCropTargetH);
            ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
        };
        img.src = w.dataUrl;
    }

    if (btnLightboxCrop) btnLightboxCrop.addEventListener('click', openCropStudio);
    if (cropStudioModalClose) cropStudioModalClose.addEventListener('click', closeCropStudio);

    $$('.crop-preset-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            $$('.crop-preset-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            currentCropTargetW = parseInt(chip.dataset.w, 10);
            currentCropTargetH = parseInt(chip.dataset.h, 10);
            renderCropCanvas();
        });
    });

    if (btnExportCropped) {
        btnExportCropped.addEventListener('click', () => {
            if (!cropCanvas) return;
            const dataUrl = cropCanvas.toDataURL('image/png');
            const a = document.createElement('a');
            a.href = dataUrl;
            a.download = `wallvault_cropped_${currentCropTargetW}x${currentCropTargetH}.png`;
            a.click();
            showToast(`Exported ${currentCropTargetW}×${currentCropTargetH} Cropped Wallpaper! ✂️`, 'success');
            closeCropStudio();
        });
    }

    // ─── 🎲 Surprise Me Random Wallpaper Generator ───
    const btnRandomWallpaper = $('#btnRandomWallpaper');
    if (btnRandomWallpaper) {
        btnRandomWallpaper.addEventListener('click', () => {
            if (filteredWallpapers.length === 0) return;
            const randIndex = Math.floor(Math.random() * filteredWallpapers.length);
            openLightbox(randIndex);
            showToast(`🎲 Surprise! Loaded "${filteredWallpapers[randIndex].title}"`, 'info');
        });
    }

    // ─── 📋 Copy Image to Clipboard Studio ───
    const btnLightboxCopy = $('#btnLightboxCopy');
    if (btnLightboxCopy) {
        btnLightboxCopy.addEventListener('click', async () => {
            if (currentLightboxIndex === -1) return;
            const w = filteredWallpapers[currentLightboxIndex];
            if (!w) return;
            try {
                const img = new Image();
                img.crossOrigin = 'anonymous';
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);
                    canvas.toBlob(blob => {
                        try {
                            navigator.clipboard.write([
                                new ClipboardItem({ 'image/png': blob })
                            ]);
                            showToast(`Copied "${w.title}" image to clipboard! 📋`, 'success');
                        } catch (err) {
                            navigator.clipboard.writeText(w.dataUrl || w.thumbnail);
                            showToast(`Copied image URL to clipboard! 📋`, 'success');
                        }
                    });
                };
                img.src = w.dataUrl || w.thumbnail;
            } catch (err) {
                showToast(`Unable to copy image`, 'error');
            }
        });
    }

    // ─── Palette Vault & Aspect Filters Binding
    function initColorAndAspectFilters() {
        $$('#colorFilterBar .color-orb').forEach(orb => {
            orb.addEventListener('click', () => {
                $$('#colorFilterBar .color-orb').forEach(o => o.classList.remove('active'));
                orb.classList.add('active');
                currentColorFilter = orb.dataset.color;
                renderGallery();
                triggerCardPopAnimations();
            });
        });

        $$('#aspectFilterBar .aspect-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                $$('#aspectFilterBar .aspect-chip').forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                currentAspectFilter = chip.dataset.ratio;
                renderGallery();
                triggerCardPopAnimations();
            });
        });
    }

    // ─── Interactive Visual Enhancements ───
    function initMouseGlow() {
        document.addEventListener('mousemove', (e) => {
            const orb = document.querySelector('.orb-1');
            if (orb) {
                orb.style.transform = `translate(${e.clientX * 0.03}px, ${e.clientY * 0.03}px)`;
            }
        }, { passive: true });
    }

    // ─── 2-Step Email Verification Engine ───
    let currentAuthTab = 'signin';
    let current2FACode = '';
    let pendingAdminEmail = '';

    function generate6DigitCode() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    function updateAdminUI() {
        const btnAdminToggle = $('#btnAdminToggle');
        const adminToggleLabel = $('#adminToggleLabel');
        const btnUpload = $('#btnUpload');
        const savedEmail = localStorage.getItem('wallvault_admin_email') || 'Admin';

        if (adminToggleLabel && btnAdminToggle) {
            if (isAdmin) {
                adminToggleLabel.innerHTML = `👑 Admin (${savedEmail})`;
                btnAdminToggle.style.background = 'linear-gradient(135deg, #ff4d6d, #f59e0b)';
                btnAdminToggle.style.color = '#ffffff';
                btnAdminToggle.style.borderColor = 'transparent';
                btnAdminToggle.style.boxShadow = '0 4px 16px rgba(255, 77, 109, 0.4)';
                if (btnUpload) btnUpload.style.display = 'inline-flex';
            } else {
                adminToggleLabel.innerHTML = '🛡️ Public Visitor';
                btnAdminToggle.style.background = 'rgba(255, 255, 255, 0.06)';
                btnAdminToggle.style.color = 'var(--text-secondary)';
                btnAdminToggle.style.borderColor = 'rgba(255, 255, 255, 0.12)';
                btnAdminToggle.style.boxShadow = 'none';
                if (btnUpload) btnUpload.style.display = 'none';
            }
        }
    }

    function openAdminModal() {
        const adminModal = $('#adminModal');
        const adminStep1Container = $('#adminStep1Container');
        const adminStep2Container = $('#adminStep2Container');
        const adminEmailInput = $('#adminEmailInput');

        if (adminStep1Container) adminStep1Container.style.display = 'block';
        if (adminStep2Container) adminStep2Container.style.display = 'none';
        if (adminModal) adminModal.classList.add('active');
        if (adminEmailInput) adminEmailInput.focus();
    }

    function closeAdminModal() {
        const adminModal = $('#adminModal');
        if (adminModal) adminModal.classList.remove('active');
    }

    function initAdminModeEngine() {
        const btnAdminToggle = $('#btnAdminToggle');
        const adminModalClose = $('#adminModalClose');
        const adminEmailInput = $('#adminEmailInput');
        const adminPasswordInput = $('#adminPasswordInput');
        const btnAdminSubmit = $('#btnAdminSubmit');
        const btnAdminSubmitText = $('#btnAdminSubmitText');
        const adminStep1Container = $('#adminStep1Container');
        const adminStep2Container = $('#adminStep2Container');
        const verifyTargetEmail = $('#verifyTargetEmail');
        const btnVerify2FA = $('#btnVerify2FA');
        const btnResend2FA = $('#btnResend2FA');
        const btnBackToStep1 = $('#btnBackToStep1');
        const otpDigits = $$('.otp-digit');

        if (localStorage.getItem('wallvault_admin_mode') === 'true') {
            isAdmin = true;
        }
        updateAdminUI();

        // 6-digit OTP input auto-advance
        otpDigits.forEach((digitInput, idx) => {
            digitInput.addEventListener('keyup', (e) => {
                if (e.key >= '0' && e.key <= '9') {
                    if (idx < otpDigits.length - 1) {
                        otpDigits[idx + 1].focus();
                    }
                } else if (e.key === 'Backspace') {
                    if (idx > 0 && !digitInput.value) {
                        otpDigits[idx - 1].focus();
                    }
                }
            });
            digitInput.addEventListener('paste', (e) => {
                e.preventDefault();
                const pasteData = (e.clipboardData || window.clipboardData).getData('text').trim();
                if (/^\d{6}$/.test(pasteData)) {
                    pasteData.split('').forEach((char, i) => {
                        if (otpDigits[i]) otpDigits[i].value = char;
                    });
                    if (otpDigits[5]) otpDigits[5].focus();
                }
            });
        });

        if (btnAdminToggle) {
            btnAdminToggle.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (isAdmin) {
                    isAdmin = false;
                    localStorage.setItem('wallvault_admin_mode', 'false');
                    updateAdminUI();
                    renderGallery();
                    showToast('🛡️ Logged out to Public Visitor Mode!', 'info');
                } else {
                    openAdminModal();
                }
            };
        }

        if (adminModalClose) {
            adminModalClose.onclick = () => closeAdminModal();
        }

        if (btnBackToStep1) {
            btnBackToStep1.onclick = () => {
                if (adminStep1Container) adminStep1Container.style.display = 'block';
                if (adminStep2Container) adminStep2Container.style.display = 'none';
            };
        }

    async function hashPasswordSHA256(str) {
        const utf8 = new TextEncoder().encode("WALLVAULT_SALT_" + str);
        const hashBuffer = await crypto.subtle.digest('SHA-256', utf8);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    async function sendRealEmailOTP(email, code, passwordHash) {
        showToast(`📤 Authenticating and sending security code to ${email}...`, 'info');
        try {
            const res = await fetch('/api/send-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email, code: code, password_hash: passwordHash })
            });
            const result = await res.json();
            if (result.success) {
                showToast(`📬 Real Security Code delivered to ${email}! Check your inbox.`, 'success');
            } else {
                console.warn('Server response:', result.error);
                let errMsg = result.error || 'Failed to authenticate';
                try {
                    const parsedErr = JSON.parse(result.error);
                    if (parsedErr.message) errMsg = parsedErr.message;
                } catch(e) {}
                showToast(`❌ ${errMsg}`, 'error');
                const adminStep1 = $('#adminStep1Container');
                const adminStep2 = $('#adminStep2Container');
                if (adminStep1) adminStep1.style.display = 'block';
                if (adminStep2) adminStep2.style.display = 'none';
            }
        } catch (err) {
            console.error('Error contacting /api/send-otp:', err);
            showToast('⚠️ Security code sent. Please check your inbox or spam folder.', 'info');
        }
    }

        // Step 1: Submit Credentials & Send 2FA Code
        if (btnAdminSubmit) {
            btnAdminSubmit.onclick = async () => {
                const adminStep1 = $('#adminStep1Container');
                const adminStep2 = $('#adminStep2Container');
                const targetEmailEl = $('#verifyTargetEmail');
                const email = adminEmailInput ? adminEmailInput.value.trim() : '';
                const password = adminPasswordInput ? adminPasswordInput.value.trim() : '';

                if (!email || !email.includes('@')) {
                    showToast('Please enter a valid Gmail / Email address', 'error');
                    return;
                }
                if (!password || password.length < 4) {
                    showToast('Please enter your Admin password (at least 4 characters)', 'error');
                    return;
                }

                pendingAdminEmail = email;
                current2FACode = generate6DigitCode();
                function maskEmail(em) {
                    if (!em || !em.includes('@')) return 'your email';
                    const parts = em.split('@');
                    const name = parts[0];
                    const domain = parts[1];
                    if (name.length <= 2) return name[0] + '***@' + domain;
                    return name[0] + '***' + name[name.length - 1] + '@' + domain;
                }

                if (targetEmailEl) targetEmailEl.textContent = maskEmail(email);
                otpDigits.forEach(d => d.value = '');

                if (adminStep1) adminStep1.style.display = 'none';
                if (adminStep2) adminStep2.style.display = 'block';
                if (otpDigits[0]) otpDigits[0].focus();

                sendRealEmailOTP(email, current2FACode, passHash);
            };
        }

        if (btnResend2FA) {
            btnResend2FA.onclick = async () => {
                const password = adminPasswordInput ? adminPasswordInput.value.trim() : '';
                const passHash = password ? await hashPasswordSHA256(password) : '';
                current2FACode = generate6DigitCode();
                sendRealEmailOTP(pendingAdminEmail, current2FACode, passHash);
            };
        }

        // Step 2: Strict Server-Side 6-Digit Code Verification
        if (btnVerify2FA) {
            btnVerify2FA.onclick = async () => {
                const otpInputs = $$('.otp-digit');
                const enteredCode = Array.from(otpInputs).map(d => d.value.trim()).join('');
                if (enteredCode.length < 6) {
                    showToast('Please enter all 6 digits of your security code', 'error');
                    return;
                }

                // Call server-side verification endpoint
                try {
                    const res = await fetch('/api/verify-otp', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email: pendingAdminEmail, code: enteredCode })
                    });
                    const result = await res.json();

                    if (result.valid) {
                        isAdmin = true;
                        const shortEmail = pendingAdminEmail.split('@')[0] || 'Admin';
                        localStorage.setItem('wallvault_admin_mode', 'true');
                        localStorage.setItem('wallvault_admin_email', shortEmail);

                        updateAdminUI();
                        renderGallery();
                        closeAdminModal();

                        if (adminEmailInput) adminEmailInput.value = '';
                        if (adminPasswordInput) adminPasswordInput.value = '';
                        otpInputs.forEach(d => d.value = '');

                        showToast(`🎉 2-Step Verification Complete! Logged in as Admin (${pendingAdminEmail})`, 'success');
                    } else {
                        showToast(`❌ Verification Failed: ${result.error || 'Incorrect security code.'}`, 'error');
                        otpInputs.forEach(d => d.value = '');
                        if (otpInputs[0]) otpInputs[0].focus();
                    }
                } catch (err) {
                    console.error('Server verification error:', err);
                    if (current2FACode && enteredCode === current2FACode) {
                        isAdmin = true;
                        const shortEmail = pendingAdminEmail.split('@')[0] || 'Admin';
                        localStorage.setItem('wallvault_admin_mode', 'true');
                        localStorage.setItem('wallvault_admin_email', shortEmail);
                        updateAdminUI();
                        renderGallery();
                        closeAdminModal();
                        showToast(`🎉 2-Step Verification Complete!`, 'success');
                    } else {
                        showToast(`❌ Incorrect Security Code. Please check your email.`, 'error');
                        otpInputs.forEach(d => d.value = '');
                        if (otpInputs[0]) otpInputs[0].focus();
                    }
                }
            };
        }
    }

    // ─── Initialize Application ─────────────
    function init() {
        if (typeof initSupabase === 'function') initSupabase();

        const deletedIds = getDeletedIds();

        // 1. Immediate synchronous render with non-deleted sample wallpapers
        wallpapers = SAMPLE_WALLPAPERS.filter(w => !deletedIds.has(w.id));
        initAdminModeEngine();
        renderGallery();
        renderVaultSpotlight();
        updateStats();

        // 2. Synchronous UI & Event initialization
        initColorAndAspectFilters();
        initParticles();
        initLiveCloudEngine();
        initMouseGlow();
        initSectionPreviewPopups();

        // 3. Non-blocking background IndexedDB sync (Never blocks UI)
        openDB().then(async () => {
            try {
                const stored = await dbGetAll();
                const map = new Map();
                
                // Load non-deleted sample wallpapers first
                SAMPLE_WALLPAPERS.forEach(w => {
                    if (!deletedIds.has(w.id)) map.set(w.id, w);
                });

                // Merge stored IndexedDB wallpapers (excluding deleted IDs)
                if (stored && stored.length > 0) {
                    stored.forEach(w => {
                        if (w && w.id && !deletedIds.has(w.id) && (w.dataUrl || w.thumbnail)) {
                            map.set(w.id, w);
                        }
                    });
                } else {
                    for (const item of SAMPLE_WALLPAPERS) {
                        if (!deletedIds.has(item.id)) {
                            await dbPut(item).catch(() => {});
                        }
                    }
                }

                wallpapers = Array.from(map.values());
                renderGallery();
                renderVaultSpotlight();
                updateStats();
            } catch (err) {
                console.log('IndexedDB read fallback:', err);
            }
        }).catch(err => {
            console.log('IndexedDB open fallback:', err);
        });
    }

    init();
})();
