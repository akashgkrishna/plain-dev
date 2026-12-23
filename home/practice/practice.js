/* Landing-page interactive 4-question Big O practice deck. */
import { ANSWER_OPTIONS, QUIZ_QUESTIONS } from '../../big-o/quiz/quiz-questions.js';
import { WRONG_ANSWER_MESSAGE, triggerCardFlash } from '../../big-o/quiz/quiz.js';

export function initPracticeDeck(container, { onChange = null } = {}) {
    if (!container) return null;

    let currentIndex = 0;
    const solved = new Set();

    container.classList.add('practice-deck', 'hardware-panel');

    function renderQuestion(index) {
        const question = QUIZ_QUESTIONS[index];
        const questionNumber = String(index + 1).padStart(2, '0');
        const totalQuestions = String(QUIZ_QUESTIONS.length).padStart(2, '0');
        const isSolved = solved.has(index);
        const allSolved = solved.size === QUIZ_QUESTIONS.length;

        const dotsMarkup = QUIZ_QUESTIONS.map((_, i) => {
            let cls = 'progress-dot';
            if (i === index) cls += ' active';
            else if (solved.has(i)) cls += ' solved';
            return `<button type="button" class="${cls}" data-dot-index="${i}" aria-label="Question ${i + 1}"></button>`;
        }).join('');

        const optionsMarkup = ANSWER_OPTIONS.map((option) => {
            const correctClass = isSolved && option === question.answer ? ' correct' : '';
            const disabledAttr = isSolved ? ' disabled' : '';
            return `<button type="button" class="practice-deck__option${correctClass}" data-option="${option}"${disabledAttr}>${option}</button>`;
        }).join('');

        const nextActionMarkup = index < QUIZ_QUESTIONS.length - 1
            ? `<button type="button" class="practice-deck__next" data-practice-next-inline>Next question →</button>`
            : (allSolved ? `<span class="practice-deck__code-status solved">All ${QUIZ_QUESTIONS.length} solved ✓</span>` : '');

        const feedbackClass = isSolved ? 'practice-deck__feedback visible correct' : 'practice-deck__feedback';
        const feedbackContent = isSolved
            ? `<span>${question.explanation}</span>${nextActionMarkup}`
            : '';

        container.innerHTML = `
            <div class="practice-deck__header">
                <span class="practice-deck__title">SAMPLE QUESTION // BIG O</span>
                <div class="practice-deck__nav">
                    <div class="progress-dots" data-progress-dots>${dotsMarkup}</div>
                    <span class="practice-deck__counter" data-practice-counter>${questionNumber} / ${totalQuestions}</span>
                    <button type="button" class="practice-deck__btn" data-practice-prev ${index === 0 ? 'disabled' : ''} aria-label="Previous question">◀</button>
                    <button type="button" class="practice-deck__btn" data-practice-next ${index === QUIZ_QUESTIONS.length - 1 ? 'disabled' : ''} aria-label="Next question">▶</button>
                </div>
            </div>
            <div class="practice-deck__code-wrap">
                <div class="practice-deck__code-header">
                    <span>Snippet.java</span>
                    <span class="practice-deck__code-status ${isSolved ? 'solved' : ''}" data-practice-code-status>${isSolved ? 'SOLVED ✓' : 'PICK COMPLEXITY'}</span>
                </div>
                <pre class="practice-deck__code"><code data-practice-code>${question.highlightedCode}</code></pre>
            </div>
            <div class="practice-deck__options" data-practice-options role="group" aria-label="Question ${questionNumber} answer options">
                ${optionsMarkup}
            </div>
            <div class="${feedbackClass}" data-practice-feedback aria-live="polite">${feedbackContent}</div>
        `;

        bindPracticeQuestionEvents(index, question);
        onChange?.(index, solved.size, QUIZ_QUESTIONS.length);
    }

    function bindPracticeQuestionEvents(index, question) {
        const options = container.querySelectorAll('.practice-deck__option');
        const feedback = container.querySelector('[data-practice-feedback]');
        const codeStatus = container.querySelector('[data-practice-code-status]');
        const prevBtn = container.querySelector('[data-practice-prev]');
        const nextBtn = container.querySelector('[data-practice-next]');
        const inlineNextBtn = container.querySelector('[data-practice-next-inline]');
        const dots = container.querySelectorAll('[data-dot-index]');

        options.forEach((btn) => {
            btn.addEventListener('click', () => handleAnswer(btn, question, index, feedback, codeStatus, options));
        });

        prevBtn?.addEventListener('click', () => {
            if (index > 0) {
                currentIndex = index - 1;
                renderQuestion(currentIndex);
            }
        });

        nextBtn?.addEventListener('click', () => {
            if (index < QUIZ_QUESTIONS.length - 1) {
                currentIndex = index + 1;
                renderQuestion(currentIndex);
            }
        });

        inlineNextBtn?.addEventListener('click', () => {
            if (index < QUIZ_QUESTIONS.length - 1) {
                currentIndex = index + 1;
                renderQuestion(currentIndex);
            }
        });

        dots.forEach((dot) => {
            dot.addEventListener('click', () => {
                const newIndex = Number(dot.dataset.dotIndex);
                if (newIndex !== index) {
                    currentIndex = newIndex;
                    renderQuestion(currentIndex);
                }
            });
        });
    }

    function handleAnswer(btn, question, index, feedback, codeStatus, allOptions) {
        if (solved.has(index)) return;

        const isCorrect = btn.dataset.option === question.answer;

        allOptions.forEach((b) => {
            b.classList.remove('correct', 'incorrect', 'wrong-shake');
        });

        if (isCorrect) {
            solved.add(index);
            allOptions.forEach((b) => { b.disabled = true; });
            btn.classList.add('correct');

            if (codeStatus) {
                codeStatus.textContent = 'SOLVED ✓';
                codeStatus.classList.add('solved');
            }

            const allSolved = solved.size === QUIZ_QUESTIONS.length;
            const nextActionMarkup = index < QUIZ_QUESTIONS.length - 1
                ? `<button type="button" class="practice-deck__next" data-practice-next-inline>Next question →</button>`
                : (allSolved ? `<span class="practice-deck__code-status solved">All ${QUIZ_QUESTIONS.length} solved ✓</span>` : '');

            feedback.innerHTML = `<span>${question.explanation}</span>${nextActionMarkup}`;
            feedback.className = 'practice-deck__feedback visible correct';

            const inlineNext = feedback.querySelector('[data-practice-next-inline]');
            inlineNext?.addEventListener('click', () => {
                currentIndex = index + 1;
                renderQuestion(currentIndex);
            });

            updateProgressDots();
            onChange?.(index, solved.size, QUIZ_QUESTIONS.length);
        } else {
            void btn.offsetWidth;
            btn.classList.add('incorrect', 'wrong-shake');
            feedback.innerHTML = `<span>${question.wrongHint || WRONG_ANSWER_MESSAGE}</span>`;
            feedback.className = 'practice-deck__feedback visible incorrect';
            btn.addEventListener('animationend', () => btn.classList.remove('wrong-shake'), { once: true });
        }

        triggerCardFlash(container, isCorrect);
    }

    function updateProgressDots() {
        const dotsContainer = container.querySelector('[data-progress-dots]');
        if (!dotsContainer) return;

        dotsContainer.innerHTML = QUIZ_QUESTIONS.map((_, i) => {
            let cls = 'progress-dot';
            if (i === currentIndex) cls += ' active';
            else if (solved.has(i)) cls += ' solved';
            return `<button type="button" class="${cls}" data-dot-index="${i}" aria-label="Question ${i + 1}"></button>`;
        }).join('');

        dotsContainer.querySelectorAll('[data-dot-index]').forEach((dot) => {
            dot.addEventListener('click', () => {
                const newIndex = Number(dot.dataset.dotIndex);
                if (newIndex !== currentIndex) {
                    currentIndex = newIndex;
                    renderQuestion(currentIndex);
                }
            });
        });
    }

    renderQuestion(0);

    return {
        getSolvedCount: () => solved.size,
        getTotalCount: () => QUIZ_QUESTIONS.length
    };
}