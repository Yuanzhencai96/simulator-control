'use strict';

/* ── Body SVG silhouettes ─────────────────────────────────────────────────
   All paths hand-crafted for viewBox="0 0 240 560".
   fill="currentColor" so CSS controls the colour.
   ─────────────────────────────────────────────────────────────────────── */

var BODY_SVG = {};

BODY_SVG.adult =
  '<svg viewBox="0 0 240 560" xmlns="http://www.w3.org/2000/svg" fill="currentColor" aria-hidden="true">' +
  /* Head   */ '<ellipse cx="120" cy="50" rx="40" ry="46"/>' +
  /* Neck   */ '<rect x="108" y="94" width="24" height="28" rx="2"/>' +
  /* Torso  */ '<path d="M52 122C34 132 24 168 22 215L20 260C20 290 26 312 42 320L198 320C214 312 220 290 220 260L218 215C216 168 206 132 188 122C174 118 152 116 136 118L104 118C88 116 66 118 52 122Z"/>' +
  /* L-arm  */ '<path d="M52 124C34 136 16 198 10 262 6 304 8 350 14 370 18 384 30 390 42 380 52 364 50 310 54 262 58 216 68 174 70 140Z"/>' +
  /* L-hand */ '<ellipse cx="10" cy="396" rx="14" ry="22"/>' +
  /* R-arm  */ '<path d="M188 124C206 136 224 198 230 262 234 304 232 350 226 370 222 384 210 390 198 380 188 364 190 310 186 262 182 216 172 174 170 140Z"/>' +
  /* R-hand */ '<ellipse cx="230" cy="396" rx="14" ry="22"/>' +
  /* Pelvis */ '<path d="M24 320L216 320C226 320 230 330 228 344L220 372C212 394 190 402 166 404L74 404C50 402 28 394 20 372L12 344C10 330 14 320 24 320Z"/>' +
  /* L-leg  */ '<path d="M48 404C38 450 32 498 30 536 28 566 34 584 48 588 62 592 74 584 76 564 78 540 80 506 84 468 90 436 98 414 110 404Z"/>' +
  /* R-leg  */ '<path d="M192 404C202 450 208 498 210 536 212 566 206 584 192 588 178 592 166 584 164 564 162 540 160 506 156 468 150 436 142 414 130 404Z"/>' +
  '</svg>';

/* Smaller head ratio for child */
BODY_SVG.child =
  '<svg viewBox="0 0 240 500" xmlns="http://www.w3.org/2000/svg" fill="currentColor" aria-hidden="true">' +
  '<ellipse cx="120" cy="52" rx="44" ry="50"/>' +
  '<rect x="108" y="100" width="24" height="24" rx="2"/>' +
  '<path d="M56 122C38 130 30 162 28 205L26 250C26 268 34 274 48 274L192 274C206 274 214 268 214 250L212 205C210 162 202 130 184 122C172 118 152 116 136 118L104 118C88 116 68 118 56 122Z"/>' +
  '<path d="M56 124C38 134 20 192 14 248 10 284 12 326 18 344 22 356 34 360 46 352 56 336 54 290 58 248 62 208 70 170 72 142Z"/>' +
  '<ellipse cx="12" cy="368" rx="13" ry="20"/>' +
  '<path d="M184 124C202 134 220 192 226 248 230 284 228 326 222 344 218 356 206 360 194 352 184 336 186 290 182 248 178 208 170 170 168 142Z"/>' +
  '<ellipse cx="228" cy="368" rx="13" ry="20"/>' +
  '<path d="M28 274L212 274C222 274 226 282 224 294L216 318C208 338 188 346 166 348L74 348C52 346 32 338 24 318L16 294C14 282 18 274 28 274Z"/>' +
  '<path d="M46 348C38 388 34 426 32 458 30 482 36 498 50 502 64 506 74 498 76 480 78 458 80 428 84 394 90 368 98 350 110 348Z"/>' +
  '<path d="M194 348C202 388 206 426 208 458 210 482 204 498 190 502 176 506 166 498 164 480 162 458 160 428 156 394 150 368 142 350 130 348Z"/>' +
  '</svg>';

/* Large head, short limbs for infant */
BODY_SVG.infant =
  '<svg viewBox="0 0 200 420" xmlns="http://www.w3.org/2000/svg" fill="currentColor" aria-hidden="true">' +
  '<ellipse cx="100" cy="56" rx="50" ry="54"/>' +
  '<rect x="88" y="108" width="24" height="20" rx="2"/>' +
  '<path d="M50 126C36 134 28 156 26 188L24 236C24 250 32 256 46 256L154 256C168 256 176 250 176 236L174 188C172 156 164 134 150 126C140 122 122 120 110 122L90 122C78 120 60 122 50 126Z"/>' +
  '<path d="M50 128C36 136 22 180 18 222 14 250 16 284 22 298 26 310 38 314 48 306 56 294 54 256 58 218 62 184 68 154 70 136Z"/>' +
  '<ellipse cx="16" cy="320" rx="12" ry="18"/>' +
  '<path d="M150 128C164 136 178 180 182 222 186 250 184 284 178 298 174 310 162 314 152 306 144 294 146 256 142 218 138 184 132 154 130 136Z"/>' +
  '<ellipse cx="184" cy="320" rx="12" ry="18"/>' +
  '<path d="M26 256L174 256C184 256 188 264 186 276L180 296C172 314 156 320 138 322L62 322C44 320 28 314 20 296L14 276C12 264 16 256 26 256Z"/>' +
  '<path d="M40 322C34 352 30 382 28 408 26 428 30 440 42 444 54 448 64 440 66 424 68 404 70 380 74 352 78 334 86 322 96 322Z"/>' +
  '<path d="M160 322C166 352 170 382 172 408 174 428 170 440 158 444 146 448 136 440 134 424 132 404 130 380 126 352 122 334 114 322 104 322Z"/>' +
  '</svg>';

BODY_SVG.female = BODY_SVG.adult;   /* SimMom uses adult silhouette */

/* ── Manikin catalogue ────────────────────────────────────────────────── */

var MANIKINS = [
  {
    id: 'simman3g',
    name: 'SimMan 3G',
    subtitle: 'Adult patient simulator',
    description: 'Full-featured wireless adult manikin with realistic physiology.',
    body: 'adult',
    defaultVitals: { hr: 72, bpS: 120, bpD: 80, rr: 14, spo2: 98, temp: 37.0, rhythm: 'Sinus' },
    controls: [
      { id: 'eyes',    label: 'Eyes',      icon: '◉',  cx: 50.0, cy:  8.9 },
      { id: 'airway',  label: 'Airway',    icon: '⬡',  cx: 42.0, cy: 19.3 },
      { id: 'carotid', label: 'Carotid',   icon: '≋',  cx: 62.0, cy: 22.5 },
      { id: 'lungs',   label: 'Lungs',     icon: '⊕',  cx: 50.0, cy: 35.0 },
      { id: 'heart',   label: 'Heart',     icon: '♡',  cx: 60.0, cy: 44.0 },
      { id: 'abdomen', label: 'Abdomen',   icon: '⊙',  cx: 50.0, cy: 54.5 },
      { id: 'arm_iv',  label: 'IV access', icon: '⊞',  cx: 17.0, cy: 48.0 },
      { id: 'ecg',     label: 'ECG/SpO₂', icon: '∿',  cx:  8.0, cy: 68.0 }
    ]
  },
  {
    id: 'simman_ess',
    name: 'SimMan Essential',
    subtitle: 'Adult — essential features',
    description: 'Cost-effective adult simulator with core clinical features.',
    body: 'adult',
    defaultVitals: { hr: 72, bpS: 120, bpD: 80, rr: 14, spo2: 98, temp: 37.0, rhythm: 'Sinus' },
    controls: [
      { id: 'airway',  label: 'Airway',    icon: '⬡',  cx: 46.0, cy: 19.3 },
      { id: 'lungs',   label: 'Lungs',     icon: '⊕',  cx: 50.0, cy: 35.0 },
      { id: 'heart',   label: 'Heart',     icon: '♡',  cx: 60.0, cy: 44.0 },
      { id: 'abdomen', label: 'Abdomen',   icon: '⊙',  cx: 50.0, cy: 54.5 },
      { id: 'arm_iv',  label: 'IV access', icon: '⊞',  cx: 17.0, cy: 48.0 },
      { id: 'ecg',     label: 'ECG/SpO₂', icon: '∿',  cx:  8.0, cy: 68.0 }
    ]
  },
  {
    id: 'simbaby',
    name: 'SimBaby',
    subtitle: '9-month infant simulator',
    description: 'High-fidelity infant patient simulator.',
    body: 'infant',
    defaultVitals: { hr: 130, bpS: 80, bpD: 50, rr: 30, spo2: 98, temp: 37.0, rhythm: 'Sinus' },
    controls: [
      { id: 'eyes',    label: 'Eyes',      icon: '◉',  cx: 50.0, cy:  9.5 },
      { id: 'airway',  label: 'Airway',    icon: '⬡',  cx: 43.0, cy: 28.0 },
      { id: 'lungs',   label: 'Lungs',     icon: '⊕',  cx: 50.0, cy: 40.0 },
      { id: 'heart',   label: 'Heart',     icon: '♡',  cx: 60.0, cy: 50.0 },
      { id: 'ecg',     label: 'ECG/SpO₂', icon: '∿',  cx: 10.0, cy: 72.0 }
    ]
  },
  {
    id: 'simjunior',
    name: 'SimJunior',
    subtitle: '8-year-old child simulator',
    description: 'Paediatric full-body patient simulator.',
    body: 'child',
    defaultVitals: { hr: 90, bpS: 100, bpD: 65, rr: 20, spo2: 98, temp: 37.0, rhythm: 'Sinus' },
    controls: [
      { id: 'eyes',    label: 'Eyes',      icon: '◉',  cx: 50.0, cy: 10.4 },
      { id: 'airway',  label: 'Airway',    icon: '⬡',  cx: 43.0, cy: 23.0 },
      { id: 'lungs',   label: 'Lungs',     icon: '⊕',  cx: 50.0, cy: 38.0 },
      { id: 'heart',   label: 'Heart',     icon: '♡',  cx: 60.0, cy: 47.0 },
      { id: 'abdomen', label: 'Abdomen',   icon: '⊙',  cx: 50.0, cy: 58.0 },
      { id: 'arm_iv',  label: 'IV access', icon: '⊞',  cx: 16.0, cy: 50.0 },
      { id: 'ecg',     label: 'ECG/SpO₂', icon: '∿',  cx:  8.0, cy: 70.0 }
    ]
  },
  {
    id: 'simmom',
    name: 'SimMom',
    subtitle: 'Obstetric patient simulator',
    description: 'Full-body birthing and maternal emergency simulator.',
    body: 'female',
    defaultVitals: { hr: 80, bpS: 115, bpD: 75, rr: 16, spo2: 98, temp: 37.0, rhythm: 'Sinus' },
    controls: [
      { id: 'eyes',    label: 'Eyes',      icon: '◉',  cx: 50.0, cy:  8.9 },
      { id: 'airway',  label: 'Airway',    icon: '⬡',  cx: 42.0, cy: 19.3 },
      { id: 'lungs',   label: 'Lungs',     icon: '⊕',  cx: 50.0, cy: 33.0 },
      { id: 'heart',   label: 'Heart',     icon: '♡',  cx: 60.0, cy: 42.0 },
      { id: 'uterus',  label: 'Uterus',    icon: '⬭',  cx: 50.0, cy: 56.0 },
      { id: 'arm_iv',  label: 'IV access', icon: '⊞',  cx: 17.0, cy: 48.0 },
      { id: 'ecg',     label: 'ECG/SpO₂', icon: '∿',  cx:  8.0, cy: 68.0 }
    ]
  }
];

/* ── Control panel field definitions ─────────────────────────────────── */

var CONTROL_DEFS = {
  eyes: {
    label: 'Eyes',
    fields: [
      { id: 'pupils',   label: 'Pupils',   type: 'select',
        options: ['Normal', 'Dilated', 'Constricted', 'Fixed & dilated', 'Fixed & constricted'] },
      { id: 'blinking', label: 'Blinking', type: 'select',
        options: ['Normal', 'Slow', 'Fast', 'Absent'] }
    ]
  },
  airway: {
    label: 'Airway',
    fields: [
      { id: 'jaw',         label: 'Jaw',         type: 'select',
        options: ['Normal', 'Tight', 'Opened'] },
      { id: 'secretions',  label: 'Secretions',  type: 'select',
        options: ['None', 'Moderate', 'Severe'] },
      { id: 'tongue',      label: 'Tongue',      type: 'select',
        options: ['Normal', 'Swollen'] }
    ]
  },
  carotid: {
    label: 'Carotid pulse',
    fields: [
      { id: 'palpable', label: 'Palpable',  type: 'select', options: ['Yes', 'No'] },
      { id: 'strength', label: 'Strength',  type: 'select', options: ['Strong', 'Weak', 'Absent'] }
    ]
  },
  lungs: {
    label: 'Lungs & breathing',
    fields: [
      { id: 'soundsL',   label: 'Sounds — left',  type: 'select',
        options: ['Vesicular', 'Decreased', 'Absent', 'Crackles', 'Wheeze'] },
      { id: 'soundsR',   label: 'Sounds — right', type: 'select',
        options: ['Vesicular', 'Decreased', 'Absent', 'Crackles', 'Wheeze'] },
      { id: 'chestRise', label: 'Chest rise',      type: 'select',
        options: ['Equal', 'Unequal', 'Absent'] },
      { id: 'rr',        label: 'Respiratory rate', type: 'range',
        min: 0, max: 60, step: 1, vital: 'rr' }
    ]
  },
  heart: {
    label: 'Cardiac',
    fields: [
      { id: 'rhythm', label: 'Rhythm', type: 'select',
        options: ['Sinus', 'Sinus Brady', 'Sinus Tachy', 'A-Fib', 'SVT', 'VT', 'V-Fib', 'Asystole', 'PEA'],
        vital: 'rhythm' },
      { id: 'hr',     label: 'Heart rate (bpm)', type: 'range',
        min: 0, max: 250, step: 1, vital: 'hr' },
      { id: 'bpS',    label: 'Systolic BP (mmHg)', type: 'range',
        min: 0, max: 250, step: 1, vital: 'bpS' },
      { id: 'bpD',    label: 'Diastolic BP (mmHg)', type: 'range',
        min: 0, max: 180, step: 1, vital: 'bpD' },
      { id: 'sounds', label: 'Heart sounds', type: 'select',
        options: ['Normal', 'Muffled', 'Murmur', 'Absent'] }
    ]
  },
  abdomen: {
    label: 'Abdomen',
    fields: [
      { id: 'bowelSounds', label: 'Bowel sounds', type: 'select',
        options: ['Present', 'Absent', 'Hyperactive'] },
      { id: 'distension',  label: 'Distension',   type: 'select',
        options: ['None', 'Mild', 'Severe'] },
      { id: 'guarding',    label: 'Guarding',      type: 'select',
        options: ['None', 'Present'] }
    ]
  },
  uterus: {
    label: 'Obstetric',
    fields: [
      { id: 'fhr',          label: 'Foetal heart rate (bpm)', type: 'range',
        min: 50, max: 200, step: 1 },
      { id: 'contractions', label: 'Contractions', type: 'select',
        options: ['None', 'Mild (30 s)', 'Moderate (60 s)', 'Strong (90 s)'] },
      { id: 'bleeding',     label: 'Bleeding',     type: 'select',
        options: ['None', 'Mild', 'Moderate', 'Severe PPH'] }
    ]
  },
  arm_iv: {
    label: 'IV access',
    fields: [
      { id: 'access',  label: 'IV site',  type: 'select',
        options: ['None', 'Right antecubital', 'Left antecubital', 'Right hand', 'Left hand'] },
      { id: 'fluid',   label: 'IV fluid', type: 'select',
        options: ['None', 'Normal saline', 'Lactated Ringer', 'Dextrose 5 %'] },
      { id: 'bleed',   label: 'Bleeding site', type: 'select',
        options: ['None', 'Slow ooze', 'Brisk bleeding'] }
    ]
  },
  ecg: {
    label: 'ECG & SpO₂',
    fields: [
      { id: 'spo2',        label: 'SpO₂ (%)',       type: 'range',
        min: 60, max: 100, step: 1, vital: 'spo2' },
      { id: 'radialPulse', label: 'Radial pulse',    type: 'select',
        options: ['Present', 'Weak', 'Absent'] },
      { id: 'temp',        label: 'Temperature (°C)', type: 'range',
        min: 32.0, max: 42.0, step: 0.1, vital: 'temp' }
    ]
  }
};

/* ── Rhythm → automatic vital presets ───────────────────────────────── */

var RHYTHM_PRESETS = {
  'Sinus':       { hr: 72 },
  'Sinus Brady': { hr: 44 },
  'Sinus Tachy': { hr: 118 },
  'A-Fib':       { hr: 110 },
  'SVT':         { hr: 178 },
  'VT':          { hr: 160, spo2: 88 },
  'V-Fib':       { hr: 0,   spo2: 80 },
  'Asystole':    { hr: 0,   spo2: 72 },
  'PEA':         { hr: 65,  spo2: 84 }
};

/* ── Vital sign colour thresholds ───────────────────────────────────── */

function vitalColour(key, value) {
  var v = parseFloat(value);
  var g, y;
  if (key === 'hr')   { g = [60,100];   y = [40,150]; }
  if (key === 'spo2') { g = [96,100];   y = [90,96]; }
  if (key === 'rr')   { g = [12,20];    y = [8,30]; }
  if (key === 'temp') { g = [36.0,37.5]; y = [35.0,38.5]; }
  if (key === 'bpS')  { g = [90,140];   y = [70,170]; }
  if (key === 'bpD')  { g = [60,90];    y = [50,110]; }
  if (!g) { return 'green'; }
  if (v >= g[0] && v <= g[1]) { return 'green'; }
  if (v >= y[0] && v <= y[1]) { return 'yellow'; }
  return 'red';
}
