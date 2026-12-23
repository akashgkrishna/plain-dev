/* Renders the Big O 2x2 self-test quiz and exports shared answer-grading helpers. */
import { ANSWER_OPTIONS, QUIZ_QUESTIONS } from './quiz-questions.js';

export const WRONG_ANSWER_MESSAGE = 'Not quite — look closely at how many times the loop runs, then try again.';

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

export function triggerCardFlash(target, isCorrect) {
    target.classList.remove('is-correct-flash', 'is-incorrect-flash');
    void target.offsetWidth;
    const flashClass = isCorrect ? 'is-correct-flash' : 'is-incorrect-flash';
    target.classList.add(flashClass);
    target.addEventListener('animationend', () => target.classList.remove(flashClass), { once: true });
}