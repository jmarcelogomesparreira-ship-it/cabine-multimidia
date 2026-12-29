/* Cabine: som. As batidas são geradas aqui mesmo (nenhuma música de terceiros).
   Também toca um arquivo do cliente e mede grave, médio e agudo de verdade. */
const Som = (() => {
  let ctx, entrada, fGrave, fMedio, fAgudo, volume, medidor, faixas, ruido, relogio, passo = 0, prox = 0, estilo = 'garagem', arquivo = null, nomeArq = '';
  const nivel = { grave: 0, medio: 0, agudo: 0, forca: 0 }; // forca = grave médio, que puxa a bateria
  const ajuste = { volume: .7, grave: 4, medio: 0, agudo: 2 };
  const BPM = { neon: 108, garagem: 92, modao: 104, quebrada: 130, paredao: 132 };
  const NOME = { neon: 'Pulso neon', garagem: 'Batida de estúdio', modao: 'Viola de teste', quebrada: 'Batidão de teste', paredao: 'Grave de teste' };
  const nota = n => 440 * 2 ** ((n - 69) / 12);

  function iniciar() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const filtro = (tipo, f) => { const b = ctx.createBiquadFilter(); b.type = tipo; b.frequency.value = f; return b; };
    entrada = ctx.createGain(); entrada.gain.value = .55;
    fGrave = filtro('lowshelf', 140); fMedio = filtro('peaking', 1100); fMedio.Q.value = .8; fAgudo = filtro('highshelf', 4200);
    volume = ctx.createGain(); medidor = ctx.createAnalyser(); medidor.fftSize = 2048; medidor.smoothingTimeConstant = .5;
    const limite = ctx.createDynamicsCompressor(); limite.threshold.value = -8; limite.ratio.value = 14;
    entrada.connect(fGrave).connect(fMedio).connect(fAgudo).connect(volume).connect(medidor);
    medidor.connect(limite).connect(ctx.destination);
    faixas = new Uint8Array(medidor.frequencyBinCount);
    ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    aplicar();
  }
  function aplicar() {
    if (!ctx) return;
    const t = ctx.currentTime;
    volume.gain.setTargetAtTime(ajuste.volume ** 1.6, t, .03);
    fGrave.gain.setTargetAtTime(ajuste.grave, t, .03); fMedio.gain.setTargetAtTime(ajuste.medio, t, .03); fAgudo.gain.setTargetAtTime(ajuste.agudo, t, .03);
  }
  const env = (t, pico, dur) => { const g = ctx.createGain(); g.gain.setValueAtTime(pico, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); g.connect(entrada); return g; };
  function bumbo(t, f0 = 150, f1 = 45, dur = .35, v = 1) {
    const o = ctx.createOscillator(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * .4);
    o.connect(env(t, v, dur)); o.start(t); o.stop(t + dur);
  }
  function chiado(t, freq, dur, v, tipo = 'highpass') {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = ruido; f.type = tipo; f.frequency.value = freq;
    s.connect(f).connect(env(t, v, dur)); s.start(t, Math.random() * .5); s.stop(t + dur);
  }
  function tom(t, n, dur, v, tipo = 'triangle', corte = 2400) {
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(); o.type = tipo; o.frequency.value = nota(n); f.type = 'lowpass';
    f.frequency.setValueAtTime(corte, t); f.frequency.exponentialRampToValueAtTime(Math.max(120, corte * .25), t + dur);
    o.connect(f).connect(env(t, v, dur)); o.start(t); o.stop(t + dur);
  }
  const TOCA = {
    neon(p, t, b) {
      const r = [45, 41, 48, 43][b % 4]; if (p % 4 === 0) bumbo(t, 150, 46, .3, .95); if (p % 8 === 4) chiado(t, 1700, .2, .4, 'bandpass'); if (p % 4 === 2) chiado(t, 9000, .05, .16);
      if (p % 2 === 0) tom(t, r - 12 + (p % 8 === 6 ? 12 : 0), .2, .42, 'sawtooth', 700); const a = [0, 7, 12, 15, 19, 15, 12, 7][p >> 1]; tom(t, r + 24 + a, .22, .09, 'square', 2600);
    },
    garagem(p, t, b) {
      if (p % 8 === 0) bumbo(t); if (p % 8 === 4) chiado(t, 1800, .16, .35, 'bandpass'); if (p % 2 === 0) chiado(t, 8000, .04, .12);
      const ac = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 65]][b % 4];
      if (p === 0) ac.forEach(n => tom(t, n, 1.6, .13, 'sawtooth', 1200)); if (p % 4 === 2) tom(t, ac[0] - 24, .3, .5, 'sine');
    },
    modao(p, t, b) {
      const ac = [[43, 55, 59, 62, 67], [48, 55, 60, 64, 67], [50, 57, 62, 66, 69], [43, 55, 59, 62, 67]][b % 4];
      if (p % 8 === 0) tom(t, ac[0], .5, .6, 'triangle', 900); if (p % 8 === 4) tom(t, ac[0] + 7, .4, .45, 'triangle', 900);
      if ([2, 6, 7, 10, 14, 15].includes(p)) ac.slice(1).forEach((n, i) => tom(t + i * .012, n, .35, .13, 'sawtooth', 3400));
      const mel = [71, 0, 74, 0, 76, 74, 71, 0, 69, 0, 71, 0, 67, 0, 0, 0][p]; if (mel && b % 2) { tom(t, mel, .4, .2, 'sawtooth', 4200); tom(t, mel + 4, .4, .13, 'sawtooth', 4200); }
      if (p % 4 === 2) chiado(t, 7000, .05, .1);
    },
    quebrada(p, t, b) {
      if ([0, 3, 6, 10, 12].includes(p)) bumbo(t, 190, 48, .3, .95);
      if ([3, 7, 11, 14].includes(p)) chiado(t, 1500, .09, .5, 'bandpass'); if ([4, 12].includes(p)) tom(t, 62, .1, .35, 'square', 1800);
      const m = [69, 0, 0, 72, 0, 0, 69, 0, 76, 0, 74, 0, 72, 0, 0, 0][p]; if (m && b % 4 !== 3) tom(t, m, .14, .16, 'square', 3000);
      if (p === 0) tom(t, 33, .5, .55, 'sine');
    },
    paredao(p, t, b) {
      if (p % 4 === 0) bumbo(t, 170, 42, .42, 1.1);
      if (p % 4 === 2) tom(t, [31, 31, 34, 29][b % 4], .28, .85, 'sawtooth', 380);
      if (p % 4 === 3) tom(t, [31, 31, 34, 29][b % 4], .14, .6, 'sawtooth', 520);
      if (p % 8 === 4) chiado(t, 1600, .14, .5, 'bandpass'); if (p % 4 === 2) chiado(t, 9000, .07, .28);
      const l = [67, 0, 70, 0, 0, 74, 0, 70, 0, 67, 0, 65, 0, 62, 0, 0][p]; if (l && b % 2) tom(t, l, .16, .17, 'square', 3600);
    }
  };
  function agenda() {
    while (prox < ctx.currentTime + .14) { TOCA[estilo](passo % 16, prox, Math.floor(passo / 16)); prox += 15 / BPM[estilo]; passo++; }
  }
  const api = {
    nivel, ajuste, aplicar, tocando: false,
    get nome() { return arquivo ? nomeArq : NOME[estilo]; },
    estilo(e) { estilo = e; passo = 0; },
    async tocar() {
      iniciar(); await ctx.resume();
      if (arquivo) await arquivo.play(); else { prox = ctx.currentTime + .05; passo = 0; clearInterval(relogio); relogio = setInterval(agenda, 40); }
      api.tocando = true;
    },
    parar() { clearInterval(relogio); if (arquivo) arquivo.pause(); api.tocando = false; },
    async carregar(f) {
      iniciar(); api.parar();
      if (arquivo) { URL.revokeObjectURL(arquivo.src); arquivo.no.disconnect(); }
      arquivo = new Audio(URL.createObjectURL(f)); arquivo.loop = true; nomeArq = f.name.replace(/\.[^.]+$/, '');
      arquivo.no = ctx.createMediaElementSource(arquivo); arquivo.no.connect(entrada);
      await api.tocar();
    },
    largarArquivo() { if (!arquivo) return; api.parar(); URL.revokeObjectURL(arquivo.src); arquivo.no.disconnect(); arquivo = null; },
    medir() {
      if (!ctx || !api.tocando) { for (const k in nivel) nivel[k] *= .86; return nivel; }
      medidor.getByteFrequencyData(faixas);
      const hz = ctx.sampleRate / medidor.fftSize;
      const media = (a, b) => { let s = 0, n = 0; for (let i = Math.max(1, Math.floor(a / hz)); i <= b / hz; i++) { s += faixas[i]; n++; } return s / n / 255; };
      const v = [media(30, 130), media(300, 2200), media(3500, 11000)];
      const g = Math.max(0, v[0] - .35) / .65; nivel.forca += (g - nivel.forca) * .06; nivel.grave += (Math.min(1, g * .3 + Math.max(0, g - nivel.forca * .92) * 3.2) - nivel.grave) * .7; nivel.medio += (v[1] - nivel.medio) * .5; nivel.agudo += (v[2] * 1.3 - nivel.agudo) * .5;
      return nivel;
    },
    barras(n) {
      if (!ctx || !api.tocando) return new Array(n).fill(0);
      const hz = ctx.sampleRate / medidor.fftSize;
      return Array.from({ length: n }, (_, i) => { const f = 35 * (12000 / 35) ** (i / (n - 1)); return faixas[Math.min(faixas.length - 1, Math.round(f / hz))] / 255; });
    }
  };
  return api;
})();
