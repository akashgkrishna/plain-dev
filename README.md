<p align="center">
  <img src="shared/assets/brand/readmeLogo.png" alt="plain-dev by Aethreya" width="480" style="display: block; margin: 0 auto;">
</p>

<h3 align="center">Software testing and coding, explained in plain English.</h3>

<p align="center">
  <a href="https://akashgkrishna.github.io/plain-dev/"><img src="https://img.shields.io/badge/Live-akashgkrishna.github.io%2Fplain--dev-16A34A?style=flat-square" alt="Live on GitHub Pages"></a>
  <a href="#tech-stack"><img src="https://img.shields.io/badge/Runtime-Three.js%200.188-38BDF8?style=flat-square" alt="Three.js 0.188"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/akashgkrishna/plain-dev?style=flat-square&color=FBBF24" alt="License"></a>
</p>

---

## How Every Guide Works

1. **Tiny examples first** — See the idea in a few lines of code before any theory.
2. **Play with it** — Interactive sliders, steppers, and visualizers let you see how concepts behave in real time.
3. **Practice, then check** — Questions come first and explanations come after, just like a real technical interview.

---

## Guides & Roadmap

| Status             | Interactive Guide                                                                       | Topics Covered                                                                                 |
|:-------------------|:----------------------------------------------------------------------------------------|:-----------------------------------------------------------------------------------------------|
| 🟢 **Live**        | [**JavaScript From Zero**](https://akashgkrishna.github.io/plain-dev/javascript/)        | First programs, variables, and types with live editors, steppers, and interactive quizzes      |
| 🟢 **Live**        | [**Big O Notation Without the Math**](https://akashgkrishna.github.io/plain-dev/big-o/) | Time & space complexity with a live growth slider, binary search stepper, and interactive quiz |
| 🟡 **Coming Soon** | **Selenium WebDriver Essentials**                                                       | Locators, explicit waits, and the Page Object Model, step by step                              |
| 🟡 **Coming Soon** | **REST Assured for Beginners**                                                          | Writing API tests in Java: `GET`, `POST`, assertions, and request chaining                     |
| 🟡 **Coming Soon** | **Java Collections Made Simple**                                                        | `ArrayList`, `HashMap`, and `HashSet`—and when to use each                                     |
| 🟡 **Coming Soon** | **SQL for Testers**                                                                     | `JOIN`, `GROUP BY`, and window functions using tiny tables                                     |
| 🟡 **Coming Soon** | **Test Framework Design**                                                               | Structuring a clean, maintainable, and scalable test automation framework                      |
| 🟡 **Coming Soon** | **CI/CD for Test Automation**                                                           | Running automated test suites on every push with GitHub Actions                                |

---

## Tech Stack

Built intentionally lightweight so every guide loads quickly on GitHub Pages:

* **No Frameworks & No Build Step:** Semantic HTML5, modern CSS, and native ES modules.
* **Three.js Study Instrument:** Locally vendored, pinned Three.js `0.188.0` renders the 3D instrument on the landing
  page and in the Big O binary-search stepper. A flat canvas fallback with DOM controls is used if WebGL is unavailable.
* **Custom Brand Identity:** Inline SVG **plain-dev by Aethreya** lockup, full-bleed favicon, brand assets and Open Graph
  social preview banner stored in `shared/assets/brand/`.
* **Dark Instrument Theme:** Braun / Teenage Engineering inspired dark UI with Inter and IBM Plex Mono, shared design
  tokens, and CSS hardware panels.
* **Accessible & Responsive:** Keyboard focus rings, accessible overlay controls on the 3D instrument, ARIA live regions
  for interactive demos, safe-area inset handling, and `prefers-reduced-motion` support.

### Repository Structure

Feature code lives close to where it is used. Shared modules never import from `home/` or `big-o/`.

```text
plain-dev/
├── big-o/                  # Interactive Big O guide feature
│   ├── binary-search/      # Binary-search instrument module and section controls
│   ├── complexity-slider/  # Live complexity slider and bars
│   ├── quiz/               # Quiz data, rendering, styles
│   ├── big-o.css
│   ├── big-o.js
│   └── index.html          # Interactive Big O Notation guide
├── home/                   # Landing page feature
│   ├── about/
│   ├── demos/
│   ├── guides/
│   ├── hero/
│   ├── practice/
│   ├── home.css
│   └── home.js
├── javascript/             # JavaScript From Zero guide
│   ├── first-program/      # Lesson 02 page and local script
│   ├── sidebar/            # Shared JavaScript lesson sidebar
│   ├── variables-and-types/# Lesson 03 page, local styles, and script
│   ├── index.html          # Lesson 01: What is JavaScript?
│   ├── javascript.css      # Shared JavaScript lesson styles
│   ├── what-is-js.css
│   └── what-is-js.js
├── shared/                 # Reusable code shared by pages
│   ├── assets/brand/       # cover.png, icon1.png, icon2.png, logo.png, readmeLogo.png
│   ├── footer/
│   ├── instrument/         # Flat DOM/SVG instrument slab and shared console API
│   ├── navigation/
│   ├── styles/             # tokens.css, base.css, components.css
│   └── vendor/three/       # Pinned Three.js 0.188.0 ES modules and addons
├── index.html              # Landing page & study guide directory
├── LICENSE                 # Repository license
└── README.md               # Project documentation
```

---

## Run Locally

No `npm install` or build tools required. Because the pages use ES modules, serve the repository over HTTP rather
than opening `index.html` directly from the filesystem:

```bash
git clone https://github.com/akashgkrishna/plain-dev.git
cd plain-dev

# Serve locally using Python
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

---

## License & Author

Licensed under the terms in [`LICENSE`](LICENSE).  
Built while learning in public by **Akash** ([@akashgkrishna](https://github.com/akashgkrishna)) · **Aethreya**
