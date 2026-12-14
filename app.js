/* Misconception Compass UI. All logic lives in engine.js. */
(function () {
  'use strict';
  var E = window.MisconceptionEngine;
  var quizEl = document.getElementById('quiz');
  var resultsEl = document.getElementById('results');

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function renderQuiz() {
    quizEl.innerHTML = '';
    E.QUESTIONS.forEach(function (q, qi) {
      var card = el('div', 'question');
      card.appendChild(el('div', 'concept', q.concept));
      card.appendChild(el('h3', null, (qi + 1) + '. ' + q.prompt));
      var opts = el('div', 'options');
      q.options.forEach(function (o, oi) {
        var label = el('label');
        var input = document.createElement('input');
        input.type = 'radio'; input.name = q.id; input.value = oi;
        label.appendChild(input);
        label.appendChild(document.createTextNode(o.text));
        opts.appendChild(label);
      });
      card.appendChild(opts);
      var conf = el('label', 'confidence', 'How sure are you? ');
      var sel = document.createElement('select');
      sel.name = q.id + '-confidence';
      [['1', 'Guessing'], ['2', 'Fairly sure'], ['3', 'Certain']].forEach(function (pair) {
        var opt = el('option', null, pair[1]); opt.value = pair[0];
        if (pair[0] === '2') opt.selected = true;
        sel.appendChild(opt);
      });
      conf.appendChild(sel);
      card.appendChild(conf);
      quizEl.appendChild(card);
    });
  }

  function collectAnswers() {
    var answers = [];
    E.QUESTIONS.forEach(function (q) {
      var picked = quizEl.querySelector('input[name="' + q.id + '"]:checked');
      if (!picked) return;
      var sel = quizEl.querySelector('select[name="' + q.id + '-confidence"]');
      answers.push({ questionId: q.id, optionIndex: Number(picked.value), confidence: Number(sel.value) });
    });
    return answers;
  }

  function renderPractice(container, diagnosis) {
    var box = el('div', 'practice');
    box.appendChild(el('h4', null, 'Try it another way — variant practice'));
    E.recommendPractice(diagnosis).forEach(function (item) {
      var block = el('div');
      block.appendChild(el('p', null, item.prompt));
      var opts = el('div', 'options');
      var feedback = el('p', 'feedback');
      item.options.forEach(function (text, oi) {
        var label = el('label');
        var input = document.createElement('input');
        input.type = 'radio';
        input.name = 'practice-' + diagnosis.id + '-' + item.prompt;
        input.addEventListener('change', function () {
          var res = E.checkPractice(item, oi);
          Array.prototype.forEach.call(opts.children, function (l) { l.className = ''; });
          label.className = res.correct ? 'correct' : 'wrong';
          feedback.textContent = (res.correct ? '✓ Correct. ' : '✗ Not yet. ') + res.why;
        });
        label.appendChild(input);
        label.appendChild(document.createTextNode(text));
        opts.appendChild(label);
      });
      block.appendChild(opts);
      block.appendChild(feedback);
      box.appendChild(block);
    });
    container.appendChild(box);
  }

  function renderResults(result) {
    resultsEl.innerHTML = '';
    if (result.answered === 0) {
      resultsEl.appendChild(el('p', 'score', 'Answer at least one question first.'));
      return;
    }
    resultsEl.appendChild(el('p', 'score',
      'Score: ' + result.correct + ' / ' + result.answered +
      (result.diagnoses.length ? ' — here is what your wrong answers reveal:' : ' — no misconceptions detected. Nice work!')));
    result.diagnoses.forEach(function (d) {
      var card = el('div', 'diagnosis');
      card.appendChild(el('div', 'concept', d.concept));
      var h = el('h3', null, d.title);
      if (d.entrenched) h.appendChild(el('span', 'badge', 'held with confidence — fix this first'));
      card.appendChild(h);
      card.appendChild(el('p', null, d.explanation));
      card.appendChild(el('p', null, 'Worked example: ' + d.workedExample));
      card.appendChild(el('p', 'fix', 'Your fix: ' + d.fix));
      renderPractice(card, d);
      resultsEl.appendChild(card);
    });
  }

  function renderHeatmap() {
    var agg = E.aggregateClass(E.sampleClass());
    var wrap = document.getElementById('heatmap');
    wrap.innerHTML = '';
    if (agg.reteachFirst) {
      wrap.appendChild(el('p', 'reteach',
        'Reteach first (SAMPLE): "' + agg.reteachFirst.title + '" (' + agg.reteachFirst.concept + ') — ' +
        agg.reteachFirst.students + ' of ' + agg.studentCount + ' sample students (' + agg.reteachFirst.share + '%). ' +
        'Group those students for a 10-minute targeted mini-lesson instead of reteaching the whole topic to everyone.'));
    }
    var table = el('table');
    var head = el('tr');
    ['Concept', 'Misconception', 'Students affected (SAMPLE)', 'Share'].forEach(function (t) { head.appendChild(el('th', null, t)); });
    table.appendChild(head);
    agg.rows.forEach(function (row) {
      var tr = el('tr');
      tr.appendChild(el('td', null, row.concept));
      tr.appendChild(el('td', null, row.title));
      tr.appendChild(el('td', null, String(row.students)));
      var share = el('td', 'heat-' + E.heatLevel(row.share), row.share + '%');
      tr.appendChild(share);
      table.appendChild(tr);
    });
    wrap.appendChild(table);
    return agg;
  }

  var lastAgg = renderHeatmap();

  document.getElementById('diagnose-btn').addEventListener('click', function () {
    renderResults(E.diagnose(collectAnswers()));
    resultsEl.scrollIntoView({ behavior: 'smooth' });
  });
  document.getElementById('reset-btn').addEventListener('click', function () {
    renderQuiz(); resultsEl.innerHTML = '';
  });
  document.getElementById('export-btn').addEventListener('click', function () {
    var lines = ['concept,misconception,students_affected_sample,share_percent'];
    lastAgg.rows.forEach(function (r) {
      lines.push([r.concept, '"' + r.title.replace(/"/g, '""') + '"', r.students, r.share].join(','));
    });
    var blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'misconception-heatmap-sample.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  });

  var tabStudent = document.getElementById('tab-student');
  var tabTeacher = document.getElementById('tab-teacher');
  function show(teacher) {
    document.getElementById('view-student').hidden = teacher;
    document.getElementById('view-teacher').hidden = !teacher;
    tabStudent.className = 'tab' + (teacher ? '' : ' active');
    tabTeacher.className = 'tab' + (teacher ? ' active' : '');
  }
  tabStudent.addEventListener('click', function () { show(false); });
  tabTeacher.addEventListener('click', function () { show(true); });

  renderQuiz();
})();
