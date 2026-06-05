'use strict';

/* ── API — key loaded from config.js (gitignored) ─────────── */
var API_URL = 'https://d-ais-ne-func-howtoguide.azurewebsites.net/api/agents/how-to-guide-agent/run';
/* API_KEY is injected by config.js which is listed in .gitignore */

/* ── Password gate ────────────────────────────────────────────
   Only the SHA-256 hash is stored here — never the plaintext.
   ─────────────────────────────────────────────────────────── */
var PW_HASH = 'c329207d1a8395b3cb84f5270c3963a066a2d9cfed2e02b462417f36386bce1f';
var SESSION_KEY = 'simgo_auth';

function sha256(str) {
  var buf = new TextEncoder().encode(str);
  return crypto.subtle.digest('SHA-256', buf).then(function (hash) {
    return Array.from(new Uint8Array(hash))
      .map(function (b) { return b.toString(16).padStart(2, '0'); })
      .join('');
  });
}

function initGate() {
  /* Already authenticated this session */
  if (sessionStorage.getItem(SESSION_KEY) === '1') {
    showSetup();
    return;
  }

  var form  = document.getElementById('gate-form');
  var input = document.getElementById('gate-password');
  var error = document.getElementById('gate-error');
  var btn   = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var val = input.value;
    if (!val) { return; }

    btn.disabled = true;
    sha256(val).then(function (hash) {
      if (hash === PW_HASH) {
        sessionStorage.setItem(SESSION_KEY, '1');
        showSetup();
      } else {
        error.hidden = false;
        input.value = '';
        input.classList.remove('shake');
        /* Trigger reflow so animation re-runs on repeated wrong attempts */
        void input.offsetWidth;
        input.classList.add('shake');
        input.focus();
        btn.disabled = false;
      }
    });
  });
}

function showSetup() {
  var gate  = document.getElementById('screen-gate');
  var setup = document.getElementById('screen-setup');
  gate.hidden = true;
  gate.classList.remove('active');
  setup.hidden = false;
  setup.classList.add('active');
  initSetup();
}

function switchScreen(name) {
  document.getElementById('screen-setup').hidden = (name !== 'setup');
  document.getElementById('screen-setup').classList.toggle('active', name === 'setup');
  document.getElementById('screen-sim').hidden   = (name !== 'sim');
  document.getElementById('screen-sim').setAttribute('aria-hidden', name !== 'sim' ? 'true' : 'false');
}

/* ── App state ────────────────────────────────────────────── */
var app = {
  manikin:     null,   // selected MANIKINS entry
  scenario:    null,   // 'fly' | 'flexible'
  running:     false,
  paused:      false,
  elapsed:     0,      // seconds
  timerHandle: null,
  events:      [],
  vitals:      {},
  controls:    {},     // current values: controls[partId][fieldId] = value
  openPart:    null,   // currently open control panel part id
  aiLoading:   false,
  flexState:   0,      // index of active flexible state (0-based)
  flexStates:  ['Normal', 'Deteriorating', 'Critical']
};

/* ── DOM shortcuts ────────────────────────────────────────── */
function el(id) { return document.getElementById(id); }

/* ── Setup screen ─────────────────────────────────────────── */

function initSetup() {
  var grid = el('manikin-grid');

  MANIKINS.forEach(function (m) {
    var icons = { adult: '🧑', child: '🧒', infant: '👶', female: '🧑' };
    var btn = document.createElement('button');
    btn.className = 'manikin-card';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', 'false');
    btn.setAttribute('data-id', m.id);
    btn.setAttribute('aria-label', m.name + ': ' + m.description);

    var icon = document.createElement('span');
    icon.className = 'manikin-card-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = icons[m.body] || '🧑';

    var name = document.createElement('strong');
    name.className = 'manikin-card-name';
    name.textContent = m.name;

    var sub = document.createElement('span');
    sub.className = 'manikin-card-sub';
    sub.textContent = m.subtitle;

    btn.appendChild(icon);
    btn.appendChild(name);
    btn.appendChild(sub);

    btn.addEventListener('click', function () { selectManikin(m.id); });
    grid.appendChild(btn);
  });

  /* Scenario type */
  document.querySelectorAll('.type-card').forEach(function (card) {
    card.addEventListener('click', function () { selectType(card.dataset.type); });
  });

  el('start-btn').addEventListener('click', startSimulation);
}

function selectManikin(id) {
  app.manikin = MANIKINS.find(function (m) { return m.id === id; });
  document.querySelectorAll('.manikin-card').forEach(function (card) {
    var sel = card.dataset.id === id;
    card.setAttribute('aria-checked', sel ? 'true' : 'false');
  });
  updateStartBtn();
}

function selectType(type) {
  app.scenario = type;
  document.querySelectorAll('.type-card').forEach(function (card) {
    card.setAttribute('aria-checked', card.dataset.type === type ? 'true' : 'false');
  });
  updateStartBtn();
}

function updateStartBtn() {
  var btn = el('start-btn');
  var ready = !!(app.manikin && app.scenario);
  btn.disabled = !ready;
  btn.setAttribute('aria-disabled', ready ? 'false' : 'true');
}

/* ── Simulation start ─────────────────────────────────────── */

function startSimulation() {
  /* Clone default vitals into state */
  app.vitals = {};
  Object.keys(app.manikin.defaultVitals).forEach(function (k) {
    app.vitals[k] = app.manikin.defaultVitals[k];
  });

  /* Initialise control values */
  app.controls = {
    eyes:    { pupils: 'Normal', blinking: 'Normal' },
    airway:  { jaw: 'Normal', secretions: 'None', tongue: 'Normal' },
    carotid: { palpable: 'Yes', strength: 'Strong' },
    lungs:   { soundsL: 'Vesicular', soundsR: 'Vesicular', chestRise: 'Equal', rr: app.vitals.rr },
    heart:   { rhythm: app.vitals.rhythm, hr: app.vitals.hr, bpS: app.vitals.bpS, bpD: app.vitals.bpD, sounds: 'Normal' },
    abdomen: { bowelSounds: 'Present', distension: 'None', guarding: 'None' },
    uterus:  { fhr: 140, contractions: 'None', bleeding: 'None' },
    arm_iv:  { access: 'None', fluid: 'None', bleed: 'None' },
    ecg:     { spo2: app.vitals.spo2, radialPulse: 'Present', temp: app.vitals.temp }
  };

  app.events   = [];
  app.elapsed  = 0;
  app.running  = true;
  app.paused   = false;

  switchScreen('sim');
  buildSimUI();
  renderVitals();
  logEvent('Simulation started — ' + app.manikin.name);
  if (app.scenario === 'flexible') { buildStateBar(); }
  startTimer();
}

/* switchScreen defined above in the gate section */

/* ── Build simulation UI ─────────────────────────────────── */

function buildSimUI() {
  el('sim-patient-name').textContent = 'Healthy patient — ' + app.manikin.name;
  el('sim-type-badge').textContent   = app.scenario === 'fly' ? 'ON THE FLY' : 'FLEXIBLE';

  buildManikin();
  wireSimButtons();
}

function buildManikin() {
  var wrapper = el('manikin-wrapper');
  wrapper.innerHTML = '';  // static SVG injected below — not user data

  /* Set body-type CSS class for correct aspect-ratio */
  wrapper.className = 'manikin-wrapper ' + app.manikin.body;

  /* Inject SVG silhouette */
  var svgEl = document.createElement('div');
  svgEl.className = 'manikin-svg-el';
  svgEl.innerHTML = BODY_SVG[app.manikin.body];  // internal data, not user input
  wrapper.appendChild(svgEl);

  /* Place hotspot buttons */
  app.manikin.controls.forEach(function (ctrl) {
    var btn = document.createElement('button');
    btn.className = 'hotspot';
    btn.setAttribute('data-part', ctrl.id);
    btn.setAttribute('aria-label', ctrl.label);
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('title', ctrl.label);
    btn.style.left = ctrl.cx + '%';
    btn.style.top  = ctrl.cy + '%';
    btn.textContent = ctrl.icon;  // icon is from manikins.js — safe
    btn.addEventListener('click', function () { openControlPanel(ctrl.id); });
    wrapper.appendChild(btn);
  });
}

function wireSimButtons() {
  el('pause-btn').addEventListener('click', togglePause);
  el('end-btn').addEventListener('click', endSimulation);
  el('ctrl-panel-close').addEventListener('click', closeControlPanel);
  el('ctrl-apply-btn').addEventListener('click', applyControls);
  el('ai-btn').addEventListener('click', toggleAiPanel);
  el('ai-panel-close').addEventListener('click', function () { el('ai-panel').hidden = true; el('ai-btn').classList.remove('active'); });
  el('log-toggle-btn').addEventListener('click', toggleLog);
  el('ai-send-btn').addEventListener('click', sendAiMessage);
  el('ai-input').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendAiMessage();
    }
  });
  el('ai-input').addEventListener('input', function () {
    var btn = el('ai-send-btn');
    btn.disabled = !this.value.trim();
    this.style.height = 'auto';
    this.style.height = Math.min(this.scrollHeight, 96) + 'px';
  });
  el('ai-send-btn').disabled = true;

  /* Close ctrl-panel on backdrop click (outside the panel) */
  document.addEventListener('click', function (e) {
    var panel = el('ctrl-panel');
    if (!panel.hidden && !panel.contains(e.target) && !e.target.classList.contains('hotspot')) {
      closeControlPanel();
    }
  });
}

/* ── Timer ────────────────────────────────────────────────── */

function startTimer() {
  app.timerHandle = setInterval(function () {
    if (!app.paused) {
      app.elapsed++;
      el('sim-timer').textContent = formatTime(app.elapsed);
    }
  }, 1000);
}

function formatTime(s) {
  var h = Math.floor(s / 3600);
  var m = Math.floor((s % 3600) / 60);
  var sc = s % 60;
  return pad(h) + ':' + pad(m) + ':' + pad(sc);
}
function pad(n) { return n < 10 ? '0' + n : String(n); }

function togglePause() {
  app.paused = !app.paused;
  el('pause-icon').textContent = app.paused ? '▶' : '⏸';
  el('pause-btn').setAttribute('aria-label', app.paused ? 'Resume simulation' : 'Pause simulation');
  logEvent(app.paused ? 'Simulation paused' : 'Simulation resumed');
}

/* ── Event log ────────────────────────────────────────────── */

function logEvent(text) {
  var entry = { time: app.elapsed, text: text };
  app.events.push(entry);

  var list = el('event-list');
  var li = document.createElement('li');
  li.className = 'event-item new';

  var dot = document.createElement('span');
  dot.className = 'event-dot';
  dot.setAttribute('aria-hidden', 'true');

  var timeEl = document.createElement('span');
  timeEl.className = 'event-time';
  timeEl.textContent = formatTime(entry.time);

  var textEl = document.createElement('span');
  textEl.className = 'event-text';
  textEl.textContent = text;  // internal event strings — textContent is fine

  li.appendChild(dot);
  li.appendChild(timeEl);
  li.appendChild(textEl);
  list.appendChild(li);
  list.scrollTop = list.scrollHeight;

  /* Remove highlight after 2 s */
  setTimeout(function () { li.classList.remove('new'); }, 2000);
}

/* ── Vital signs display ─────────────────────────────────── */

function renderVitals() {
  var v = app.vitals;

  function setVital(id, value, colourKey) {
    var el2 = el('vval-' + id);
    if (!el2) { return; }
    el2.textContent = value;
    el2.className   = 'vital-value ' + (colourKey ? vitalColour(colourKey, value) : '');
  }

  setVital('rhythm', v.rhythm, null);
  el('vval-rhythm').className = 'vital-value';  // rhythm coloured by type
  if (v.rhythm === 'V-Fib' || v.rhythm === 'Asystole') { el('vval-rhythm').classList.add('red'); }
  else if (v.rhythm === 'Sinus') { el('vval-rhythm').classList.add('green'); }
  else { el('vval-rhythm').classList.add('yellow'); }

  setVital('hr',   v.hr,                     'hr');
  setVital('bp',   v.bpS + '/' + v.bpD,      null);
  var bpEl = el('vval-bp');
  if (bpEl) {
    var bpClass = vitalColour('bpS', v.bpS);
    if (vitalColour('bpD', v.bpD) === 'red' || bpClass === 'red') { bpClass = 'red'; }
    bpEl.className = 'vital-value ' + bpClass;
  }
  setVital('rr',   v.rr,                     'rr');
  setVital('spo2', v.spo2,                   'spo2');
  setVital('temp', parseFloat(v.temp).toFixed(1), 'temp');

  /* ECG wave animation class */
  var ecgWave = document.querySelector('.ecg-wave');
  if (ecgWave) {
    ecgWave.className = 'ecg-wave';
    if (v.rhythm === 'Sinus Brady')           { ecgWave.classList.add('brady'); }
    else if (v.rhythm === 'Sinus Tachy' ||
             v.rhythm === 'SVT' || v.rhythm === 'VT') { ecgWave.classList.add('tachy'); }
    else if (v.rhythm === 'V-Fib')            { ecgWave.classList.add('vfib'); }
    else if (v.rhythm === 'Asystole')         { ecgWave.classList.add('asys'); }
  }
}

/* ── Control panel ────────────────────────────────────────── */

function openControlPanel(partId) {
  var def = CONTROL_DEFS[partId];
  if (!def) { return; }

  app.openPart = partId;

  /* Press the hotspot */
  document.querySelectorAll('.hotspot').forEach(function (b) {
    b.setAttribute('aria-pressed', b.dataset.part === partId ? 'true' : 'false');
  });

  el('ctrl-panel-title').textContent = def.label;

  var body = el('ctrl-panel-body');
  body.innerHTML = '';  // structure-only; values set via DOM API below

  var currentVals = app.controls[partId] || {};

  def.fields.forEach(function (field) {
    var wrap = document.createElement('div');
    wrap.className = 'ctrl-field';

    var label = document.createElement('label');
    label.className = 'ctrl-label';
    label.setAttribute('for', 'ctrl-' + field.id);
    label.textContent = field.label;
    wrap.appendChild(label);

    if (field.type === 'select') {
      var sel = document.createElement('select');
      sel.className = 'ctrl-select';
      sel.id = 'ctrl-' + field.id;
      sel.setAttribute('data-field', field.id);
      field.options.forEach(function (opt) {
        var o = document.createElement('option');
        o.textContent = opt;   // values from manikins.js — not user data
        o.value = opt;
        if (opt === currentVals[field.id]) { o.selected = true; }
        sel.appendChild(o);
      });
      /* Auto-apply rhythm presets immediately for UX */
      if (field.vital === 'rhythm') {
        sel.addEventListener('change', function () {
          previewRhythm(sel.value);
        });
      }
      wrap.appendChild(sel);

    } else if (field.type === 'range') {
      var rWrap = document.createElement('div');
      rWrap.className = 'ctrl-range-wrap';

      var valDisplay = document.createElement('span');
      valDisplay.className = 'ctrl-range-val';
      var initVal = currentVals[field.id] !== undefined ? currentVals[field.id] : (app.vitals[field.vital] || field.min);
      valDisplay.textContent = field.vital === 'temp' ? parseFloat(initVal).toFixed(1) : initVal;

      var range = document.createElement('input');
      range.type = 'range';
      range.className = 'ctrl-range';
      range.id = 'ctrl-' + field.id;
      range.setAttribute('data-field', field.id);
      range.min  = field.min;
      range.max  = field.max;
      range.step = field.step;
      range.value = initVal;
      range.addEventListener('input', function () {
        valDisplay.textContent = field.vital === 'temp'
          ? parseFloat(range.value).toFixed(1)
          : range.value;
      });

      rWrap.appendChild(valDisplay);
      rWrap.appendChild(range);
      wrap.appendChild(rWrap);
    }

    body.appendChild(wrap);
  });

  el('ctrl-panel').hidden = false;
}

function previewRhythm(rhythm) {
  /* Show HR change in the range input if present */
  var preset = RHYTHM_PRESETS[rhythm];
  if (!preset) { return; }
  var hrRange = document.querySelector('#ctrl-hr');
  if (hrRange) {
    hrRange.value = preset.hr;
    var disp = hrRange.previousElementSibling;
    if (disp) { disp.textContent = preset.hr; }
  }
}

function closeControlPanel() {
  el('ctrl-panel').hidden = true;
  app.openPart = null;
  document.querySelectorAll('.hotspot').forEach(function (b) {
    b.setAttribute('aria-pressed', 'false');
  });
}

function applyControls() {
  if (!app.openPart) { return; }
  var partId = app.openPart;
  var def    = CONTROL_DEFS[partId];
  var changes = [];

  def.fields.forEach(function (field) {
    var inputEl = document.getElementById('ctrl-' + field.id);
    if (!inputEl) { return; }
    var val = inputEl.type === 'range' ? parseFloat(inputEl.value) : inputEl.value;

    /* Store in controls */
    if (!app.controls[partId]) { app.controls[partId] = {}; }
    var prev = app.controls[partId][field.id];
    app.controls[partId][field.id] = val;

    if (String(prev) !== String(val)) {
      changes.push(field.label + ': ' + val);
    }

    /* Apply vital effects */
    if (field.vital && field.vital !== 'rhythm') {
      app.vitals[field.vital] = val;
    }
    if (field.vital === 'rhythm') {
      app.vitals.rhythm = val;
      var preset = RHYTHM_PRESETS[val];
      if (preset) {
        if (preset.hr  !== undefined) { app.vitals.hr   = preset.hr;  app.controls[partId].hr   = preset.hr; }
        if (preset.spo2 !== undefined) { app.vitals.spo2 = preset.spo2; app.controls.ecg.spo2 = preset.spo2; }
      }
    }
  });

  if (changes.length > 0) {
    logEvent(def.label + ' — ' + changes.join(', '));
  }

  renderVitals();
  closeControlPanel();
}

/* ── Flexible scenario state bar ─────────────────────────── */

function buildStateBar() {
  var existing = document.querySelector('.state-bar');
  if (existing) { existing.remove(); }

  var bar = document.createElement('div');
  bar.className = 'state-bar';

  var label = document.createElement('span');
  label.className = 'state-label';
  label.textContent = 'State';

  var chips = document.createElement('div');
  chips.className = 'state-chips';

  app.flexStates.forEach(function (s, i) {
    var chip = document.createElement('button');
    chip.className = 'state-chip' + (i === 0 ? ' active' : '');
    chip.textContent = s;
    chip.addEventListener('click', function () {
      app.flexState = i;
      document.querySelectorAll('.state-chip').forEach(function (c, j) {
        c.classList.toggle('active', j === i);
      });
      logEvent('State ' + (i + 1) + ' activated — ' + s);
    });
    chips.appendChild(chip);
  });

  bar.appendChild(label);
  bar.appendChild(chips);
  el('screen-sim').appendChild(bar);
}

/* ── End simulation ──────────────────────────────────────── */

function endSimulation() {
  if (!window.confirm('End this simulation session?')) { return; }
  clearInterval(app.timerHandle);
  app.running = false;
  app.paused  = false;

  /* Remove flexible state bar if present */
  var sb = document.querySelector('.state-bar');
  if (sb) { sb.remove(); }

  /* Reset panels */
  el('ctrl-panel').hidden = true;
  el('ai-panel').hidden   = true;

  /* Back to setup */
  switchScreen('setup');
}

/* ── Log toggle ──────────────────────────────────────────── */
function toggleLog() {
  var panel = el('sim-log-panel');
  panel.classList.toggle('visible');
  el('log-toggle-btn').classList.toggle('active', panel.classList.contains('visible'));
}

/* ── AI assistant ─────────────────────────────────────────── */

marked.setOptions({ breaks: true, gfm: true });

function toggleAiPanel() {
  var panel = el('ai-panel');
  panel.hidden = !panel.hidden;
  el('ai-btn').classList.toggle('active', !panel.hidden);
  if (!panel.hidden) {
    el('ai-input').focus();
  }
}

function appendAiMessage(role, html) {
  var msgs = el('ai-messages');
  var div = document.createElement('div');
  div.className = 'ai-msg ' + role;
  if (role === 'assistant') {
    div.innerHTML = html;  // DOMPurify-sanitized output — safe
  } else if (role === 'typing') {
    div.innerHTML = '<span class="typing-dots"><span></span><span></span><span></span></span>';
  } else {
    div.textContent = html;   // user message — textContent
  }
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
  return div;
}

function sendAiMessage() {
  var input = el('ai-input');
  var text  = input.value.trim();
  if (!text || app.aiLoading) { return; }

  app.aiLoading = true;
  input.value = '';
  input.style.height = 'auto';
  el('ai-send-btn').disabled = true;

  appendAiMessage('user', text);

  /* Prepend manikin context to every question */
  var ctx = 'I am using a ' + app.manikin.name + '. ';
  var typing = appendAiMessage('typing', '');

  var controller = new AbortController();
  var timer = setTimeout(function () { controller.abort(); }, 30000);

  fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain', 'x-functions-key': API_KEY },
    body: ctx + text,
    signal: controller.signal
  })
  .then(function (res) {
    if (!res.ok) { throw new Error('HTTP ' + res.status); }
    return res.text();
  })
  .then(function (raw) {
    /* Strip citation markers from displayed text */
    var clean = raw.replace(/【[^†】]*†([^】]+)】/g, '');
    var html  = DOMPurify.sanitize(marked.parse(clean), {
      ALLOWED_TAGS: ['p','ul','ol','li','strong','em','code','br','h3'],
      ALLOWED_ATTR: []
    });
    typing.className = 'ai-msg assistant';
    typing.innerHTML = html;  // sanitized
    el('ai-messages').scrollTop = el('ai-messages').scrollHeight;
  })
  .catch(function (err) {
    typing.className = 'ai-msg assistant';
    typing.textContent = err.name === 'AbortError'
      ? 'Request timed out. Please try again.'
      : 'Could not reach the assistant. Please check your connection.';
  })
  .finally(function () {
    clearTimeout(timer);
    app.aiLoading = false;
    el('ai-send-btn').disabled = false;
  });
}

/* ── Boot ─────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', initGate);
