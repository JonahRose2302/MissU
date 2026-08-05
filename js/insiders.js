/* ============================================
   MissU – Insider Bibliothek
   ============================================ */

class InsiderManager {
    constructor() {
        this.insiders = [];
        this.loaded = false;
    }

    /* ---------- Load insiders from JSON ---------- */
    async loadInsiders() {
        // Only fetch once
        try {
            // Always fetch fresh so new insiders appear immediately
            const response = await fetch('data/insiders.json?t=' + Date.now());
            const data = await response.json();
            this.insiders = data.insiders;
            this.renderGrid();
        } catch (err) {
            console.error('Fehler beim Laden der Insider:', err);
            document.getElementById('insider-grid').innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-emoji">😢</div>
                    <div class="empty-state-text">Insider konnten nicht geladen werden</div>
                </div>
            `;
        }
    }

    /* ---------- Render insider grid ---------- */
    renderGrid() {
        const grid = document.getElementById('insider-grid');
        grid.innerHTML = '';

        if (this.insiders.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-emoji">📖</div>
                    <div class="empty-state-text">Noch keine Insider vorhanden</div>
                </div>
            `;
            return;
        }

        this.insiders.forEach((insider) => {
            const card = document.createElement('div');
            card.className = 'insider-card';
            card.setAttribute('data-id', insider.id);

            // Format date nicely if present
            let dateStr = '';
            if (insider.date) {
                try {
                    const d = new Date(insider.date);
                    dateStr = d.toLocaleDateString('de-DE', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                    });
                } catch {
                    dateStr = insider.date;
                }
            }

            card.innerHTML = `
                <div class="insider-card-emoji">${insider.emoji || '💬'}</div>
                <div class="insider-card-title">${insider.title}</div>
                <div class="insider-card-text">${insider.text}</div>
                ${dateStr ? `<div class="insider-card-date">${dateStr}</div>` : ''}
            `;

            card.addEventListener('click', () => {
                // Close other expanded cards
                document.querySelectorAll('.insider-card.expanded').forEach((c) => {
                    if (c !== card) c.classList.remove('expanded');
                });

                card.classList.toggle('expanded');
            });

            grid.appendChild(card);
        });
    }
}
