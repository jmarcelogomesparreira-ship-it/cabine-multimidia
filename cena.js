/* Cabine: carros e cenários em 3D, todos desenhados por código (three.js r147). */
const Cena = (() => {
  if (window.THREE && THREE.ColorManagement) THREE.ColorManagement.legacyMode = false; // cores fiéis ao código hexadecimal
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const mix = (a, b, t) => a + (b - a) * t;
  const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let semente = 7; const sorte = () => (semente = (semente * 16807) % 2147483647) / 2147483647;

  /* ---------- Carroceria ---------- */
  const CORPOS = {
    picape: { meia: 2.65, W: .93, B0: .43, rodas: [1.62, -1.55], r: .4, larg: .27, nPlan: 8, nSec: 5, belt: 1.09, H: 1.82,
      topo: [[-2.65, 1.1], [-.9, 1.1], [.9, 1.1], [1.35, 1.1], [2.2, 1.03], [2.65, .93]], cab: [-1.02, -.82, .5, 1.4], vidro: [-.74, 1.36], portas: [-.86, .12, 1.02], tum: .19 },
    caminhonete: { meia: 2.5, W: .95, B0: .46, rodas: [1.55, -1.5], r: .4, larg: .25, nPlan: 14, nSec: 7, belt: 1.09, H: 1.79,
      topo: [[-2.5, 1.1], [0, 1.1], [1.25, 1.1], [2.5, 1.05]], cab: [-.36, -.28, .72, 1.22], vidro: [-.2, 1.2], portas: [-.16, .98], tum: .13 },
    hatch: { meia: 2.0, W: .87, B0: .25, rodas: [1.26, -1.2], r: .335, larg: .22, nPlan: 6, nSec: 4.4, belt: .9, H: 1.42,
      topo: [[-2, .94], [-1.3, .94], [.7, .91], [1.1, .88], [1.65, .77], [2, .64]], cab: [-1.74, -1.36, .2, 1.18], vidro: [-1.42, 1.1], portas: [-.86, -.02, .86], tum: .21 }
  };

  function curva(p) { // interpolação cúbica que não passa do ponto
    const n = p.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d[i] = (p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]);
    for (let i = 0; i < n; i++) m[i] = i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
    return x => {
      if (x <= p[0][0]) return p[0][1]; if (x >= p[n - 1][0]) return p[n - 1][1];
      let i = 0; while (x > p[i + 1][0]) i++;
      const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, t2 = t * t, t3 = t2 * t;
      return p[i][1] * (2 * t3 - 3 * t2 + 1) + m[i] * h * (t3 - 2 * t2 + t) + p[i + 1][1] * (3 * t2 - 2 * t3) + m[i + 1] * h * (t3 - t2);
    };
  }
  function canto(t, n) { // quarto de superelipse, bem amostrado
    const c = 2 ** (-1 / n);
    if (t <= .5) { const z = c * t * 2; return [z, (1 - z ** n) ** (1 / n)]; }
    const y = c * (1 - (t - .5) * 2); return [(1 - y ** n) ** (1 / n), y];
  }
  const LIN = Array.from({ length: 63 }, (_, i) => (i - 31) / 30); // as pontas (|v| > 1) fecham por baixo

  function malha(P, nc) { // grade de pontos com normais suaves
    const nl = LIN.length, pos = new Float32Array(nc * nl * 3), idx = [];
    for (let i = 0; i < nc; i++) for (let j = 0; j < nl; j++) pos.set(P(i, LIN[j]), (i * nl + j) * 3);
    for (let i = 0; i < nc - 1; i++) for (let j = 0; j < nl - 1; j++) { const a = i * nl + j, b = a + nl; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return { pos, nor: g.attributes.normal.array, nl, inteira: g };
  }
  function remendo(m, c0, c1, l0, l1, uv) {
    const pos = [], nor = [], uvs = [], idx = [], w = l1 - l0 + 1;
    for (let i = c0; i <= c1; i++) for (let j = l0; j <= l1; j++) {
      const k = (i * m.nl + j) * 3, x = m.pos[k], y = m.pos[k + 1], z = m.pos[k + 2];
      pos.push(x, y, z); nor.push(m.nor[k], m.nor[k + 1], m.nor[k + 2]); uvs.push(...uv(x, y, z));
    }
    for (let i = 0; i < c1 - c0; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j, b = a + w; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); return g;
  }
  const uvLado = (x, y) => [(x + 3) / 6, y / 2], uvTopo = (x, y, z) => [(x + 3) / 6, (z + 1.1) / 2.2];
  const uvFrente = (x, y, z) => [(1.1 - z) / 2.2, y / 2], uvTras = (x, y, z) => [(z + 1.1) / 2.2, y / 2];

  function tela(w, h, metros, desenha) { // canvas em metros, com y para cima
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    if (metros) { const [x0, x1, y0, y1] = metros; g.setTransform(w / (x1 - x0), 0, 0, -h / (y1 - y0), -x0 * w / (x1 - x0), y1 * h / (y1 - y0)); }
    desenha(g, w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
  }
  const caixa = (g, x, y, w, h, r = .03) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const VIDRO = '#07090c', PRETO = '#101113';

  function pinturas(tipo, C, cor, placa) {
    const base = new THREE.Color(cor), hsl = {}; base.getHSL(hsl);
    const linha = hsl.l > .3 ? 'rgba(0,0,0,.55)' : 'rgba(0,0,0,.85)', velha = tipo === 'caminhonete', baixo = tipo === 'hatch';
    const G = perfilTeto(C);
    const lado = tela(2048, 1024, [-3, 3, 0, 2], g => {
      g.fillStyle = cor; g.fillRect(-3, 0, 6, 2);
      if (velha) { g.fillStyle = '#efe3c8'; g.fillRect(-3, .62, 6, .27); g.fillStyle = '#c9ccd0'; g.fillRect(-3, .885, 6, .016); g.fillRect(-3, .61, 6, .016); }
      else { g.fillStyle = PRETO; g.fillRect(-3, 0, 6, C.B0 + (baixo ? .05 : .09)); for (const x of C.rodas) { g.beginPath(); g.arc(x, C.r, C.r + (baixo ? .04 : .125), 0, 7); g.fill(); } }
      // janelas laterais
      g.fillStyle = VIDRO; g.beginPath(); const a = C.vidro[0], b = C.vidro[1], base2 = C.belt + .045; g.moveTo(a, base2);
      for (let i = 0; i <= 60; i++) { const x = mix(a, b, i / 60); g.lineTo(x, Math.max(base2, Math.min(C.H - .085, G(x) - .075))); }
      g.lineTo(b, base2); g.closePath(); g.fill();
      g.strokeStyle = velha ? '#c9ccd0' : '#000'; g.lineWidth = .014; g.stroke();
      if (C.portas.length > 2) { g.fillStyle = '#000'; g.fillRect(C.portas[1] - .035, base2, .07, C.H - base2 - .08); }
      // portas, maçanetas, vincos
      g.strokeStyle = linha; g.lineWidth = .009;
      for (const x of C.portas) { g.beginPath(); g.moveTo(x, C.belt + .02); g.lineTo(x + .015, C.B0 + .12); g.stroke(); }
      g.beginPath(); g.moveTo(C.portas[0], C.B0 + .12); g.lineTo(C.portas[C.portas.length - 1], C.B0 + .12); g.stroke();
      for (const x of C.portas.slice(0, -1)) { g.fillStyle = velha ? '#d5d8db' : 'rgba(0,0,0,.6)'; caixa(g, x + .06, C.belt - .13, .17, .035, .016); g.fill(); }
      if (tipo !== 'hatch') { const xc = C.cab[0] - .04; g.beginPath(); g.moveTo(xc, C.belt + .1); g.lineTo(xc, C.B0); g.stroke(); caixa(g, xc - .3, C.belt - .24, .16, .13, .02); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = .012; g.beginPath(); g.moveTo(-C.meia, C.belt - .17); g.lineTo(C.meia - .3, C.belt - .2); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.moveTo(-C.meia, C.belt - .185); g.lineTo(C.meia - .3, C.belt - .215); g.stroke();
    });
    const topo = tela(2048, 1024, [-3, 3, -1.1, 1.1], g => {
      const [r0, r1, f1, f0] = C.cab, w = C.W * (1 - C.tum * .55);
      g.fillStyle = cor; g.fillRect(-3, -1.1, 6, 2.2);
      g.fillStyle = VIDRO;
      g.beginPath(); g.moveTo(f1 + .06, -w * .86); g.lineTo(f0 - .03, -w * 1.02); g.lineTo(f0 - .03, w * 1.02); g.lineTo(f1 + .06, w * .86); g.closePath(); g.fill();
      if (tipo === 'hatch') { caixa(g, r0 + .1, -w * .84, r1 - r0 - .12, w * 1.68, .05); g.fill(); caixa(g, -.75, -.42, .78, .84, .08); g.fill(); }
      else { caixa(g, r0 + .02, -w * .8, r1 - r0 - .05, w * 1.6, .01); g.fill();
        g.fillStyle = '#15161a'; caixa(g, -C.meia + .13, -C.W + .11, C.meia + r0 - .2, 2 * C.W - .22, .04); g.fill(); // capota da caçamba
        g.strokeStyle = '#2b2d33'; g.lineWidth = .02; for (let x = -C.meia + .5; x < r0 - .2; x += .38) { g.beginPath(); g.moveTo(x, -C.W + .12); g.lineTo(x, C.W - .12); g.stroke(); } }
      g.strokeStyle = linha; g.lineWidth = .009; g.beginPath(); g.moveTo(f0 + .03, -C.W * .84); g.lineTo(C.meia - .16, -C.W * .78); g.lineTo(C.meia - .16, C.W * .78); g.lineTo(f0 + .03, C.W * .84); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = .02; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(f0 + .1, s * .42); g.lineTo(C.meia - .1, s * .34); g.stroke(); }
    });
    const texto = (g, t, x, y, tam, cor2) => { g.save(); g.translate(x, y); g.scale(1, -1); g.fillStyle = cor2; g.font = `700 ${tam}px Arial`; g.scale(.01, .01); g.textAlign = 'center'; g.fillText(t, 0, 0); g.restore(); };
    const placaD = (g, y) => { g.fillStyle = '#f4f5f6'; caixa(g, -.2, y, .4, .13, .01); g.fill(); g.fillStyle = '#1d3f9b'; g.fillRect(-.2, y + .1, .4, .03); texto(g, placa, 0, y + .016, 8.4, '#111'); };
    const farol = (g, s) => { g.beginPath();
      if (velha) g.roundRect(s > 0 ? .5 : -.78, .8, .28, .17, .02);
      else if (tipo === 'picape') { g.moveTo(s * .48, .82); g.lineTo(s * .5, .92); g.lineTo(s * .95, .97); g.lineTo(s * .95, .84); g.closePath(); }
      else { g.moveTo(s * .42, .58); g.lineTo(s * .46, .65); g.lineTo(s * .9, .75); g.lineTo(s * .9, .61); g.closePath(); } g.fill(); };
    const frente = brilho => tela(1024, 1024, [-1.1, 1.1, 0, 2], g => {
      if (brilho) { g.fillStyle = '#000'; g.fillRect(-1.1, 0, 2.2, 2); g.fillStyle = '#fff4dc'; farol(g, 1); farol(g, -1); if (!velha) { g.fillStyle = '#ffd9a0'; for (const s of [-1, 1]) { caixa(g, s * .66 - .07, baixo ? .34 : .56, .14, .03, .01); g.fill(); } } return; }
      g.fillStyle = cor; g.fillRect(-1.1, 0, 2.2, 2);
      if (velha) { g.fillStyle = '#efe3c8'; g.fillRect(-1.1, .62, 2.2, .12); g.fillStyle = '#17181a'; caixa(g, -.82, .76, 1.64, .25, .02); g.fill(); g.fillStyle = '#c9ccd0'; for (let y = .79; y < 1; y += .045) g.fillRect(-.47, y, .94, .014); }
      else if (tipo === 'picape') { g.fillStyle = PRETO; g.fillRect(-1.1, 0, 2.2, .6); caixa(g, -.5, .66, 1, .31, .06); g.fill(); g.fillStyle = '#4a4d52'; for (let y = .71; y < .95; y += .065) g.fillRect(-.45, y, .9, .018); g.fillStyle = '#b9bdc2'; caixa(g, -.3, .47, .6, .05, .02); g.fill(); }
      else { g.fillStyle = PRETO; g.fillRect(-1.1, 0, 2.2, .24); caixa(g, -.5, .27, 1, .2, .06); g.fill(); caixa(g, -.4, .57, .8, .055, .02); g.fill(); for (const s of [-1, 1]) { caixa(g, s * .68 - .1, .28, .2, .13, .03); g.fill(); } }
      g.fillStyle = '#dfe6ee'; farol(g, 1); farol(g, -1); placaD(g, velha ? .53 : baixo ? .31 : .53);
    });
    const lant = (g, s) => { g.beginPath(); if (baixo) g.roundRect(s > 0 ? .5 : -.85, .74, .35, .11, .03); else g.roundRect(s > 0 ? .74 : -.88, .72, .14, .3, .02); g.fill(); };
    const tras = brilho => tela(1024, 1024, [-1.1, 1.1, 0, 2], g => {
      if (brilho) { g.fillStyle = '#000'; g.fillRect(-1.1, 0, 2.2, 2); g.fillStyle = '#ff1c10'; lant(g, 1); lant(g, -1); return; }
      g.fillStyle = cor; g.fillRect(-1.1, 0, 2.2, 2); g.fillStyle = PRETO; g.fillRect(-1.1, 0, 2.2, baixo ? .38 : .56);
      g.strokeStyle = linha; g.lineWidth = .01; if (!baixo) { caixa(g, -.7, .6, 1.4, .46, .02); g.stroke(); g.fillStyle = 'rgba(0,0,0,.6)'; caixa(g, -.12, .9, .24, .06, .02); g.fill(); }
      g.fillStyle = '#a3130b'; lant(g, 1); lant(g, -1); placaD(g, baixo ? .54 : .64);
    });
    return { lado, topo, frente: frente(0), frenteE: frente(1), tras: tras(0), trasE: tras(1) };
  }
  function perfilTeto(C) {
    const [r0, r1, f1, f0] = C.cab, b = C.belt - .07, h = C.H - .035;
    return curva([[r0, b], [mix(r0, r1, .45), mix(b, h, .45)], [mix(r0, r1, .85), mix(b, h, .85)], [r1 + .06, h], [mix(r1, f1, .5), C.H], [f1 - .06, h],
      [mix(f1, f0, .15), mix(h, b, .15)], [mix(f1, f0, .55), mix(h, b, .55)], [f0, b]]);
  }

  function roda(C, estilo, grande) {
    const g = new THREE.Group(), R = C.r, ar = R * (grande ? .8 : estilo === 'aco' ? .58 : .69), l = C.larg;
    const perfil = [[ar, -l / 2], [R * .93, -l / 2], [R * .985, -l * .4], [R, -l * .25], [R, l * .25], [R * .985, l * .4], [R * .93, l / 2], [ar, l / 2]].map(p => new THREE.Vector2(...p));
    const pneu = new THREE.Mesh(new THREE.LatheGeometry(perfil, 48), new THREE.MeshStandardMaterial({ color: '#17181a', roughness: .85 })); pneu.rotation.x = Math.PI / 2; g.add(pneu);
    const metal = new THREE.MeshStandardMaterial({ color: estilo === 'aco' ? '#e9e4d6' : estilo === 'palito' ? '#eef1f5' : '#4b4f56', metalness: estilo === 'aco' ? .2 : .85, roughness: .28 });
    const aro = new THREE.Mesh(new THREE.LatheGeometry([[ar * .93, -l / 2], [ar + .005, -l / 2 - .008], [ar + .005, l / 2 + .008], [ar * .93, l / 2]].map(p => new THREE.Vector2(...p)), 48), metal); aro.material.side = THREE.DoubleSide; aro.rotation.x = Math.PI / 2; g.add(aro);
    const s = new THREE.Shape(); s.absarc(0, 0, ar * .97, 0, Math.PI * 2);
    const n = estilo === 'aco' ? 8 : estilo === 'palito' ? 14 : 6, vao = estilo === 'aco' ? .42 : estilo === 'palito' ? .68 : .66, r0 = ar * (estilo === 'aco' ? .56 : .27), r1 = ar * (estilo === 'aco' ? .8 : .87);
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832, d = Math.PI / n * vao, h = new THREE.Path(); h.absarc(0, 0, r1, a - d, a + d, false); h.absarc(0, 0, r0, a + d * .75, a - d * .75, true); h.closePath(); s.holes.push(h); }
    const face = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .025, bevelEnabled: true, bevelSize: .006, bevelThickness: .01, bevelSegments: 2, curveSegments: 32 }), metal); face.position.z = l / 2 - .055; g.add(face);
    const cubo = new THREE.Mesh(new THREE.CylinderGeometry(ar * .17, ar * .2, .05, 24), metal); cubo.rotation.x = Math.PI / 2; cubo.position.z = l / 2 - .01; g.add(cubo);
    return g;
  }

  function carro(o) {
    const C = CORPOS[o.corpo], G = new THREE.Group(), casca = new THREE.Group(), dentro = new THREE.Group(), pin = pinturas(o.corpo, C, o.cor, o.placa);
    const T = curva(C.topo), xc = .955, Ra = C.r + (o.corpo === 'hatch' ? .035 : .075);
    // colunas: cabeças arredondadas + miolo + arcos das rodas
    const kc = (1 - xc ** C.nPlan) ** (1 / C.nPlan), cols = [], cabeca = 14;
    for (let i = 0; i < cabeca; i++) { const k = kc * i / cabeca; cols.push([-((1 - k ** C.nPlan) ** (1 / C.nPlan)), k]); }
    const miolo = []; for (let i = 0; i <= 90; i++) miolo.push(mix(-xc, xc, i / 90) * C.meia);
    for (const w of C.rodas) { for (let i = 0; i <= 24; i++) miolo.push(w - Math.cos(i / 24 * Math.PI) * Ra); miolo.push(w - Ra - .002, w + Ra + .002); }
    miolo.sort((a, b) => a - b); for (const x of miolo) { const q = x / C.meia; cols.push([q, (1 - Math.abs(q) ** C.nPlan) ** (1 / C.nPlan)]); }
    for (let i = cabeca - 1; i >= 0; i--) { const k = kc * i / cabeca; cols.push([(1 - k ** C.nPlan) ** (1 / C.nPlan), k]); }
    const yc = mix(C.B0, C.belt, .5);
    const M = malha((i, v) => {
      const [q, k] = cols[i], x = q * C.meia, a = Math.min(1, Math.abs(v)), sg = Math.abs(v) > 1.001 ? 0 : Math.sign(v), t = T(x); let B = C.B0, inch = 0;
      for (const w of C.rodas) { const d = Math.abs(x - w); if (d <= Ra + 1e-6) B = C.r + Math.sqrt(Math.max(0, Ra * Ra - d * d)); inch = Math.max(inch, 1 - suave(Ra * .7, Ra * 1.7, d)); }
      const ys = Math.min(t - .06, Math.max(B + .03, mix(C.B0, t, .64))), W = C.W * k * (1 + inch * .022); let y, z;
      if (a <= .6) { const [cz, cy] = canto(a / .6, C.nSec); z = W * cz * .985; y = ys + (t - ys) * cy + .02 * (1 - cz * cz); if (cz > .9) z = mix(z, W * cz, (cz - .9) * 10); }
      else { const s = (a - .6) / .4; y = mix(ys, B, s); z = W * (1 - .045 * s * s); }
      const ky = Math.min(1, k * 1.04); return [x, yc + (y - yc) * ky, z * sg];
    }, cols.length);
    const c1 = cabeca, c2 = cols.length - 1 - cabeca, fim = cols.length - 1;
    const verniz = p => new THREE.MeshPhysicalMaterial({ metalness: .25, roughness: .34, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.15, ...p });
    const mLado = verniz({ map: pin.lado }), mTopo = verniz({ map: pin.topo });
    const mF = verniz({ map: pin.frente, emissiveMap: pin.frenteE, emissive: '#fff', emissiveIntensity: o.farol ?? 0 }), mT = verniz({ map: pin.tras, emissiveMap: pin.trasE, emissive: '#fff', emissiveIntensity: o.lanterna ?? .25 });
    const poe = (g, m) => { const x = new THREE.Mesh(g, m); casca.add(x); return x; };
    poe(remendo(M, c1, c2, 1, 22, uvLado), mLado); poe(remendo(M, c1, c2, 40, 61, uvLado), mLado); poe(remendo(M, c1, c2, 22, 40, uvTopo), mTopo);
    poe(remendo(M, 0, c1, 0, 62, uvTras), mT); poe(remendo(M, c2, fim, 0, 62, uvFrente), mF);
    const avesso = new THREE.MeshBasicMaterial({ color: '#060607', side: THREE.BackSide }), av = new THREE.Mesh(M.inteira, avesso); G.add(av);
    // cabine
    const Gt = perfilTeto(C), [r0, r1, f1, f0] = C.cab, cx = []; for (let i = 0; i <= 26; i++) cx.push(mix(r0, r1, i / 26)); for (let i = 1; i <= 16; i++) cx.push(mix(r1, f1, i / 16)); for (let i = 1; i <= 26; i++) cx.push(mix(f1, f0, i / 26));
    const b0 = C.belt - .07, Wg = C.W * .955;
    const N = malha((i, v) => { const x = cx[i], [cz, cy] = canto(Math.min(1, Math.abs(v)), o.corpo === 'hatch' ? 6 : 8), h = Math.max(.002, Gt(x) - b0), y = b0 + h * cy, z = Wg * cz * (1 - C.tum * (y - b0) / (C.H - b0)); return [x - .11 * cz * cz * suave(f1 - .35, f1 + .25, x) + .05 * cz * cz * (1 - suave(r0, r1 + .2, x)), y, z * Math.sign(v)]; }, cx.length);
    const u = cx.length - 1; poe(remendo(N, 0, u, 1, 16, uvLado), mLado); poe(remendo(N, 0, u, 46, 61, uvLado), mLado); poe(remendo(N, 0, u, 16, 46, uvTopo), mTopo);
    // acessórios
    const preto = new THREE.MeshStandardMaterial({ color: '#141518', roughness: .5 }), cromo = new THREE.MeshStandardMaterial({ color: '#d8dce0', metalness: 1, roughness: .16 });
    const pintado = verniz({ color: o.corpo === 'caminhonete' ? '#d8dce0' : o.cor });
    const bloco = (w, h, d, m, x, y, z, onde = casca) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); onde.add(b); return b; };
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), pintado); e.scale.set(.07, .075, .12); e.position.set(f0 - .28, C.belt + .13, s * (C.W + .1)); casca.add(e); bloco(.04, .03, .14, preto, f0 - .27, C.belt + .07, s * (C.W + .01)); }
    if (o.corpo === 'picape') {
      const arco = new THREE.CatmullRomCurve3([V(-1.35, 1.08, -.78), V(-1.27, 1.5, -.66), V(-1.26, 1.56, -.5), V(-1.26, 1.57, .5), V(-1.27, 1.5, .66), V(-1.35, 1.08, .78)]);
      casca.add(new THREE.Mesh(new THREE.TubeGeometry(arco, 40, .035, 10), preto));
      for (const s of [-1, 1]) { bloco(1.75, .045, .14, preto, .06, .4, s * .98); const t = new THREE.Mesh(new THREE.CapsuleGeometry(.018, 1.1, 4, 8), preto); t.rotation.z = Math.PI / 2; t.position.set(-.15, C.H + .03, s * .58); casca.add(t); }
      bloco(.06, .1, 1.3, cromo, -2.66, .5, 0);
    } else if (o.corpo === 'caminhonete') {
      const pc = (x) => { const p = new THREE.Mesh(new THREE.CapsuleGeometry(.075, 1.75, 6, 14), cromo); p.rotation.x = Math.PI / 2; p.scale.set(.8, 1, 1.25); p.position.set(x, .5, 0); casca.add(p); }; pc(2.53); pc(-2.53);
      for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .95, 8), cromo); if (s > 0) { a.position.set(1.18, 1.55, .86); a.rotation.z = .25; casca.add(a); } }
      for (let i = -2; i <= 2; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), new THREE.MeshStandardMaterial({ color: '#ffad33', emissive: '#ff8a00', emissiveIntensity: .9 })); l.position.set(.62, C.H + .02, i * .2); casca.add(l); }
      // para-brisa com adesivo não: mantém limpo. Barra de carga atrás da cabine
      for (const y of [1.28, 1.46, 1.64]) bloco(.035, .035, 1.5, cromo, -.52, y, 0); for (const z of [-.75, 0, .75]) bloco(.04, .58, .04, cromo, -.52, 1.36, z);
    } else {
      const as = bloco(.26, .025, 1.18, pintado, -1.42, C.H - .015, 0); as.rotation.z = .1; bloco(.22, .025, 1.2, preto, 1.82, .25, 0); for (const s of [-1, 1]) bloco(1.75, .05, .05, preto, .03, .215, s * .86);
      const e = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .16, 20, 1, true), cromo); e.material.side = 2; e.rotation.z = Math.PI / 2; e.position.set(-1.98, .27, .5); casca.add(e);
    }
    const miolo2 = bloco(C.meia * 1.6, C.belt * .5, (C.W - .33) * 2, new THREE.MeshBasicMaterial({ color: '#08080a' }), 0, C.B0 + C.belt * .24, 0, G);
    // rodas e discos
    const rodas = []; const disco = new THREE.MeshStandardMaterial({ color: '#8d9197', metalness: .9, roughness: .35 });
    for (const x of C.rodas) for (const s of [-1, 1]) {
      const eixo = new THREE.Group(); eixo.position.set(x, C.r, s * (C.W - C.larg / 2 + (o.corpo === 'hatch' ? -.005 : -.035))); if (s < 0) eixo.rotation.y = Math.PI;
      const w = roda(C, o.roda, o.corpo === 'hatch'); w.userData.s = s; eixo.add(w); G.add(eixo); rodas.push(w);
      const d = new THREE.Mesh(new THREE.CylinderGeometry(C.r * .5, C.r * .5, .025, 36), disco); d.rotation.x = Math.PI / 2; d.position.z = C.larg * .12; eixo.add(d);
      const p = new THREE.Mesh(new THREE.BoxGeometry(.09, .17, .07), new THREE.MeshStandardMaterial({ color: o.corpo === 'hatch' ? o.neon : '#c8371e', roughness: .5 })); p.position.set(C.r * .42, .02, C.larg * .12); eixo.add(p);
    }
    // peças internas, vistas no raio-X
    const aco = new THREE.MeshStandardMaterial({ color: '#767c85', metalness: .7, roughness: .4 }), escuro = new THREE.MeshStandardMaterial({ color: '#30343a', metalness: .4, roughness: .5 });
    const ex = C.rodas[0] - .02, py = C.belt - .33, pecas = {};
    const cil = (r, h, m, x, y, z, eixo) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), m); c.position.set(x, y, z); if (eixo === 'x') c.rotation.z = Math.PI / 2; if (eixo === 'z') c.rotation.x = Math.PI / 2; dentro.add(c); return c; };
    const cx2 = (w, h, d, m, x, y, z) => bloco(w, h, d, m, x, y, z, dentro);
    cx2(.62, .36, .36, aco, ex, py, 0); cx2(.58, .1, .26, escuro, ex, py + .23, 0); for (let i = 0; i < 4; i++) cil(.035, .08, aco, ex - .22 + i * .145, py + .31, 0);
    cil(.11, .05, escuro, ex + .36, py - .04, 0, 'x'); cx2(.05, .42, 1.1, escuro, C.meia - .3, py - .02, 0);
    cx2(.55, .26, .3, aco, ex - .6, py - .1, 0); cil(.035, C.rodas[0] - C.rodas[1] - .85, aco, (C.rodas[0] + C.rodas[1]) / 2 - .42, py - .2, 0, 'x'); cil(.05, 1.4, aco, C.rodas[1], C.r, 0, 'z'); cil(.05, 1.4, aco, C.rodas[0], C.r, 0, 'z');
    const esc = new THREE.CatmullRomCurve3([V(ex - .1, py - .15, .28), V(ex - .8, C.B0 + .02, .34), V(-.5, C.B0, .36), V(C.rodas[1] + .1, C.B0 + .12, .48), V(-C.meia + .05, C.B0, .5)]); dentro.add(new THREE.Mesh(new THREE.TubeGeometry(esc, 60, .035, 10), aco));
    const marca = (id, m, ...ms) => { pecas[id] = { obj: ms, mat: m, pos: ms[0].position.clone() }; };
    const mp = () => new THREE.MeshStandardMaterial({ color: '#f5c400', metalness: .3, roughness: .4 }); let m = mp();
    marca('bomba', m, cil(.085, .24, m, ex + .02, py + .02, .3, 'x'), cx2(.1, .13, .1, m, ex + .08, py + .12, .3)); m = mp();
    marca('oleo', m, cx2(.5, .1, .3, m, ex, py - .25, 0)); m = mp(); marca('filtro', m, cil(.075, .2, m, ex - .24, py + .1, -.36)); m = mp();
    marca('bateria', m, cx2(.28, .2, .18, m, ex - .34, py + .14, .52)); m = mp(); marca('alternador', m, cil(.09, .16, m, ex + .22, py + .02, -.3, 'x'));
    cx2(.8, .2, .5, escuro, C.rodas[1] + .75, C.B0 + .14, -.3);
    pecas.freio = { pos: V(C.rodas[0], C.r, C.W * .98) }; pecas.pneu = { pos: V(C.rodas[1], C.r + .18, C.W + .02) };
    dentro.visible = false; G.add(casca, dentro);
    const mats = new Set(); casca.traverse(x => x.material && mats.add(x.material));
    G.userData = { C, rodas, pecas, mF, mT, casca,
      raiox(on) { dentro.visible = on; miolo2.visible = av.visible = !on; mats.forEach(x => { x.transparent = on; x.opacity = on ? .16 : 1; x.depthWrite = !on; x.needsUpdate = true; }); } };
    return G;
  }

  /* ---------- Ajudas de cenário ---------- */
  const imagem = (w, h, f) => tela(w, h, null, f);
  function gradiente(...paradas) { return imagem(8, 512, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); paradas.forEach(([p, c]) => l.addColorStop(p, c)); g.fillStyle = l; g.fillRect(0, 0, w, h); }); }
  const borrao = (cor = '0,0,0', f = .6) => imagem(256, 256, g => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, `rgba(${cor},${f})`); r.addColorStop(.55, `rgba(${cor},${f * .55})`); r.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  function chapa(w, h, mat) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.rotation.x = -Math.PI / 2; return m; }
  function sombra(C, f = .75) { const g = new THREE.Group(); for (const [k, a] of [[1.3, .55], [1.08, 1]]) { const s = chapa(C.meia * 2 * k + .5, C.W * 2 * k + .5, new THREE.MeshBasicMaterial({ map: borrao('0,0,0', f * a), transparent: true, depthWrite: false })); s.position.y = .012 * k; g.add(s); } return g; }

  let R, cena, cam, tema = null, vivo = null, ambientes = {}, orb = { a: 0, b: 0, d: 7, alvoA: null, alvoB: null, alvoD: null, ini: null }, W = 0, H = 0, sujo = true, leve = false, desl = [0, 0];

  function ambiente(id, teto, lados, fundo) { // reflexos na lataria
    if (ambientes[id]) return ambientes[id];
    const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ map: fundo, side: THREE.BackSide, color: new THREE.Color(.42, .42, .42) })));
    const luz = (w, h, c, f, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(f * .62), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    teto.forEach(l => luz(...l)); lados.forEach(l => luz(...l));
    const p = new THREE.PMREMGenerator(R); const t = p.fromScene(s, .02).texture; p.dispose(); return ambientes[id] = t;
  }

  const CENAS = {
    garagem(p) {
      cena.background = gradiente([0, '#c9ccce'], [.5, '#eceded'], [.62, '#dcdedf'], [1, '#b9bcbe']);
      cena.environment = ambiente('garagem', [[9, 2.2, '#fff', 5, 0, 9, 0], [9, 1, '#fff', 4, 0, 8, 5]], [[6, 3, '#fff', 2.4, 8, 4, 6], [5, 3, '#fff', 1.6, -9, 3, -5]], gradiente([0, '#8e9296'], [.5, '#d7d9da'], [.55, '#6a6d70'], [1, '#54575a']));
      cena.add(new THREE.HemisphereLight('#fff', '#a7aaad', .28)); const d = new THREE.DirectionalLight('#fff', .55); d.position.set(3, 7, 4); cena.add(d);
      const g = carro({ ...p, farol: .12, lanterna: .25 }); cena.add(g, sombra(g.userData.C, .8));
      const piso = chapa(7.4, 7.4, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: imagem(1024, 1024, c => { c.translate(512, 512); c.strokeStyle = 'rgba(30,32,34,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 490, 0, 7); c.stroke(); for (let i = 0; i < 120; i++) { c.rotate(Math.PI / 60); c.fillStyle = 'rgba(30,32,34,.5)'; c.fillRect(i % 10 === 9 ? 452 : 468, -1.5, i % 10 === 9 ? 30 : 14, 3); } }) })); piso.position.y = .004; cena.add(piso);
      return { carro: g, orb: { a: .72, b: .24, d: 7.4, y: .78 }, gira: .1, anda(dt, v) { piso.rotation.z -= dt * v * .004; } };
    },
    modao(p) {
      cena.background = gradiente([0, '#4a3f70'], [.09, '#a5506c'], [.18, '#ee7a42'], [.27, '#ffbf63'], [.34, '#ffdf9a'], [1, '#c98a4a']); cena.fog = new THREE.Fog('#f3a65c', 22, 120);
      cena.environment = ambiente('modao', [[14, 3, '#ffb36a', .9, 0, 9, 3]], [[7, 4, '#ffd08a', 3.2, -13, 2.5, -9], [8, 5, '#ff9e5e', 1.6, 9, 4, 9]], gradiente([0, '#4b4569'], [.4, '#e08a55'], [.5, '#ffd08a'], [.53, '#6b4327'], [1, '#3a2417']));
      cena.add(new THREE.HemisphereLight('#ffc79a', '#7a4a28', .4)); const d = new THREE.DirectionalLight('#ffb765', .95); d.position.set(-9, 4, -7); cena.add(d); const e = new THREE.DirectionalLight('#ffd9b8', .5); e.position.set(6, 4, 9); cena.add(e);
      const sol = new THREE.Mesh(new THREE.CircleGeometry(9, 48), new THREE.MeshBasicMaterial({ color: '#fff3cf', fog: false, toneMapped: false })); sol.position.set(-66, 11, -96); sol.lookAt(0, 3, 0); cena.add(sol);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: borrao('255,214,130', .5), toneMapped: false, fog: false, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.set(80, 80, 1); halo.position.copy(sol.position).multiplyScalar(1.15); cena.add(halo);
      for (const [dist, alt, cor, s] of [[112, 13, '#c9695a', 3], [88, 8, '#9b4b45', 9], [66, 4.5, '#6a3a34', 21]]) { // serras
        semente = s; const n = 90, pos = [], idx = []; for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, h = alt * (.45 + .3 * Math.sin(a * 7 + s) + .18 * Math.sin(a * 17 + s * 2) + .1 * sorte()) * (i === n ? 1 : 1); pos.push(Math.cos(a) * dist, -2, Math.sin(a) * dist, Math.cos(a) * dist, Math.max(.6, h), Math.sin(a) * dist); if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); cena.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cor, side: 2, fog: false, toneMapped: false }))); }
      const chao = imagem(1024, 1024, (g, w, h) => { // u = ao longo da estrada; v = largura de 40 m
        semente = 5; g.fillStyle = '#a5893f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = ['#8f7a35', '#b99b4c', '#7c7434', '#c9a957'][i % 4]; g.fillRect(sorte() * w, sorte() * h, 2 + sorte() * 3, 2 + sorte() * 5); }
        const m = h / 40, c = h / 2; g.fillStyle = '#a4552c'; g.fillRect(0, c - 3.6 * m, w, 7.2 * m); for (let i = 0; i < 5000; i++) { g.fillStyle = ['#b9673a', '#944a25', '#c67a4b', '#87401f'][i % 4]; g.fillRect(sorte() * w, c + (sorte() - .5) * 7.6 * m, 3 + sorte() * 9, 1 + sorte() * 2); }
        for (const z of [-.85, .85]) { g.fillStyle = 'rgba(210,140,92,.55)'; g.fillRect(0, c + (z - .3) * m, w, .6 * m); } });
      chao.wrapS = chao.wrapT = THREE.RepeatWrapping; chao.repeat.set(6, 1); const terra = chapa(240, 40, new THREE.MeshStandardMaterial({ map: chao, roughness: 1, envMapIntensity: .35 })); cena.add(terra);
      const longe = chapa(400, 400, new THREE.MeshStandardMaterial({ color: '#a5893f', roughness: 1, envMapIntensity: .35 })); longe.position.y = -.05; cena.add(longe);
      const corre = []; const pista = (o, x, z, vao) => { o.position.set(x, o.position.y, z); o.userData.vao = vao; corre.push(o); cena.add(o); };
      const pau = new THREE.MeshStandardMaterial({ color: '#5a3a24', roughness: 1 });
      for (const z of [-5.6, 5.6]) { for (let i = 0; i < 28; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.07, .085, 1.3, 7), pau); s.position.y = .6; s.rotation.z = (sorte() - .5) * .12; pista(s, -56 + i * 4, z, 112); } for (const y of [.45, .8, 1.12]) { const f = new THREE.Mesh(new THREE.BoxGeometry(112, .018, .018), pau); f.position.set(0, y, z); cena.add(f); } }
      const ipe = f => { const g = new THREE.Group(), t = new THREE.Mesh(new THREE.CylinderGeometry(.12, .24, 3.2, 8), pau); t.position.y = 1.5; g.add(t); const c = new THREE.MeshStandardMaterial({ color: f ? '#f2b705' : '#5f7031', roughness: .9, flatShading: true }); for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.75 + sorte() * .55, 1), c); b.position.set((sorte() - .5) * 2.9, 3.3 + sorte() * 1.6, (sorte() - .5) * 2.9); b.scale.y = .75; g.add(b); } return g; };
      for (let i = 0; i < 14; i++) { const t = ipe(i % 3 !== 1), k = .9 + sorte() * .9; t.scale.setScalar(k); pista(t, -70 + i * 10 + sorte() * 4, (i % 2 ? -1 : 1) * (9 + sorte() * 9) - (i % 2 ? 2 : 0), 140); }
      const boi = () => { const g = new THREE.Group(), c = new THREE.MeshStandardMaterial({ color: '#efe6d8', roughness: .9 }), e = (sx, sy, sz, x, y, z) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), c); m.scale.set(sx, sy, sz); m.position.set(x, y, z); g.add(m); }; e(.95, .4, .34, 0, 1.12, 0); e(.24, .2, .15, .52, 1.52, 0); e(.34, .24, .16, .92, 1.3, 0); e(.22, .13, .12, 1.22, 1.16, 0); e(.05, .05, .27, 1.12, 1.3, 0); for (const x of [-.52, .5]) for (const z of [-.18, .18]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.065, .05, .85, 7), c); l.position.set(x, .42, z); g.add(l); } return g; };
      for (let i = 0; i < 9; i++) { const b = boi(); b.rotation.y = sorte() * 6; pista(b, -60 + i * 13 + sorte() * 6, i % 3 ? -8 - sorte() * 6 : 8 + sorte() * 5, 120); }
      const g = carro({ ...p, farol: .9, lanterna: .8 }), s = sombra(g.userData.C, .8); cena.add(g, s);
      const nPo = 46, po = []; const tp = borrao('205,140,92', .5); for (let i = 0; i < nPo; i++) { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: tp, transparent: true, depthWrite: false, opacity: 0 })); q.userData = { t: i / nPo, z: (sorte() - .5) * 2.4, k: .6 + sorte() }; po.push(q); cena.add(q); }
      return { carro: g, orb: { a: .62, b: .09, d: 9.6, y: 1.0 }, gira: 0, fixo: true, anda(dt, v, tempo) {
        const dx = dt * v * .16; chao.offset.x = (chao.offset.x + dx / 40) % 1; for (const o of corre) { o.position.x -= dx; if (o.position.x < -o.userData.vao / 2) o.position.x += o.userData.vao; }
        g.position.y = v > 1 ? Math.sin(tempo * 13) * .008 + Math.sin(tempo * 7.3) * .012 : 0; g.rotation.x = v > 1 ? Math.sin(tempo * 5.1) * .006 : 0;
        for (const q of po) { const d2 = q.userData; if (v > 5) d2.t = (d2.t + dt * .55) % 1; q.position.set(-2.1 - d2.t * 9, .25 + d2.t * 1.5, d2.z * (.6 + d2.t * 1.6)); q.scale.setScalar((.8 + d2.t * 4) * d2.k); q.material.opacity = v > 5 ? Math.sin(d2.t * 3.14) * .6 * Math.min(1, v / 60) : 0; } } };
    },
    quebrada(p) {
      cena.background = gradiente([0, '#0c1038'], [.35, '#2a2470'], [.55, '#8a3f8f'], [.66, '#ff8a5c'], [1, '#1a1636']); cena.fog = new THREE.Fog('#4b2f6e', 30, 110);
      cena.environment = ambiente('quebrada' + p.neon, [[10, 1.2, '#dfe6ff', 5, 0, 9, 0]], [[8, 1.4, '#ff8a5c', 3.4, -12, 2, -8], [5, 3, p.neon, 1.6, 8, 1, 8], [6, 2, '#6f7cff', 2.4, 10, 5, -6]], gradiente([0, '#151a4d'], [.45, '#5b3a8c'], [.52, '#ff9a6a'], [.56, '#14122b'], [1, '#0a0918']));
      cena.add(new THREE.HemisphereLight('#8f8cff', '#2c1a3a', .3)); const d = new THREE.DirectionalLight('#ffd0a8', .42); d.position.set(5, 7, 6); cena.add(d);
      semente = 11; // o morro
      const jan = k => imagem(128, 128, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128); const c = ['#ffd27a', '#ffb347', '#fff2cf', '#8fd0ff'][k % 4]; for (const [x, y] of [[18, 26], [74, 26], [18, 78], [74, 78]]) if (sorte() > .38) { g.fillStyle = c; g.fillRect(x, y, 32, 26); g.fillStyle = '#000'; g.fillRect(x + 15, y, 3, 26); } });
      const mexe = new THREE.Group(); cena.add(mexe); const M = new THREE.Matrix4(), cores = ['#a4523a', '#b8654a', '#8c4636', '#c98562', '#5f7fae', '#d1a05a', '#7a9c84', '#9b5d80'];
      for (let k = 0; k < 6; k++) { const n = 110, m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: .95, emissive: '#fff', emissiveMap: jan(k), emissiveIntensity: 1.15, envMapIntensity: .22 }), n);
        for (let i = 0; i < n; i++) { const a = -2.75 + sorte() * 3.3, f = sorte(), dist = 24 + f * 42, x = Math.cos(a) * dist * 1.25, z = Math.sin(a) * dist, h = 2.6 + sorte() * 2.8, y = f * f * 16 + f * 5 * (1 + Math.sin(a * 3)) - .5; M.makeRotationY((sorte() - .5) * .9); M.scale(V(2.6 + sorte() * 2.2, h, 2.6 + sorte() * 2)); M.setPosition(x, y + h / 2 - 1, z); m.setMatrixAt(i, M); m.setColorAt(i, new THREE.Color(cores[Math.floor(sorte() * cores.length)])); } m.frustumCulled = false; mexe.add(m); }
      const pts = []; for (let i = 0; i < 420; i++) { const a = -2.8 + sorte() * 3.4, f = sorte(), dist = 23 + f * 44; pts.push(Math.cos(a) * dist * 1.25, f * f * 17 + f * 5 * (1 + Math.sin(a * 3)) + 2 + sorte() * 2.5, Math.sin(a) * dist + 1); }
      const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); mexe.add(new THREE.Points(gp, new THREE.PointsMaterial({ map: borrao('255,220,150', 1), size: 1.1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
      const g = carro({ ...p, farol: 2.2, lanterna: 1.6 }), C = g.userData.C; if (p.corpo === 'hatch') { g.userData.casca.position.y = -.055; }
      const ud = g.userData; g.userData = {}; const espelho = g.clone(); g.userData = ud; espelho.scale.y = -1; cena.add(g, espelho);
      const asf = imagem(1024, 1024, (c, w, h) => { c.fillStyle = '#1b1a2b'; c.fillRect(0, 0, w, h); for (let i = 0; i < 15000; i++) { c.fillStyle = ['#232238', '#141322', '#2b2943'][i % 3]; c.fillRect(sorte() * w, sorte() * h, 2, 2); } c.fillStyle = '#d9c34a'; c.fillRect(0, h * .5 + 128, w * .55, 7); }); asf.wrapS = asf.wrapT = THREE.RepeatWrapping; asf.repeat.set(16, 16);
      const rua = chapa(160, 160, new THREE.MeshStandardMaterial({ map: asf, roughness: .5, metalness: .2, transparent: true, opacity: .84, envMapIntensity: .5 })); rua.renderOrder = 1; cena.add(rua);
      const led = new THREE.MeshBasicMaterial({ map: borrao('255,255,255', 1), color: p.neon, toneMapped: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); const brilho = chapa(C.meia * 2 + 2.4, C.W * 2 + 2.8, led); brilho.position.y = .02; brilho.renderOrder = 3; cena.add(brilho);
      const s = sombra(C, .5); s.position.y = .006; s.children.forEach(x => x.renderOrder = 2); cena.add(s); const lz = new THREE.PointLight(p.neon, .5, 4); lz.position.set(0, .05, 1.9); cena.add(lz);
      return { carro: g, espelho, orb: { a: .8, b: .1, d: 6.4, y: .62 }, gira: .06, limite: [.15, 2.6], anda(dt, v, t, n) { asf.offset.x = (asf.offset.x + dt * v * .016) % 1; mexe.rotation.y = Math.sin(t * .02) * .05; const f = .75 + n.grave * 1.1; led.opacity = Math.min(1, f); lz.intensity = .4 + n.grave * 2; g.position.y = n.grave * .018; } };
    },
    paredao(p) {
      const c = new THREE.Color(p.cor), escuro = '#' + c.clone().multiplyScalar(.34).getHexString();
      cena.background = gradiente([0, '#2a0d09'], [.6, escuro], [1, '#120605']); cena.environment = ambiente('paredao', [[12, 1.5, '#fff', 5, 0, 8, 5]], [[3, 6, '#ffd9b0', 4, -9, 3, 7], [3, 6, '#ffe9d0', 4, 9, 3, 7]], gradiente([0, '#4a3a34'], [.5, '#7a5a4c'], [.55, '#241512'], [1, '#120a08']));
      cena.add(new THREE.HemisphereLight('#fff', '#5a2a1c', .25)); const d = new THREE.DirectionalLight('#fff1dd', .5); d.position.set(-3, 6, 8); cena.add(d);
      const laca = new THREE.MeshPhysicalMaterial({ color: p.cor, roughness: .38, clearcoat: .7, clearcoatRoughness: .15, envMapIntensity: .9 }), borda = new THREE.MeshStandardMaterial({ color: '#0e0e10', roughness: .6 }), cone = new THREE.MeshStandardMaterial({ color: '#1b1c1f', roughness: .62, side: 2 }), surr = new THREE.MeshStandardMaterial({ color: '#26272b', roughness: .42, side: 2 }), aro = new THREE.MeshStandardMaterial({ color: '#c9ced4', metalness: 1, roughness: .24, side: 2 }), tampa = new THREE.MeshPhysicalMaterial({ color: p.neon, roughness: .3, clearcoat: 1 });
      const parede = new THREE.Group(); cena.add(parede); const cones = [];
      const lathe = (pts, m, s = 64) => { const x = new THREE.Mesh(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), s), m); x.rotation.x = Math.PI / 2; return x; };
      const falante = (r, x, y, faixa, curso) => { const g = new THREE.Group(); g.position.set(x, y, .02); g.add(lathe([[r * .9, .05], [r * .96, .075], [r * 1.05, .06], [r * 1.07, 0]], aro)); for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(r * .028, r * .028, .02, 6), borda), a = i / 8 * 6.283 + .2; b.rotation.x = Math.PI / 2; b.position.set(Math.cos(a) * r, Math.sin(a) * r, .078); g.add(b); }
        const mv = new THREE.Group(); mv.add(lathe([[r * .72, .02], [r * .76, .075], [r * .82, .095], [r * .87, .075], [r * .91, .03]], surr), lathe([[r * .22, -r * .34], [r * .4, -r * .22], [r * .6, -r * .07], [r * .74, .03]], cone)); const t = new THREE.Mesh(new THREE.SphereGeometry(r * .3, 32, 14, 0, 6.2832, 0, 1.1), tampa); t.rotation.x = Math.PI / 2; t.position.z = -r * .44; mv.add(t); g.add(mv);
        const led = new THREE.Mesh(new THREE.TorusGeometry(r * 1.115, .014, 8, 72), new THREE.MeshBasicMaterial({ color: p.neon })); led.position.z = .012; g.add(led); parede.add(g); cones.push({ mv, led: led.material, faixa, curso, cor: new THREE.Color(p.neon) }); };
      const cx = (x, y, w, h, furos = []) => { const s = new THREE.Shape(); s.moveTo(-w / 2 + .05, -h / 2); s.lineTo(w / 2 - .05, -h / 2); s.lineTo(w / 2, -h / 2 + .05); s.lineTo(w / 2, h / 2 - .05); s.lineTo(w / 2 - .05, h / 2); s.lineTo(-w / 2 + .05, h / 2); s.lineTo(-w / 2, h / 2 - .05); s.lineTo(-w / 2, -h / 2 + .05); for (const [fx, a, b = a] of furos) { const o = new THREE.Path(); o.absellipse(fx, 0, a, b, 0, Math.PI * 2); s.holes.push(o); } const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 3, curveSegments: 48 }), laca); m.position.set(x, y, -1.02); parede.add(m); };
      const fundo = new THREE.Mesh(new THREE.BoxGeometry(14.2, 5, .9), borda); fundo.position.set(0, 2.2, -.98); parede.add(fundo);
      for (const x of [-5.4, -3.24, -1.08, 1.08, 3.24, 5.4]) { cx(x, 1.05, 2.08, 2.06, [[0, .86]]); falante(.86, x, 1.05, 'grave', .17); }
      for (const x of [-5.4, -3.24, 3.24, 5.4]) { cx(x, 2.75, 2.08, 1.24, [[-.5, .43], [.5, .43]]); falante(.43, x - .5, 2.75, 'medio', .05); falante(.43, x + .5, 2.75, 'medio', .05); }
      for (const x of [-1.08, 1.08]) { cx(x, 2.75, 2.08, 1.24, [[0, .82, .43]]); // cornetas
        const s = new THREE.Shape(); const e = (o, a, b) => { o.moveTo(a, 0); o.absellipse(0, 0, a, b, 0, Math.PI * 2); return o; }; e(s, .88, .48); s.holes.push(e(new THREE.Path(), .76, .38)); const f = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelSize: .012, bevelThickness: .012 }), aro); f.position.set(x, 2.75, .02); parede.add(f);
        const n = lathe([[.1, -.62], [.14, -.45], [.26, -.25], [.5, -.05], [.76, .04]], new THREE.MeshStandardMaterial({ color: '#33353a', metalness: .5, roughness: .4, side: 2 })); n.scale.z = .5; const k = new THREE.Group(); k.add(n); k.position.set(x, 2.75, .03); parede.add(k); }
      for (let i = 0; i < 12; i++) { const x = -5.94 + i * 1.08; cx(x, 3.68, 1.02, .52, [[0, .19]]); const g = new THREE.Group(); g.position.set(x, 3.68, .01); g.add(lathe([[.03, .02], [.09, -.05], [.17, .03], [.2, .035], [.215, 0]], aro, 40)); const t = new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 12), aro); t.scale.z = 2; g.add(t); parede.add(g); }
      const palco = chapa(40, 16, new THREE.MeshStandardMaterial({ color: escuro, roughness: .35, metalness: .2 })); palco.position.set(0, -.02, 6); cena.add(palco);
      return { parede: true, orb: { a: Math.PI / 2, b: .02, d: 9.4, y: 2.0 }, gira: 0, limite: [.9, 2.2], anda(dt, v, t, n) { for (const k of cones) { const q = n[k.faixa]; k.mv.position.z = k.faixa === 'grave' ? q * k.curso * (1 + .35 * Math.sin(t * 95)) : q * k.curso * Math.sin(t * 60); k.led.color.copy(k.cor).multiplyScalar(.35 + q * 1.5); } parede.position.set(n.grave * .012 * Math.sin(t * 71), n.grave * .012 * Math.sin(t * 83), 0); } };
    }
  };

  function limpar() { if (!cena) return; cena.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) for (const m of [].concat(o.material)) { for (const k of ['map', 'emissiveMap']) if (m[k]) m[k].dispose(); m.dispose(); } }); if (cena.background && cena.background.dispose) cena.background.dispose(); }
  function camera() {
    if (!vivo) return; const o = vivo.orb, asp = W / H, longe = Math.max(1, (vivo.parede ? 1.0 : 1.35) / asp), d = orb.d * longe, y = o.y;
    cam.position.set(Math.cos(orb.a) * Math.cos(orb.b) * d, Math.max(.25, y + Math.sin(orb.b) * d), Math.sin(orb.a) * Math.cos(orb.b) * d); cam.lookAt(0, y, 0);
    cam.setViewOffset(W, H, -desl[0] * W, -desl[1] * H, W, H);
  }
  return {
    CORPOS,
    iniciar(canvas) {
      R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
      cam = new THREE.PerspectiveCamera(34, 1, .1, 400);
      let pega = null; canvas.addEventListener('pointerdown', e => { pega = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); orb.alvoA = orb.alvoB = orb.alvoD = null; orb.solta = 6; });
      canvas.addEventListener('pointermove', e => { if (!pega) return; orb.a += (e.clientX - pega[0]) * .007; orb.b = Math.min(1.1, Math.max(-.02, orb.b + (e.clientY - pega[1]) * .005)); if (vivo.limite) orb.a = Math.min(vivo.limite[1], Math.max(vivo.limite[0], orb.a)); pega = [e.clientX, e.clientY]; orb.solta = 6; sujo = true; });
      for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => pega = null);
      canvas.addEventListener('wheel', e => { e.preventDefault(); const d = vivo.orb.d; orb.d = Math.min(d * 1.5, Math.max(d * .55, orb.d * (1 + e.deltaY * .0008))); orb.alvoD = null; sujo = true; }, { passive: false });
    },
    abrir(id, p) { limpar(); tema = id; cena = new THREE.Scene(); vivo = CENAS[id](p); Object.assign(orb, { a: vivo.orb.a, b: vivo.orb.b, d: vivo.orb.d, alvoA: null, alvoB: null, alvoD: null, solta: 0 }); sujo = true; },
    tamanho(w, h) { if (!w || !h) return; W = w; H = h; R.setPixelRatio(leve ? 1 : Math.min(1.75, devicePixelRatio || 1)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); sujo = true; },
    leve(v) { leve = v; if (W) this.tamanho(W, H); }, desloca(x, y) { desl = [x, y]; sujo = true; },
    raiox(v) { if (vivo && vivo.carro) { vivo.carro.userData.raiox(v); sujo = true; } },
    pintaPecas(mapa) { if (vivo && vivo.carro) for (const [id, cor] of Object.entries(mapa)) { const q = vivo.carro.userData.pecas[id]; if (q && q.mat) q.mat.color.set(cor); } sujo = true; },
    olhar(id) { const q = vivo.carro && vivo.carro.userData.pecas[id]; if (!q) return; let a = Math.atan2(q.pos.z * 1.6 + .5, q.pos.x * .8); orb.alvoA = a; orb.alvoB = .3; orb.alvoD = vivo.orb.d * .8; orb.solta = 9; },
    ponto(id) { const q = vivo.carro && vivo.carro.userData.pecas[id]; if (!q) return null; const v = q.pos.clone().project(cam); return [(v.x * .5 + .5) * W, (-v.y * .5 + .5) * H]; },
    quadro(dt, vel, tempo, nivel, movimento) {
      if (!vivo) return false; const ativo = movimento || vel > .5 || nivel.grave > .01 || orb.alvoA !== null || sujo; if (!ativo) return false;
      if (orb.alvoA !== null) { const k = movimento ? 1 - Math.exp(-dt * 4) : 1; orb.a += (orb.alvoA - orb.a) * k; orb.b += (orb.alvoB - orb.b) * k; orb.d += (orb.alvoD - orb.d) * k; if (Math.abs(orb.alvoA - orb.a) < .002) orb.alvoA = null; }
      orb.solta = Math.max(0, (orb.solta || 0) - dt); if (movimento && vivo.gira && !orb.solta) { orb.a += dt * vivo.gira * (orb.vai || 1); if (vivo.limite) { if (orb.a > vivo.limite[1] - .4) orb.vai = -1; if (orb.a < vivo.limite[0] + .25) orb.vai = 1; } }
      vivo.anda(dt, vel, tempo, nivel); if (vivo.carro) for (const G of [vivo.carro, vivo.espelho]) if (G) G.traverse(o => { if (o.userData.s) o.rotation.z -= dt * vel * .28 * o.userData.s; });
      camera(); R.render(cena, cam); sujo = false; return true;
    },
    suja() { sujo = true; }
  };
})();
