/* Source of truth for Big O quiz content used by the guide and home practice card. */
export const ANSWER_OPTIONS = ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'];

export const QUIZ_QUESTIONS = [
    {
        code: 'int x = list[0];',
        answer: 'O(1)',
        explanation: 'Correct. Direct index lookup always takes 1 step, no matter how big the list is.',
        wrongHint: 'Not quite — does reading index 0 depend on list size?',
        highlightedCode: '<span class="tok-type">int</span> <span class="tok-op">x</span> <span class="tok-op">=</span> <span class="tok-fn">list</span><span class="tok-op">[</span><span class="tok-num">0</span><span class="tok-op">];</span>'
    },
    {
        code: 'for (int x : list) print(x);',
        answer: 'O(n)',
        explanation: 'Correct. One loop touching each item once grows linearly with n.',
        wrongHint: 'Not quite — count how many times the loop runs for n items.',
        highlightedCode: '<span class="tok-kw">for</span> <span class="tok-op">(</span><span class="tok-type">int</span> <span class="tok-op">x</span> <span class="tok-op">:</span> <span class="tok-fn">list</span><span class="tok-op">)</span> <span class="tok-fn">print</span><span class="tok-op">(</span><span class="tok-op">x</span><span class="tok-op">);</span>'
    },
    {
        code: 'for (int a : list)\n  for (int b : list)\n    print(a, b);',
        answer: 'O(n²)',
        explanation: 'Correct. A loop inside a loop multiplies the work: n × n.',
        wrongHint: 'Not quite — notice the nested loop running for every outer item.',
        highlightedCode: '<span class="tok-kw">for</span> <span class="tok-op">(</span><span class="tok-type">int</span> <span class="tok-op">a</span> <span class="tok-op">:</span> <span class="tok-fn">list</span><span class="tok-op">)</span>\n  <span class="tok-kw">for</span> <span class="tok-op">(</span><span class="tok-type">int</span> <span class="tok-op">b</span> <span class="tok-op">:</span> <span class="tok-fn">list</span><span class="tok-op">)</span>\n    <span class="tok-fn">print</span><span class="tok-op">(</span><span class="tok-op">a</span><span class="tok-op">,</span> <span class="tok-op">b</span><span class="tok-op">);</span>'
    },
    {
        code: 'for (int i = 1; i < n; i *= 2)\n  print(i);',
        answer: 'O(log n)',
        explanation: 'Correct. Doubling i each step cuts the remaining work in half.',
        wrongHint: 'Not quite — i doubles each time (1, 2, 4, 8…), so it finishes way faster than O(n).',
        highlightedCode: '<span class="tok-kw">for</span> <span class="tok-op">(</span><span class="tok-type">int</span> <span class="tok-op">i</span> <span class="tok-op">=</span> <span class="tok-num">1</span><span class="tok-op">;</span> <span class="tok-op">i</span> <span class="tok-op">&lt;</span> <span class="tok-op">n</span><span class="tok-op">;</span> <span class="tok-op">i</span> <span class="tok-op">*=</span> <span class="tok-num">2</span><span class="tok-op">)</span>\n  <span class="tok-fn">print</span><span class="tok-op">(</span><span class="tok-op">i</span><span class="tok-op">);</span>'
    }
];

export function escapeCodeSnippet(code) {
    return code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
