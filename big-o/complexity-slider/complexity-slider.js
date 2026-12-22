/* Renders the input-size slider and its live complexity bar chart. */
const COMPLEXITY_ROWS = [
    { label: 'O(1)', calculateSteps: () => 1, tone: 'green' },
    { label: 'O(log n)', calculateSteps: (items) => Math.max(1, Math.ceil(Math.log2(items))), tone: 'cyan' },
    { label: 'O(n)', calculateSteps: (items) => items, tone: 'blue' },
    { label: 'O(n log n)', calculateSteps: (items) => Math.max(1, Math.round(items * Math.log2(items))), tone: 'amber' },
    { label: 'O(n²)', calculateSteps: (items) => items * items, tone: 'rose' }
];

export function initComplexitySlider({ slider, output, barsContainer }) {
    const rows = COMPLEXITY_ROWS.map((complexity) => {
        const row = document.createElement('div');
        row.className = 'complexity-row';

        const label = document.createElement('span');
        label.className = 'complexity-row__label';
        label.textContent = complexity.label;

        const track = document.createElement('span');
        track.className = 'complexity-row__track';

        const bar = document.createElement('span');
        bar.className = `complexity-row__bar complexity-row__bar--${complexity.tone}`;
        track.append(bar);

        const steps = document.createElement('span');
        steps.className = 'complexity-row__steps';

        row.append(label, track, steps);
        barsContainer.append(row);

        return { ...complexity, bar, steps };
    });

    const render = () => {
        const items = Number(slider.value);
        const min = slider.min !== '' ? Number(slider.min) : 0;
        const max = slider.max !== '' ? Number(slider.max) : 100;
        const pct = max > min ? ((items - min) / (max - min)) * 100 : 0;
        slider.style.setProperty('--slider-pct', `${pct.toFixed(1)}%`);

        const maxSteps = items * items;
        output.textContent = String(items);

        rows.forEach((row) => {
            const stepCount = row.calculateSteps(items);
            row.bar.style.width = `${(stepCount / maxSteps) * 100}%`;
            row.steps.textContent = String(stepCount);
        });
    };

    slider.addEventListener('input', render);
    render();
}