/* Renders the Big O self-test quiz and the landing-page 4-question practice deck. */
import { ANSWER_OPTIONS, QUIZ_QUESTIONS } from './quiz-questions.js';

const WRONG_ANSWER_MESSAGE = 'Not quite — look closely at how many times the loop runs, then try again.';

export function initQuiz(container, { scoreBadge = null, progressFill = null } = {}) {
    if (!container) return null;

    container.innerHTML = QUIZ_QUESTIONS.map((question, questionIndex) => {
        const questionNumber = String(questionIndex + 1).padStart(2, '0');
        const optionsMarkup = ANSWER_OPTIONS.map(
            (option) => `<button type="button" class="option-button" data-option="${option}">${option}</button>`
        ).join('');

        return `
            <article class="quiz-card hardware-panel" data-question-index="${questionIndex}">
                <div class="quiz-card__header">
                    <span class="mono-label">Question ${questionNumber}</span>
                    <span class="quiz-card__status" data-quiz-status>UNSOLVED</span>
                </div>
                <pre class="code-block"><code>${question.highlightedCode}</code></pre>
                <div class="quiz-options" role="group" aria-label="Question ${questionNumber} answer options">
                    ${optionsMarkup}
                </div>
                <p class="quiz-feedback feedback-message" aria-live="polite"></p>
            </article>`;
    }).join('');

    bindQuizAnswers(container, QUIZ_QUESTIONS, '.quiz-card', { scoreBadge, progressFill });

    return container;
}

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

export function bindQuizAnswers(container, questions, cardSelector, { scoreBadge = null, progressFill = null } = {}) {
    const solvedQuestions = new Set();

    const updateProgress = () => {
        if (scoreBadge) {
            const total = questions.length;
            const isComplete = solvedQuestions.size === total;
            scoreBadge.textContent = `${solvedQuestions.size} / ${total} SOLVED${isComplete ? ' ✓' : ''}`;
            scoreBadge.classList.toggle('complete', isComplete);
            scoreBadge.classList.toggle('is-complete', isComplete);
        }
        if (progressFill) {
            const pct = (solvedQuestions.size / questions.length) * 100;
            progressFill.style.width = `${pct}%`;
        }
    };

    updateProgress();

    container.addEventListener('click', (event) => {
        const selectedButton = event.target.closest('.option-button');
        if (!selectedButton || !container.contains(selectedButton)) return;

        const card = selectedButton.closest(cardSelector);
        if (!card) return;

        const questionIndex = Number(card.dataset.questionIndex);
        const question = questions[questionIndex];
        if (!question || solvedQuestions.has(questionIndex)) return;

        const isCorrect = selectedButton.dataset.option === question.answer;
        const buttons = card.querySelectorAll('.option-button');

        buttons.forEach((button) => {
            button.classList.remove('is-correct', 'is-incorrect', 'wrong-shake');
        });

        const feedback = card.querySelector('.quiz-feedback');
        const statusBadge = card.querySelector('[data-quiz-status]');

        if (isCorrect) {
            buttons.forEach((button) => { button.disabled = true; });
            selectedButton.classList.add('is-correct');
            selectedButton.setAttribute('aria-pressed', 'true');

            if (feedback) {
                feedback.classList.remove('is-incorrect');
                feedback.classList.add('is-correct', 'is-visible');
                feedback.textContent = question.explanation;
            }
            if (statusBadge) {
                statusBadge.textContent = 'SOLVED ✓';
                statusBadge.classList.add('solved');
            }
            card.classList.add('solved');
            solvedQuestions.add(questionIndex);
        } else {
            void selectedButton.offsetWidth;
            selectedButton.classList.add('is-incorrect', 'wrong-shake');
            if (feedback) {
                feedback.classList.remove('is-correct');
                feedback.classList.add('is-incorrect', 'is-visible');
                feedback.textContent = question.wrongHint || WRONG_ANSWER_MESSAGE;
            }
            selectedButton.addEventListener('animationend', () => selectedButton.classList.remove('wrong-shake'), { once: true });
        }

        const flashTarget = card.closest('.practice-quiz') ?? card;
        triggerCardFlash(flashTarget, isCorrect);
        updateProgress();
    });

    return {
        getSolvedCount: () => solvedQuestions.size
    };
}

function triggerCardFlash(target, isCorrect) {
    target.classList.remove('is-correct-flash', 'is-incorrect-flash');
    void target.offsetWidth;
    const flashClass = isCorrect ? 'is-correct-flash' : 'is-incorrect-flash';
    target.classList.add(flashClass);
    target.addEventListener('animationend', () => target.classList.remove(flashClass), { once: true });
}