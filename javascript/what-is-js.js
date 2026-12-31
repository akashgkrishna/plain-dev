/* Lesson 01: What is JavaScript? — wires shared nav, backlit sidebar, 3-layer playground, explorer, and quiz. */
import { initSiteNavigation } from '../shared/navigation/site-navigation.js';
import { initJsSidebar } from './sidebar/js-sidebar.js';

initSiteNavigation();
const sidebar = initJsSidebar({
  activeId: '01',
  basePath: './',
  totalQuestions: 3,
  lessonViewId: 'lesson01View'
});

/* =========================================================================
   1. INTERACTIVE 3-LAYER PLAYGROUND (HTML / CSS / JS)
   ========================================================================= */
const pgState = { html: true, css: true, js: true, likes: 12, liked: false };
const pgStage = document.getElementById('pgStage');
const pgReadout = document.getElementById('pgReadout');

function updateLayerButtons() {
  document.querySelectorAll('.layer-switch').forEach((btn) => {
    const key = btn.dataset.layer;
    const on = pgState[key];
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', String(on));
    btn.querySelector('.layer-switch__state').textContent = on ? 'ON' : 'OFF';
  });
}

function renderPlayground(customMsg, tone) {
  updateLayerButtons();
  pgStage.classList.toggle('no-css', pgState.html && !pgState.css);

  if (!pgState.html) {
    pgStage.innerHTML = `<div class="pg-blank">[ Blank Page ]<br />HTML is OFF — there are no elements for CSS to style or JS to control.</div>`;
  } else {
    pgStage.innerHTML = `
      <div class="demo-widget">
        <div class="demo-widget__head">
          <span class="demo-widget__title">plain-dev Interactive Card</span>
          <span class="demo-widget__pill">${pgState.js ? 'JS ACTIVE' : 'STATIC'}</span>
        </div>
        <p class="demo-widget__desc">Click the button below to test whether JavaScript is listening.</p>
        <div class="demo-widget__actions">
          <button type="button" class="demo-like-btn ${pgState.liked ? 'is-liked' : ''}" id="pgLikeBtn">
            ${pgState.liked ? '♥ Liked' : '♡ Like'}
          </button>
          <span class="demo-count">${pgState.likes} likes</span>
        </div>
      </div>
    `;
  }

  if (customMsg) {
    pgReadout.textContent = customMsg;
    pgReadout.className = `pg-readout ${tone || ''}`;
    return;
  }

  if (!pgState.html) {
    pgReadout.textContent = 'HTML is OFF — without structure, nothing exists on the screen.';
    pgReadout.className = 'pg-readout is-warn';
  } else if (!pgState.css && !pgState.js) {
    pgReadout.textContent = 'Only HTML is ON — raw unstyled elements, and clicking Like does nothing.';
    pgReadout.className = 'pg-readout is-warn';
  } else if (!pgState.css && pgState.js) {
    pgReadout.textContent = 'CSS is OFF — looks plain, but click Like: JavaScript still works!';
    pgReadout.className = 'pg-readout';
  } else if (pgState.css && !pgState.js) {
    pgReadout.textContent = 'JS is OFF — the card looks polished, now try clicking Like.';
    pgReadout.className = 'pg-readout is-warn';
  } else {
    pgReadout.textContent = 'All 3 layers ON — click Like to see JavaScript update the button and counter live.';
    pgReadout.className = 'pg-readout is-ok';
  }
}

document.querySelectorAll('.layer-switch').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.layer;
    pgState[key] = !pgState[key];
    renderPlayground();
  });
});

pgStage.addEventListener('click', (e) => {
  const likeBtn = e.target.closest('#pgLikeBtn');
  if (!likeBtn) return;
  if (!pgState.js) {
    renderPlayground('JS is OFF — the button looks clickable, but nothing reacts without JavaScript!', 'is-warn');
    return;
  }
  pgState.liked = !pgState.liked;
  pgState.likes += pgState.liked ? 1 : -1;
  renderPlayground(
    pgState.liked
      ? `JS handled your click! Count updated to ${pgState.likes} without reloading.`
      : `JS handled your click! Unliked — count returned to ${pgState.likes}.`,
    'is-ok'
  );
});

document.getElementById('pgReset').addEventListener('click', () => {
  pgState.html = true;
  pgState.css = true;
  pgState.js = true;
  pgState.likes = 12;
  pgState.liked = false;
  renderPlayground();
});

renderPlayground();

/* =========================================================================
   2. SECTION 02: WHERE JAVASCRIPT RUNS EXPLORER
   ========================================================================= */
const RUN_DETAILS = {
  browser: {
    title: 'Web Browsers (Chrome, Safari, Firefox)',
    desc: 'Every browser ships with a built-in JS engine (like V8 in Chrome). It powers dropdowns, live search, form validation, and interactive apps like this page.',
    code: 'button.addEventListener("click", () => {\n  status.textContent = "Saved!";\n});'
  },
  node: {
    title: 'Node.js (Servers, APIs & CLI Tools)',
    desc: "Node.js took Chrome's V8 engine out of the browser so developers can run JavaScript on servers, read files, talk to databases, and build backend APIs.",
    code: '$ node server.js\nAPI listening on http://localhost:3000'
  },
  testing: {
    title: 'Test Automation (Playwright, Cypress, WebdriverIO)',
    desc: 'Modern QA and SDET teams write end-to-end browser and API tests directly in JavaScript or TypeScript.',
    code: 'await page.getByRole("button", { name: "Like" }).click();\nawait expect(count).toHaveText("13 likes");'
  },
  apps: {
    title: 'Desktop & Mobile Apps (Electron, React Native)',
    desc: 'Tools like VS Code, Slack, and Discord use JavaScript under the hood to run across Windows, macOS, iOS, and Android.',
    code: '// One codebase powering web, desktop, and mobile UIs\nconsole.log("Running everywhere!");'
  }
};

const runsGrid = document.getElementById('runsGrid');
const runDetail = document.getElementById('runDetail');

function renderRunDetail(key) {
  const info = RUN_DETAILS[key];
  runsGrid.querySelectorAll('.run-card').forEach((c) => {
    c.classList.toggle('is-active', c.dataset.run === key);
  });
  runDetail.innerHTML = `
    <div>
      <h3 style="font-size:18px;margin-bottom:8px;">${info.title}</h3>
      <p style="font-size:14.5px;color:var(--color-text-muted);">${info.desc}</p>
    </div>
    <pre class="run-detail__code"><code>${info.code}</code></pre>
  `;
}

runsGrid.addEventListener('click', (e) => {
  const card = e.target.closest('[data-run]');
  if (card) renderRunDetail(card.dataset.run);
});
renderRunDetail('browser');

/* =========================================================================
   3. SECTION 04: QUICK CHECK QUIZ + SIDEBAR SYNC + CURSOR SHEEN
   ========================================================================= */
const QUIZ = [
  {
    prompt: 'Which layer makes a button actually do something when clicked?',
    options: ['HTML', 'CSS', 'JavaScript'],
    correct: 2,
    ok: 'Correct — HTML creates the button, CSS styles it, and JavaScript handles the click.',
    no: 'Not quite — remember which switch you turned off to make the Like button stop reacting.'
  },
  {
    prompt: 'If you turn CSS OFF while HTML and JS stay ON, what happens?',
    options: [
      'The page goes completely blank',
      'It looks plain, but buttons still work',
      'JavaScript throws an error'
    ],
    correct: 1,
    ok: 'Correct — CSS only controls styling. Without it, the page looks plain, yet JS still runs.',
    no: 'Not quite — try toggling CSS off in the 3-Layer Playground above and click Like!'
  },
  {
    prompt: 'True or False: JavaScript is just a smaller version of Java.',
    options: ['True', 'False — totally different languages'],
    correct: 1,
    ok: 'Correct — they were designed independently and only share a similar name from 1995.',
    no: 'Not quite — Java and JavaScript are completely separate languages.'
  }
];

const solvedSet = new Set();
const pickedMap = {};
const quizGrid = document.getElementById('quizGrid');
const quizBadge = document.getElementById('quizBadge');
const quizFill = document.getElementById('quizFill');

function renderQuiz() {
  const count = solvedSet.size;
  const done = count === QUIZ.length;

  quizBadge.textContent = `${count} / ${QUIZ.length} SOLVED${done ? ' ✓' : ''}`;
  quizBadge.classList.toggle('is-complete', done);
  quizFill.style.width = `${(count / QUIZ.length) * 100}%`;
  sidebar.updateProgress(count, QUIZ.length);

  quizGrid.innerHTML = QUIZ.map((q, qi) => {
    const chosen = pickedMap[qi];
    const solved = solvedSet.has(qi);
    const fbCls = chosen === undefined ? '' : (solved ? 'is-ok' : 'is-err');
    const fbText = chosen === undefined ? '' : (solved ? q.ok : q.no);

    return `
      <article class="hardware-panel quiz-card ${solved ? 'is-solved' : ''}">
        <div class="quiz-card__top">
          <span>QUESTION 0${qi + 1}</span>
          <span class="quiz-status ${solved ? 'is-solved' : ''}">${solved ? 'SOLVED ✓' : 'UNSOLVED'}</span>
        </div>
        <p class="quiz-prompt">${q.prompt}</p>
        <div class="quiz-opts">
          ${q.options.map((opt, oi) => {
            let cls = 'quiz-opt';
            if (solved && oi === q.correct) cls += ' is-correct';
            else if (chosen === oi && oi !== q.correct) cls += ' is-wrong';
            return `<button type="button" class="${cls}" data-qi="${qi}" data-oi="${oi}" ${solved ? 'disabled' : ''}>${opt}</button>`;
          }).join('')}
        </div>
        <p class="quiz-fb ${fbCls}" aria-live="polite">${fbText}</p>
      </article>
    `;
  }).join('');

  quizGrid.querySelectorAll('.quiz-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });
}

quizGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('.quiz-opt');
  if (!btn || btn.disabled) return;
  const qi = Number(btn.dataset.qi);
  const oi = Number(btn.dataset.oi);
  pickedMap[qi] = oi;
  if (oi === QUIZ[qi].correct) solvedSet.add(qi);
  renderQuiz();
});

renderQuiz();
