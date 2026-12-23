/* Landing-page composition: navigation, 3D Smoked Acrylic console, hero interactions, demos, and practice deck. */
import { initSiteNavigation } from '../shared/navigation/site-navigation.js';
import { createInstrument } from '../shared/instrument/instrument.js';
import { createInstrument3D } from '../shared/instrument/instrument-3d.js';
import {
    FEATURED_SEARCH_TARGET,
    FEATURED_SEARCH_VALUES,
    createBinarySearchSession
} from '../big-o/binary-search/binary-search-module.js';
import { readGuideCatalog } from './guides/guide-catalog.js';
import { initHero } from './hero/hero.js';
import { initDemoInteractions } from './demos/demo-interactions.js';
import { initPracticeDeck } from './practice/practice.js';

initSiteNavigation();

function initInteractiveSections() {
    const practiceContainer = document.querySelector('[data-practice-quiz]');
    if (practiceContainer) {
        initPracticeDeck(practiceContainer);
    }
    initDemoInteractions();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInteractiveSections);
} else {
    initInteractiveSections();
}

const instrumentModules = readGuideCatalog().map((guide) => ({
    ...guide,
    createSession: guide.id === 'big-o'
        ? (onChange) => createBinarySearchSession({
            values: FEATURED_SEARCH_VALUES,
            initialTarget: FEATURED_SEARCH_TARGET,
            onChange,
            autoPlay: true,
            loopPlayback: true,
            animate: true
        })
        : null
}));

const instrument = createInstrument(document.querySelector('[data-instrument="landing"]'), {
    initialModuleId: 'big-o',
    modules: instrumentModules,
    createView: createInstrument3D,
    ariaLabel: 'Plain Dev 3D Big O study instrument'
});

initHero({ instrument });