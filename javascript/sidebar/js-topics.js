/* Single source of truth for the JavaScript 6-part series sidebar and previews. */
export const JS_TOPICS = [
  {
    id: '01',
    label: '01 WHAT IS JS?',
    title: 'What is JavaScript?',
    href: '',
    status: 'live'
  },
  {
    id: '02',
    label: '02 FIRST PROGRAM',
    title: 'Your First Program',
    href: 'first-program/',
    status: 'live',
    desc: 'Write and run real JavaScript with console.log(), inspect every token, compare Browser vs. Node.js, and debug three classic starter errors.',
    points: [
      'Live editable Mini JS Console with presets',
      'Interactive token breakdown of console.log("Hello, plain-dev!")',
      'Top-to-bottom stepper with live comment (//) toggle'
    ],
    widget: 'Live at javascript/first-program/index.html'
  },
  {
    id: '03',
    label: '03 VARIABLES & TYPES',
    title: 'Variables & Types',
    href: 'variables-and-types/',
    status: 'live',
    desc: 'Store values with const and let, learn why var is legacy, and explore strings, numbers, booleans, null, and undefined.',
    points: [
      'const vs. let vs. var — and when to use each',
      'Template literals and checking values with typeof',
      'Interactive reassignment & type tester'
    ],
    widget: 'Planned Widget: Live typeof Inspector + const/let Tester'
  },
  {
    id: '04',
    label: '04 FUNCTIONS & METHODS',
    title: 'Functions & Methods',
    status: 'soon',
    desc: 'Group reusable steps into functions, pass parameters, return results, and learn how methods differ.',
    points: [
      'Defining vs. calling a function',
      'Parameters, return values, and arrow functions',
      'Standalone functions vs. object methods like console.log()'
    ],
    widget: 'Planned Widget: Input → Function → Return Machine'
  },
  {
    id: '05',
    label: '05 HOW JS RUNS',
    title: 'How JS Runs',
    status: 'soon',
    desc: 'See the JS Engine, Execution Context, Call Stack, Web APIs, Callback Queue, and Event Loop in action.',
    points: [
      'Engine vs. Runtime (Browser & Node.js)',
      'Execution Context (Phase 1: Memory → Phase 2: Code)',
      'Sync Call Stack + Async Timer stepper with Kitchen analogy'
    ],
    widget: 'Planned Widget: Dual-Lens Engine / Kitchen Stepper'
  },
  {
    id: '06',
    label: '06 CONTROL FLOW',
    title: 'Control Flow',
    status: 'soon',
    desc: 'Make decisions and repeat work using strict equality (===), truthy/falsy rules, if/else, and loops.',
    points: [
      '== vs. === and JavaScript\'s truthy/falsy values',
      'if / else if / else and switch statements',
      'for, while, and for...of loops'
    ],
    widget: 'Planned Widget: Truthy/Falsy Checker + Loop Stepper'
  }
];
