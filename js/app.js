/* ============================================
   MissU – Main App Controller
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    /* ---------- Screen Management ---------- */
    function showScreen(name) {
        document.querySelectorAll('.screen').forEach((s) => {
            s.classList.remove('active');
        });

        const screen = document.getElementById(`${name}-screen`);
        if (screen) {
            screen.classList.add('active');
        }
    }

    /* ---------- Initialize Modules ---------- */
    const quiz = new Quiz(() => {
        // Quiz completed → show dashboard
        showScreen('dashboard');
    });

    const albumManager = new AlbumManager(showScreen);
    const insiderManager = new InsiderManager();

    /* ---------- Check if quiz already done ---------- */
    if (quiz.isCompleted()) {
        showScreen('dashboard');
    } else {
        showScreen('quiz');
    }

    /* ---------- Dashboard Navigation ---------- */
    document.getElementById('dash-album').addEventListener('click', () => {
        showScreen('album-overview');
        albumManager.loadAlbums();
    });

    document.getElementById('dash-insider').addEventListener('click', () => {
        showScreen('insider-overview');
        insiderManager.loadInsiders();
    });

    /* ---------- Back Buttons ---------- */
    document.querySelectorAll('.back-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-target');
            showScreen(target);
        });
    });

    /* ---------- Secret Reset (Long Press on Title) ---------- */
    (function setupSecretReset() {
        const title = document.getElementById('app-title');
        if (!title) return;

        let pressTimer = null;
        let isLongPress = false;

        const startPress = () => {
            isLongPress = false;
            pressTimer = setTimeout(() => {
                isLongPress = true;
                Quiz.reset(); // Clears localStorage & reloads
            }, 3000);
        };

        const cancelPress = () => {
            if (pressTimer) {
                clearTimeout(pressTimer);
                pressTimer = null;
            }
        };

        // Touch events
        title.addEventListener('touchstart', startPress, { passive: true });
        title.addEventListener('touchend', cancelPress);
        title.addEventListener('touchcancel', cancelPress);

        // Mouse events (for desktop testing)
        title.addEventListener('mousedown', startPress);
        title.addEventListener('mouseup', cancelPress);
        title.addEventListener('mouseleave', cancelPress);

        // Prevent context menu on the title (would interrupt long press)
        title.addEventListener('contextmenu', (e) => e.preventDefault());
    })();
});
