/* Landing-page practice card built from the first real Big O quiz question. */
import {
    ANSWER_OPTIONS,
    QUIZ_QUESTIONS,
    escapeCodeSnippet
} from '../../big-o/quiz/quiz-questions.js';
import { bindQuizAnswers } from '../../big-o/quiz/quiz.js';

export function initPracticeQuiz(container) {
    const question = QUIZ_QUESTIONS[0];
    const questionCount = String(QUIZ_QUESTIONS.length).padStart(2, '0');
    const optionsMarkup = ANSWER_OPTIONS.map(
        (option) => `<button type="button" class="option-button" data-option="${option}">${option}</button>`
    ).join('');

    container.innerHTML = `
        <article class="practice-quiz__card hardware-panel" data-question-index="0">
            <div class="practice-quiz__header">
                <span class="mono-label">Sample question // Big O</span>
                <span class="mono-label">01 / ${questionCount}</span>
            </div>
            <pre class="code-block"><code>${escapeCodeSnippet(question.code)}</code></pre>
            <div class="quiz-options" role="group" aria-label="Sample practice question answer options">
                ${optionsMarkup}
            </div>
            <p class="quiz-feedback feedback-message" aria-live="polite"></p>
        </article>`;

    bindQuizAnswers(container, QUIZ_QUESTIONS, '.practice-quiz__card');
}
