/* O Seu Prato: relógio analógico em tempo real (hora de Lisboa) e contagens decrescentes.
 *
 * Uso:
 *   OSPClock.svg(180)            -> SVG do relógio (ponteiros ids ck-h, ck-m, ck-s; hora digital #ck-d)
 *   <span data-cd="MIN" data-pre="faltam " data-post="Já começou"></span>
 *        MIN = minuto absoluto de destino (OSPClock.abs(data, 'HH:MM')); mostra o tempo que falta
 *   <span data-flip="MIN"></span>   quando passa MIN, chama OSPClock.onFlip() uma vez (para refazer o ecrã)
 *   OSPClock.tick()              -> atualizar já (chamar depois de desenhar o ecrã)
 *   OSPClock.sim = {date, min}   -> hora simulada (modo de demonstração); null para usar a hora real
 */
(function () {
  const F = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  });
  const pad = (n) => String(n).padStart(2, '0');

  /** Data e hora de Lisboa agora (ou a simulada). */
  function lis() {
    if (C.sim) return { date: C.sim.date, h: Math.floor(C.sim.min / 60) % 24, m: C.sim.min % 60, s: 0 };
    const p = {};
    F.formatToParts(new Date()).forEach((x) => { p[x.type] = x.value; });
    return { date: `${p.year}-${p.month}-${p.day}`, h: +p.hour, m: +p.minute, s: +p.second };
  }
  /** Minutos absolutos de uma data e hora (mesma conta do servidor: só para diferenças). */
  function abs(date, time) {
    const [y, mo, d] = date.split('-').map(Number);
    const [h, mi] = time.split(':').map(Number);
    return Date.UTC(y, mo - 1, d, h, mi) / 60000;
  }
  function nowAbs() {
    const n = lis();
    return abs(n.date, n.h + ':' + n.m) + n.s / 60;
  }
  /** "18 min", "4 min 05 s", "45 s", "1 h 05 min". */
  function dur(min) {
    const S = Math.max(0, Math.ceil(min * 60));
    if (S < 60) return S + ' s';
    if (S < 600) return Math.floor(S / 60) + ' min ' + pad(S % 60) + ' s';
    if (S < 3600) return Math.ceil(S / 60) + ' min';
    const m = Math.ceil(S / 60);
    return Math.floor(m / 60) + ' h ' + pad(m % 60) + ' min';
  }

  function svg(size) {
    let ticks = '';
    for (let i = 0; i < 60; i++) {
      const major = i % 5 === 0;
      ticks += `<line x1="100" y1="${major ? 10 : 13}" x2="100" y2="${major ? 23 : 18}" transform="rotate(${i * 6} 100 100)" stroke="currentColor" stroke-width="${major ? 3 : 1.2}" opacity="${major ? 1 : 0.4}"/>`;
    }
    let nums = '';
    for (const k of [12, 3, 6, 9]) {
      const a = (k % 12) * 30 * Math.PI / 180;
      nums += `<text x="${(100 + Math.sin(a) * 66).toFixed(1)}" y="${(100 - Math.cos(a) * 66 + 7).toFixed(1)}" text-anchor="middle" font-size="21" font-weight="700" fill="currentColor" font-family="var(--display,system-ui,sans-serif)">${k}</text>`;
    }
    return `<svg class="osp-clock" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="Relógio analógico, hora de Lisboa" style="color:var(--ink,#2E1F15);max-width:100%;height:auto">
<circle cx="100" cy="100" r="96" fill="var(--surface,#fff)" stroke="var(--line,#ddd)" stroke-width="4"/>${ticks}${nums}
<line id="ck-h" x1="100" y1="100" x2="100" y2="58" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
<line id="ck-m" x1="100" y1="100" x2="100" y2="30" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>
<line id="ck-s" x1="100" y1="114" x2="100" y2="24" stroke="var(--terra,#C0502D)" stroke-width="2" stroke-linecap="round"/>
<circle cx="100" cy="100" r="6" fill="var(--terra,#C0502D)"/></svg>`;
  }

  function rot(id, deg) {
    const e = document.getElementById(id);
    if (e) e.setAttribute('transform', `rotate(${deg.toFixed(2)} 100 100)`);
  }

  function tick() {
    const n = lis();
    const m = n.m + n.s / 60, h = (n.h % 12) + m / 60;
    rot('ck-s', n.s * 6); rot('ck-m', m * 6); rot('ck-h', h * 30);
    const d = document.getElementById('ck-d');
    if (d) d.textContent = pad(n.h) + ':' + pad(n.m) + (C.sim ? '' : ':' + pad(n.s));
    const na = nowAbs();
    document.querySelectorAll('[data-cd]').forEach((e) => {
      const diff = +e.dataset.cd - na;
      e.textContent = diff > 0 ? (e.dataset.pre || '') + dur(diff) : (e.dataset.post || '');
    });
    let flip = false;
    document.querySelectorAll('[data-flip]').forEach((e) => {
      if (na >= +e.dataset.flip && !e.dataset.done) { e.dataset.done = '1'; flip = true; }
    });
    if (flip && typeof C.onFlip === 'function') C.onFlip();
  }

  const C = { svg, tick, abs, nowAbs, lis, dur, sim: null, onFlip: null };
  window.OSPClock = C;
  setInterval(tick, 1000);
})();
