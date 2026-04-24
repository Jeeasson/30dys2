/* ═══════════════════════════════════════
   H30 — Habit Tracker Module
   ═══════════════════════════════════════ */
const DAYS = 30, TARGET = 7, CIRC = 276.46;
const NOW = new Date(), TODAY = Math.min(NOW.getDate() - 1, DAYS - 1);

let habits = [
  { name: 'Correr 30 min', timer: 30 },
  { name: 'Gimnasio/Fuerza', timer: 60 },
  { name: 'Ducha fría', timer: 3 },
  { name: 'Dormir 8h', timer: 0 },
  { name: 'Beber 4L agua', timer: 0 },
  { name: '90min Deep Work', timer: 90 },
  { name: '60min Estudio', timer: 60 },
  { name: 'Leer 10 págs', timer: 20 },
  { name: 'Sin distracciones', timer: 0 },
  { name: 'Comer saludable', timer: 0 },
];
let grid = [], cur = 1, tHabit = -1, tDay = -1, tSecs = 0, tTotal = 0, tRunning = false, tInt = null, tapMap = {}, panelOpen = false;
const CATS = { 'Físico': [0, 1, 2, 3, 4], 'Mental': [5, 6, 7, 8], 'Bienestar': [9] };
const CCOLS = { 'Físico': '#00e5ff', 'Mental': '#00ff88', 'Bienestar': '#ffaa00' };

function initGrid() { grid = habits.map(() => new Array(DAYS).fill(false)); }
function load() {
  try {
    const r = localStorage.getItem('h30v4');
    if (r) {
      const p = JSON.parse(r);
      if (p.habits) habits = p.habits;
      if (p.grid && p.grid.length === habits.length) grid = p.grid;
      else initGrid();
    } else initGrid();
  } catch (e) { initGrid(); }
}
function save() {
  try { localStorage.setItem('h30v4', JSON.stringify({ habits, grid, ts: Date.now() })); } catch (e) { }
  const t = new Date();
  document.getElementById('sync-lbl').textContent = t.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) + ' sync';
}
function dailyScore(d) { return grid.reduce((s, r) => s + (r[d] ? 1 : 0), 0); }
function habitTot(h) { return grid[h] ? grid[h].filter(Boolean).length : 0; }
function totalDone() { return grid.reduce((s, r) => s + r.filter(Boolean).length, 0); }
function gRate() { return habits.length ? Math.round(totalDone() / (habits.length * DAYS) * 100) : 0; }

function unlockApp() {
  document.getElementById('calc-screen').classList.add('hide');
  document.getElementById('h30-screen').classList.add('show');
  toast('Bienvenido', 's');
}
function lockApp() {
  closePanel();
  document.getElementById('h30-screen').classList.remove('show');
  document.getElementById('calc-screen').classList.remove('hide');
  Calc.clear();
}

/* SWIPE */
(function () {
  const track = document.getElementById('swipe-track');
  const outer = document.getElementById('swipe-outer');
  let sx = 0, sy = 0, drag = false, moved = false, tx = 0;
  const gx = e => e.touches ? e.touches[0].clientX : e.clientX;
  const gy = e => e.touches ? e.touches[0].clientY : e.clientY;

  track.addEventListener('touchstart', e => {
    if (panelOpen) return;
    sx = gx(e); sy = gy(e); drag = true; moved = false; tx = -cur * outer.offsetWidth;
    track.classList.add('dragging');
  }, { passive: true });

  track.addEventListener('touchmove', e => {
    if (!drag) return;
    const dx = gx(e) - sx, dy = gy(e) - sy;
    if (!moved && Math.abs(dy) > Math.abs(dx) + 5) { drag = false; track.classList.remove('dragging'); return; }
    moved = true;
    if (e.cancelable) e.preventDefault();
    track.style.transform = `translateX(${tx + dx}px)`;
  }, { passive: false });

  const up = e => {
    if (!drag) return; drag = false; track.classList.remove('dragging');
    if (!moved) return;
    const dx = gx(e) - sx;
    const thr = outer.offsetWidth * 0.18;
    goScreen(Math.abs(dx) > thr ? (dx < 0 ? Math.min(cur + 1, 2) : Math.max(cur - 1, 0)) : cur);
  };

  track.addEventListener('touchend', up);
  track.addEventListener('touchcancel', up);
  track.addEventListener('mousedown', e => { if (panelOpen) return; sx = gx(e); sy = gy(e); drag = true; moved = false; tx = -cur * outer.offsetWidth; track.classList.add('dragging'); });
  track.addEventListener('mousemove', e => { if (!drag) return; moved = true; track.style.transform = `translateX(${tx + gx(e) - sx}px)`; });
  track.addEventListener('mouseup', up);
  track.addEventListener('mouseleave', up);
})();

function goScreen(s) {
  cur = s;
  const ow = document.getElementById('swipe-outer').offsetWidth;
  document.getElementById('swipe-track').style.transform = `translateX(${-s * ow}px)`;
  document.getElementById('scr-ttl').textContent = ['STATS', 'REGISTRO', 'CATS'][s];
  [0, 1, 2].forEach(i => { const b = document.getElementById('pb' + i); if (b) b.className = 'pscr-btn' + (i === s ? ' on' : ''); });
  if (s === 1) setTimeout(scrollToToday, 50);
}
function panelGo(s) { goScreen(s); closePanel(); }
function scrollToToday() {
  const sc = document.getElementById('days-sc');
  if (!sc || !sc.children[TODAY]) return;
  const cw = sc.children[TODAY].offsetWidth;
  sc.scrollTo({ left: Math.max(0, TODAY * cw - sc.offsetWidth / 2 + cw / 2), behavior: 'smooth' });
}

/* PANEL */
function togglePanel() { panelOpen ? closePanel() : openPanel(); }
function openPanel() {
  panelOpen = true; renderHabitList();
  document.getElementById('panel').classList.add('open');
  document.getElementById('panel-backdrop').classList.add('show');
  document.getElementById('fab').classList.add('active');
  [0, 1, 2].forEach(i => { const b = document.getElementById('pb' + i); if (b) b.className = 'pscr-btn' + (i === cur ? ' on' : ''); });
}
function closePanel() {
  panelOpen = false;
  document.getElementById('panel').classList.remove('open');
  document.getElementById('panel-backdrop').classList.remove('show');
  document.getElementById('fab').classList.remove('active');
}
function renderHabitList() {
  document.getElementById('habit-list').innerHTML = habits.map((h, i) => `
    <div class="hedit">
      <input class="hedit-name" value="${h.name}" onchange="renameH(${i},this.value)" placeholder="Nombre hábito"/>
      <select class="tsel" onchange="setTimer(${i},this.value)">
        <option value="0" ${h.timer === 0 ? 'selected' : ''}>—</option>
        <option value="3" ${h.timer === 3 ? 'selected' : ''}>3m</option>
        <option value="5" ${h.timer === 5 ? 'selected' : ''}>5m</option>
        <option value="10" ${h.timer === 10 ? 'selected' : ''}>10m</option>
        <option value="20" ${h.timer === 20 ? 'selected' : ''}>20m</option>
        <option value="30" ${h.timer === 30 ? 'selected' : ''}>30m</option>
        <option value="60" ${h.timer === 60 ? 'selected' : ''}>60m</option>
        <option value="90" ${h.timer === 90 ? 'selected' : ''}>90m</option>
        <option value="custom">✎ ${![0,3,5,10,20,30,60,90].includes(h.timer) ? h.timer + 'm' : '...'}</option>
      </select>
      <button class="hdel" onclick="deleteH(${i})">×</button>
    </div>`).join('');
}
function renameH(i, v) { habits[i].name = v || 'Hábito'; save(); renderAll(); }
function setTimer(i, v) {
  if (v === 'custom') {
    const c = prompt('Minutos personalizados (1–600):', habits[i].timer || '');
    const n = parseInt(c);
    if (n > 0 && n <= 600) { habits[i].timer = n; save(); renderHabitList(); renderAll(); }
    return;
  }
  habits[i].timer = parseInt(v); save(); renderAll();
}
function deleteH(i) {
  if (habits.length <= 1) { toast('Mínimo 1 hábito', 'e'); return; }
  habits.splice(i, 1); grid.splice(i, 1); save(); renderAll(); renderHabitList(); toast('Eliminado', 'i');
}
function addHabit() {
  habits.push({ name: 'Nuevo hábito', timer: 0 });
  grid.push(new Array(DAYS).fill(false));
  save(); renderAll(); renderHabitList(); toast('Hábito añadido', 's');
}

/* TIMER */
function startTimer(h, d) {
  if (!habits[h] || habits[h].timer === 0) return;
  tHabit = h; tDay = d; tTotal = habits[h].timer * 60; tSecs = tTotal; tRunning = true;
  document.getElementById('t-name').textContent = habits[h].name.toUpperCase();
  document.getElementById('timer-overlay').classList.add('show');
  document.getElementById('t-toggle').textContent = 'Pausar';
  updT(); clearInterval(tInt); tInt = setInterval(tickT, 1000);
  toast(habits[h].timer + 'm iniciado', 'i');
}
function tickT() {
  if (!tRunning) return; tSecs--; updT();
  if (tSecs <= 0) {
    clearInterval(tInt); tRunning = false;
    document.getElementById('timer-overlay').classList.remove('show');
    grid[tHabit][tDay] = true; save(); renderAll(); toast('¡Completado!', 's');
    try {
      const ctx = new AudioContext();
      [880, 1100, 880, 1320].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.frequency.value = f; o.type = 'sine';
        g.gain.setValueAtTime(0.15, ctx.currentTime + i * .18);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * .18 + .12);
        o.start(ctx.currentTime + i * .18);
        o.stop(ctx.currentTime + i * .18 + .12);
      });
    } catch (e) { }
  }
}
function updT() {
  const m = Math.floor(tSecs / 60).toString().padStart(2, '0'), s = (tSecs % 60).toString().padStart(2, '0');
  document.getElementById('t-time').textContent = m + ':' + s;
  const pct = tSecs / tTotal;
  document.getElementById('t-prog').style.strokeDashoffset = CIRC * (1 - pct);
  document.getElementById('t-prog').style.stroke = pct > .5 ? '#00e5ff' : pct > .2 ? '#ffaa00' : '#ff3b5c';
}
function toggleTimer() {
  tRunning = !tRunning;
  document.getElementById('t-toggle').textContent = tRunning ? 'Pausar' : 'Reanudar';
}
function stopTimer() {
  clearInterval(tInt); tRunning = false;
  document.getElementById('timer-overlay').classList.remove('show');
  toast('Cancelado', 'e');
}
function handleCellTap(h, d) {
  const k = h + '_' + d, n = Date.now();
  if (tapMap[k] && n - tapMap[k] < 400) { delete tapMap[k]; if (habits[h].timer > 0 && d === TODAY) startTimer(h, d); }
  else { tapMap[k] = n; toggle(h, d); }
}
function toggle(h, d) {
  if (d > TODAY) return;
  grid[h][d] = !grid[h][d]; save(); renderAll();
  toast(grid[h][d] ? '+ ' + habits[h].name.split(' ')[0] : habits[h].name.split(' ')[0] + ' ×', grid[h][d] ? 's' : 'e');
}

/* RENDERS */
function renderGrid() {
  const el = document.getElementById('s1');
  let html = `<div class="gw"><div class="ghdr"><div class="gcol-h"><span>Hábito</span></div><div class="days-scroll" id="days-sc">`;
  for (let d = 0; d < DAYS; d++) html += `<div class="dhdr${d === TODAY ? ' today' : ''}"><span>${d + 1}</span></div>`;
  html += `</div><div class="gcol-t"><span>Tot</span></div></div><div class="gbody">`;
  for (let i = 0; i < habits.length; i++) {
    const h = habits[i], ht = h.timer > 0;
    html += `<div class="hrow"><div class="hname"><span>${h.name}${ht ? `<span class="htag">${h.timer}m</span>` : ''}</span></div><div class="cells">`;
    for (let d = 0; d < DAYS; d++) {
      const on = grid[i] && grid[i][d], fut = d > TODAY, isT = d === TODAY;
      html += `<div class="cell${on ? ' on' : ''}${isT ? ' today-col' : ''}${fut ? ' locked' : ' clickable'}"${fut ? '' : ` onclick="handleCellTap(${i},${d})"`}>${on ? '●' : '·'}</div>`;
    }
    const tot = habitTot(i), tc = tot >= 20 ? '#00ff88' : tot >= 10 ? '#ffaa00' : '#4a6080';
    html += `</div><div class="htot"><span style="color:${tc}">${tot}</span></div></div>`;
  }
  html += `<div class="srow"><div class="slbl"><span>Score</span></div><div style="display:flex">`;
  let gd = 0;
  for (let d = 0; d < DAYS; d++) {
    const sc = dailyScore(d); gd += sc;
    const c = sc >= habits.length ? '#00ff88' : sc >= TARGET ? '#ffaa00' : sc > 0 ? '#4a6080' : '#2a3a50';
    html += `<div class="scell"><span style="color:${c};font-weight:700;font-size:clamp(8px,1.6vw,10px)">${sc || '·'}</span></div>`;
  }
  html += `</div><div class="stot"><span style="color:#00e5ff;font-weight:700;font-size:clamp(9px,2vw,11px)">${gd}</span></div></div></div></div>`;
  el.innerHTML = html; setTimeout(scrollToToday, 40);
}

function renderStats() {
  const el = document.getElementById('s0');
  const comp = totalDone(), poss = habits.length * DAYS, rate = gRate();
  let perf = 0, fail = 0, ok = 0, streak = 0;
  for (let d = 0; d < DAYS; d++) {
    const s = dailyScore(d);
    if (s >= habits.length) perf++;
    else if (s >= TARGET) ok++;
    else fail++;
  }
  for (let d = TODAY; d >= 0; d--) { if (dailyScore(d) >= TARGET) streak++; else break; }
  let bI = 0, bR = 0;
  for (let i = 0; i < habits.length; i++) {
    const r = Math.round(habitTot(i) / DAYS * 100);
    if (r > bR) { bR = r; bI = i; }
  }
  let bars = '';
  for (let d = 0; d < DAYS; d++) {
    const sc = dailyScore(d), fut = d > TODAY;
    const pct = habits.length ? Math.round(sc / habits.length * 100) : 0;
    const c = fut ? '#141928' : sc >= habits.length ? '#00ff88' : sc >= TARGET ? '#ffaa00' : sc > 0 ? 'rgba(0,229,255,.3)' : '#141928';
    bars += `<div class="bc-col"><div class="bc-bar" style="height:${fut ? 3 : Math.max(3, pct)}%;background:${c}"></div><span class="bc-lbl">${[0, 4, 9, 14, 19, 24, 29].includes(d) ? d + 1 : ''}</span></div>`;
  }
  let hmap = '';
  habits.forEach((h, i) => {
    const r = Math.round(habitTot(i) / DAYS * 100);
    const c = r >= 70 ? '#00ff88' : r >= 40 ? '#ffaa00' : r > 0 ? '#ff3b5c' : '#141928';
    const op = Math.min(1, (0.25 + r / 100)).toFixed(2);
    hmap += `<div class="hcell" style="background:${c};opacity:${op}" title="${h.name}: ${r}%"></div>`;
  });
  el.innerHTML = `<div class="sw">
  <div class="stitle"><h2>Resumen del mes</h2><p>${NOW.toLocaleString('es-ES', { month: 'long', year: 'numeric' }).toUpperCase()} · ${habits.length} HÁBITOS</p></div>
  <div class="cgrid">
    <div class="scard"><div class="sclbl">Completadas</div><div class="scval" style="color:#e0ecff">${comp}</div><div class="scsub">de ${poss} posibles</div><div class="spbar"><div class="spfill" style="width:${poss ? Math.round(comp / poss * 100) : 0}%;background:#00e5ff"></div></div></div>
    <div class="scard"><div class="sclbl">Eficiencia</div><div class="scval" style="color:#00e5ff">${rate}%</div><div class="scsub">tasa global</div><div class="spbar"><div class="spfill" style="width:${rate}%;background:#00e5ff"></div></div></div>
    <div class="scard"><div class="sclbl">Racha actual</div><div class="scval" style="color:#ffaa00">${streak}</div><div class="scsub">días sobre meta</div><div class="spbar"><div class="spfill" style="width:${Math.round(streak / DAYS * 100)}%;background:#ffaa00"></div></div></div>
    <div class="scard"><div class="sclbl">Mejor hábito</div><div class="scval" style="color:#00ff88;font-size:clamp(16px,4vw,20px)">${bR}%</div><div class="scsub">${habits[bI] ? habits[bI].name : ''}</div><div class="spbar"><div class="spfill" style="width:${bR}%;background:#00ff88"></div></div></div>
  </div>
  <div class="chart-card"><div class="cc-title">Progreso diario</div><div class="cc-sub">completados por día — meta ${TARGET}</div><div class="bar-chart">${bars}</div></div>
  <div class="chart-card"><div class="cc-title">Clasificación</div><div class="dclass-row">
    <div class="dcbox"><div class="dcval" style="color:#ff3b5c">${fail}</div><div class="dclbl">Fallados &lt;${TARGET}</div></div>
    <div class="dcbox"><div class="dcval" style="color:#ffaa00">${ok}</div><div class="dclbl">OK ${TARGET}–9</div></div>
    <div class="dcbox"><div class="dcval" style="color:#00ff88">${perf}</div><div class="dclbl">Perfectos</div></div>
  </div></div>
  <div class="chart-card"><div class="cc-title">Mapa de calor</div><div class="cc-sub">verde alto · amarillo medio · rojo bajo</div><div class="heatrow">${hmap}</div>
  <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:8px">${habits.map((h, i) => {
    const r = Math.round(habitTot(i) / DAYS * 100);
    const c = r >= 70 ? '#00ff88' : r >= 40 ? '#ffaa00' : r > 0 ? '#ff3b5c' : '#2a3a50';
    return `<span style="font-size:clamp(8px,1.6vw,10px);color:${c};background:#141928;border-radius:4px;padding:3px 6px;font-weight:500">${h.name.split(' ')[0]} ${r}%</span>`;
  }).join('')}</div></div>
  </div>`;
}

function renderCats() {
  const el = document.getElementById('s2');
  const hR = habits.map((_, i) => Math.round(habitTot(i) / DAYS * 100));
  let html = `<div class="catw"><div class="stitle"><h2>Categorías</h2><p>RENDIMIENTO POR GRUPO</p></div>`;
  for (const [cat, idxs] of Object.entries(CATS)) {
    const col = CCOLS[cat], valid = idxs.filter(i => i < habits.length);
    let comp = 0, tot = 0;
    for (const i of valid) { comp += habitTot(i); tot += DAYS; }
    const rate = tot ? Math.round(comp / tot * 100) : 0;
    html += `<div class="cat-card"><div class="cath"><div class="catname"><div class="catdot" style="background:${col}"></div><h3>${cat}</h3></div><div class="catrate" style="color:${col}">${rate}%</div></div><div class="cpbar"><div class="cpfill" style="width:${rate}%;background:${col}"></div></div>`;
    for (const i of valid) {
      const r = hR[i], rc = r >= 70 ? '#00ff88' : r >= 40 ? '#ffaa00' : '#ff3b5c';
      html += `<div class="hline"><span>${habits[i].name}</span><div style="display:flex;align-items:center"><div class="hmbar"><div class="hmfill" style="width:${r}%;background:${rc}"></div></div><span class="hpct" style="color:${rc}">${r}%</span></div></div>`;
    }
    html += `<div class="cf"><span>${comp}/${tot}</span><span>${valid.length} hábitos</span></div></div>`;
  }
  html += '</div>'; el.innerHTML = html;
}

function exportJSON() {
  const now = new Date();
  const rpt = {
    version: 'h30-v4',
    month: now.toLocaleString('es-ES', { month: 'long', year: 'numeric' }),
    exported: now.toISOString(),
    habits: habits.map((h, i) => ({
      name: h.name, timer: h.timer,
      completed: habitTot(i),
      rate: Math.round(habitTot(i) / DAYS * 100) + '%',
      days: grid[i]
    })),
    summary: {
      totalCompleted: totalDone(),
      globalRate: gRate() + '%',
      perfectDays: Array.from({ length: DAYS }, (_, d) => dailyScore(d)).filter(s => s === habits.length).length,
      dailyScores: Array.from({ length: DAYS }, (_, d) => dailyScore(d))
    }
  };
  const blob = new Blob([JSON.stringify(rpt, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `h30-${now.toISOString().slice(0, 7)}.json`;
  a.click(); URL.revokeObjectURL(url);
  toast('JSON exportado', 's');
}
function resetMonth() {
  if (!confirm('¿Resetear todos los datos del mes?')) return;
  initGrid(); save(); renderAll(); closePanel(); toast('Mes reseteado', 'i');
}
function renderAll() { renderGrid(); renderStats(); renderCats(); }
function toast(msg, type = 's') {
  const c = document.getElementById('toasts');
  const t = document.createElement('div');
  t.className = 'toast ' + type; t.textContent = msg;
  c.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translate(-50%,8px)'; setTimeout(() => t.remove(), 250); }, 2200);
}

/* INIT */
load();
if (grid.length !== habits.length) initGrid();
renderAll(); goScreen(1);

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { goScreen(cur); renderAll(); }, 100);
});
