/* Lesson 03: Variables & Types — guide interactions and shared sidebar wiring. */
import { initSiteNavigation } from '../../shared/navigation/site-navigation.js';
import { initJsSidebar } from '../sidebar/js-sidebar.js';

const sidebar = initJsSidebar({
  activeId: '03',
  basePath: '../',
  totalQuestions: 4,
  lessonViewId: 'lesson03View'
});

initSiteNavigation();

(() => {
      const stepSections = Array.from(document.querySelectorAll("[data-step]"));
      const stepProgressLabel = document.getElementById("stepProgressLabel");
      const stepProgressTitle = document.getElementById("stepProgressTitle");
      const stepProgressFill = document.getElementById("stepProgressFill");

      function updateStepProgress() {
        if (!stepSections.length) return;
        const threshold = Math.min(window.innerHeight * 0.38, 280);
        let active = stepSections[0];
        for (let i = 0; i < stepSections.length; i++) {
          const rect = stepSections[i].getBoundingClientRect();
          if (rect.top <= threshold) active = stepSections[i];
        }
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
        if (atBottom) active = stepSections[stepSections.length - 1];

        const num = Number(active.dataset.step) || 1;
        const title = active.dataset.stepTitle || "";
        stepProgressLabel.textContent = `Step ${num} of ${stepSections.length}`;
        stepProgressTitle.textContent = title;
        stepProgressFill.style.width = `${(num / stepSections.length) * 100}%`;
      }

      window.addEventListener("scroll", updateStepProgress, { passive: true });
      window.addEventListener("resize", updateStepProgress);
      updateStepProgress();

      /* =========================================================================
         6. STEP 1: HERO INTERACTIVE CODE EDITOR (ALEX'S PROFILE)
         ========================================================================= */
      const HERO_DEFAULTS = {
        let: "let age = 30;\nconsole.log(age);",
        const: 'const name = "Alex";\nconsole.log(name);'
      };

      let heroTab = "let";
      const heroTabGroup = document.getElementById("heroTabGroup");
      const heroEditor = document.getElementById("heroEditor");
      const heroGutter = document.getElementById("heroGutter");
      const heroPrompt = document.getElementById("heroPrompt");
      const heroBadge = document.getElementById("heroBadge");
      const heroOutput = document.getElementById("heroOutput");

      function formatValue(v) {
        if (typeof v === "string") return v;
        if (v === null) return "null";
        if (v === undefined) return "undefined";
        try { return typeof v === "object" ? JSON.stringify(v) : String(v); }
        catch { return String(v); }
      }

      function syncHeroGutter() {
        const lines = Math.max(3, heroEditor.value.split("\n").length);
        heroGutter.textContent = Array.from({ length: lines }, (_, i) => i + 1).join("\n");
      }

      function setHeroTab(tab, customCode, promptMsg) {
        heroTab = tab;
        heroTabGroup.querySelectorAll("[data-hero-tab]").forEach((btn) => {
          const act = btn.dataset.heroTab === tab;
          btn.classList.toggle("is-active", act);
          btn.setAttribute("aria-selected", String(act));
        });
        heroEditor.value = customCode !== undefined ? customCode : HERO_DEFAULTS[tab];
        syncHeroGutter();
        heroPrompt.textContent = promptMsg || "Click a button above or edit the code, then press Run.";
        heroBadge.classList.remove("is-err");
        heroBadge.textContent = "READY";
        heroOutput.innerHTML = `<span style="color:var(--color-text-dim);font-style:italic;">Press Run to see the result.</span>`;
      }

      function runHeroCode() {
        const code = heroEditor.value;
        const logs = [];
        const safeConsole = {
          log: (...args) => { if (logs.length < 30) logs.push(args.map(formatValue).join(" ")); }
        };

        try {
          if (/\b(while\s*\(\s*true\s*\)|for\s*\(\s*;\s*;\s*\))/.test(code)) {
            throw new Error("Infinite loop blocked in sandbox.");
          }
          new Function("console", `"use strict";\n${code}`)(safeConsole);

          heroBadge.classList.remove("is-err");
          heroBadge.textContent = "RAN ✓";
          let noteHtml = "";
          if (/age\s*=\s*31/.test(code) && logs.includes("31")) {
            noteHtml = `<div class="hero-editor__note">It worked. Alex had a birthday, so age changed from 30 to 31.</div>`;
          }
          heroOutput.innerHTML = (logs.length
            ? logs.map((line, i) => `<div class="term-row"><span class="term-ln">${i + 1}</span><span>${line.replace(/</g, "&lt;")}</span></div>`).join("")
            : `<span style="color:var(--color-text-dim);font-style:italic;">Ran with no output.</span>`) + noteHtml;
          heroPrompt.textContent = "Code ran. Try the other button or edit the code.";
        } catch (err) {
          heroBadge.classList.add("is-err");
          heroBadge.textContent = "ERROR";
          const isConstErr = err.name === "TypeError" && /constant|Assignment/i.test(err.message);
          const errLine = isConstErr
            ? "TypeError: Assignment to constant variable."
            : `${err.name}: ${err.message.replace(/</g, "&lt;")}`;
          const extraNote = isConstErr
            ? `<div class="hero-editor__note hero-editor__note--err">Alex's name was saved with const, so it cannot be changed.</div>`
            : "";
          heroOutput.innerHTML = `<div class="term-err"><strong>${errLine}</strong>${extraNote}</div>`;
          heroPrompt.textContent = "JavaScript stopped the change and showed an error.";
        }
      }

      heroTabGroup.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-hero-tab]");
        if (btn) setHeroTab(btn.dataset.heroTab);
      });

      document.getElementById("btnBirthday").addEventListener("click", () => {
        setHeroTab(
          "let",
          "let age = 30;\nage = 31;\nconsole.log(age);",
          "Code updated — press Run to see what happens."
        );
      });

      document.getElementById("btnChangeName").addEventListener("click", () => {
        setHeroTab(
          "const",
          'const name = "Alex";\nname = "Sam";\nconsole.log(name);',
          "Code updated — press Run to see what happens."
        );
      });

      document.getElementById("heroResetBtn").addEventListener("click", () => {
        setHeroTab(heroTab);
      });

      document.getElementById("heroRunBtn").addEventListener("click", runHeroCode);
      heroEditor.addEventListener("input", syncHeroGutter);
      heroEditor.addEventListener("keydown", (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); runHeroCode(); }
      });

      setHeroTab("let");

      /* =========================================================================
         7. STEP 2: ANATOMY OF ONE LINE (let age = 30;)
         ========================================================================= */
      const TOKEN_INFO = {
        let: { name: "let", role: "KEYWORD", desc: "Creates a new box whose value can change later." },
        age: { name: "age", role: "NAME", desc: "The label on the box so you can use Alex's age later." },
        assign: { name: "=", role: "ASSIGN", desc: 'Puts the value on the right into the box on the left. It does not mean "equals".' },
        value: { name: "30", role: "VALUE", desc: "What goes inside the box. Here, Alex's age as a number." },
        end: { name: ";", role: "END", desc: "Marks the end of this instruction." }
      };

      const tokenStrip = document.getElementById("tokenStrip");
      const tokName = document.getElementById("tokName");
      const tokRole = document.getElementById("tokRole");
      const tokDesc = document.getElementById("tokDesc");

      function selectToken(key) {
        const info = TOKEN_INFO[key];
        if (!info) return;
        tokenStrip.querySelectorAll(".tok-chip").forEach((chip) => {
          chip.classList.toggle("is-active", chip.dataset.tok === key);
        });
        tokName.textContent = info.name;
        tokRole.textContent = info.role;
        tokDesc.textContent = info.desc;
      }

      tokenStrip.addEventListener("click", (e) => {
        const chip = e.target.closest("[data-tok]");
        if (chip) selectToken(chip.dataset.tok);
      });
      selectToken("let");

      /* =========================================================================
         8. STEP 4: TYPES EXAMPLE EXPLORER (ZERO typeof HERE)
         ========================================================================= */
      const TYPES_INFO = {
        string: {
          group: "Everyday",
          name: "string",
          meaning: "Text inside quotes.",
          code: 'const name = "Alex";'
        },
        number: {
          group: "Everyday",
          name: "number",
          meaning: "Whole numbers and decimals without quotes.",
          code: "let age = 30;"
        },
        boolean: {
          group: "Everyday",
          name: "boolean",
          meaning: "A yes-or-no value (true or false).",
          code: "let isMember = true;"
        },
        undefined: {
          group: "Empty",
          name: "undefined",
          meaning: "A box with no value put inside yet.",
          code: "let city;"
        },
        null: {
          group: "Empty",
          name: "null",
          meaning: "Left empty on purpose.",
          code: "let nickname = null;"
        }
      };

      const typeTabs = document.getElementById("typeTabs");
      const specimenCard = document.getElementById("specimenCard");

      function renderTypeExample(key) {
        const info = TYPES_INFO[key];
        typeTabs.querySelectorAll("[data-type]").forEach((btn) => {
          const act = btn.dataset.type === key;
          btn.classList.toggle("is-active", act);
          btn.setAttribute("aria-selected", String(act));
        });

        specimenCard.innerHTML = `
          <div>
            <span class="eyebrow" style="margin-bottom:6px;">EXAMPLE // ${info.group.toUpperCase()}</span>
            <h3 style="font-size:24px;font-family:var(--font-mono);color:var(--color-accent-green);margin-bottom:8px;">${info.name}</h3>
            <p style="font-size:15px;color:var(--color-text-muted);">${info.meaning}</p>
          </div>
          <div>
            <span class="eyebrow" style="margin-bottom:6px;">ALEX'S PROFILE LINE</span>
            <pre class="specimen-card__code"><code>${info.code}</code></pre>
          </div>
        `;
      }

      typeTabs.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-type]");
        if (btn) renderTypeExample(btn.dataset.type);
      });
      renderTypeExample("string");

      /* =========================================================================
         9. STEP 5: TYPEOF EXPLORER + SYNCED typeof null REVEAL
         ========================================================================= */
      const TYPEOF_VARS = {
        name: {
          code: "console.log(typeof name);",
          result: "string",
          note: '"Alex" is text in quotes.'
        },
        age: {
          code: "console.log(typeof age);",
          result: "number",
          note: "30 is a number."
        },
        isMember: {
          code: "console.log(typeof isMember);",
          result: "boolean",
          note: "true is a yes-or-no value."
        },
        city: {
          code: "console.log(typeof city);",
          result: "undefined",
          note: "city has no value yet."
        },
        nickname: {
          code: "console.log(typeof nickname);",
          isNullSpecial: true
        }
      };

      const typeofVarRow = document.getElementById("typeofVarRow");
      const typeofResultBox = document.getElementById("typeofResultBox");
      const nullRevealSlot = document.getElementById("nullRevealSlot");
      let activeTypeofVar = "name";
      let nullRevealed = false;

      function revealNullAnswer() {
        nullRevealed = true;
        renderTypeofSection();
      }

      function renderTypeofSection() {
        const info = TYPEOF_VARS[activeTypeofVar];
        typeofVarRow.querySelectorAll("[data-tvar]").forEach((btn) => {
          const act = btn.dataset.tvar === activeTypeofVar;
          btn.classList.toggle("is-active", act);
          btn.setAttribute("aria-selected", String(act));
        });

        if (info.isNullSpecial) {
          typeofResultBox.innerHTML = `
            <pre style="font:400 13px/1.6 var(--font-mono);color:#dbe3ea;overflow-x:auto;"><code>${info.code}</code></pre>
            ${nullRevealed
              ? `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                   <span class="typeof-pill">object</span>
                   <span style="font-size:13.5px;color:var(--color-text-muted);">See the explanation card below.</span>
                 </div>`
              : `<div class="null-reveal-row">
                   <span>What do you think this prints?</span>
                   <button type="button" class="hw-btn hw-btn--primary" data-reveal-null>Reveal</button>
                 </div>`
            }
          `;
        } else {
          typeofResultBox.innerHTML = `
            <pre style="font:400 13px/1.6 var(--font-mono);color:#dbe3ea;overflow-x:auto;"><code>${info.code}</code></pre>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span style="font:500 11px/1 var(--font-mono);letter-spacing:0.1em;color:var(--color-text-dim);text-transform:uppercase;">Result:</span>
              <span class="typeof-pill">${info.result}</span>
              <span style="font-size:13.5px;color:var(--color-text-muted);">${info.note}</span>
            </div>
          `;
        }

        nullRevealSlot.innerHTML = nullRevealed
          ? `<div class="null-watchout">
               <div><strong>Result:</strong> <code class="inline-code">object</code></div>
               <p>It prints object, not null. This is an old JavaScript mistake from 1995 that was kept so older websites would not break.</p>
             </div>`
          : `<div class="null-reveal-row">
               <span>What do you think this prints?</span>
               <button type="button" class="hw-btn hw-btn--primary" data-reveal-null>Reveal</button>
             </div>`;
      }

      typeofVarRow.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-tvar]");
        if (btn) {
          activeTypeofVar = btn.dataset.tvar;
          renderTypeofSection();
        }
      });

      document.getElementById("typeof-section").addEventListener("click", (e) => {
        if (e.target.closest("[data-reveal-null]")) {
          revealNullAnswer();
        }
      });

      renderTypeofSection();

      /* =========================================================================
         10. STEP 6: LIVE CONSOLE (PROFILE.JS — ALEX STORY, ZERO + OPERATORS)
         ========================================================================= */
      const PRESETS = {
        birthday: 'const name = "Alex";\nlet age = 30;\nage = 31;\n\nconsole.log(name, age);',
        checkTypes: 'const name = "Alex";\nlet age = 30;\nlet isMember = true;\nlet city;\n\nconsole.log(typeof name, typeof age, typeof isMember, typeof city);',
        emptyFields: 'let city;\nlet nickname = null;\n\nconsole.log("City:", city);\nconsole.log("Nickname:", nickname);'
      };

      const editor = document.getElementById("sandboxEditor");
      const gutter = document.getElementById("editorGutter");
      const termBody = document.getElementById("termBody");
      const termBadge = document.getElementById("termBadge");
      let activePreset = "birthday";

      function syncGutter() {
        const lines = Math.max(5, editor.value.split("\n").length);
        gutter.textContent = Array.from({ length: lines }, (_, i) => i + 1).join("\n");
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
          new Function("console", `"use strict";\n${code}`)(safeConsole);

          termBadge.classList.remove("is-err");
          termBadge.textContent = `${output.length} ${output.length === 1 ? "LINE" : "LINES"}`;
          termBody.innerHTML = output.length
            ? output.map((line, i) => `<div class="term-row"><span class="term-ln">${i + 1}</span><span>${line.replace(/</g, "&lt;")}</span></div>`).join("")
            : `<span style="color:var(--color-text-dim);font-style:italic;">Ran with no output.</span>`;
        } catch (err) {
          termBadge.classList.add("is-err");
          termBadge.textContent = "ERROR";
          termBody.innerHTML = `<div class="term-err"><strong>${err.name}:</strong> ${err.message.replace(/</g, "&lt;")}</div>`;
        }
      }

      document.getElementById("presetGroup").addEventListener("click", (e) => {
        const btn = e.target.closest(".preset-btn");
        if (!btn) return;
        activePreset = btn.dataset.preset;
        document.querySelectorAll("#presetGroup .preset-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
        editor.value = PRESETS[activePreset];
        syncGutter();
        runConsole();
      });

      editor.addEventListener("input", syncGutter);
      editor.addEventListener("keydown", (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); runConsole(); }
      });
      document.getElementById("btnRun").addEventListener("click", runConsole);
      document.getElementById("btnReset").addEventListener("click", () => {
        editor.value = PRESETS[activePreset];
        syncGutter();
        termBadge.classList.remove("is-err");
        termBadge.textContent = "READY";
        termBody.innerHTML = `<span style="color:var(--color-text-dim);font-style:italic;">Press Run to see output here.</span>`;
      });

      editor.value = PRESETS.birthday;
      syncGutter();

      /* =========================================================================
         11. STEP 7: WATCH THE BOXES CHANGE STEPPER
         ========================================================================= */
      const STEP_LINES = [
        "let age = 30;",
        "age = 31;",
        'const name = "Alex";',
        "console.log(name, age);"
      ];

      const STEP_STATES = [
        { badge: "READY", age: null, name: null, out: [], activeBox: null, flashAge: false, caption: "Press Next Step to run line 1." },
        { badge: "LINE 1", age: "30", name: null, out: [], activeBox: "age", flashAge: false, caption: "Creates a box named age and puts 30 inside it." },
        { badge: "LINE 2", age: "30 → 31", name: null, out: [], activeBox: "age", flashAge: true, caption: "Alex has a birthday. The new value 31 replaces 30 inside age." },
        { badge: "LINE 3", age: "31", name: '"Alex"', out: [], activeBox: "name", flashAge: false, caption: 'Creates a fixed box named name with "Alex".' },
        { badge: "LINE 4", age: "31", name: '"Alex"', out: ["Alex 31"], activeBox: null, flashAge: false, caption: "Prints both values separated by a space: Alex 31." }
      ];

      let stepIdx = 0;
      const stepperCode = document.getElementById("stepperCode");
      const boxAge = document.getElementById("boxAge");
      const boxAgeVal = document.getElementById("boxAgeVal");
      const boxName = document.getElementById("boxName");
      const boxNameVal = document.getElementById("boxNameVal");
      const stepperBadge = document.getElementById("stepperBadge");
      const stepperLineBadge = document.getElementById("stepperLineBadge");
      const stepperOut = document.getElementById("stepperOut");
      const stepperCaption = document.getElementById("stepperCaption");
      const stepPrev = document.getElementById("stepPrev");
      const stepNext = document.getElementById("stepNext");

      function renderStepper() {
        const cur = STEP_STATES[stepIdx];

        stepperCode.innerHTML = STEP_LINES.map((code, i) => {
          const ln = i + 1;
          return `
            <div class="stepper-line ${stepIdx === ln ? "is-active" : ""}">
              <span class="stepper-ln">${ln}</span>
              <span>${code}</span>
            </div>
          `;
        }).join("");

        boxAge.classList.toggle("is-dim", cur.age === null);
        boxAge.classList.toggle("is-active", cur.activeBox === "age");
        boxAge.classList.remove("is-flash");
        if (cur.flashAge) {
          void boxAge.offsetWidth;
          boxAge.classList.add("is-flash");
        }
        boxAgeVal.textContent = cur.age === null ? "not ready" : cur.age;

        boxName.classList.toggle("is-dim", cur.name === null);
        boxName.classList.toggle("is-active", cur.activeBox === "name");
        boxNameVal.textContent = cur.name === null ? "not ready" : cur.name;

        stepperBadge.textContent = `STEP ${stepIdx} / ${STEP_LINES.length}`;
        stepperLineBadge.textContent = cur.badge;
        stepperOut.innerHTML = cur.out.length
          ? cur.out.map((line, i) => `<div class="term-row"><span class="term-ln">${i + 1}</span><span>${line}</span></div>`).join("")
          : `<span style="color:var(--color-text-dim);font-style:italic;">Nothing printed yet.</span>`;
        stepperCaption.textContent = cur.caption;

        stepPrev.disabled = stepIdx === 0;
        stepNext.disabled = stepIdx === STEP_LINES.length;
      }

      stepPrev.addEventListener("click", () => { if (stepIdx > 0) { stepIdx--; renderStepper(); } });
      stepNext.addEventListener("click", () => { if (stepIdx < STEP_LINES.length) { stepIdx++; renderStepper(); } });
      document.getElementById("stepReset").addEventListener("click", () => { stepIdx = 0; renderStepper(); });
      renderStepper();

      /* =========================================================================
         12. STEP 8: BREAK IT AND FIX IT (HIDDEN UNTIL CLICKED)
         ========================================================================= */
      const ERRORS = [
        {
          title: "1. Changing a const",
          broken: 'const name = "Alex";\nname = "Sam";',
          fixed: 'let name = "Alex";\nname = "Sam";\nconsole.log(name);',
          fallbackErr: "TypeError: Assignment to constant variable.",
          note: "Use let when a variable needs to change later."
        },
        {
          title: "2. Declaring the same name twice",
          broken: "let age = 30;\nlet age = 31;",
          fixed: "let age = 30;\nage = 31;\nconsole.log(age);",
          fallbackErr: "SyntaxError: Identifier 'age' has already been declared",
          note: "Declare a variable once with let. Remove the second let to reassign it."
        },
        {
          title: "3. Using a variable too early",
          broken: "console.log(age);\nlet age = 30;",
          fixed: "let age = 30;\nconsole.log(age);",
          fallbackErr: "ReferenceError: Cannot access 'age' before initialization",
          note: "Declare a variable before you print or use it."
        }
      ];

      const errorState = ["idle", "idle", "idle"];
      const errorGrid = document.getElementById("errorGrid");

      function evalSnippet(code, fallbackErr) {
        const logs = [];
        const mockConsole = { log: (...args) => logs.push(args.map(formatValue).join(" ")) };
        try {
          new Function("console", `"use strict";\n${code}`)(mockConsole);
          return { ok: true, text: `✓ Output: ${logs.join(" | ")}` };
        } catch (err) {
          const msg = `${err.name}: ${err.message}`;
          return { ok: false, text: msg || fallbackErr };
        }
      }

      function renderErrors() {
        errorGrid.innerHTML = ERRORS.map((item, i) => {
          const mode = errorState[i];
          const isFixed = mode === "fixed";
          const isBroken = mode === "broken";
          const code = isFixed ? item.fixed : item.broken;

          let outClass = "error-card__out";
          let outText = 'Click "Run broken" to see what happens.';
          let showNote = false;

          if (isBroken) {
            const res = evalSnippet(item.broken, item.fallbackErr);
            outClass += " is-broken";
            outText = res.text;
            showNote = true;
          } else if (isFixed) {
            const res = evalSnippet(item.fixed, item.fallbackErr);
            outClass += " is-fixed";
            outText = res.text;
            showNote = true;
          }

          return `
            <article class="hardware-panel error-card ${isBroken ? "is-broken" : ""} ${isFixed ? "is-fixed" : ""}">
              <h3 class="error-card__title">${item.title}</h3>
              <pre class="error-card__code"><code>${code}</code></pre>
              <div class="error-card__actions">
                <button type="button" class="hw-btn ${isBroken ? "hw-btn--rose" : ""}" data-err-act="broken" data-err-i="${i}">Run broken</button>
                <button type="button" class="hw-btn ${isFixed ? "hw-btn--mint" : ""}" data-err-act="fixed" data-err-i="${i}">Run fixed</button>
              </div>
              <div class="${outClass}">${outText.replace(/</g, "&lt;")}</div>
              ${showNote ? `<p class="error-card__note">${item.note}</p>` : ""}
            </article>
          `;
        }).join("");
      }

      errorGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-err-i]");
        if (!btn) return;
        errorState[Number(btn.dataset.errI)] = btn.dataset.errAct;
        renderErrors();
      });
      renderErrors();

      /* =========================================================================
         13. STEP 9: QUIZ AND FINISH + SIDEBAR SYNC + CURSOR SHEEN
         ========================================================================= */
      const QUIZ = [
        {
          code: 'const name = "Alex";',
          prompt: "Alex's name should stay fixed. Which keyword stops you from reassigning it?",
          options: ["let", "const", "var"],
          correct: 1,
          ok: "Correct — const keeps a variable tied to its first value.",
          no: "Not quite — look for the keyword that prevents reassignment."
        },
        {
          code: "let age = 30;\nage = 31;\nconsole.log(age);",
          prompt: "Alex starts with let age = 30; and then runs age = 31;. What does console.log(age); print?",
          options: ["30", "31", "An error"],
          correct: 1,
          ok: "Correct — reassigning age replaces 30 with 31.",
          no: "Not quite — age was declared with let, so 31 replaces 30."
        },
        {
          code: "let city;\nconsole.log(city);",
          prompt: "Alex has not entered a city yet, so the code says let city;. What value is inside city?",
          options: ["0", "null", "undefined"],
          correct: 2,
          ok: "Correct — no value was put in the box yet, so JavaScript sets it to undefined.",
          no: "Not quite — a box with no value assigned yet starts as undefined."
        },
        {
          code: 'const isMember = "true";\nconsole.log(typeof isMember);',
          prompt: 'If someone writes const isMember = "true"; what does typeof isMember print?',
          options: ["boolean", "string", "undefined"],
          correct: 1,
          ok: 'Correct — the quotes make "true" a string (text), not a boolean.',
          no: "Not quite — look closely at the quotes around true."
        }
      ];

      const solvedSet = new Set();
      const pickedMap = {};
      const quizGrid = document.getElementById("quizGrid");
      const quizBadge = document.getElementById("quizBadge");
      const quizFill = document.getElementById("quizFill");
      const peakBanner = document.getElementById("peakBanner");
      document.getElementById("nextLessonBtn").addEventListener("click", () => sidebar.selectTopic("04"));
      document.getElementById("nextLessonFooterBtn").addEventListener("click", () => sidebar.selectTopic("04"));

      function renderQuiz() {
        const count = solvedSet.size;
        const done = count === QUIZ.length;
        const pct = `${(count / QUIZ.length) * 100}%`;

        quizBadge.textContent = `${count} / ${QUIZ.length} SOLVED${done ? " ✓" : ""}`;
        quizBadge.classList.toggle("is-complete", done);
        quizFill.style.width = pct;
        sidebar.updateProgress(count, QUIZ.length);
        peakBanner.classList.toggle("hidden", !done);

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
    })();
