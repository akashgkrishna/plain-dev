/* Big O guide page composition. */
import { initSiteNavigation } from '../shared/navigation/site-navigation.js';
import { initComplexitySlider } from './complexity-slider/complexity-slider.js';
import { initBinarySearchSection } from './binary-search/binary-search-section.js';
import { initQuiz } from './quiz/quiz.js';

const DOCUMENT_URL = 'https://medium.com/@akashgkrishna/big-o-notation-without-the-math-a-beginners-guide-with-diagrams-9ffb009c5016';

document.querySelectorAll('a.dl').forEach((link) => {
    link.href = DOCUMENT_URL;
    link.target = '_blank';
    link.rel = 'noopener';
});

initSiteNavigation();

initComplexitySlider({
    slider: document.getElementById('input-size'),
    output: document.getElementById('input-size-value'),
    barsContainer: document.getElementById('complexity-bars')
});

initBinarySearchSection({
    stage: document.querySelector('[data-instrument="guide"]'),
    targetSelect: document.getElementById('search-target'),
    resetButton: document.getElementById('reset-search'),
    statusMessage: document.getElementById('search-message')
});

initQuiz(document.getElementById('quiz'), {
    scoreBadge: document.querySelector('[data-quiz-score]'),
    progressFill: document.querySelector('[data-quiz-progress-fill]')
});
