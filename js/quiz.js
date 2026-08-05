/* ============================================
   MissU – Quiz System
   ============================================ */

class Quiz {
    constructor(onComplete) {
        this.onComplete = onComplete;

        this.answers = {
            q1: '3011',
            q2: '13',
            q3: 'Bleichstraße?',
            q4: '19',
        };

        this.init();
    }

    /* ---------- Initialize Event Listeners ---------- */
    init() {
        // Start button
        document.getElementById('quiz-start-btn').addEventListener('click', () => {
            this.goToStep('quiz-q1');
        });

        // Text-input questions (Q1, Q2, Q4)
        document.querySelectorAll('.q-submit').forEach((btn) => {
            btn.addEventListener('click', () => {
                const qNum = btn.getAttribute('data-question');
                this.handleTextSubmit(qNum);
            });
        });

        // Enter key on text inputs
        ['q1-input', 'q2-input', 'q4-input'].forEach((id) => {
            const input = document.getElementById(id);
            if (!input) return;
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const qNum = id.charAt(1); // "1", "2", or "4"
                    this.handleTextSubmit(qNum);
                }
            });
        });

        // Multiple-choice question (Q3)
        document.querySelectorAll('.btn-choice').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.handleChoiceClick(btn);
            });
        });

        // Enter / success button
        document.getElementById('quiz-enter-btn').addEventListener('click', () => {
            localStorage.setItem('missu_quiz_passed', 'true');
            if (this.onComplete) this.onComplete();
        });
    }

    /* ---------- Handle text-input submit ---------- */
    handleTextSubmit(qNum) {
        const input = document.getElementById(`q${qNum}-input`);
        const value = input.value.trim();
        const correct = this.answers[`q${qNum}`];

        if (value === correct) {
            const nextMap = { '1': 'quiz-q2', '2': 'quiz-q3', '4': 'quiz-success' };
            this.onCorrect(nextMap[qNum]);
        } else {
            input.classList.add('error');
            setTimeout(() => input.classList.remove('error'), 550);
        }
    }

    /* ---------- Handle choice click ---------- */
    handleChoiceClick(btn) {
        const answer = btn.getAttribute('data-answer');

        if (answer === this.answers.q3) {
            btn.classList.add('correct');
            // Brief delay so user sees the green flash
            setTimeout(() => this.onCorrect('quiz-q4'), 500);
        } else {
            btn.classList.add('wrong');
            setTimeout(() => btn.classList.remove('wrong'), 550);
        }
    }

    /* ---------- Correct answer handler ---------- */
    onCorrect(nextStepId) {
        this.createHeartBurst();
        setTimeout(() => this.goToStep(nextStepId), 350);
    }

    /* ---------- Step transitions ---------- */
    goToStep(stepId) {
        const currentActive = document.querySelector('.quiz-step.active');

        if (currentActive) {
            currentActive.classList.add('exit');
            currentActive.classList.remove('active');
        }

        setTimeout(() => {
            if (currentActive) currentActive.classList.remove('exit');

            const nextStep = document.getElementById(stepId);
            if (nextStep) {
                nextStep.classList.add('active');

                // Auto-focus input if present
                const input = nextStep.querySelector('input');
                if (input) {
                    setTimeout(() => input.focus(), 350);
                }
            }
        }, 350);
    }

    /* ---------- Heart burst particle effect ---------- */
    createHeartBurst() {
        const emojis = ['💕', '💖', '💗', '💓', '❤️', '🩷', '✨'];

        for (let i = 0; i < 10; i++) {
            const el = document.createElement('div');
            el.className = 'heart-burst';
            el.textContent = emojis[Math.floor(Math.random() * emojis.length)];

            // Random position near center
            el.style.left = `${35 + Math.random() * 30}%`;
            el.style.top = `${35 + Math.random() * 30}%`;

            // Random direction
            el.style.setProperty('--tx', `${(Math.random() - 0.5) * 250}px`);
            el.style.setProperty('--ty', `${-40 - Math.random() * 180}px`);
            el.style.setProperty('--rot', `${Math.random() * 360}deg`);

            document.body.appendChild(el);
            setTimeout(() => el.remove(), 950);
        }
    }

    /* ---------- Check if quiz was already completed ---------- */
    isCompleted() {
        return localStorage.getItem('missu_quiz_passed') === 'true';
    }

    /* ---------- Reset quiz (for secret feature) ---------- */
    static reset() {
        localStorage.removeItem('missu_quiz_passed');
        location.reload();
    }
}
