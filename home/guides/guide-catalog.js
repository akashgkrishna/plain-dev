/* Collects guide metadata from the landing-page guide cards for the instrument module bay. */
export function readGuideCatalog(root = document) {
    return [...root.querySelectorAll('[data-guide-list] [data-guide-key]')].map((card, index) => ({
        id: card.dataset.guideKey,
        numberLabel: card.querySelector('.guide-card__number')?.textContent.trim() || String(index + 1).padStart(2, '0'),
        title: card.querySelector('.guide-card__title')?.textContent.trim() || card.dataset.guideKey,
        description: card.querySelector('.guide-card__description')?.textContent.trim() || '',
        status: card.dataset.guideStatus === 'live' ? 'live' : 'coming-soon'
    }));
}
