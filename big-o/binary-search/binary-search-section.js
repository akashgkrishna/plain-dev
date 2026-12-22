/* Wires the Big O binary-search section controls to the shared 3D instrument. */
import { createInstrument } from '../../shared/instrument/instrument.js';
import { createInstrument3D } from '../../shared/instrument/instrument-3d.js';
import {
    GUIDE_SEARCH_TARGET,
    GUIDE_SEARCH_VALUES,
    createBinarySearchSession
} from './binary-search-module.js';

export function initBinarySearchSection({ stage, targetSelect, resetButton, statusMessage }) {
    targetSelect.replaceChildren(...GUIDE_SEARCH_VALUES.map((value) => {
        const option = document.createElement('option');
        option.value = String(value);
        option.textContent = String(value);
        return option;
    }));
    targetSelect.value = String(GUIDE_SEARCH_TARGET);

    const guideModule = {
        id: 'big-o',
        numberLabel: '01',
        title: 'Big O Notation Without the Math',
        description: 'Time and space complexity with a live slider, a binary search stepper and a quiz.',
        status: 'live',
        createSession: (onChange) => createBinarySearchSession({
            values: GUIDE_SEARCH_VALUES,
            initialTarget: Number(targetSelect.value),
            onChange,
            showInputSize: false
        })
    };

    const instrument = createInstrument(stage, {
        initialModuleId: 'big-o',
        modules: [guideModule],
        createView: createInstrument3D,
        ariaLabel: '3D Binary search stepper',
        onUpdate: (session) => {
            if (!session) return;
            statusMessage.textContent = session.getMessage();
            const sessionTarget = String(session.getTarget());
            if (targetSelect.value !== sessionTarget) targetSelect.value = sessionTarget;
        }
    });

    targetSelect.addEventListener('change', () => {
        instrument.getSession()?.actions.setTarget(Number(targetSelect.value));
    });

    resetButton.addEventListener('click', () => {
        instrument.getSession()?.actions.reset();
    });

    return instrument;
}