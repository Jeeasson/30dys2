/* ═══════════════════════════════════════
   H30 — Calculator Module
   ═══════════════════════════════════════ */
const PINS = [
  '8028','7891','7456','6234','7102','5847','7633','4019','6875',
  '3290','7954','9145','8367','10523','8891','12004','9672','8103',
  '15489','9340','11276'
];

const Calc = {
  disp: '0',
  prev: '',
  op: '',
  wait: false,
  hist: '',

  fmt(n) {
    if (n === 'Error') return 'Error';
    const s = String(n);
    if (s.length > 12) {
      const exp = parseFloat(s).toExponential(5);
      return exp.length > 12 ? parseFloat(s).toExponential(4) : exp;
    }
    return s;
  },

  update() {
    const el = document.getElementById('c-num');
    const txt = Calc.fmt(Calc.disp);
    el.textContent = txt;
    el.classList.toggle('small', txt.length > 9);
    document.getElementById('c-hist').textContent = Calc.hist;
  },

  clear() {
    Calc.disp = '0'; Calc.prev = ''; Calc.op = ''; Calc.wait = false; Calc.hist = '';
    document.querySelectorAll('.cb.op').forEach(b => b.classList.remove('active'));
    Calc.update();
  },

  input(n) {
    if (Calc.wait) { Calc.disp = n; Calc.wait = false; }
    else if (Calc.disp === '0' && n !== '.') Calc.disp = n;
    else if (Calc.disp.length < 13) Calc.disp += n;
    Calc.update();
  },

  dot() {
    if (Calc.wait) { Calc.disp = '0.'; Calc.wait = false; }
    else if (!Calc.disp.includes('.')) Calc.disp += '.';
    Calc.update();
  },

  sign() {
    if (Calc.disp !== '0' && Calc.disp !== 'Error') {
      Calc.disp = String(-parseFloat(Calc.disp));
      Calc.update();
    }
  },

  percent() {
    if (Calc.disp !== 'Error') {
      Calc.disp = String(parseFloat(Calc.disp) / 100);
      Calc.update();
    }
  },

  setOp(op) {
    document.querySelectorAll('.cb.op').forEach(b => b.classList.remove('active'));
    const map = { '/': 'op-div', '×': 'op-mul', '-': 'op-sub', '+': 'op-add' };
    if (map[op]) document.getElementById(map[op]).classList.add('active');

    if (Calc.prev && Calc.op && !Calc.wait) {
      const r = Calc.calc();
      Calc.prev = String(r);
      Calc.disp = String(r);
      Calc.hist = Calc.fmt(r) + ' ' + op;
    } else {
      Calc.prev = Calc.disp;
      Calc.hist = Calc.disp + ' ' + op;
    }
    Calc.op = op; Calc.wait = true; Calc.update();
  },

  calc() {
    const a = parseFloat(Calc.prev), b = parseFloat(Calc.disp);
    if (isNaN(a) || isNaN(b)) return b || 0;
    let r;
    switch (Calc.op) {
      case '+': r = a + b; break;
      case '-': r = a - b; break;
      case '×': r = a * b; break;
      case '/': r = b ? a / b : 'Error'; break;
      default: return b;
    }
    return r === 'Error' ? r : +parseFloat(r.toPrecision(12));
  },

  equal() {
    document.querySelectorAll('.cb.op').forEach(b => b.classList.remove('active'));
    const pin = Calc.disp.replace(/[^0-9]/g, '');
    if (PINS.includes(pin)) {
      unlockApp();
      Calc.clear();
      return;
    }
    if (Calc.prev && Calc.op && !Calc.wait) {
      const r = Calc.calc();
      Calc.hist = Calc.fmt(Calc.prev) + ' ' + Calc.op + ' ' + Calc.fmt(Calc.disp) + ' =';
      Calc.disp = String(r); Calc.prev = ''; Calc.op = ''; Calc.wait = true;
      if (r === 'Error') {
        const el = document.getElementById('c-num');
        el.classList.add('wrong');
        setTimeout(() => el.classList.remove('wrong'), 400);
      }
      Calc.update();
    }
  }
};

/* Event delegation with ripple */
document.querySelector('.c-btns').addEventListener('click', e => {
  const btn = e.target.closest('.cb');
  if (!btn) return;

  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  ripple.style.width = ripple.style.height = size + 'px';
  ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
  ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 500);

  const act = btn.dataset.action;
  if (act === 'num') Calc.input(btn.dataset.val);
  else if (act === 'dot') Calc.dot();
  else if (act === 'op') Calc.setOp(btn.dataset.op);
  else if (act === 'eq') Calc.equal();
  else if (act === 'clear') Calc.clear();
  else if (act === 'sign') Calc.sign();
  else if (act === 'percent') Calc.percent();
});

/* Physical keyboard support */
document.addEventListener('keydown', e => {
  if (!document.getElementById('calc-screen').classList.contains('hide')) {
    const k = e.key;
    if (/[0-9]/.test(k)) Calc.input(k);
    else if (k === '.') Calc.dot();
    else if (k === '+' || k === '-' || k === '*' || k === '/') {
      e.preventDefault();
      Calc.setOp(k === '*' ? '×' : k);
    } else if (k === 'Enter' || k === '=') { e.preventDefault(); Calc.equal(); }
    else if (k === 'Backspace' || k === 'Escape') Calc.clear();
  }
});
