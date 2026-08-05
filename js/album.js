/* ============================================
   MissU – Album Manager
   ============================================ */

class AlbumManager {
    constructor(showScreenFn) {
        this.showScreen = showScreenFn;
        this.albums = [];
        this.currentAlbum = null;
        this.currentPhotoIndex = 0;

        // Swipe state
        this.touchStartX = 0;
        this.touchCurrentX = 0;
        this.isSwiping = false;

        this.setupViewer();
    }

    /* ---------- Load albums from JSON ---------- */
    async loadAlbums() {
        try {
            // Always fetch fresh (no caching) so new albums appear immediately
            const response = await fetch('data/albums.json?t=' + Date.now());
            const data = await response.json();
            this.albums = data.albums;
            this.renderAlbumGrid();
        } catch (err) {
            console.error('Fehler beim Laden der Alben:', err);
            document.getElementById('album-grid').innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-emoji">😢</div>
                    <div class="empty-state-text">Alben konnten nicht geladen werden</div>
                </div>
            `;
        }
    }

    /* ---------- Render album overview grid ---------- */
    renderAlbumGrid() {
        const grid = document.getElementById('album-grid');
        grid.innerHTML = '';

        if (this.albums.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-emoji">📸</div>
                    <div class="empty-state-text">Noch keine Alben vorhanden</div>
                </div>
            `;
            return;
        }

        this.albums.forEach((album) => {
            const card = document.createElement('div');
            card.className = 'album-card';
            card.innerHTML = `
                <img class="album-card-cover"
                     src="${album.cover}"
                     alt="${album.title}"
                     draggable="false"
                     loading="lazy">
                <div class="album-card-title">${album.title}</div>
                <div class="album-card-count">${album.photos.length} Fotos</div>
            `;
            card.addEventListener('click', () => this.openAlbum(album));
            grid.appendChild(card);
        });
    }

    /* ---------- Open a specific album ---------- */
    openAlbum(album) {
        this.currentAlbum = album;
        document.getElementById('album-detail-title').textContent = album.title;
        this.renderPhotoGrid(album);
        this.showScreen('album-detail');
    }

    /* ---------- Render photo grid in album detail ---------- */
    renderPhotoGrid(album) {
        const grid = document.getElementById('photo-grid');
        grid.innerHTML = '';

        album.photos.forEach((photo, index) => {
            const card = document.createElement('div');
            card.className = 'photo-card';

            const img = document.createElement('img');
            img.src = photo.url;
            img.alt = photo.caption || '';
            img.draggable = false;
            img.loading = 'lazy';

            card.appendChild(img);
            card.addEventListener('click', () => this.openViewer(index));

            // Prevent long-press save on mobile
            card.addEventListener('contextmenu', (e) => e.preventDefault());

            grid.appendChild(card);
        });
    }

    /* ---------- Photo Viewer ---------- */
    openViewer(index) {
        this.currentPhotoIndex = index;
        this.updateViewerImage();
        document.getElementById('photo-viewer').classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeViewer() {
        document.getElementById('photo-viewer').classList.remove('active');
        document.body.style.overflow = '';
        // Reset image transform
        const img = document.getElementById('viewer-img');
        img.style.transform = '';
        img.style.transition = '';
    }

    updateViewerImage() {
        if (!this.currentAlbum) return;

        const photo = this.currentAlbum.photos[this.currentPhotoIndex];
        const img = document.getElementById('viewer-img');

        // Fade out → change source → fade in
        img.style.opacity = '0';
        setTimeout(() => {
            img.src = photo.url;
            img.alt = photo.caption || '';
            img.onload = () => {
                img.style.opacity = '1';
            };
            // Fallback if image is cached (onload may not fire)
            setTimeout(() => {
                img.style.opacity = '1';
            }, 100);
        }, 150);

        document.getElementById('viewer-caption').textContent = photo.caption || '';
        document.getElementById('viewer-current').textContent = this.currentPhotoIndex + 1;
        document.getElementById('viewer-total').textContent = this.currentAlbum.photos.length;

        // Preload adjacent images
        this.preloadAdjacent();
    }

    preloadAdjacent() {
        if (!this.currentAlbum) return;
        const photos = this.currentAlbum.photos;

        if (this.currentPhotoIndex + 1 < photos.length) {
            new Image().src = photos[this.currentPhotoIndex + 1].url;
        }
        if (this.currentPhotoIndex - 1 >= 0) {
            new Image().src = photos[this.currentPhotoIndex - 1].url;
        }
    }

    nextPhoto() {
        if (!this.currentAlbum) return;
        if (this.currentPhotoIndex < this.currentAlbum.photos.length - 1) {
            this.currentPhotoIndex++;
            this.updateViewerImage();
        }
    }

    prevPhoto() {
        if (this.currentPhotoIndex > 0) {
            this.currentPhotoIndex--;
            this.updateViewerImage();
        }
    }

    /* ---------- Setup viewer controls & swipe ---------- */
    setupViewer() {
        // Close button
        document.getElementById('viewer-close').addEventListener('click', () => {
            this.closeViewer();
        });

        const container = document.getElementById('viewer-container');
        const img = document.getElementById('viewer-img');

        // Prevent context menu / long-press save
        container.addEventListener('contextmenu', (e) => e.preventDefault());
        img.addEventListener('contextmenu', (e) => e.preventDefault());

        // Touch swipe gestures
        container.addEventListener('touchstart', (e) => {
            this.touchStartX = e.touches[0].clientX;
            this.touchCurrentX = this.touchStartX;
            this.isSwiping = true;

            img.style.transition = 'none';
        }, { passive: true });

        container.addEventListener('touchmove', (e) => {
            if (!this.isSwiping) return;
            this.touchCurrentX = e.touches[0].clientX;

            const deltaX = this.touchCurrentX - this.touchStartX;
            // Dampen the movement slightly at edges
            const dampened = deltaX * 0.8;
            img.style.transform = `translateX(${dampened}px)`;
        }, { passive: true });

        container.addEventListener('touchend', () => {
            if (!this.isSwiping) return;
            this.isSwiping = false;

            img.style.transition = 'transform 0.3s ease, opacity 0.2s ease';
            img.style.transform = '';

            const deltaX = this.touchCurrentX - this.touchStartX;
            const threshold = 50;

            if (Math.abs(deltaX) > threshold) {
                if (deltaX < 0) {
                    this.nextPhoto();
                } else {
                    this.prevPhoto();
                }
            }

            this.touchStartX = 0;
            this.touchCurrentX = 0;
        });

        container.addEventListener('touchcancel', () => {
            this.isSwiping = false;
            img.style.transition = 'transform 0.3s ease, opacity 0.2s ease';
            img.style.transform = '';
        });

        // Tap on dark area to close (but not on the image itself)
        container.addEventListener('click', (e) => {
            // Only close if click was NOT directly on the image
            if (e.target === container) {
                this.closeViewer();
            }
        });
    }
}
