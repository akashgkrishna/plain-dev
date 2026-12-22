/* Header menu behavior and current-section highlighting. */
const SECTION_LABELS = {
    guides: 'Guides',
    'interactive-demos': 'Interactive demos',
    practice: 'Practice',
    about: 'About'
};

export function initSiteNavigation() {
    const header = document.querySelector('[data-site-header]');
    if (!header) return;

    const menuButton = header.querySelector('[data-nav-toggle]');
    const navigation = header.querySelector('#primary-navigation');

    const setMenuOpen = (isOpen) => {
        header.classList.toggle('is-menu-open', isOpen);
        menuButton.setAttribute('aria-expanded', String(isOpen));
        menuButton.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    };

    menuButton.addEventListener('click', () => {
        setMenuOpen(!header.classList.contains('is-menu-open'));
    });

    navigation.addEventListener('click', (event) => {
        if (event.target.closest('a')) setMenuOpen(false);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && header.classList.contains('is-menu-open')) {
            setMenuOpen(false);
            menuButton.focus();
        }
    });

    const sectionLinks = [...document.querySelectorAll('[data-section-link]')];
    const railLinks = [...document.querySelectorAll('[data-section-rail-link]')];
    const railLabel = document.querySelector('[data-section-rail-label]');

    const sectionIds = [...new Set(sectionLinks.map((link) => link.dataset.sectionLink))];
    const sections = sectionIds
        .map((id) => ({ id, element: document.getElementById(id) }))
        .filter((section) => section.element);

    // Guide pages use static section highlighting because their targets live on the home page.
    if (sections.length === 0) {
        if (document.body.dataset.navSection) {
            highlightSection(document.body.dataset.navSection, sectionLinks, railLinks, railLabel, false);
        }
        return;
    }

    let frameRequested = false;
    let activeSectionId = '';

    const updateActiveSection = () => {
        frameRequested = false;
        const threshold = window.innerHeight * 0.35;
        let nextSectionId = sections[0].id;

        sections.forEach((section) => {
            if (section.element.getBoundingClientRect().top <= threshold) {
                nextSectionId = section.id;
            }
        });

        if (nextSectionId !== activeSectionId) {
            activeSectionId = nextSectionId;
            highlightSection(activeSectionId, sectionLinks, railLinks, railLabel, true);
        }
    };

    const requestUpdate = () => {
        if (frameRequested) return;
        frameRequested = true;
        requestAnimationFrame(updateActiveSection);
    };

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    updateActiveSection();
}

function highlightSection(activeId, sectionLinks, railLinks, railLabel, updateRailLabel) {
    sectionLinks.forEach((link) => {
        const isActive = link.dataset.sectionLink === activeId;
        link.classList.toggle('is-active', isActive);
        if (isActive) {
            link.setAttribute('aria-current', 'location');
        } else {
            link.removeAttribute('aria-current');
        }
    });

    railLinks.forEach((link) => {
        const isActive = link.dataset.sectionRailLink === activeId;
        link.classList.toggle('is-active', isActive);
        if (isActive) {
            link.setAttribute('aria-current', 'location');
        } else {
            link.removeAttribute('aria-current');
        }
    });

    if (railLabel && updateRailLabel) {
        railLabel.textContent = SECTION_LABELS[activeId] ?? activeId;
    }
}
