const $ = id => document.getElementById(id);
const el = (tag, text = '', cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });
const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
let teams, questions, index, turn, tried, marks, asked, used, mode;

function drawNameInputs() {
  const count = Math.min(8, Math.max(2, parseInt($('groupCount').value) || 2));
  const old = [...$('groupNames').querySelectorAll('input')].map(i => i.value);
  $('groupNames').replaceChildren(...Array.from({ length: count }, (_, i) => {
    const label = el('label', `Group ${i + 1} name`);
    const input = el('input');
    input.type = 'text';
    input.maxLength = 20;
    input.value = old[i] ?? `Group ${String.fromCharCode(65 + i)}`;
    label.append(input);
    return label;
  }));
}

Object.keys(QUESTIONS).forEach(name => {
  const label = el('label', '', 'check');
  const box = el('input');
  box.type = 'checkbox';
  box.value = name;
  box.checked = true;
  label.append(box, name);
  $('subjects').append(label);
});

function show(id) {
  ['setup', 'picker', 'game', 'result'].forEach(s => $(s).hidden = s !== id);
  window.scrollTo(0, 0);
}

function start() {
  drawNameInputs();
  const names = [...$('groupNames').querySelectorAll('input')].map((inp, i) => inp.value.trim() || `Group ${i + 1}`);
  const pool = [...$('subjects').querySelectorAll(':checked')].flatMap(box =>
    QUESTIONS[box.value].map(line => ({ subject: box.value, parts: line.split('|') })));
  marks = parseInt($('marks').value);
  const wanted = parseInt($('perGroup').value);
  if (!(marks > 0 && wanted > 0)) return $('error').textContent = 'Enter marks and questions per group as 1 or more.';
  // every group gets the same number of direct questions
  const each = Math.min(wanted, Math.floor(pool.length / names.length));
  if (!each) return $('error').textContent = 'Select at least one subject with enough questions for every group.';
  $('error').textContent = '';
  teams = names.map(name => ({ name, score: 0 }));
  questions = shuffle(pool).slice(0, each * names.length);
  asked = 0;
  used = new Set();
  mode = $('mode').value;
  next();
}

function next() {
  if (asked >= questions.length) return showResult();
  if (mode === 'order') return loadQuestion(asked);
  $('pickTurn').textContent = `${teams[asked % teams.length].name}, your turn`;
  $('numbers').replaceChildren(...questions.map((_, i) => {
    const b = el('button', i + 1);
    b.disabled = used.has(i);
    b.onclick = () => loadQuestion(i);
    return b;
  }));
  $('scores').textContent = teams.map(t => `${t.name}: ${t.score}`).join('   |   ');
  show('picker');
}

function drawBoard() {
  $('board').replaceChildren(...teams.map((team, i) => {
    const card = el('div', '', i === turn ? 'team active' : 'team');
    card.append(el('span', team.name));
    card.append(el('b', team.score));
    // manual correction for the quiz master
    [['−', -1], ['+', 1]].forEach(([text, step]) => {
      const b = el('button', text);
      b.setAttribute('aria-label', `${text} 1 mark for ${team.name}`);
      b.onclick = () => { team.score += step; drawBoard(); };
      card.append(b);
    });
    return card;
  }));
}

function announceTurn() {
  const passed = tried > 0;
  $('turn').textContent = `${teams[turn].name}${passed ? ', passed to you' : ', your question'} (${passed ? marks / 2 : marks} marks)`;
  drawBoard();
}

function loadQuestion(i) {
  index = i;
  used.add(i);
  show('game');
  const q = questions[index];
  const [text, answer, ...wrong] = q.parts;
  turn = asked % teams.length;
  tried = 0;
  $('meta').textContent = `Question ${index + 1} of ${questions.length}, ${q.subject}`;
  $('question').textContent = text;
  $('feedback').textContent = '';
  $('passBtn').hidden = false;
  $('nextBtn').hidden = true;
  $('nextBtn').textContent = asked === questions.length - 1 ? 'Show result' : mode === 'number' ? 'Back to numbers' : 'Next question';
  $('options').replaceChildren(...shuffle([answer, ...wrong]).map(option => {
    const b = el('button');
    b.dataset.value = option;
    b.append(el('span'), option);
    b.onclick = () => choose(b, option === answer);
    return b;
  }));
  [...$('options').children].forEach((b, i) => b.firstChild.textContent = 'ABCD'[i]);
  $('bar').style.width = `${(asked + 1) / questions.length * 100}%`;
  announceTurn();
}

function choose(button, correct) {
  if (!correct) {
    button.classList.add('wrong');
    button.disabled = true;
    return pass(`${teams[turn].name} answered wrong.`);
  }
  const points = tried ? marks / 2 : marks;
  teams[turn].score += points;
  finish(`Correct! ${teams[turn].name} gets ${points} marks.`);
}

function pass(message) {
  tried++;
  if (tried >= teams.length) return finish('No group got it. The correct answer is shown in green.');
  turn = (turn + 1) % teams.length;
  $('feedback').textContent = `${message} Passed to ${teams[turn].name}.`;
  announceTurn();
}

function finish(message) {
  asked++;
  const answer = questions[index].parts[1];
  [...$('options').children].forEach(b => {
    b.disabled = true;
    if (b.dataset.value === answer) b.classList.add('correct');
  });
  $('feedback').textContent = message;
  $('passBtn').hidden = true;
  $('nextBtn').hidden = false;
  drawBoard();
}

function showResult() {
  const ranked = [...teams].sort((a, b) => b.score - a.score);
  const top = ranked.filter(t => t.score === ranked[0].score);
  $('winner').textContent = top.length > 1 ? `Tie: ${top.map(t => t.name).join(' and ')}` : `${top[0].name} wins!`;
  $('ranking').replaceChildren(...ranked.map(t => {
    const li = el('li', '', t.score === top[0].score ? 'first' : '');
    li.append(el('span', t.name), el('span', `${t.score} marks`));
    return li;
  }));
  show('result');
}

$('groupCount').onchange = drawNameInputs;
$('allBtn').onclick = () => $('subjects').querySelectorAll('input').forEach(b => b.checked = true);
$('startBtn').onclick = start;
$('passBtn').onclick = () => pass(`${teams[turn].name} passed.`);
$('nextBtn').onclick = next;
$('pickEndBtn').onclick = showResult;
$('endBtn').onclick = showResult;
$('againBtn').onclick = () => show('setup');
drawNameInputs();
