/* Single source of truth for the JavaScript guide sidebar and topic previews. */
export const JS_TOPICS = [
    {
        id: '01',
        label: '01 FIRST PROGRAM',
        title: 'Your First Program',
        status: 'live'
    },
    {
        id: '02',
        label: '02 VARIABLES & TYPES',
        title: 'Variables & Data Types',
        desc: "Store values with const and let, learn why var is legacy, and inspect JavaScript's core types.",
        points: [
            'const vs. let vs. var — and when to reach for each',
            'Core types: string, number, boolean, null, undefined',
            'Template literals and checking values with typeof'
        ],
        widget: 'Planned Interactive Widget: Live typeof Inspector + const/let Reassignment Tester'
    },
    {
        id: '03',
        label: '03 FUNCTIONS & METHODS',
        title: 'Functions & Methods',
        desc: 'Package reusable steps into functions, pass inputs (parameters), return values, and see how methods differ.',
        points: [
            'Defining vs. calling a function',
            'Parameters, return values, and arrow functions',
            'Standalone functions vs. object methods like console.log()'
        ],
        widget: 'Planned Interactive Widget: Live Input → Function → Return Machine (addOne(5) → 6)'
    },
    {
        id: '04',
        label: '04 HOW JS RUNS',
        title: 'How JavaScript Runs',
        desc: 'Peek inside the JS Engine: Memory, Execution Context, Call Stack, and how the Event Loop coordinates async tasks.',
        points: [
            'JS Engine vs. Runtime (Browser / Node.js)',
            'Execution Context (Phase 1: Memory → Phase 2: Code) & Call Stack',
            'Web APIs, Callback Queue, Event Loop + Kitchen Analogy recap'
        ],
        widget: 'Planned Interactive Widget: Sync Call Stack Stepper + Async Tea & Cake Visualizer'
    },
    {
        id: '05',
        label: '05 CONTROL FLOW',
        title: 'Control Flow',
        desc: 'Make decisions and repeat work using strict equality, truthy/falsy rules, conditionals, and loops.',
        points: [
            '== vs. === (strict equality) and truthy/falsy values',
            'if / else if / else and switch statements',
            'for, while, and for...of loops with live step-through'
        ],
        widget: 'Planned Interactive Widget: Truthy/Falsy Tester + Step-Through Loop Debugger'
    }
];
