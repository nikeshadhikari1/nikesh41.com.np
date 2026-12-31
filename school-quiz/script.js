const $ = id => document.getElementById(id);
const el = (tag, text = '', cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });
const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
let teams, questions, index, turn, tried, marks, asked, used, mode, options, wrongPicks, done, message, hideChoices, pending;

const clean = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ł/g, 'l').replace(/[\s,'".।!?-]/g, '');
// "24" is accepted for "24 cm"
const matches = (typed, answer) => clean(typed) === clean(answer) || typed.trim() === answer.match(/^\d+(?=\D)(?![.\/])/)?.[0];

const KEY = 'school-quiz';
// storage can be blocked or full, so the quiz must still run without it
function save(view) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ view, teams, questions, index, turn, tried, marks,
      asked, used: [...used], mode, options, wrongPicks, done, message, hideChoices, pending, limit, deadline, difficulty, penalty }));
  } catch {}
}
function readSave() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    return s?.teams && s.questions ? s : null;
  } catch { return null; }
}
function clearSave() {
  try { localStorage.removeItem(KEY); } catch {}
  $('resume').hidden = true;
}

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

const USED_KEY = 'school-quiz-used';
let limit = 0, deadline = 0, difficulty = 0, penalty = 0;
const LEVEL_NAMES = ['', 'Easy', 'Medium', 'Hard'];

function checkbox(value, text, checked) {
  const label = el('label', '', 'check');
  const box = el('input');
  Object.assign(box, { type: 'checkbox', value, checked });
  label.append(box, text);
  return label;
}
const picked = id => [...$(id).querySelectorAll(':checked')].map(box => box.value);
const keyOf = q => `${q.cls}|${q.parts[0]}`;
function usedList() {
  try { return JSON.parse(localStorage.getItem(USED_KEY)) || []; } catch { return []; }
}
function markUsed(q) {
  const list = usedList().filter(k => k !== keyOf(q));
  list.push(keyOf(q));
  try { localStorage.setItem(USED_KEY, JSON.stringify(list)); } catch {}
}
const poolNow = () => picked('classes').flatMap(cls => picked('subjects').flatMap(subject =>
  (BANK[cls][subject] || []).map((line, i) =>
    ({ cls, subject, parts: line.split('|'), level: Number(LEVELS[`${cls}|${subject}`]?.[i]) || 2 }))));

function showHistory() {
  const seen = new Set(usedList());
  const pool = poolNow();
  $('history').textContent = `${pool.filter(q => !seen.has(keyOf(q))).length} of ${pool.length} selected questions have not been used yet.`;
}
// subjects follow the chosen classes; unticked ones stay unticked
function drawSubjects() {
  const off = new Set([...$('subjects').querySelectorAll('input:not(:checked)')].map(b => b.value));
  const names = new Set(picked('classes').flatMap(cls => Object.keys(BANK[cls])));
  $('subjects').replaceChildren(...[...names].map(n => checkbox(n, n, !off.has(n))));
  showHistory();
}
$('classes').append(...Object.keys(BANK).map(cls => checkbox(cls, `Class ${cls}`, cls === '5')));
drawSubjects();

function show(id) {
  ['setup', 'picker', 'game', 'result'].forEach(s => $(s).hidden = s !== id);
  window.scrollTo(0, 0);
}

function start() {
  drawNameInputs();
  const names = [...$('groupNames').querySelectorAll('input')].map((inp, i) => inp.value.trim() || `Group ${i + 1}`);
  hideChoices = $('answers').value === 'hide';
  difficulty = Number($('difficulty').value);
  const pool = poolNow().filter(q => !difficulty || q.level === difficulty);
  limit = parseInt($('timer').value);
  marks = parseInt($('marks').value);
  const wanted = parseInt($('perGroup').value);
  penalty = $('negative').value === 'on' ? parseInt($('penalty').value) : 0;
  if ($('negative').value === 'on' && !(penalty > 0)) return $('error').textContent = 'Enter the marks to cut as 1 or more.';
  if (!(marks > 0 && wanted > 0)) return $('error').textContent = 'Enter marks and questions per group as 1 or more.';
  // every group gets the same number of direct questions
  const each = Math.min(wanted, Math.floor(pool.length / names.length));
  if (!each) return $('error').textContent = 'Select classes and subjects with enough questions for every group.';
  $('error').textContent = '';
  teams = names.map(name => ({ name, score: 0 }));
  // unused questions first, then the ones used longest ago
  const history = usedList();
  const age = q => history.indexOf(keyOf(q));
  const left = shuffle(pool).sort((a, b) => age(a) - age(b));
  questions = [];
  // one round = one question per group; with "easy to hard" each round has its own level
  for (let round = 0; round < each; round++) {
    const target = difficulty || (each === 1 ? 2 : Math.round(1 + 2 * round / (each - 1)));
    left.sort((a, b) => Math.abs(a.level - target) - Math.abs(b.level - target) || age(a) - age(b));
    questions.push(...shuffle(left.splice(0, names.length)));
  }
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
  save('picker');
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
      b.onclick = () => { team.score += step; drawBoard(); save('game'); };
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
  markUsed(questions[i]);
  deadline = Date.now() + limit * 1000;
  turn = asked % teams.length;
  tried = 0;
  wrongPicks = [];
  done = false;
  message = '';
  pending = '';
  $('answerInput').value = '';
  options = shuffle(questions[i].parts.slice(1));
  show('game');
  renderQuestion();
  save('game');
}

// draws the current question from saved state, so a reload shows it unchanged
function renderQuestion() {
  const q = questions[index];
  const [text, answer] = q.parts;
  const number = done ? asked : asked + 1;
  $('meta').textContent = `Question no. ${index + 1} (${done ? asked : asked + 1} of ${questions.length}), Class ${q.cls} ${q.subject}, ${LEVEL_NAMES[q.level] || 'Medium'}`;
  $('question').textContent = text;
  $('bar').style.width = `${number / questions.length * 100}%`;
  $('options').hidden = hideChoices;
  $('typed').hidden = !hideChoices || done || !!pending;
  $('review').hidden = !pending;
  $('keys').hidden = q.subject !== 'नेपाली';
  $('options').replaceChildren(...options.map((option, i) => {
    const b = el('button');
    b.append(el('span', 'ABCD'[i]), option);
    if (wrongPicks.includes(option)) b.classList.add('wrong');
    if (done && option === answer) b.classList.add('correct');
    b.disabled = done || wrongPicks.includes(option);
    b.onclick = () => choose(option);
    return b;
  }));
  $('feedback').textContent = message;
  $('passBtn').hidden = done || !!pending;
  $('nextBtn').hidden = !done;
  $('nextBtn').textContent = asked === questions.length ? 'Show result' : mode === 'number' ? 'Back to numbers' : 'Next question';
  $('turn').textContent = `${teams[turn].name}${tried ? ', passed to you' : ', your question'} (${tried ? marks / 2 : marks} marks)`;
  drawBoard();
}

function choose(option) {
  if (option !== questions[index].parts[1]) {
    wrongPicks.push(option);
    return wrongAnswer();
  }
  const points = tried ? marks / 2 : marks;
  teams[turn].score += points;
  finish(`Correct! ${teams[turn].name} gets ${points} marks.`);
}

function submitTyped() {
  const typed = $('answerInput').value.trim();
  if (!typed || done || pending) return;
  $('answerInput').value = '';
  if (matches(typed, questions[index].parts[1])) return choose(questions[index].parts[1]);
  pending = typed;
  message = `"${typed}" does not match the saved answer.`;
  renderQuestion();
  save('game');
}

// only a wrong answer costs marks; passing or running out of time does not
function wrongAnswer() {
  teams[turn].score -= penalty;
  pass(`${teams[turn].name} answered wrong${penalty ? ` and loses ${penalty} marks` : ''}.`);
}

function pass(reason) {
  pending = '';
  $('answerInput').value = '';
  tried++;
  if (tried >= teams.length) {
    tried--;
    return finish(hideChoices ? 'No group got it.' : 'No group got it. The correct answer is shown in green.');
  }
  turn = (turn + 1) % teams.length;
  message = `${reason} Passed to ${teams[turn].name}.`;
  deadline = Date.now() + limit * 1000;
  renderQuestion();
  save('game');
}

function finish(text) {
  asked++;
  done = true;
  pending = '';
  message = hideChoices ? `${text} Answer: ${questions[index].parts[1]}` : text;
  renderQuestion();
  save('game');
}

function resume() {
  const s = readSave();
  if (!s) return clearSave();
  ({ teams, questions, index, turn, tried, marks, asked, mode, options, wrongPicks, done, message, hideChoices = false, pending = '', limit = 0, deadline = 0, difficulty = 1, penalty = 0 } = s);
  used = new Set(s.used);
  if (s.view === 'result') return showResult();
  if (s.view === 'picker') return next();
  show('game');
  renderQuestion();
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
  save('result');
}

$('groupCount').onchange = drawNameInputs;
$('startBtn').onclick = start;
$('passBtn').onclick = () => pass(`${teams[turn].name} passed.`);
$('nextBtn').onclick = next;
$('pickEndBtn').onclick = showResult;
$('endBtn').onclick = showResult;
$('againBtn').onclick = () => { clearSave(); show('setup'); };
$('resumeBtn').onclick = resume;

// on-screen Nepali keyboard; vowel signs go after the consonant
const NEPALI = 'अ आ इ ई उ ऊ ऋ ए ऐ ओ औ क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल व श ष स ह क्ष त्र ज्ञ ा ि ी ु ू ृ े ै ो ौ ं ः ँ ्'.split(' ');
const key = (text, press) => {
  const b = el('button', text);
  b.type = 'button';
  b.onclick = () => { press($('answerInput')); $('answerInput').focus(); };
  return b;
};
$('keys').append(
  ...NEPALI.map(ch => key(ch, input => input.value += ch)),
  key('Space', input => input.value += ' '),
  key('⌫ Delete', input => input.value = [...input.value].slice(0, -1).join('')));
$('submitBtn').onclick = submitTyped;
$('answerInput').onkeydown = e => { if (e.key === 'Enter') submitTyped(); };
$('acceptBtn').onclick = () => choose(questions[index].parts[1]);
$('rejectBtn').onclick = wrongAnswer;
$('negative').onchange = () => {
  const on = $('negative').value === 'on';
  $('penaltyRow').hidden = !on;
  $('rule').textContent = on ? 'A wrong answer also loses marks; passing does not.' : 'No marks are cut.';
};
$('discardBtn').onclick = clearSave;
$('resume').hidden = !readSave();
drawNameInputs();

$('classes').onchange = drawSubjects;
$('subjects').onchange = showHistory;
$('allBtn').onclick = () => { $('subjects').querySelectorAll('input').forEach(b => b.checked = true); showHistory(); };
$('allClassBtn').onclick = () => { $('classes').querySelectorAll('input').forEach(b => b.checked = true); drawSubjects(); };
$('forgetBtn').onclick = () => { try { localStorage.removeItem(USED_KEY); } catch {} showHistory(); };
$('againBtn').addEventListener('click', showHistory);

setInterval(() => {
  const running = limit > 0 && !$('game').hidden && !done && !pending;
  $('clock').hidden = !running;
  if (!running) return;
  const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  $('clock').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  $('clock').className = left <= 10 ? 'low' : '';
  if (!left) pass(`Time is up for ${teams[turn].name}.`);
}, 250);
