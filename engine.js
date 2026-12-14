/* Misconception Compass — diagnostic engine.
   Pure, deterministic logic shared by the browser UI and the unit tests.
   No network, no storage, no external APIs. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MisconceptionEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* Each wrong option is tagged with the misconception it most likely
     reveals. That tag — not the score — is the unit of diagnosis. */
  var MISCONCEPTIONS = {
    'fraction-denominator-size': {
      concept: 'Fractions',
      title: 'Bigger denominator = bigger fraction',
      explanation: 'The denominator says how many equal parts the whole is cut into. More parts means each part is smaller, so 1/8 is smaller than 1/4 even though 8 > 4.',
      workedExample: 'Cut one pizza into 4 slices and another into 8. One slice from the 8-slice pizza is half the size of a slice from the 4-slice pizza: 1/8 < 1/4.',
      fix: 'Compare unit fractions by picturing the same whole cut into more, smaller pieces.'
    },
    'fraction-add-across': {
      concept: 'Fractions',
      title: 'Adding fractions straight across',
      explanation: 'Adding numerators and denominators separately (1/2 + 1/3 = 2/5) treats fractions like two independent whole numbers. Fractions can only be added once they name parts of the same size.',
      workedExample: '1/2 + 1/3: rewrite with denominator 6 → 3/6 + 2/6 = 5/6. Sanity check: the answer must be bigger than 1/2, and 2/5 is not.',
      fix: 'Find a common denominator first, then add only the numerators — and sanity-check the size.'
    },
    'percent-of-vs-off': {
      concept: 'Percent',
      title: 'Confusing "percent of" with "percent off"',
      explanation: '20% off $50 means you pay 80% of $50. Answering $10 gives the discount amount, not the price you pay.',
      workedExample: 'Discount = 0.20 × 50 = $10. Price paid = 50 − 10 = $40, which is also 0.80 × 50.',
      fix: 'Ask: "Is the question asking for the part removed, or what remains?" Then compute that one.'
    },
    'percent-base-change': {
      concept: 'Percent',
      title: 'Percent changes do not cancel out',
      explanation: 'A 50% increase followed by a 50% decrease does not return to the start, because the second percent is taken of a larger amount.',
      workedExample: 'Start 100 → +50% = 150 → −50% of 150 = 75. You end at 75, not 100.',
      fix: 'Track the base amount at each step; every percent needs its own "percent of what?"'
    },
    'negative-subtract': {
      concept: 'Negative numbers',
      title: 'Subtracting a negative makes it smaller',
      explanation: 'Subtracting a negative is the opposite of adding a negative, so 5 − (−3) moves right on the number line to 8, not left to 2.',
      workedExample: 'Owing someone −3 (a debt of 3) being cancelled raises your balance: 5 − (−3) = 5 + 3 = 8.',
      fix: 'Rewrite a − (−b) as a + b before calculating.'
    },
    'negative-magnitude': {
      concept: 'Negative numbers',
      title: '−8 is bigger than −3 because 8 > 3',
      explanation: 'For negative numbers, a larger absolute value means further left on the number line, i.e. smaller: −8 < −3.',
      workedExample: '−8°C is colder than −3°C. On a number line, −8 sits to the left of −3.',
      fix: 'Place both numbers on a number line; the one further right is greater.'
    },
    'area-perimeter-swap': {
      concept: 'Area & perimeter',
      title: 'Swapping area and perimeter',
      explanation: 'Perimeter is the distance around a shape (add side lengths, measured in units); area is the surface covered (multiply, measured in square units).',
      workedExample: 'A 3 × 5 rectangle: perimeter = 3+5+3+5 = 16 units; area = 3 × 5 = 15 square units.',
      fix: 'Fence = perimeter (add). Carpet = area (multiply). Check the unit in the question.'
    },
    'area-scale-linear': {
      concept: 'Area & perimeter',
      title: 'Doubling sides doubles the area',
      explanation: 'Area scales with the square of the side length. Doubling every side makes the area four times as large, not twice.',
      workedExample: 'Square side 2 → area 4. Side doubled to 4 → area 16, which is 4 × 4, four times the original.',
      fix: 'When lengths scale by k, areas scale by k². Test with a small square before trusting intuition.'
    }
  };

  var QUESTIONS = [
    { id: 'q1', concept: 'Fractions', prompt: 'Which fraction is larger?',
      options: [
        { text: '1/4', correct: true },
        { text: '1/8', misconception: 'fraction-denominator-size' },
        { text: 'They are equal', misconception: 'fraction-denominator-size' }
      ] },
    { id: 'q2', concept: 'Fractions', prompt: 'What is 1/2 + 1/3?',
      options: [
        { text: '2/5', misconception: 'fraction-add-across' },
        { text: '5/6', correct: true },
        { text: '2/6', misconception: 'fraction-add-across' }
      ] },
    { id: 'q3', concept: 'Percent', prompt: 'A $50 jacket is 20% off. How much do you pay?',
      options: [
        { text: '$10', misconception: 'percent-of-vs-off' },
        { text: '$30', misconception: 'percent-of-vs-off' },
        { text: '$40', correct: true }
      ] },
    { id: 'q4', concept: 'Percent', prompt: 'A price rises 50%, then falls 50%. Compared with the start, it is now…',
      options: [
        { text: 'The same', misconception: 'percent-base-change' },
        { text: '25% lower', correct: true },
        { text: '25% higher', misconception: 'percent-base-change' }
      ] },
    { id: 'q5', concept: 'Negative numbers', prompt: 'What is 5 − (−3)?',
      options: [
        { text: '2', misconception: 'negative-subtract' },
        { text: '−8', misconception: 'negative-subtract' },
        { text: '8', correct: true }
      ] },
    { id: 'q6', concept: 'Negative numbers', prompt: 'Which number is greater?',
      options: [
        { text: '−8', misconception: 'negative-magnitude' },
        { text: '−3', correct: true },
        { text: 'They are equal', misconception: 'negative-magnitude' }
      ] },
    { id: 'q7', concept: 'Area & perimeter', prompt: 'A rectangle is 3 units by 5 units. What is its perimeter?',
      options: [
        { text: '15 units', misconception: 'area-perimeter-swap' },
        { text: '16 units', correct: true },
        { text: '8 units', misconception: 'area-perimeter-swap' }
      ] },
    { id: 'q8', concept: 'Area & perimeter', prompt: 'Every side of a square is doubled. Its area becomes…',
      options: [
        { text: '2 times as large', misconception: 'area-scale-linear' },
        { text: '4 times as large', correct: true },
        { text: '8 times as large', misconception: 'area-scale-linear' }
      ] }
  ];

  /* Variant practice: same misconception, new surface numbers. */
  var PRACTICE = {
    'fraction-denominator-size': [
      { prompt: 'Which is larger: 1/3 or 1/6?', options: ['1/3', '1/6', 'Equal'], answer: 0, why: 'Same whole cut into 3 parts gives bigger parts than cut into 6.' },
      { prompt: 'Which is smaller: 1/5 or 1/9?', options: ['1/5', '1/9', 'Equal'], answer: 1, why: 'Ninths are smaller pieces than fifths.' }
    ],
    'fraction-add-across': [
      { prompt: 'What is 1/4 + 1/2?', options: ['2/6', '3/4', '1/6'], answer: 1, why: '1/4 + 2/4 = 3/4.' },
      { prompt: 'What is 2/3 + 1/6?', options: ['3/9', '5/6', '3/6'], answer: 1, why: '4/6 + 1/6 = 5/6.' }
    ],
    'percent-of-vs-off': [
      { prompt: 'A $80 game is 25% off. How much do you pay?', options: ['$20', '$55', '$60'], answer: 2, why: 'You pay 75% of $80 = $60.' },
      { prompt: 'A $200 bike is 10% off. How much do you pay?', options: ['$20', '$180', '$190'], answer: 1, why: 'You pay 90% of $200 = $180.' }
    ],
    'percent-base-change': [
      { prompt: '100 rises 10%, then falls 10%. Final value?', options: ['100', '99', '101'], answer: 1, why: '100 → 110 → 99. The fall is 10% of 110.' },
      { prompt: '50 falls 20%, then rises 20%. Final value?', options: ['50', '48', '52'], answer: 1, why: '50 → 40 → 48. The rise is 20% of 40.' }
    ],
    'negative-subtract': [
      { prompt: 'What is 2 − (−6)?', options: ['−4', '8', '4'], answer: 1, why: '2 + 6 = 8.' },
      { prompt: 'What is −4 − (−4)?', options: ['−8', '0', '8'], answer: 1, why: '−4 + 4 = 0.' }
    ],
    'negative-magnitude': [
      { prompt: 'Which is greater: −1 or −10?', options: ['−10', '−1', 'Equal'], answer: 1, why: '−1 is further right on the number line.' },
      { prompt: 'Which temperature is colder: −12°C or −5°C?', options: ['−5°C', '−12°C', 'Same'], answer: 1, why: '−12 is further below zero.' }
    ],
    'area-perimeter-swap': [
      { prompt: 'A 4 × 6 rectangle: what is its area?', options: ['20 square units', '24 square units', '10 square units'], answer: 1, why: 'Area = 4 × 6 = 24 square units.' },
      { prompt: 'A square has side 7. What is its perimeter?', options: ['49 units', '14 units', '28 units'], answer: 2, why: 'Perimeter = 7+7+7+7 = 28 units.' }
    ],
    'area-scale-linear': [
      { prompt: 'A square\'s side is tripled. Its area becomes…', options: ['3×', '6×', '9×'], answer: 2, why: 'Area scales by 3² = 9.' },
      { prompt: 'Side 3 square (area 9) is scaled to side 6. New area?', options: ['18', '36', '27'], answer: 1, why: '6 × 6 = 36, four times 9.' }
    ]
  };

  function questionById(id) {
    for (var i = 0; i < QUESTIONS.length; i++) if (QUESTIONS[i].id === id) return QUESTIONS[i];
    return null;
  }

  /* answers: [{questionId, optionIndex, confidence}] confidence 1 (guessing) .. 3 (sure).
     Priority rewards confident errors: a misconception held with certainty
     needs reteaching first; a guessed error may just be a slip. */
  function diagnose(answers) {
    var byId = {};
    var correct = 0, answered = 0;
    (answers || []).forEach(function (a) {
      var q = questionById(a.questionId);
      if (!q) return;
      var opt = q.options[a.optionIndex];
      if (!opt) return;
      answered++;
      if (opt.correct) { correct++; return; }
      var id = opt.misconception;
      if (!byId[id]) byId[id] = { id: id, hits: 0, confidenceSum: 0, questionIds: [] };
      byId[id].hits++;
      byId[id].confidenceSum += (a.confidence || 2);
      byId[id].questionIds.push(q.id);
    });
    var diagnoses = Object.keys(byId).map(function (id) {
      var d = byId[id], m = MISCONCEPTIONS[id];
      var avgConf = d.confidenceSum / d.hits;
      return {
        id: id, concept: m.concept, title: m.title,
        explanation: m.explanation, workedExample: m.workedExample, fix: m.fix,
        hits: d.hits, questionIds: d.questionIds,
        avgConfidence: Math.round(avgConf * 10) / 10,
        priority: Math.round((d.hits * 2 + avgConf) * 10) / 10,
        entrenched: avgConf >= 2.5
      };
    }).sort(function (a, b) { return b.priority - a.priority; });
    return { answered: answered, correct: correct, diagnoses: diagnoses };
  }

  function recommendPractice(diagnosis, limit) {
    var items = PRACTICE[diagnosis.id] || [];
    return items.slice(0, limit || items.length).map(function (p) {
      return { misconceptionId: diagnosis.id, prompt: p.prompt, options: p.options.slice(), answer: p.answer, why: p.why };
    });
  }

  function checkPractice(item, optionIndex) {
    return { correct: optionIndex === item.answer, why: item.why };
  }

  /* Deterministic SAMPLE class: 24 fictional students, generated from a
     fixed seed so the heatmap is stable and clearly not real data. */
  function sampleClass() {
    var seed = 20261214;
    function rand() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    var students = [];
    for (var s = 0; s < 24; s++) {
      var answers = QUESTIONS.map(function (q) {
        var r = rand();
        var correctIdx = q.options.findIndex(function (o) { return o.correct; });
        var wrongIdx = q.options.map(function (o, i) { return o.correct ? -1 : i; }).filter(function (i) { return i >= 0; });
        var idx = r < 0.72 ? correctIdx : wrongIdx[Math.floor(rand() * wrongIdx.length)];
        return { questionId: q.id, optionIndex: idx, confidence: 1 + Math.floor(rand() * 3) };
      });
      students.push({ name: 'SAMPLE Student ' + (s + 1), answers: answers });
    }
    return students;
  }

  /* Aggregate many students into a concept × misconception heatmap. */
  function aggregateClass(students) {
    var cells = {}, conceptTotals = {}, studentCount = (students || []).length;
    Object.keys(MISCONCEPTIONS).forEach(function (id) {
      cells[id] = { id: id, concept: MISCONCEPTIONS[id].concept, title: MISCONCEPTIONS[id].title, students: 0, hits: 0 };
    });
    (students || []).forEach(function (st) {
      var seen = {};
      diagnose(st.answers).diagnoses.forEach(function (d) {
        cells[d.id].hits += d.hits;
        if (!seen[d.id]) { cells[d.id].students++; seen[d.id] = true; }
      });
    });
    var rows = Object.keys(cells).map(function (id) {
      var c = cells[id];
      c.share = studentCount ? Math.round(1000 * c.students / studentCount) / 10 : 0;
      conceptTotals[c.concept] = (conceptTotals[c.concept] || 0) + c.students;
      return c;
    }).sort(function (a, b) { return b.students - a.students; });
    return { studentCount: studentCount, rows: rows, conceptTotals: conceptTotals,
             reteachFirst: rows.length && rows[0].students > 0 ? rows[0] : null };
  }

  function heatLevel(share) {
    if (share >= 40) return 'high';
    if (share >= 20) return 'medium';
    if (share > 0) return 'low';
    return 'none';
  }

  return {
    MISCONCEPTIONS: MISCONCEPTIONS, QUESTIONS: QUESTIONS, PRACTICE: PRACTICE,
    diagnose: diagnose, recommendPractice: recommendPractice,
    checkPractice: checkPractice, sampleClass: sampleClass,
    aggregateClass: aggregateClass, heatLevel: heatLevel
  };
});
