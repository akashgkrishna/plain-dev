/* Landing hero interactions: grid spotlight, console tilt, feature linking, and manual pause. */

export function initHero({ instrument = null } = {}) {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    initGridSpotlight(hero);
    initConsoleTilt(hero);
    initAutoplayPause(hero, instrument);
    initFeatureSpotlight(hero, instrument);
}

function initGridSpotlight(hero) {
    if (!hero.querySelector('[data-hero-spotlight]')) return;

    hero.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch') return;
        const bounds = hero.getBoundingClientRect();
        hero.style.setProperty('--spotlight-x', `${event.clientX - bounds.left}px`);
        hero.style.setProperty('--spotlight-y', `${event.clientY - bounds.top}px`);
    });
}

function initConsoleTilt(hero) {
    const consoleElement = hero.querySelector('[data-hero-console]');
    if (!consoleElement) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    consoleElement.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch') return;
        const bounds = consoleElement.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;

        if (reducedMotion) return;
        const rotateX = (0.5 - y) * 6.4;
        const rotateY = (x - 0.5) * 6.4;
        consoleElement.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    });

    consoleElement.addEventListener('pointerleave', () => {
        consoleElement.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
}

function initAutoplayPause(hero, instrument) {
    const stage = hero.querySelector('[data-instrument="landing"]');
    if (!stage) return;

    const suspend = (event) => {
        if (event?.pointerType === 'touch') return;
        instrument?.getSession()?.actions.suspendPlayback?.();
    };
    const resume = (event) => {
        if (event?.pointerType === 'touch') return;
        instrument?.getSession()?.actions.resumePlayback?.();
    };

    stage.addEventListener('pointerenter', suspend);
    stage.addEventListener('pointerleave', resume);
    stage.addEventListener('pointerdown', () => instrument?.getSession()?.actions.enterManual?.());
    stage.addEventListener('focusin', () => instrument?.getSession()?.actions.suspendPlayback?.());
    stage.addEventListener('focusout', () => instrument?.getSession()?.actions.resumePlayback?.());
}

function initFeatureSpotlight(hero, instrument) {
    const rows = [...hero.querySelectorAll('[data-highlight]')];
    if (rows.length === 0) return;

    const activate = (row) => {
        rows.forEach((item) => item.classList.toggle('is-active', item === row));
        instrument?.setSpotlight?.(row.dataset.highlight);
    };
    const clear = () => {
        rows.forEach((item) => item.classList.remove('is-active'));
        instrument?.setSpotlight?.(null);
    };

    rows.forEach((row) => {
        row.addEventListener('pointerenter', () => activate(row));
        row.addEventListener('pointerleave', clear);
        row.addEventListener('focus', () => activate(row));
        row.addEventListener('blur', clear);
    });
}
