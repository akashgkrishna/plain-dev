/* Renders the left hover-to-open JS sidebar, mobile drawer, and topic previews. */
import { JS_TOPICS } from './js-topics.js';

const escapeHtml = (value) => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export function initJsSidebar({
    activeId = '01',
    basePath = './',
    totalQuestions = JS_TOPICS.length,
    lessonViewId = 'lesson01View'
} = {}) {
    const topics = Object.fromEntries(JS_TOPICS.map((topic) => [topic.id, topic]));
    const activeTopic = topics[activeId] ?? JS_TOPICS[0];

    const mobileBar = document.createElement('div');
    mobileBar.className = 'mobile-topic-bar';
    mobileBar.innerHTML = `
        <button type="button" class="mobile-topic-bar__btn" id="mobileTopicBtn" aria-expanded="false">
            <span id="mobileTopicLabel">JAVASCRIPT // ${activeTopic.label}</span>
            <span class="mobile-topic-bar__action">TOPICS ▾</span>
        </button>
    `;

    const backdrop = document.createElement('div');
    backdrop.className = 'drawer-backdrop';
    backdrop.id = 'drawerBackdrop';
    backdrop.setAttribute('aria-hidden', 'true');

    const aside = document.createElement('aside');
    aside.className = 'pd-sidebar';
    aside.id = 'pdSidebar';
    aside.setAttribute('aria-label', 'JavaScript Topics');

    const itemsMarkup = JS_TOPICS.map((topic) => {
        const isActive = topic.id === activeId;
        const isLive = topic.status === 'live';
        const isNavLink = isLive && !isActive && topic.href !== undefined;
        const inner = `
            <span class="sb-idx">${Number(topic.id)}</span>
            <span class="sb-content">
                <span class="sb-title">${escapeHtml(topic.title)}</span>
            </span>
        `;

        if (isNavLink) {
            return `<a href="${basePath}${topic.href}" class="sb-item" data-topic="${topic.id}">${inner}</a>`;
        }
        return `<button type="button" class="sb-item${isActive ? ' is-active' : ''}" data-topic="${topic.id}" ${isActive ? 'aria-current="page"' : ''}>${inner}</button>`;
    }).join('\n');

    aside.innerHTML = `
        <div class="sb-head">
            <div class="sb-head__rail">
                <span class="js-badge" aria-hidden="true">JS</span>
            </div>
            <div class="sb-head__expanded">
                <span class="sb-head__title">JAVASCRIPT // TOPICS</span>
                <button type="button" class="sb-mobile-close" id="sbMobileClose" aria-label="Close topics">CLOSE ✕</button>
            </div>
        </div>

        <nav class="sb-nav" id="sbNav">${itemsMarkup}</nav>

        <div class="sb-footer">
            <div class="sb-footer__rail">
                <span class="sb-ring" id="sbQuizRing">0/${totalQuestions}</span>
            </div>
            <div class="sb-footer__expanded">
                <div class="sb-footer__row">
                    <span>QUICK CHECK</span>
                    <span id="sbQuizCount">0 OF ${totalQuestions} SOLVED</span>
                </div>
                <div class="sb-track" aria-hidden="true">
                    <div class="sb-fill" id="sbQuizFill"></div>
                </div>
            </div>
        </div>
    `;

    const header = document.querySelector('.site-header');
    header.after(mobileBar, backdrop, aside);

    const pdSidebar = document.getElementById('pdSidebar');
    const sbNav = document.getElementById('sbNav');
    const mobileTopicBtn = document.getElementById('mobileTopicBtn');
    const mobileTopicLabel = document.getElementById('mobileTopicLabel');
    const drawerBackdrop = document.getElementById('drawerBackdrop');
    const lessonView = document.getElementById(lessonViewId);
    const topicPreviewView = document.getElementById('topicPreviewView');
    const topicPreviewCard = document.getElementById('topicPreviewCard');
    const sbQuizRing = document.getElementById('sbQuizRing');
    const sbQuizCount = document.getElementById('sbQuizCount');
    const sbQuizFill = document.getElementById('sbQuizFill');

    const isMobile = () => window.innerWidth <= 960;

    function openDesktopSidebar() {
        if (!isMobile()) pdSidebar.classList.add('is-open');
    }

    function closeDesktopSidebar({ blur = false } = {}) {
        pdSidebar.classList.remove('is-open');
        if (blur && pdSidebar.contains(document.activeElement)) {
            document.activeElement.blur();
        }
    }

    function openMobileDrawer() {
        pdSidebar.classList.add('is-mobile-open');
        drawerBackdrop.classList.add('is-open');
        mobileTopicBtn.setAttribute('aria-expanded', 'true');
    }

    function closeMobileDrawer() {
        pdSidebar.classList.remove('is-mobile-open');
        drawerBackdrop.classList.remove('is-open');
        mobileTopicBtn.setAttribute('aria-expanded', 'false');
    }

    function selectTopic(id) {
        const topic = topics[id];
        if (!topic) return;

        sbNav.querySelectorAll('.sb-item').forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.topic === id);
        });
        mobileTopicLabel.textContent = `JAVASCRIPT // ${topic.label}`;
        closeMobileDrawer();

        if (id === activeId) {
            lessonView?.classList.remove('hidden');
            topicPreviewView?.classList.add('hidden');
        } else if (topicPreviewView && topicPreviewCard) {
            lessonView?.classList.add('hidden');
            topicPreviewView.classList.remove('hidden');
            topicPreviewCard.innerHTML = `
                <div>
                    <span class="eyebrow">LESSON ${id} // COMING SOON</span>
                    <h2 class="section-title">${topic.title}</h2>
                    <p class="section-intro" style="margin-bottom:0;">${topic.desc || ''}</p>
                </div>
                <ul class="preview-list">
                    ${(topic.points || []).map((p) => `<li>${p}</li>`).join('')}
                </ul>
                <div class="preview-widget-box">⚡ ${topic.widget || ''}</div>
                <div>
                    <button type="button" class="hw-btn hw-btn--mint" id="backToCurrentLesson">← BACK TO LESSON ${activeId}</button>
                </div>
            `;
            topicPreviewCard.querySelector('#backToCurrentLesson')?.addEventListener('click', () => selectTopic(activeId));
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    sbNav.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-topic]');
        if (btn) selectTopic(btn.dataset.topic);
    });

    pdSidebar.addEventListener('pointerdown', () => {
        openDesktopSidebar();
    });

    pdSidebar.addEventListener('pointerleave', (e) => {
        if (isMobile()) return;
        if (e.pointerType && e.pointerType !== 'mouse') return;
        closeDesktopSidebar();
        if (pdSidebar.contains(document.activeElement) && !document.activeElement.matches(':focus-visible')) {
            document.activeElement.blur();
        }
    });

    pdSidebar.addEventListener('focusout', (e) => {
        if (pdSidebar.contains(e.relatedTarget)) return;
        pdSidebar.classList.remove('is-open');
    });

    document.addEventListener('pointerdown', (e) => {
        if (pdSidebar.contains(e.target) || mobileTopicBtn.contains(e.target)) return;
        closeDesktopSidebar({ blur: true });
        if (pdSidebar.classList.contains('is-mobile-open')) closeMobileDrawer();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        closeDesktopSidebar({ blur: true });
        closeMobileDrawer();
    });

    mobileTopicBtn.addEventListener('click', () => {
        pdSidebar.classList.contains('is-mobile-open') ? closeMobileDrawer() : openMobileDrawer();
    });
    document.getElementById('sbMobileClose').addEventListener('click', closeMobileDrawer);
    drawerBackdrop.addEventListener('click', closeMobileDrawer);

    window.addEventListener('resize', () => {
        if (isMobile()) {
            pdSidebar.classList.remove('is-open');
        } else {
            closeMobileDrawer();
        }
    });

    function updateProgress(solved, total = totalQuestions) {
        const pct = `${total ? (solved / total) * 100 : 0}%`;
        sbQuizRing.textContent = `${solved}/${total}`;
        sbQuizCount.textContent = `${solved} OF ${total} SOLVED`;
        sbQuizFill.style.width = pct;
    }

    return {
        updateProgress,
        closeMobileDrawer,
        selectTopic
    };
}
