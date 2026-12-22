/* Interactive demo card micro-widgets with live auto-animations, hover states, and glass sheen. */
export function initDemoInteractions() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // =========================================================================
    // DEMO 01: Live Complexity Slider (progressive fill + hover scrub + drag)
    // =========================================================================
    const sliderContainer = document.querySelector('[data-demo-slider]');
    if (sliderContainer) {
        const card = sliderContainer.closest('.demo-tile') ?? sliderContainer;
        const slider = sliderContainer.querySelector('.mini-slider');
        const valueDisplay = sliderContainer.querySelector('[data-slider-value]');
        const bars = sliderContainer.querySelectorAll('.mini-complexity-row__bar');

        let userDragged = false;
        let isHovering = false;
        let scrubTimer = null;
        let scrubDir = 1;
        const idleStops = [12, 26, 44, 20];
        let idleIdx = 0;

        const updateBars = (n) => {
            if (valueDisplay) valueDisplay.textContent = `n = ${n}`;
            if (slider) {
                if (Number(slider.value) !== n) slider.value = String(n);
                const min = Number(slider.min) || 5;
                const max = Number(slider.max) || 50;
                const pct = ((n - min) / (max - min)) * 100;
                slider.style.setProperty('--slider-pct', `${pct.toFixed(1)}%`);
            }
            if (bars.length < 4) return;
            // Keep intuitive & mathematically ordered growth: O(1) < O(log n) < O(n) < O(n²)
            bars[0].style.width = '8%';
            bars[1].style.width = `${(10 + (Math.log2(n) / Math.log2(50)) * 16).toFixed(1)}%`;
            bars[2].style.width = `${(18 + (n / 50) * 44).toFixed(1)}%`;
            bars[3].style.width = `${Math.min(100, 22 + Math.pow(n / 50, 1.4) * 78).toFixed(1)}%`;
        };

        if (slider) {
            slider.addEventListener('input', (e) => {
                e.stopPropagation();
                userDragged = true;
                clearInterval(scrubTimer);
                scrubTimer = null;
                updateBars(Number(e.target.value));
            });
            slider.addEventListener('pointerdown', (e) => e.stopPropagation());
            slider.addEventListener('mousedown', (e) => e.stopPropagation());
            slider.addEventListener('click', (e) => e.stopPropagation());

            // Hover smooth scrub (until user manually drags)
            card.addEventListener('pointerenter', () => {
                isHovering = true;
                if (userDragged || prefersReducedMotion) return;
                clearInterval(scrubTimer);
                scrubTimer = window.setInterval(() => {
                    if (document.hidden) return;
                    let next = Number(slider.value) + scrubDir * 2;
                    if (next >= 46) scrubDir = -1;
                    if (next <= 8) scrubDir = 1;
                    updateBars(next);
                }, 120);
            });

            card.addEventListener('pointerleave', () => {
                isHovering = false;
                clearInterval(scrubTimer);
                scrubTimer = null;
            });

            // Gentle idle preview cycle before user interacts
            if (!prefersReducedMotion) {
                window.setInterval(() => {
                    if (document.hidden || userDragged || isHovering) return;
                    idleIdx = (idleIdx + 1) % idleStops.length;
                    updateBars(idleStops[idleIdx]);
                }, 2600);
            }

            updateBars(Number(slider.value) || 20);
        }
    }

    // =========================================================================
    // DEMO 02: Binary Search Stepper (auto-loop + hover snap + tap toggle)
    // =========================================================================
    const binaryContainer = document.querySelector('[data-binary-preview]');
    if (binaryContainer) {
        const card = binaryContainer.closest('.demo-tile') ?? binaryContainer;
        const status = binaryContainer.querySelector('[data-binary-status]');
        const cells = binaryContainer.querySelectorAll('[data-cell]');

        let isFound = false;
        let isHovering = false;

        const renderBinary = (found) => {
            isFound = found;
            if (status) {
                status.textContent = found ? 'STEP 2: FOUND 16 ✓' : 'STEP 1: MID 8';
                status.classList.toggle('found', found);
            }
            cells.forEach((cell, i) => {
                cell.classList.toggle('dimmed', found && i <= 2);
                cell.classList.toggle('mid', found ? i === 4 : i === 2);
            });
        };

        renderBinary(false);

        if (!prefersReducedMotion) {
            window.setInterval(() => {
                if (document.hidden || isHovering) return;
                renderBinary(!isFound);
            }, 2600);
        }

        card.addEventListener('pointerenter', () => {
            isHovering = true;
            renderBinary(true);
        });
        card.addEventListener('pointerleave', () => {
            isHovering = false;
            renderBinary(false);
        });
        binaryContainer.addEventListener('click', (e) => {
            e.stopPropagation();
            renderBinary(!isFound);
        });
    }

    // =========================================================================
    // DEMO 03: Self-Test Quiz Preview (auto-loop + hover snap + tap toggle)
    // =========================================================================
    const quizContainer = document.querySelector('[data-quiz-preview]');
    if (quizContainer) {
        const card = quizContainer.closest('.demo-tile') ?? quizContainer;
        const badge = quizContainer.querySelector('[data-quiz-badge]');
        const pills = quizContainer.querySelectorAll('[data-pill]');

        let isLit = false;
        let isHovering = false;

        const renderQuiz = (lit) => {
            isLit = lit;
            badge?.classList.toggle('visible', lit);
            pills.forEach((pill) => {
                const isAnswer = pill.dataset.pill === 'O(1)';
                pill.classList.toggle('correct', lit && isAnswer);
                pill.classList.toggle('dimmed', lit && !isAnswer);
                pill.textContent = lit && isAnswer ? 'O(1) ✓' : pill.dataset.pill;
            });
        };

        renderQuiz(false);

        if (!prefersReducedMotion) {
            window.setInterval(() => {
                if (document.hidden || isHovering) return;
                renderQuiz(!isLit);
            }, 2800);
        }

        card.addEventListener('pointerenter', () => {
            isHovering = true;
            renderQuiz(true);
        });
        card.addEventListener('pointerleave', () => {
            isHovering = false;
            renderQuiz(false);
        });
        quizContainer.addEventListener('click', (e) => {
            e.stopPropagation();
            renderQuiz(!isLit);
        });
    }

    // =========================================================================
    // Cursor-tracking Smoked Glass sheen on Demo & Practice cards
    // =========================================================================
    document.querySelectorAll('.demo-tile, .practice-quiz__card, .practice-deck').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
            card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
        });
    });
}