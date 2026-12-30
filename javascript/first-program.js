/* Lesson 01: Your First Program — guide behavior and interactive widgets. */
import { initSiteNavigation } from '../shared/navigation/site-navigation.js';
import { initJsSidebar } from './sidebar/js-sidebar.js';

const sidebar = initJsSidebar();
const { togglePin, closeMobileDrawer } = sidebar;

initSiteNavigation();

const guidesModal = document.getElementById("guidesModal");

/* =========================================================================
   3. ALL GUIDES LIBRARY MODAL
   ========================================================================= */
function openGuidesModal() { guidesModal.classList.add("is-open"); }
function closeGuidesModal() { guidesModal.classList.remove("is-open"); }

document.querySelectorAll("[data-open-guides]").forEach((el) => el.addEventListener("click", openGuidesModal));
document.getElementById("closeGuidesModal").addEventListener("click", closeGuidesModal);
document.querySelectorAll("[data-close-modal]").forEach((el) => el.addEventListener("click", closeGuidesModal));
guidesModal.addEventListener("click", (e) => { if (e.target === guidesModal) closeGuidesModal(); });

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeMobileDrawer();
    closeGuidesModal();
    return;
  }
  if (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT") return;
  if (e.key === "[" && window.innerWidth > 960) {
    e.preventDefault();
    togglePin();
  }
});

/* =========================================================================
   4. LIVE MINI JS CONSOLE
   ========================================================================= */
const PRESETS = {
  greeting: 'console.log("Hello, plain-dev!");\nconsole.log("2 + 2 =", 2 + 2);\nconsole.log("JS runs top to bottom.");',
  math: 'console.log(10 + 5);\nconsole.log(12 * 4);\nconsole.log(100 / 5);',
  multi: 'console.log("1. First");\nconsole.log("2. Second");\nconsole.log("3. Third");'
};

const editor = document.getElementById("sandboxEditor");
const gutter = document.getElementById("editorGutter");
const termBody = document.getElementById("termBody");
const termBadge = document.getElementById("termBadge");
const btnRun = document.getElementById("btnRun");
const presetBtns = Array.from(document.querySelectorAll(".preset-btn"));
const PRESET_ORDER = ["greeting", "math", "multi"];
const presetRuns = {};
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
let terminalResizeAnimation = null;
let activePreset = "greeting";
let guideStep = 0;
let hintTarget = "run";
let hasRunAny = false;
let hintsDisabled = false;

function renderTerminalOutput(html) {
  const shouldAnimate = !reducedMotionQuery.matches && typeof termBody.animate === "function";
  const from = termBody.getBoundingClientRect().height;

  if (terminalResizeAnimation) {
    terminalResizeAnimation.cancel();
    terminalResizeAnimation = null;
  }
  termBody.classList.remove("is-resizing");
  termBody.style.height = "";
  termBody.innerHTML = html;

  if (!shouldAnimate) return;

  const to = termBody.getBoundingClientRect().height;
  if (Math.abs(to - from) < 0.5) return;

  termBody.classList.add("is-resizing");
  terminalResizeAnimation = termBody.animate(
    [{ height: `${from}px` }, { height: `${to}px` }],
    { duration: 260, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
  );
  terminalResizeAnimation.onfinish = () => {
    termBody.classList.remove("is-resizing");
    terminalResizeAnimation = null;
  };
  terminalResizeAnimation.oncancel = () => {
    termBody.classList.remove("is-resizing");
  };
}

function syncRunHints() {
  btnRun.classList.toggle("is-hint", hintTarget === "run");
  presetBtns.forEach((btn) => {
    btn.classList.toggle(
      "is-hint",
      hintTarget === "preset" && guideStep < PRESET_ORDER.length && btn.dataset.preset === PRESET_ORDER[guideStep]
    );
  });
}

function showConsolePlaceholder() {
  termBadge.classList.remove("is-err");
  termBadge.textContent = "READY";
  renderTerminalOutput(`<span style="color:var(--color-text-dim);font-style:italic;">Press Run to see output here.</span>`);
}

function restorePresetRun(preset) {
  const snapshot = presetRuns[preset];
  editor.value = snapshot.code;
  syncGutter();
  termBadge.classList.toggle("is-err", snapshot.isError);
  termBadge.textContent = snapshot.badgeText;
  renderTerminalOutput(snapshot.outputHtml);
}

function advanceRunHints() {
  if (hintsDisabled || hintTarget !== "run" || guideStep >= PRESET_ORDER.length) return;
  if (activePreset === PRESET_ORDER[guideStep]) {
    guideStep += 1;
    hintTarget = guideStep < PRESET_ORDER.length ? "preset" : "none";
  } else {
    hintTarget = "preset";
  }
  syncRunHints();
}

function syncGutter() {
  const lines = Math.max(3, editor.value.split("\n").length);
  gutter.textContent = Array.from({ length: lines }, (_, i) => i + 1).join("\n");
}

function formatValue(v) {
  if (typeof v === "string") return v;
  if (v === null) return "null";
  if (v === undefined) return "undefined";
  try { return typeof v === "object" ? JSON.stringify(v) : String(v); }
  catch { return String(v); }
}

function runConsole() {
  const code = editor.value;
  const output = [];
  const safeConsole = {
    log: (...args) => { if (output.length < 50) output.push(args.map(formatValue).join(" ")); },
    warn: (...args) => { if (output.length < 50) output.push("⚠ " + args.map(formatValue).join(" ")); },
    error: (...args) => { if (output.length < 50) output.push("✕ " + args.map(formatValue).join(" ")); }
  };

  try {
    if (/\b(while\s*\(\s*true\s*\)|for\s*\(\s*;\s*;\s*\))/.test(code)) {
      throw new Error("Infinite loop blocked in sandbox.");
    }
    const fn = new Function("console", `"use strict";\n${code}`);
    fn(safeConsole);

    termBadge.classList.remove("is-err");
    termBadge.textContent = `✓ ${output.length} ${output.length === 1 ? "LINE" : "LINES"}`;
    renderTerminalOutput(output.length
      ? output.map((line, i) => `<div class="term-row"><span class="term-ln">${i + 1}</span><span>${line.replace(/</g, "&lt;")}</span></div>`).join("")
      : `<span style="color:var(--color-text-dim);font-style:italic;">Ran cleanly with no output.</span>`);
  } catch (err) {
    termBadge.classList.add("is-err");
    termBadge.textContent = "ERROR";
    renderTerminalOutput(`<div class="term-err"><strong>${err.name}:</strong> ${err.message.replace(/</g, "&lt;")}</div>`);
  }

  presetRuns[activePreset] = {
    code: editor.value,
    badgeText: termBadge.textContent,
    isError: termBadge.classList.contains("is-err"),
    outputHtml: termBody.innerHTML
  };
  hasRunAny = true;
  advanceRunHints();
}

function selectPreset(preset) {
  activePreset = preset;
  presetBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.preset === preset));
  editor.value = PRESETS[preset];
  syncGutter();

  if (presetRuns[preset]) {
    restorePresetRun(preset);
    if (!hintsDisabled) {
      hintTarget = guideStep < PRESET_ORDER.length ? "preset" : "none";
    }
  } else {
    showConsolePlaceholder();
    if (!hintsDisabled) {
      const pickedIndex = PRESET_ORDER.indexOf(preset);
      if (pickedIndex >= guideStep) guideStep = pickedIndex;
      hintTarget = guideStep < PRESET_ORDER.length ? "run" : "none";
    }
  }

  if (hintsDisabled) hintTarget = "none";
  syncRunHints();
}

document.getElementById("presetGroup").addEventListener("click", (e) => {
  const btn = e.target.closest(".preset-btn");
  if (!btn) return;
  selectPreset(btn.dataset.preset);
});

function resetConsole() {
  delete presetRuns[activePreset];
  editor.value = PRESETS[activePreset];
  syncGutter();
  showConsolePlaceholder();
  if (hasRunAny) {
    hintsDisabled = true;
    hintTarget = "none";
  } else {
    hintTarget = "run";
  }
  syncRunHints();
}

editor.addEventListener("input", syncGutter);
editor.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); runConsole(); }
});
btnRun.addEventListener("click", runConsole);
document.getElementById("btnReset").addEventListener("click", resetConsole);

editor.value = PRESETS.greeting;
syncGutter();
syncRunHints();

/* =========================================================================
   5. SECTION 01: TOKEN INSPECTOR
   ========================================================================= */
const TOKEN_INFO = {
  console: { name: "console", role: "BUILT-IN OBJECT", desc: "A built-in debugging tool available in every browser and Node.js.", tip: "Tip: console also has console.warn() and console.error()." },
  dot: { name: ".", role: "DOT OPERATOR", desc: "Reaches inside the console object to pick one of its actions (methods).", tip: "Tip: You'll use the dot operator everywhere in JS, like name.toUpperCase()." },
  log: { name: "log", role: "METHOD", desc: "The action on console that prints whatever value you pass inside the parentheses.", tip: "Tip: Spelling and lowercase letters matter — logg() or Log() will fail." },
  lparen: { name: "(", role: "OPEN PARENTHESIS", desc: "Opens the input list you are handing to log().", tip: "Tip: You can pass multiple values separated by commas, like console.log('Age:', 25)." },
  str: { name: '"Hello, plain-dev!"', role: "STRING", desc: "Text wrapped in quotes so JavaScript prints it literally instead of treating it as code.", tip: "Tip: Single quotes 'Hello' and backticks `Hello` work too." },
  rparen: { name: ")", role: "CLOSE PARENTHESIS", desc: "Closes the input list and runs the log() method.", tip: "Tip: Forgetting a closing ) triggers a SyntaxError." },
  semi: { name: ";", role: "SEMICOLON", desc: "Marks the end of a statement. Optional in JS, but keeps lines unambiguous.", tip: "Tip: Try removing it in the Live Console above — it still runs!" }
};

const tokenStrip = document.getElementById("tokenStrip");
const tokName = document.getElementById("tokName");
const tokRole = document.getElementById("tokRole");
const tokDesc = document.getElementById("tokDesc");
const tokTip = document.getElementById("tokTip");

function selectToken(key) {
  const info = TOKEN_INFO[key];
  tokenStrip.querySelectorAll(".tok-chip").forEach((c) => c.classList.toggle("is-active", c.dataset.tok === key));
  tokName.textContent = info.name;
  tokRole.textContent = info.role;
  tokDesc.textContent = info.desc;
  tokTip.textContent = info.tip;
}

tokenStrip.addEventListener("click", (e) => {
  const chip = e.target.closest(".tok-chip");
  if (chip) selectToken(chip.dataset.tok);
});
selectToken("console");

/* =========================================================================
   6. SECTION 02: WHERE DOES IT RUN?
   ========================================================================= */
const ENVS = {
  browser: {
    steps: [
      'Open any webpage and press <code class="inline-code">F12</code> (or <code class="inline-code">Cmd + Option + J</code> on Mac).',
      'Click the <strong>Console</strong> tab.',
      'Type <code class="inline-code">console.log("Hello!");</code> and press Enter.'
    ],
    best: "Best for: Quick experiments, inspecting live webpages, and debugging frontend code.",
    title: "Browser DevTools — Console",
    body: '<div style="color:var(--color-accent-cyan);">&gt; console.log("Hello!");</div><div style="color:var(--color-accent-green);">Hello!</div>'
  },
  node: {
    steps: [
      'Save <code class="inline-code">console.log("Hello!");</code> in a file named <code class="inline-code">hello.js</code>.',
      'Open your terminal in that folder.',
      'Run <code class="inline-code">node hello.js</code> and press Enter.'
    ],
    best: "Best for: Running scripts, backend APIs, CLI tools, and automated test suites.",
    title: "Terminal — Node.js",
    body: '<div style="color:var(--color-accent-yellow);">$ node hello.js</div><div style="color:var(--color-accent-green);">Hello!</div>'
  }
};

const envGrid = document.getElementById("envGrid");

function renderEnv(mode) {
  document.querySelectorAll(".seg-tab").forEach((b) => {
    const act = b.dataset.env === mode;
    b.classList.toggle("is-active", act);
    b.setAttribute("aria-selected", String(act));
  });
  const e = ENVS[mode];
  envGrid.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:14px;">
      <ol class="env-steps">
        ${e.steps.map((s, i) => `<li><span class="step-badge">${i + 1}</span><span>${s}</span></li>`).join("")}
      </ol>
      <p class="env-best">${e.best}</p>
    </div>
    <div class="mini-term">
      <div class="mini-term__bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span><span style="margin-left:6px;">${e.title}</span></div>
      <div style="padding:14px;display:flex;flex-direction:column;gap:6px;">${e.body}</div>
    </div>
  `;
}

document.querySelectorAll(".seg-tab").forEach((b) => b.addEventListener("click", () => renderEnv(b.dataset.env)));
renderEnv("browser");

/* =========================================================================
   7. SECTION 03: TOP-TO-BOTTOM ORDER STEPPER
   ========================================================================= */
const STEP_DATA = [
  { code: 'console.log("1. Wake up");', out: "1. Wake up" },
  { code: 'console.log("2. Hit snooze");', out: "2. Hit snooze", toggleable: true },
  { code: 'console.log("3. Make coffee");', out: "3. Make coffee" },
  { code: 'console.log("4. Write JS");', out: "4. Write JS" }
];

const stepper = { idx: 0, line2Commented: true };
const stepperCode = document.getElementById("stepperCode");
const stepperOut = document.getElementById("stepperOut");
const stepperBadge = document.getElementById("stepperBadge");
const stepperCaption = document.getElementById("stepperCaption");
const stepPrev = document.getElementById("stepPrev");
const stepNext = document.getElementById("stepNext");

function renderStepper() {
  const s = stepper.idx;
  stepperCode.innerHTML = STEP_DATA.map((item, i) => {
    const ln = i + 1;
    const isCom = Boolean(item.toggleable && stepper.line2Commented);
    const isAct = s === ln;
    const cls = isAct ? (isCom ? "is-skipped" : "is-active") : "";
    return `
      <div class="stepper-line ${cls} ${isCom ? "is-comment" : ""}">
        <span class="stepper-ln">${ln}</span>
        <span class="stepper-text">${isCom ? "// " + item.code : item.code}</span>
      </div>
    `;
  }).join("");

  const printed = [];
  for (let i = 0; i < s; i++) {
    const isCom = Boolean(STEP_DATA[i].toggleable && stepper.line2Commented);
    if (!isCom) printed.push(STEP_DATA[i].out);
  }

  stepperOut.innerHTML = printed.length
    ? printed.map((p, i) => `<div class="term-row"><span class="term-ln">${i + 1}</span><span>${p}</span></div>`).join("")
    : `<span style="color:var(--color-text-dim);font-style:italic;">Nothing printed yet...</span>`;

  if (s === 0) {
    stepperBadge.textContent = "READY";
    stepperCaption.textContent = "Press Next Step to start at Line 1.";
  } else {
    const item = STEP_DATA[s - 1];
    const isCom = Boolean(item.toggleable && stepper.line2Commented);
    stepperBadge.textContent = isCom ? "SKIPPED" : "PRINTED";
    stepperCaption.textContent = isCom
      ? `Line ${s} starts with // — JavaScript skips it completely.`
      : `Line ${s} runs and prints "${item.out}".`;
  }

  stepPrev.disabled = s === 0;
  stepNext.disabled = s === STEP_DATA.length;
}

stepPrev.addEventListener("click", () => { if (stepper.idx > 0) { stepper.idx--; renderStepper(); } });
stepNext.addEventListener("click", () => { if (stepper.idx < STEP_DATA.length) { stepper.idx++; renderStepper(); } });
document.getElementById("stepReset").addEventListener("click", () => { stepper.idx = 0; renderStepper(); });
document.getElementById("toggleCommentBtn").addEventListener("click", () => {
  stepper.line2Commented = !stepper.line2Commented;
  renderStepper();
});
renderStepper();

/* =========================================================================
   8. SECTION 04: BREAK IT & FIX IT
   ========================================================================= */
const ERRORS = [
  {
    title: "1. Missing Quote",
    broken: 'console.log("Hello);',
    fixed: 'console.log("Hello");',
    err: "SyntaxError: Invalid or unexpected token",
    ok: "✓ Output: Hello",
    note: "Every opening quote needs a matching closing quote to end the text."
  },
  {
    title: "2. Wrong Case",
    broken: 'Console.log("Hi");',
    fixed: 'console.log("Hi");',
    err: "ReferenceError: Console is not defined",
    ok: "✓ Output: Hi",
    note: "JavaScript is case-sensitive — console must be all lowercase."
  },
  {
    title: "3. Missing Parenthesis",
    broken: 'console.log("Done";',
    fixed: 'console.log("Done");',
    err: "SyntaxError: missing ) after argument list",
    ok: "✓ Output: Done",
    note: "Every opening ( must be closed with a matching )."
  }
];

const fixedState = [false, false, false];
const errorGrid = document.getElementById("errorGrid");

function renderErrors() {
  errorGrid.innerHTML = ERRORS.map((item, i) => {
    const isFixed = fixedState[i];
    return `
      <article class="hardware-panel error-card ${isFixed ? "is-fixed" : ""}">
        <h3 class="error-card__title">${item.title}</h3>
        <pre class="error-card__code"><code>${isFixed ? item.fixed : item.broken}</code></pre>
        <div class="error-card__actions">
          <button type="button" class="hw-btn ${!isFixed ? "hw-btn--rose" : ""}" data-err-act="broken" data-err-i="${i}">RUN BROKEN</button>
          <button type="button" class="hw-btn ${isFixed ? "hw-btn--mint" : ""}" data-err-act="fixed" data-err-i="${i}">FIX IT ✓</button>
        </div>
        <div class="error-card__out ${isFixed ? "is-fixed" : ""}">${isFixed ? item.ok : item.err}</div>
        <p class="error-card__note">${item.note}</p>
      </article>
    `;
  }).join("");
}

errorGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-err-i]");
  if (!btn) return;
  fixedState[Number(btn.dataset.errI)] = btn.dataset.errAct === "fixed";
  renderErrors();
});
renderErrors();

/* =========================================================================
   9. SECTION 05: TEST YOURSELF (2x2 QUIZ + CURSOR SHEEN + SIDEBAR SYNC)
   ========================================================================= */
const QUIZ = [
  {
    code: 'console.log("A");\nconsole.log("B");',
    prompt: "What prints first?",
    options: ["A", "B", "A and B together", "Nothing"],
    correct: 0,
    ok: "Correct — JavaScript reads top to bottom, so line 1 prints A first.",
    no: "Not quite — JS always starts at line 1 and runs downward."
  },
  {
    code: '// console.log("Secret");\nconsole.log("Visible");',
    prompt: "What appears in the console?",
    options: ["Secret", "Visible", "Both lines", "SyntaxError"],
    correct: 1,
    ok: "Correct — // turns line 1 into a comment, so only Visible prints.",
    no: "Not quite — lines starting with // are skipped by JavaScript."
  },
  {
    code: 'Console.log("Hi");',
    prompt: "What happens when you run this?",
    options: ["Prints Hi", "ReferenceError (case matters)", "Prints undefined", "Nothing"],
    correct: 1,
    ok: "Correct — JavaScript is case-sensitive, so Console (capital C) is undefined.",
    no: "Not quite — look closely at the capital C in Console."
  },
  {
    code: "console.log(10 + 5);",
    prompt: "What prints?",
    options: ['"10 + 5"', "15", "105", "Error"],
    correct: 1,
    ok: "Correct — without quotes, JavaScript evaluates 10 + 5 first and prints 15.",
    no: "Not quite — there are no quotes, so JS does the math first."
  }
];

const solvedSet = new Set();
const pickedMap = {};
const quizGrid = document.getElementById("quizGrid");
const quizBadge = document.getElementById("quizBadge");
const quizFill = document.getElementById("quizFill");

function renderQuiz() {
  const count = solvedSet.size;
  const done = count === QUIZ.length;
  const pct = `${(count / QUIZ.length) * 100}%`;

  quizBadge.textContent = `${count} / ${QUIZ.length} SOLVED${done ? " ✓" : ""}`;
  quizBadge.classList.toggle("is-complete", done);
  quizFill.style.width = pct;
  sidebar.updateProgress(count, QUIZ.length);

  quizGrid.innerHTML = QUIZ.map((q, qi) => {
    const chosen = pickedMap[qi];
    const solved = solvedSet.has(qi);
    const fbCls = chosen === undefined ? "" : (solved ? "is-ok" : "is-err");
    const fbText = chosen === undefined ? "" : (solved ? q.ok : q.no);

    return `
      <article class="hardware-panel quiz-card ${solved ? "is-solved" : ""}">
        <div class="quiz-card__top">
          <span>QUESTION 0${qi + 1}</span>
          <span class="quiz-status ${solved ? "is-solved" : ""}">${solved ? "SOLVED ✓" : "UNSOLVED"}</span>
        </div>
        <pre class="quiz-code"><code>${q.code}</code></pre>
        <p class="quiz-prompt">${q.prompt}</p>
        <div class="quiz-opts">
          ${q.options.map((opt, oi) => {
            let cls = "quiz-opt";
            if (solved && oi === q.correct) cls += " is-correct";
            else if (chosen === oi && oi !== q.correct) cls += " is-wrong";
            return `<button type="button" class="${cls}" data-qi="${qi}" data-oi="${oi}" ${solved ? "disabled" : ""}>${opt}</button>`;
          }).join("")}
        </div>
        <p class="quiz-fb ${fbCls}" aria-live="polite">${fbText}</p>
      </article>
    `;
  }).join("");

  // Attach cursor-tracking smoked-glass sheen to quiz cards
  quizGrid.querySelectorAll(".quiz-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });
}

quizGrid.addEventListener("click", (e) => {
  const btn = e.target.closest(".quiz-opt");
  if (!btn || btn.disabled) return;
  const qi = Number(btn.dataset.qi);
  const oi = Number(btn.dataset.oi);
  pickedMap[qi] = oi;
  if (oi === QUIZ[qi].correct) solvedSet.add(qi);
  renderQuiz();
});

renderQuiz();
