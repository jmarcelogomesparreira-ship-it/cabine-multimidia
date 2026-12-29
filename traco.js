/* Cabine: visual Neon. O carro é um desenho de linha em 2D, feito só de luz (sem 3D, leve para central fraca). */
const Traco = (() => {
  // Medidas em centímetros, de perfil, frente para a direita. c: l = traço, b = farol, r = lanterna, f = detalhe fino, p = porta
  const CARROS = {
    esportivo: { L: 454, chao: 140, r: 34, rodas: [[88, 106], [362, 106]], farol: [434, 82],
      corpo: 'M50.500 120C34 119 21 113 18 102L13 84C11 74 12 65 19 60L30 55C60 47 80 39 106 28C138 14 172 8 206 8C240 8 263 17 290 33L322 53C354 56 394 62 419 71C433 76 440 84 441 94L443 107C443 115 437 120 424 120L399.500 120A40 40 0 1 0 324.500 120L125.500 120A40 40 0 1 0 50.500 120Z',
      linhas: [
        ['l', 'M120 47C142 29 172 18 205 18C236 18 256 26 276 39L291 51L130 53C122 53 116 51 120 47Z'], ['l', 'M197 18L206 52'], ['f', 'M203 18L212 52'],
        ['p', 'M289 53C298 72 296 97 285 115L199 115C188 104 184 90 188 73L206 53'], ['l', 'M200 67L222 66'],
        ['l', 'M280 49C284 42 295 42 299 47L297 53L284 54Z'],
        ['l', 'M20 71C70 57 180 65 300 64C318 63 330 60 342 58'], ['f', 'M392 68C408 72 424 78 436 88'], ['f', 'M322 53C350 60 380 64 406 71'],
        ['f', 'M130 111C190 100 262 101 318 108'], ['l', 'M128 126L322 126'], ['f', 'M317 76L303 82L306 95L316 99'], ['f', 'M314 82L307 85L309 92'],
        ['b', 'M401 72C414 74 426 78 435 85L423 87L397 80Z'], ['b', 'M404 77L424 82'], ['r', 'M15 73L47 64L44 70L15 79Z'],
        ['f', 'M442 98L421 100L412 113L439 114'], ['f', 'M418 105L441 106'], ['f', 'M17 97L40 95L47 111'], ['l', 'M10 57L42 47L47 50'], ['f', 'M112 34C142 20 174 13 206 13'], ['f', 'M58 117L26 111'],
        ['f', 'M290 33L300 52'], ['f', 'M108 30L132 47']],
      pecas: { bateria: [303, 74], bomba: [334, 63], filtro: [372, 62], oleo: [411, 96], alternador: [404, 66], freio: [362, 106], pneu: [88, 106] } },
    picape: { L: 532, chao: 180, r: 39, rodas: [[108, 141], [424, 141]], farol: [512, 92],
      corpo: 'M62.300 152L28 150C18 149 12 144 11 136L10 80C10 75 12 72 17 72L181 71C184 50 189 28 197 13C202 6 214 4 234 4L288 4C310 4 322 8 334 19L386 66L468 73C497 76 512 82 516 93L521 122L523 140C523 149 517 153 505 153L469.700 152A47 47 0 1 0 378.300 152L153.700 152A47 47 0 1 0 62.300 152Z',
      linhas: [
        ['l', 'M271 19L294 19C308 19 316 23 325 32L358 65L271 67Z'], ['l', 'M206 21C210 19 216 19 222 19L260 19L260 67L196 69C198 50 201 33 206 21Z'], ['f', 'M352 65L352 58L343 50'],
        ['p', 'M265 12L265 146L371 146C378 122 378 92 368 67'], ['f', 'M192 72L191 98C187 118 172 132 160 142'], ['l', 'M181 71L181 149'],
        ['l', 'M274 84L296 83'], ['l', 'M200 86L222 85'], ['l', 'M358 64C362 55 376 55 380 61L379 71L362 72Z'],
        ['l', 'M12 90L178 90'], ['l', 'M184 92L372 88C410 82 450 82 482 88'], ['f', 'M156 136L374 136'], ['l', 'M158 160L374 160'], ['f', 'M166 160L172 152M366 160L360 152'],
        ['l', 'M176 71L160 24L150 24L112 71'], ['f', 'M165 40L138 40'], ['f', 'M30 72L30 65L104 65'], ['l', 'M212 -1L308 -1'], ['f', 'M222 4L222 -1M300 4L300 -1'],
        ['b', 'M478 80L511 87L515 101L484 96Z'], ['b', 'M488 88L510 93'], ['r', 'M12 82L27 82L27 118L12 118Z'], ['f', 'M518 108L492 108L486 130L521 130'], ['f', 'M490 118L520 118'], ['f', 'M11 130L46 130'],
        ['f', 'M388 68C420 76 452 78 478 80'], ['f', 'M60 141A48 48 0 0 1 156 141'], ['f', 'M376 141A48 48 0 0 1 472 141']],
      pecas: { bateria: [391, 84], bomba: [420, 80], filtro: [450, 84], oleo: [496, 120], alternador: [474, 96], freio: [424, 141], pneu: [108, 141] } },
    hatch: { L: 402, chao: 146, r: 32, rodas: [[78, 114], [326, 114]], farol: [378, 84],
      corpo: 'M43.400 127L28 126C17 124 13 118 13 108L12 84C12 71 16 62 25 53L50 21C57 12 70 8 92 6C130 2 176 2 204 8C227 13 247 29 273 52C311 55 349 62 371 72C383 78 388 88 389 100L391 114C391 122 385 127 374 127L360.600 127A37 37 0 1 0 291.400 127L112.600 127A37 37 0 1 0 43.400 127Z',
      linhas: [
        ['l', 'M153 16C187 14 207 20 225 33L250 53L154 55Z'], ['l', 'M88 18C106 16 124 16 143 16L145 55L70 57C66 44 74 28 88 18Z'],
        ['p', 'M148 11L151 121L250 121C261 100 262 76 255 54'], ['f', 'M72 60C80 78 104 84 114 104'], ['l', 'M158 70L178 69'], ['l', 'M88 72L106 71'], ['l', 'M242 50C246 43 257 43 260 48L259 55L246 56Z'],
        ['l', 'M16 74C80 64 180 66 270 66C290 65 304 63 316 62'], ['f', 'M118 110C170 102 230 102 286 108'], ['l', 'M116 132L288 132'],
        ['l', 'M40 20L62 8'], ['f', 'M32 50L54 24'], ['f', 'M273 52C304 60 330 64 352 70'],
        ['b', 'M343 70C357 72 369 77 379 85L372 92L340 82Z'], ['b', 'M348 77L370 85'], ['r', 'M15 72L43 63L41 77L14 85Z'], ['f', 'M389 100L368 102L360 116L390 117'], ['f', 'M366 109L390 109'], ['f', 'M13 104L36 102L42 118'], ['f', 'M80 12C120 7 176 7 204 13']],
      pecas: { bateria: [271, 78], bomba: [298, 66], filtro: [330, 68], oleo: [368, 104], alternador: [356, 70], freio: [326, 114], pneu: [78, 114] } }
  };

  let cv, g, W = 0, H = 0, px = 1, leve = false, C = CARROS.esportivo, cor = '#16e0ff', luz = '#ff2bd6', esc = 1, ox = 0, chaoY = 0, foto = null, fundo = null, sujo = true, caminho = null, comp = 1, nasce = 1, inicio = 0, ultimo = 0, giro = 0, corre = 0, cores = {}, sel = null, nota = null, porta = false, quente = 0;
  const rgba = (c, a) => { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  const clara = (c, t = .72) => { const n = parseInt(c.slice(1), 16), k = v => Math.round(v + (255 - v) * t); return `rgb(${k(n >> 16)},${k(n >> 8 & 255)},${k(n & 255)})`; };
  const folha = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const MARGEM = 46; // sobra em volta do desenho para o brilho

  function neon(k, d, c, esp, forca = 1) { // um tubo de luz: halo largo, halo curto e miolo claro
    const p = typeof d === 'string' ? new Path2D(d) : d; k.lineCap = k.lineJoin = 'round'; k.strokeStyle = c; k.shadowColor = c;
    k.globalAlpha = .55 * forca; k.shadowBlur = 26 * px; k.lineWidth = esp * 1.5; k.stroke(p);
    k.globalAlpha = .8 * forca; k.shadowBlur = 9 * px; k.lineWidth = esp * 1.2; k.stroke(p);
    k.shadowBlur = 0; k.globalAlpha = forca; k.strokeStyle = clara(c); k.lineWidth = esp * .55; k.stroke(p); k.globalAlpha = 1;
  }
  function fotografa() { // desenho parado, feito uma vez só
    foto = folha((C.L + MARGEM * 2) * esc * px, (C.chao + MARGEM * 2) * esc * px); const k = foto.getContext('2d'); k.scale(esc * px, esc * px); k.translate(MARGEM, MARGEM);
    const fino = 1 / esc, corpo = new Path2D(C.corpo); k.fillStyle = 'rgba(2,5,12,.82)'; k.fill(corpo);
    const l = k.createLinearGradient(0, 0, 0, C.chao); l.addColorStop(0, rgba(cor, .1)); l.addColorStop(.6, rgba(cor, .015)); l.addColorStop(1, rgba(cor, 0)); k.fillStyle = l; k.fill(corpo);
    for (const [t, d] of C.linhas) {
      if (t === 'f') neon(k, d, cor, 1.1 * fino, .5); else if (t === 'l') neon(k, d, cor, 1.9 * fino, .85); else if (t === 'b') neon(k, d, '#eaf6ff', 2.1 * fino); else if (t === 'r') neon(k, d, '#ff2338', 2.3 * fino);
      else { if (porta) { k.fillStyle = 'rgba(255,35,56,.2)'; k.fill(new Path2D(d)); } neon(k, d, porta ? '#ff2338' : cor, (porta ? 2.6 : 1.7) * fino, porta ? 1 : .75); }
    }
    neon(k, corpo, cor, 3 * fino);
  }
  function pintaFundo() {
    fundo = folha(W * px, H * px); const k = fundo.getContext('2d'); k.scale(px, px); k.fillStyle = '#03050b'; k.fillRect(0, 0, W, H);
    const r = k.createRadialGradient(W / 2, chaoY, 0, W / 2, chaoY, C.L * esc * .72); r.addColorStop(0, rgba(cor, .2)); r.addColorStop(.5, rgba(cor, .06)); r.addColorStop(1, rgba(cor, 0));
    k.save(); k.translate(0, chaoY); k.scale(1, .34); k.translate(0, -chaoY); k.fillStyle = r; k.fillRect(-W, -H * 3, W * 3, H * 8); k.restore();
  }
  function roda(k, [x, y]) {
    const R = C.r, f = 1 / esc, circ = r => { const p = new Path2D(); p.arc(0, 0, r, 0, Math.PI * 2); return p; };
    const tubo = (p, c, e, a) => { k.strokeStyle = c; for (const [m, t] of [[7, .07], [4, .13], [2.2, .28]]) { k.globalAlpha = t * a; k.lineWidth = e * m * f; k.stroke(p); } k.globalAlpha = a; k.lineWidth = e * f; k.strokeStyle = clara(c, .5); k.stroke(p); };
    k.save(); k.translate(x, y); k.fillStyle = '#03050b'; k.fill(circ(R)); tubo(circ(R - .5), cor, 1.6, .9); tubo(circ(R * .76), cor, 1.3, .85); tubo(circ(R * .7), cor, .8, .4);
    k.rotate(giro); const p = new Path2D(); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28319, P = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r]; p.moveTo(...P(R * .16, -.5)); p.lineTo(...P(R * .42, -.1)); p.lineTo(...P(R * .69, -.24)); p.moveTo(...P(R * .16, .5)); p.lineTo(...P(R * .42, .1)); p.lineTo(...P(R * .69, .24)); }
    tubo(p, cor, 1.1, .85); tubo(circ(R * .13), luz, 1.2, .95); k.restore(); k.globalAlpha = 1;
  }
  function carro(k, tempo, mov, n) {
    k.save(); k.translate(ox, chaoY - C.chao * esc);
    if (nasce < 1) { // o traço se desenha sozinho
      k.scale(esc, esc); const t = nasce * nasce * (3 - 2 * nasce), p = new Path2D(C.corpo); k.lineCap = 'round'; k.setLineDash([comp * t, comp]);
      for (const [w, a] of [[9, .1], [5, .2], [2.4, 1]]) { k.globalAlpha = a; k.lineWidth = w / esc; k.strokeStyle = w < 3 ? clara(cor) : cor; k.stroke(p); } k.setLineDash([]); k.globalAlpha = Math.max(0, (t - .55) / .45); k.scale(1 / esc, 1 / esc);
    }
    const m = MARGEM * esc; k.drawImage(foto, -m, -m, foto.width / px, foto.height / px); k.globalAlpha = 1; k.scale(esc, esc);
    if (nasce > .6) for (const r of C.rodas) roda(k, r);
    if ((mov || n.grave > .02) && nasce >= 1) { // pulsos de luz correndo no contorno
      const p = caminho; k.lineCap = 'round'; k.globalCompositeOperation = 'lighter'; k.strokeStyle = luz;
      for (const q of [0, .5]) { const pos = (corre + q) % 1 * comp; for (const [tam, w, a] of [[130, 7, .1], [90, 4.5, .22], [50, 2.6, .8]]) { k.setLineDash([tam, comp - tam]); k.lineDashOffset = pos + tam / 2; k.lineWidth = w / esc * (1 + n.grave); k.globalAlpha = a; k.stroke(p); } }
      k.setLineDash([]); if (n.grave > .02) { k.strokeStyle = cor; k.globalAlpha = Math.min(.6, n.grave * .7); k.lineWidth = 10 / esc; k.stroke(p); } k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1;
    }
    if (quente > .02) { const [x, y] = C.pecas.bomba, r = k.createRadialGradient(x, y + 12, 0, x, y + 12, 62); r.addColorStop(0, `rgba(255,60,20,${.6 * quente})`); r.addColorStop(1, 'rgba(255,60,20,0)'); k.fillStyle = r; k.fillRect(x - 70, y - 60, 140, 140); }
    k.restore();
  }
  const barra = (x, y, w, a, c) => { const l = g.createLinearGradient(x, 0, x + w, 0); l.addColorStop(0, rgba(c, a)); l.addColorStop(1, rgba(c, 0)); g.fillStyle = l; g.fillRect(x, y, w, 1.5); };
  function pista(vel, tempo) { // piso em perspectiva
    const base = H - chaoY, cx = W / 2; g.strokeStyle = cor; g.lineWidth = 1;
    for (let i = 0; i < 9; i++) { const y = chaoY + base * (i / 9) ** 1.8; g.globalAlpha = .2 * (1 - i / 10); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    const n = 22, d = tempo * .22 % 1; for (let i = -n; i <= n; i++) { const q = i - d; g.globalAlpha = .13 * (1 - Math.abs(q) / n); g.beginPath(); g.moveTo(cx + q * W * .055, chaoY); g.lineTo(cx + q * W * .16, H); g.stroke(); } g.globalAlpha = 1;
    if (vel > 4) for (let i = 0; i < 16; i++) { const s = Math.sin(i * 91.7) * .5 + .5, y = chaoY - C.chao * esc * (.06 + s * 1.05), t = (tempo * (.7 + s) + i * .37) % 1.5, w = 60 + s * 190; barra(W * (1.2 - t), y, w, Math.min(.55, vel / 170), i % 3 ? cor : luz); }
  }
  function aponta() { // linha que liga a peça escolhida à ficha
    const q = sel && C.pecas[sel]; if (!q || !nota || nasce < 1) return; const x = ox + q[0] * esc, y = chaoY - (C.chao - q[1]) * esc, c = cores[sel] || cor, yy = nota.bottom + 12;
    if (yy > y - 14) return; const p = new Path2D(); const xa = Math.min(Math.max(x, nota.left), nota.right); p.moveTo(x, y - 9); p.lineTo(x, yy + Math.abs(x - xa) * .0); p.lineTo(x < nota.left ? nota.right : nota.left, yy);
    for (const [w, a] of [[7, .1], [3.5, .25], [1.4, 1]]) { g.lineWidth = w; g.globalAlpha = a; g.strokeStyle = c; g.stroke(p); } g.globalAlpha = 1;
  }
  return {
    CARROS,
    iniciar(c) { cv = c; g = cv.getContext('2d'); },
    abrir(_, p) {
      const antes = C; C = CARROS[p.corpo] || CARROS.esportivo; if (C !== antes || performance.now() - ultimo > 1500) inicio = performance.now(); cor = p.cor; luz = p.neon; caminho = new Path2D(C.corpo); const s = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('d', C.corpo); comp = s.getTotalLength();
      if (W) this.tamanho(W, H); sujo = true;
    },
    tamanho(w, h) {
      if (!w || !h) return; W = w; H = h; px = leve ? 1 : Math.min(1.75, devicePixelRatio || 1); cv.width = w * px; cv.height = h * px;
      const fino = w < 760, quadra = !fino && w < h * 1.15, alt = fino ? .5 : quadra ? .6 : .685; chaoY = h * alt;
      esc = Math.min(w * (fino ? .92 : quadra ? .9 : .66) / C.L, h * (fino ? .2 : .38) / C.chao); ox = (w - C.L * esc) / 2; pintaFundo(); fotografa(); sujo = true;
    },
    leve(v) { leve = v; if (W) this.tamanho(W, H); }, desloca() {}, raiox() {}, suja() { sujo = true; },
    pintaPecas(m) { cores = m; sujo = true; }, olhar(id) { sel = id; sujo = true; }, liga(id, r) { sel = id; nota = r; sujo = true; },
    estado(p, q) { if (p !== porta) { porta = p; if (W) fotografa(); sujo = true; } if (Math.abs(q - quente) > .01) { quente = q; sujo = true; } },
    ponto(id) { const q = C.pecas[id]; return q ? [ox + q[0] * esc, chaoY - (C.chao - q[1]) * esc] : null; },
    quadro(dt, vel, tempo, n, mov) {
      if (!foto || !(mov || vel > .5 || n.grave > .01 || sujo)) return false;
      ultimo = performance.now(); nasce = mov ? Math.min(1, (ultimo - inicio) / 1700) : 1; giro += dt * vel * .28; corre = (corre + dt * (.12 + vel * .006)) % 1; const andou = this.andou = (this.andou || 0) + dt * vel * .05;
      g.setTransform(px, 0, 0, px, 0, 0); g.drawImage(fundo, 0, 0, W, H); pista(vel, andou);
      if (!leve) { g.save(); g.translate(0, chaoY * 2 + 2); g.scale(1, -1); g.globalAlpha = 1; carro(g, tempo, false, { grave: 0 }); g.restore();
        const l = g.createLinearGradient(0, chaoY, 0, chaoY + C.chao * esc * .42); l.addColorStop(0, 'rgba(3,5,11,.6)'); l.addColorStop(1, 'rgba(3,5,11,1)'); g.fillStyle = l; g.fillRect(0, chaoY + 1, W, H); pista(0, andou); }
      if (vel > 2) { const [fx, fy] = C.farol, x = ox + fx * esc, y = chaoY - (C.chao - fy) * esc, l = g.createLinearGradient(x, 0, x + W * .4, 0); l.addColorStop(0, `rgba(225,243,255,${Math.min(.34, vel / 200)})`); l.addColorStop(1, 'rgba(225,243,255,0)'); g.fillStyle = l; g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x + W * .4, y - 26); g.lineTo(x + W * .4, chaoY + 24); g.lineTo(x, y + 6); g.fill(); }
      carro(g, tempo, mov, n); aponta(); sujo = false; return true;
    }
  };
})();
