/* Flat dark anodized instrument slab built from DOM, CSS, and inline SVG. */

const GRAPH = {
    left: 32,
    right: 356,
    top: 24,
    bottom: 92,
    logValueAt: (t) => 0.16 + 0.7 * (Math.log2(1 + 9 * t) / Math.log2(10))
};

const REGION_MAP = {
    slider: 'slider',
    array: 'array',
    graph: 'graph',
    status: 'status'
};

export function createInstrumentSlab(container, { onAction, onSliderValue, ariaLabel }) {
    container.classList.add('instrument-stage--slab');

    const root = document.createElement('div');
    root.className = 'instrument-slab';
    root.setAttribute('role', 'group');
    root.setAttribute('aria-label', ariaLabel);

    const graphPath = buildLogPath();
    const initialPoint = graphPoint(0.6, GRAPH.logValueAt);

    root.innerHTML = `
        <div class="slab-top">
            <div class="slab-dashes" aria-hidden="true">
                <span class="slab-dash is-active"></span>
                <span class="slab-dash"></span>
                <span class="slab-dash"></span>
                <span class="slab-dash"></span>
            </div>
            <div class="slab-mode" data-mode-pill>
                <span class="slab-mode__dot" aria-hidden="true"></span>
                <span data-mode-label>AUTO</span>
            </div>
        </div>

        <div class="slab-screen">
            <div class="slab-screen__header">
                <span>ALGORITHM VISUALIZER // BIG O STEPPER</span>
                <span class="slab-screen__code" aria-hidden="true">&lt;/&gt;</span>
            </div>

            <div class="slab-status slab-region" data-region="status">
                <span data-status-text></span>
                <span class="slab-cursor" data-cursor aria-hidden="true"></span>
            </div>

            <div class="slab-array-block slab-region" data-region="array">
                <div class="slab-array" data-array></div>
                <div class="slab-pointers" data-pointers>
                    <span class="slab-pointer" data-pointer="low">low</span>
                    <span class="slab-pointer slab-pointer--mid" data-pointer="mid">mid</span>
                    <span class="slab-pointer" data-pointer="high">high</span>
                </div>
            </div>

            <div class="slab-graph-block slab-region" data-region="graph">
                <svg class="slab-graph" viewBox="0 0 380 118" preserveAspectRatio="xMidYMid meet"
                     role="img" aria-label="Complexity graph comparing O(n) linear search and O(log n) binary search">
                    <line x1="32" y1="46" x2="356" y2="46" stroke="#1A202A" stroke-width="1"/>
                    <line x1="32" y1="69" x2="356" y2="69" stroke="#1A202A" stroke-width="1"/>
                    <line x1="32" y1="24" x2="32" y2="92" stroke="#2A3240" stroke-width="1"/>
                    <line x1="32" y1="92" x2="356" y2="92" stroke="#2A3240" stroke-width="1"/>
                    <line x1="32" y1="81.12" x2="356" y2="30.56" stroke="#5BA4FF" stroke-width="1.3"
                          stroke-dasharray="5 5" opacity="0.78"/>
                    <path d="${graphPath}" fill="none" stroke="#2DD4A0" stroke-width="2"
                          stroke-linecap="round" class="slab-graph__curve"/>
                    <line data-graph-guide x1="${initialPoint.x}" y1="24" x2="${initialPoint.x}" y2="92"
                          stroke="rgba(45, 212, 160, 0.22)" stroke-width="1" stroke-dasharray="3 4"/>
                    <g data-graph-log-marker class="slab-graph__marker"
                       style="transform: translate(${initialPoint.x.toFixed(2)}px, ${initialPoint.y.toFixed(2)}px)">
                        <circle r="8" class="slab-graph__halo"/>
                        <circle r="3.8" class="slab-graph__dot"/>
                    </g>
                    <text x="164" y="35" fill="#7FB2F5" font-size="10" font-weight="500"
                          font-family="IBM Plex Mono, ui-monospace, monospace">O(n) Linear</text>
                    <text x="226" y="68" fill="#2DD4A0" font-size="10" font-weight="500"
                          font-family="IBM Plex Mono, ui-monospace, monospace">O(log n)</text>
                    <text x="194" y="111" fill="#8A94A6" font-size="10" font-weight="500"
                          text-anchor="middle" font-family="IBM Plex Mono, ui-monospace, monospace">Input Size (N)</text>
                </svg>
            </div>
        </div>

        <div class="slab-deck">
            <div class="slab-slider-block slab-region" data-region="slider">
                <div class="slab-slider-meta">
                    <span data-slider-caption>INPUT SIZE (N)</span>
                    <span class="slab-slider-value" data-slider-value>N = 128</span>
                    <span data-slider-meta>STEPS: log₂N = 7 max</span>
                </div>
                <input class="slab-slider" type="range" min="0" max="5" step="1" value="3"
                       aria-label="Input size (N)">
            </div>

            <div class="slab-controls">
                <div class="slab-buttons" role="group" aria-label="Stepper controls">
                    <button type="button" class="slab-button" data-action="previous" aria-label="Previous step">◀ PREV</button>
                    <button type="button" class="slab-button" data-action="next" aria-label="Next step">NEXT ▶</button>
                    <button type="button" class="slab-button" data-action="play" aria-label="Pause playback">PAUSE ❚❚</button>
                </div>
                <div class="slab-readout">
                    <span class="slab-readout__main" data-readout-main data-tone="muted">READY</span>
                    <span class="slab-readout__detail" data-readout-detail>search(11) → press NEXT</span>
                </div>
            </div>
        </div>

        <p class="visually-hidden" data-announcement aria-live="polite"></p>`;

    container.appendChild(root);

    const elements = {
        modeLabel: root.querySelector('[data-mode-label]'),
        status: root.querySelector('[data-region="status"]'),
        statusText: root.querySelector('[data-status-text]'),
        cursor: root.querySelector('[data-cursor]'),
        array: root.querySelector('[data-array]'),
        pointerLow: root.querySelector('[data-pointer="low"]'),
        pointerMid: root.querySelector('[data-pointer="mid"]'),
        pointerHigh: root.querySelector('[data-pointer="high"]'),
        graphGuide: root.querySelector('[data-graph-guide]'),
        graphLogMarker: root.querySelector('[data-graph-log-marker]'),
        sliderBlock: root.querySelector('[data-region="slider"]'),
        sliderCaption: root.querySelector('[data-slider-caption]'),
        sliderValue: root.querySelector('[data-slider-value]'),
        sliderMeta: root.querySelector('[data-slider-meta]'),
        slider: root.querySelector('.slab-slider'),
        previousButton: root.querySelector('[data-action="previous"]'),
        nextButton: root.querySelector('[data-action="next"]'),
        playButton: root.querySelector('[data-action="play"]'),
        readoutMain: root.querySelector('[data-readout-main]'),
        readoutDetail: root.querySelector('[data-readout-detail]'),
        announcement: root.querySelector('[data-announcement]')
    };

    let cellElements = [];
    let arraySignature = '';
    let lastAnnouncement = '';

    elements.previousButton.addEventListener('click', () => onAction('previous'));
    elements.nextButton.addEventListener('click', () => onAction('next'));
    elements.playButton.addEventListener('click', () => onAction('play'));
    elements.slider.addEventListener('input', () => {
        const maximum = Number(elements.slider.max) || 5;
        onSliderValue(Number(elements.slider.value) / maximum);
    });

    function update({ viewState, controls, announcement }) {
        if (!viewState) return;

        const values = viewState.values;
        const signature = values.join(',');
        if (signature !== arraySignature) {
            arraySignature = signature;
            elements.array.style.setProperty('--array-count', String(values.length));
            elements.array.innerHTML = values
                .map((value) => `<div class="slab-cell">${value}</div>`)
                .join('');
            cellElements = [...elements.array.children];
        }

        root.dataset.mode = viewState.autoMode ? 'auto' : 'manual';
        elements.modeLabel.textContent = viewState.autoMode ? 'AUTO' : 'MANUAL';

        elements.statusText.textContent = viewState.message.label;
        elements.status.classList.toggle('is-found', viewState.isDone);
        elements.status.classList.toggle('is-searching', viewState.message.kind === 'searching');
        elements.cursor.classList.toggle('is-hidden', !viewState.cursorVisible);

        cellElements.forEach((cell, index) => {
            const isCurrentMid = index === viewState.mid;
            const isEliminated = viewState.mid >= 0
                && !isCurrentMid
                && (index < viewState.low || index > viewState.high);
            cell.classList.toggle('is-mid', isCurrentMid);
            cell.classList.toggle('is-found', isCurrentMid && viewState.isDone);
            cell.classList.toggle('is-eliminated', isEliminated);
        });

        updatePointers(viewState);

        const markerValue = controls.slider.available ? controls.slider.value : 0.6;
        const logPoint = graphPoint(markerValue, GRAPH.logValueAt);
        elements.graphGuide.setAttribute('x1', logPoint.x.toFixed(2));
        elements.graphGuide.setAttribute('x2', logPoint.x.toFixed(2));
        elements.graphLogMarker.style.transform = `translate(${logPoint.x.toFixed(2)}px, ${logPoint.y.toFixed(2)}px)`;

        elements.previousButton.disabled = controls.previous.disabled;
        elements.nextButton.disabled = controls.next.disabled;
        elements.playButton.disabled = controls.play.disabled;
        elements.playButton.textContent = controls.play.active ? 'PAUSE ❚❚' : 'PLAY ▶';
        elements.playButton.setAttribute('aria-label', controls.play.active ? 'Pause playback' : 'Play playback');

        const slider = controls.slider;
        elements.sliderBlock.hidden = !slider.available;
        elements.slider.disabled = !slider.available;
        if (slider.available) {
            const maximumStep = slider.steps ?? 5;
            elements.slider.max = String(maximumStep);
            elements.slider.value = String(Math.round(slider.value * maximumStep));
            elements.sliderCaption.textContent = slider.caption ?? 'INPUT SIZE (N)';
            elements.sliderValue.textContent = slider.displayValue ?? '';
            elements.sliderMeta.textContent = slider.meta ?? '';
            elements.slider.setAttribute('aria-label', slider.caption ?? 'Input size (N)');
            elements.slider.setAttribute('aria-valuetext', slider.displayValue ?? '');
        }

        elements.readoutMain.textContent = viewState.readout.main;
        elements.readoutMain.dataset.tone = viewState.readout.tone;
        elements.readoutDetail.textContent = viewState.readout.detail;

        if (announcement !== lastAnnouncement) {
            lastAnnouncement = announcement;
            elements.announcement.textContent = announcement ?? '';
        }
    }

    function updatePointers(viewState) {
        const count = viewState.values.length;
        const clamp = (value) => Math.min(92, Math.max(8, value));
        const centerForIndex = (index) => ((index + 0.5) / count) * 100;
        const minimumGap = 13;

        let lowPosition = clamp(centerForIndex(viewState.low));
        let highPosition = clamp(centerForIndex(viewState.high));
        const midPosition = viewState.mid >= 0 ? clamp(centerForIndex(viewState.mid)) : null;

        if (midPosition !== null) {
            if (Math.abs(midPosition - lowPosition) < minimumGap) {
                lowPosition = clamp(midPosition - minimumGap);
            }
            if (Math.abs(midPosition - highPosition) < minimumGap) {
                highPosition = clamp(midPosition + minimumGap);
            }
        } else if (Math.abs(highPosition - lowPosition) < minimumGap) {
            highPosition = clamp(lowPosition + minimumGap);
        }

        elements.pointerLow.style.left = `${lowPosition}%`;
        elements.pointerHigh.style.left = `${highPosition}%`;
        elements.pointerMid.hidden = midPosition === null;
        if (midPosition !== null) {
            elements.pointerMid.style.left = `${midPosition}%`;
            elements.pointerMid.classList.toggle('is-found', viewState.isDone);
        }
    }

    function setSpotlight(part) {
        root.querySelectorAll('.slab-region').forEach((region) => region.classList.remove('is-spotlight'));
        if (!part) return;
        const regionName = REGION_MAP[part] ?? 'status';
        root.querySelector(`[data-region="${regionName}"]`)?.classList.add('is-spotlight');
    }

    function destroy() {
        root.remove();
        container.classList.remove('instrument-stage--slab');
    }

    return { update, setSpotlight, destroy };
}

function buildLogPath() {
    const points = [];
    for (let step = 0; step <= 48; step += 1) {
        const t = step / 48;
        const point = graphPoint(t, GRAPH.logValueAt);
        points.push(`${step === 0 ? 'M' : 'L'} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`);
    }
    return points.join(' ');
}

function graphPoint(t, valueAt) {
    const x = GRAPH.left + t * (GRAPH.right - GRAPH.left);
    const y = GRAPH.bottom - valueAt(t) * (GRAPH.bottom - GRAPH.top);
    return { x, y };
}
