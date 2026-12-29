/* Cabine: telas, avisos e simulação. */
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { num, reais } = Dados;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const I = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ICO = {
    inicio: I('<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4v-5H9v5H5a1 1 0 0 1-1-1z"/>'),
    manutencao: I('<path d="M14.5 6.5a4 4 0 0 0-5.3 5.1L4 16.8 7.2 20l5.2-5.2a4 4 0 0 0 5.1-5.3l-2.6 2.6-2.4-.6-.6-2.4z"/>'),
    combustivel: I('<path d="M5 20V5.5A1.5 1.5 0 0 1 6.500 4h6A1.500 1.500 0 0 1 14 5.500V20M3.500 20h12M7.500 7.500h4v3.500h-4zM14 12h2a1.500 1.500 0 0 1 1.500 1.500V16a1.500 1.500 0 0 0 3 0V9l-3-3"/>'),
    avisos: I('<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4"/>'),
    visual: I('<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h7M15 17h5"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="13" cy="17" r="2"/>'),
    tocar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4.500v15l12.500-7.500z"/></svg>',
    parar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.500 5h4v14h-4zM13.500 5h4v14h-4z"/></svg>'
  };
  const TEMAS = {
    neon: { nome: 'Neon', cores: { ok: '#2dffa8', perto: '#ffb300', vencido: '#ff2f4e' }, desl: [0, 0], deslP: [0, 0],
      fala: { perto: a => `${a.nome}. ${a.texto}.`, vencido: a => `${a.nome} fora do prazo. Troca recomendada.`, tanque: k => `Autonomia de ${k} quilômetros.`, porta: 'Porta do motorista aberta.', quente: 'Temperatura do motor acima do limite.', bateria: 'Tensão da bateria baixa.' } },
    garagem: { nome: 'Garagem 3D', cores: { ok: '#1f8a5b', perto: '#f5a300', vencido: '#e02b20' }, desl: [-.12, -.02], deslQ: [.04, .16], deslP: [0, -.2],
      fala: { perto: a => `Atenção. ${a.nome}: ${a.texto.toLowerCase()}.`, vencido: a => `${a.nome} passou do prazo. Agende a troca.`, tanque: k => `Combustível para cerca de ${k} quilômetros.`, porta: 'Porta do motorista aberta.', quente: 'Temperatura do motor alta. Pare em local seguro.', bateria: 'Bateria baixa.' } },
    modao: { nome: 'Modão', cores: { ok: '#7f8f3a', perto: '#e89a1c', vencido: '#c5301c' }, desl: [0, -.14], deslP: [0, -.24],
      fala: { perto: a => `Ô patrão, ${a.nome.toLowerCase()} tá chegando a hora. ${a.texto}.`, vencido: a => `Ô patrão, ${a.nome.toLowerCase()} já passou da hora, sô. Vamo encostar no mecânico.`, tanque: k => `Ô patrão, o tanque só dá mais uns ${k} quilômetros. Melhor achar um posto.`, porta: 'Ô patrão, a porteira tá aberta.', quente: 'O motor tá fervendo que nem chaleira. Encosta aí.', bateria: 'A bateria tá fraquinha, patrão.' } },
    quebrada: { nome: 'Quebrada', cores: { ok: '#c8ff1f', perto: '#ffb020', vencido: '#ff4d6d' }, desl: [.13, .0], deslQ: [.03, .06], deslP: [0, -.12],
      fala: { perto: a => `Aí chefe, fica ligado: ${a.nome.toLowerCase()}, ${a.texto.toLowerCase()}.`, vencido: a => `Aí chefe, ${a.nome.toLowerCase()} já era, tem que trocar. Não vacila.`, tanque: k => `Aí chefe, só tem ${k} quilômetros no tanque. Cola no posto.`, porta: 'Chefe, a porta tá aberta, tio.', quente: 'O motor tá pegando fogo, chefe. Encosta a nave.', bateria: 'A bateria tá pedindo arrego, chefe.' } },
    paredao: { nome: 'Paredão', cores: { ok: '#ffd400', perto: '#ff9d00', vencido: '#ffffff' }, desl: [0, -.13], deslP: [0, -.2],
      fala: { perto: a => `Se liga: ${a.nome.toLowerCase()}, ${a.texto.toLowerCase()}.`, vencido: a => `${a.nome} venceu. Troca antes do próximo encontro de som.`, tanque: k => `Só tem gasolina para ${k} quilômetros.`, porta: 'A tampa está aberta.', quente: 'O motor está quente demais. Baixa o som e encosta.', bateria: 'O som está puxando demais. A bateria caiu, baixa o grave.' } }
  };
  const pref = (() => { try { return JSON.parse(localStorage.getItem('cabine-pref')) || {}; } catch { return {}; } })();
  const guardaPref = () => { try { localStorage.setItem('cabine-pref', JSON.stringify(pref)); } catch { /* bloqueado */ } };
  let tema = TEMAS[(location.hash || '').slice(1)] ? location.hash.slice(1) : 'neon';
  if (pref.movimento === undefined) pref.movimento = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (pref.falar === undefined) pref.falar = true;
  let p = Dados.perfil(tema), C, M, foco = null, raiox = false, aba = 'inicio', vel = 0, temp = 88, volt = 14.1, rodando = false, portaAberta = false, quente = false, editando = null;
  let ditos = new Set(), filaAviso = [], avisoAte = 0, semTanque = false;
  const cena = () => tema === 'neon' ? Traco : Cena, temPinos = () => tema === 'garagem' || tema === 'neon';
  const refaz = () => { C = Dados.combustivel(p); M = Dados.manutencao(p); };

  /* ---------- Avisos ---------- */
  function listaAvisos() {
    const f = TEMAS[tema].fala, l = [];
    if (quente && temp > 104) l.push({ id: 'quente', st: 'vencido', t: 'Motor esquentando', d: `${num(temp)} °C no painel`, voz: f.quente });
    if (portaAberta) l.push({ id: 'porta', st: 'vencido', t: tema === 'modao' ? 'Porteira aberta' : 'Porta aberta', d: 'Porta do motorista', voz: f.porta });
    if (volt < 12) l.push({ id: 'bateria', st: 'vencido', t: 'Bateria caindo', d: `${num(volt, 1)} V com o som ligado`, voz: f.bateria });
    if (C.autonomia < 80) l.push({ id: 'tanque', st: C.autonomia < 30 ? 'vencido' : 'perto', t: 'Tanque na reserva', d: `Dá para uns ${num(C.autonomia)} km`, voz: f.tanque(num(C.autonomia)) });
    for (const m of M) if (m.st !== 'ok') l.push({ id: m.id + m.st, st: m.st, t: m.nome, d: m.texto, voz: f[m.st](m), item: m.id });
    return l;
  }
  function falar(t) {
    if (!pref.falar || !('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(t); u.lang = 'pt-BR'; u.rate = 1.03; const v = speechSynthesis.getVoices().find(x => /pt.BR/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  function vigia(mudo) {
    for (const a of listaAvisos()) if (!ditos.has(a.id)) { ditos.add(a.id); if (!mudo) filaAviso.push(a); }
    if (!portaAberta) ditos.delete('porta'); if (!quente) ditos.delete('quente'); if (volt > 12.8) ditos.delete('bateria'); if (C.autonomia > 100) ditos.delete('tanque');
  }
  function mostraAviso(agora) {
    const el = $('#aviso'); if (agora > avisoAte && !el.hidden) el.hidden = true;
    if (el.hidden && filaAviso.length) { const a = filaAviso.shift(); el.dataset.st = a.st; el.innerHTML = `<i></i><div><b>${esc(a.t)}</b><span>${esc(a.voz)}</span></div>`; el.hidden = false; avisoAte = agora + (a.mudo ? 1300 : 5500); if (!a.mudo) falar(a.voz); }
  }

  /* ---------- Peças de tela ---------- */
  const barra = (uso, st) => `<div class="barra" data-st="${st}"><i style="width:${Math.min(100, Math.max(2, uso * 100))}%"></i></div>`;
  const player = () => `<button class="tocar" data-som aria-label="${Som.tocando ? 'Pausar' : 'Tocar'}">${Som.tocando ? ICO.parar : ICO.tocar}</button>`;
  const relogio = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const v = (k, t = 'span', c = '') => `<${t} data-v="${k}"${c && ` class="${c}"`}></${t}>`;
  const urgente = () => M.find(m => m.id === foco) || M[0];

  function mostrador(k, max, rotulo, un, passo, vermelho) { // relógio analógico
    let s = ''; const g0 = -120, g = x => (g0 + x / max * 240) * Math.PI / 180, P = (a, r) => `${(100 + Math.sin(a) * r).toFixed(1)} ${(100 - Math.cos(a) * r).toFixed(1)}`;
    for (let x = 0; x <= max + .001; x += passo / 2) { const a = g(x), gr = Math.abs(x / passo - Math.round(x / passo)) < .01; s += `<path d="M${P(a, 82)}L${P(a, gr ? 70 : 76)}" stroke="#3b2414" stroke-width="${gr ? 3 : 1.5}"/>`; if (gr) { const [tx, ty] = P(a, 57).split(' '); s += `<text x="${tx}" y="${+ty + 5}" text-anchor="middle" font-size="14">${k === 'tanque' ? ['V', '½', 'C'][Math.round(x / passo)] : Math.round(x)}</text>`; } }
    const za = g(vermelho[0]), zb = g(vermelho[1]);
    return `<figure class="relogio"><svg viewBox="0 0 200 200" role="img" aria-label="${rotulo}"><defs><radialGradient id="cr${k}"><stop offset=".6" stop-color="#f6e8c6"/><stop offset="1" stop-color="#d9bd86"/></radialGradient><linearGradient id="ar${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8dc9a"/><stop offset=".5" stop-color="#a8712a"/><stop offset="1" stop-color="#5e3a12"/></linearGradient></defs>
      <circle cx="100" cy="100" r="98" fill="url(#ar${k})"/><circle cx="100" cy="100" r="88" fill="#2b190d"/><circle cx="100" cy="100" r="86" fill="url(#cr${k})"/>
      <path d="M${P(za, 79)}A79 79 0 0 1 ${P(zb, 79)}" stroke="#c5301c" stroke-width="7" fill="none"/>${s}
      <text class="n" x="100" y="146" text-anchor="middle" font-size="25" data-v="${k}N"></text><text x="100" y="163" text-anchor="middle" font-size="12">${un}</text>
      <g class="ponteiro" data-giro="${k}" data-max="${max}"><path d="M96 112 98.500 32h3L104 112z" fill="#a3230f"/></g><circle cx="100" cy="100" r="10" fill="url(#ar${k})"/></svg><figcaption>${rotulo}</figcaption></figure>`;
  }

  const CASAS = {
    neon() {
      const m = urgente(), seg = 24;
      return `<h1 class="nome">${esc(p.nome)}</h1>
      <div class="veloz"><b data-v="vel"></b><span>km/h</span><small>${v('temp')} °C no motor, ${v('km')} km rodados</small></div>
      <div class="nota" data-st="${m.st}"><h2>${esc(m.nome)}</h2><p><b>${num(m.n)}</b><span>${m.un} ${m.st === 'vencido' ? 'além do prazo' : 'para trocar'}</span></p><small>${m.ritmo}</small><button data-troca="${esc(m.id)}">Troquei agora</button></div>
      <div class="linha-tanque"><div class="celulas" role="img" aria-label="Tanque com ${Math.round(C.pct * 100)}%">${Array.from({ length: seg }, (_, i) => `<i class="${i < Math.round(C.pct * seg) ? 'on' : ''}"></i>`).join('')}</div>
        <dl><div><dt>Ainda dá para</dt><dd>${v('autonomia')} km</dd></div><div><dt>Pagou no último</dt><dd>${C.ult ? reais(C.ult.valor) : '-'}</dd></div><div><dt>Rodou com ele</dt><dd>${v('rodou')} km</dd></div><div><dt>Média</dt><dd>${num(C.kmL, 1)} km/l</dd></div></dl>
        <div class="toque">${player()}<div><span data-v="musica"></span><div class="visor" data-barras="20"></div></div><button class="fio" data-arquivo>Minha música</button></div></div>`;
    },
    garagem() {
      const m = urgente();
      return `<div class="topo"><h1>${esc(p.nome)}</h1><p>${v('km')} km rodados</p></div>
      <div class="ficha" data-st="${m.st}"><h2>${esc(m.nome)}</h2><p class="grande"><small>${m.n ? m.verbo : 'Vence'}</small><b data-v="fichaN">${num(m.n)}</b><span>${m.un}</span></p>${barra(m.uso, m.st)}
        <dl><div><dt>Última troca</dt><dd>${Dados.dataBR(m.ultData)}, com ${num(m.ultKm)} km</dd></div><div><dt>Trocar a cada</dt><dd>${m.cada}</dd></div><div><dt>Previsão</dt><dd>${m.ritmo}</dd></div></dl>
        <div class="botoes"><button class="forte" data-troca="${esc(m.id)}">Troquei agora</button><button data-raiox aria-pressed="${raiox}">Raio-X</button></div></div>
      <div class="faixa"><div><span>Último abastecimento</span><b>${C.ult ? reais(C.ult.valor) : 'Sem registro'}</b><small>${C.ult ? num(C.ult.litros, 1) + ' litros' : ''}</small></div><div><span>Rodou com ele</span><b>${v('rodou')} km</b><small>gastou ${v('gasto')}</small></div><div><span>Média</span><b>${num(C.kmL, 1)} km/l</b><small>${reais(C.porKm)} por km</small></div><div><span>Ainda dá para</span><b>${v('autonomia')} km</b><small>${v('litros')} litros no tanque</small></div></div>`;
    },
    modao() {
      const m = urgente();
      return `<div class="placa" data-st="${m.st}"><h2>${esc(m.nome)}</h2><p><b data-v="fichaT">${m.texto}</b></p><small>${m.ritmo}</small></div>
      <div class="painel"><div class="bilhete"><h3>No último tanque</h3><p>Você pagou <b>${C.ult ? reais(C.ult.valor) : 'nada ainda'}</b> e já rodou <b>${v('rodou')} km</b>.</p><p>Tá fazendo <b>${num(C.kmL, 1)} km/l</b></p></div>
        ${mostrador('tanque', 1, 'Tanque', 'litros', .5, [0, .14])}${mostrador('vel', 160, 'Velocidade', 'km/h', 20, [120, 160])}${mostrador('temp', 130, 'Motor', '°C', 26, [106, 130])}
        <div class="radio"><h3>Rádio da estrada</h3><p data-v="musica"></p><div class="linha">${player()}<div class="visor" data-barras="14"></div></div><button class="fio" data-arquivo>Pôr minha moda</button></div></div>`;
    },
    quebrada() {
      const m = urgente(), lente = (id, a, b, c) => `<div class="lente ${id}"><b>${a}</b><span>${b}</span><small>${c}</small></div>`;
      return `<h1 class="pixo">${esc(p.nome)}</h1>
      <div class="oculos"><div class="lentes">${lente('e', v('vel'), 'km/h', `${v('temp')} °C no motor`)}<i class="ponte"></i>${lente('d', v('autonomia'), 'km no tanque', `${num(C.kmL, 1)} km por litro`)}</div></div>
      <div class="trampo" data-st="${m.st}"><h2>${m.st === 'vencido' ? 'Não vacila, chefe' : m.st === 'perto' ? 'Fica ligado, chefe' : 'Nave em dia'}</h2><p>${esc(m.nome)}: <b data-v="fichaT">${m.texto}</b></p>${barra(m.uso, m.st)}<button class="forte" data-troca="${esc(m.id)}">Já troquei</button></div>
      <div class="grana"><div><b>${C.ult ? reais(C.ult.valor) : '-'}</b><span>no último tanque</span></div><div><b>${v('rodou')} km</b><span>de rolê com ele</span></div><div><b>${v('gasto')}</b><span>já foi embora</span></div></div>
      <div class="batida">${player()}<div><p data-v="musica"></p><div class="visor" data-barras="22"></div></div><button class="fio" data-arquivo>Meu som</button></div>`;
    },
    paredao() {
      const m = urgente(), k = (id, n) => `<label><span>${n}</span><input type="range" id="eq-${id}" data-eq="${id}" min="${id === 'volume' ? 0 : -12}" max="${id === 'volume' ? 1 : 12}" step="${id === 'volume' ? .01 : .5}" value="${Som.ajuste[id]}"><output data-eqv="${id}"></output></label>`;
      return `<div class="mesa"><div class="toca">${player()}<div><h1 data-v="musica"></h1><button class="fio" data-arquivo>Tocar música minha</button></div></div>
        <div class="eq">${k('volume', 'Volume')}${k('grave', 'Grave')}${k('medio', 'Médio')}${k('agudo', 'Agudo')}</div>
        <div class="volts"><b>${v('volt')}<small>V</small></b><span data-v="voltT"></span></div></div>
      <div class="espectro" data-barras="48"></div>
      <div class="rodape"><p data-st="${m.st}">${esc(m.nome)}: <b data-v="fichaT">${m.texto}</b></p><p>Último tanque <b>${C.ult ? reais(C.ult.valor) : '-'}</b>, rodou <b>${v('rodou')} km</b></p><p>Ainda dá para <b>${v('autonomia')} km</b></p></div>`;
    }
  };

  /* ---------- Abas ---------- */
  const FOLHAS = {
    manutencao() {
      const e = editando;
      return `<h2>Manutenção</h2><p class="dica">Prazos de exemplo. Confira os do seu carro no manual e ajuste aqui.</p><ul class="itens">${M.map(m => `<li data-st="${m.st}"><div><h3>${esc(m.nome)}</h3><p><b>${m.texto}</b> ${m.ritmo}</p></div>${barra(m.uso, m.st)}<small>Trocado em ${Dados.dataBR(m.ultData)}, com ${num(m.ultKm)} km. A cada ${m.cada}.</small><div class="botoes"><button class="forte" data-troca="${esc(m.id)}">Troquei agora</button><button data-edita="${esc(m.id)}">Ajustar</button></div></li>`).join('')}</ul>
      <form id="f-item"><h3>${e ? 'Ajustar ' + esc(e.nome) : 'Acompanhar outra peça'}</h3><label>Peça ou serviço<input id="i-nome" required maxlength="40" value="${esc(e?.nome)}" placeholder="Correia dentada"></label><label>Km na última troca<input id="i-km" type="number" min="0" max="${Math.floor(p.km)}" required value="${e ? Math.round(e.ultKm) : Math.floor(p.km)}"></label><label>Data da última troca<input id="i-data" type="date" max="${Dados.hoje()}" required value="${e ? e.ultData : Dados.hoje()}"></label><label>Trocar a cada quantos km<input id="i-int" type="number" min="0" value="${e ? e.intKm || '' : 50000}"></label><label>Ou a cada quantos meses<input id="i-mes" type="number" min="0" max="240" value="${e?.intMes || ''}"></label><p class="erro" id="i-erro" role="alert"></p><div class="botoes"><button class="forte">Salvar</button>${e ? '<button type="button" data-remove>Remover</button><button type="button" data-cancela>Cancelar</button>' : ''}</div></form>`;
    },
    combustivel() {
      const max = Math.max(...C.trechos.map(t => t.kmL), 1);
      return `<h2>Combustível</h2><div class="numeros"><div><b>${C.ult ? reais(C.ult.valor) : '-'}</b><span>pagou no último, por ${C.ult ? num(C.ult.litros, 1) : 0} litros</span></div><div><b>${num(C.rodou)} km</b><span>rodou com ele, gastando ${reais(C.gasto)}</span></div><div><b>${num(C.kmL, 1)} km/l</b><span>média, ou ${reais(C.porKm)} por km</span></div><div><b>${num(C.autonomia)} km</b><span>ainda dá para rodar</span></div></div>
      <form id="f-tanque"><h3>Abasteci agora</h3><label>Litros<input id="t-litros" type="number" step="0.01" min="1" max="${p.tanque}" required placeholder="${num(p.tanque - C.litros, 0)}"></label><label>Total pago (R$)<input id="t-valor" type="number" step="0.01" min="1" required></label><label>Km do painel<input id="t-km" type="number" min="${Math.ceil(C.ult?.km ?? 0)}" required value="${Math.floor(p.km)}"></label><p class="dica">A conta considera tanque cheio a cada abastecimento.</p><div class="botoes"><button class="forte">Registrar</button></div></form>
      <h3>Tanques anteriores</h3><ul class="tanques">${[...C.trechos].reverse().slice(0, 8).map(t => `<li><span>${Dados.dataBR(t.data)}</span><div class="cano"><i style="width:${t.kmL / max * 100}%"></i></div><b>${num(t.kmL, 1)} km/l</b><small>${reais(t.valor)} em ${num(t.litros, 1)} l, depois de ${num(t.rodou)} km</small></li>`).join('')}</ul>`;
    },
    avisos() {
      const l = listaAvisos();
      return `<h2>Avisos</h2>${l.length ? `<ul class="itens">${l.map((a, i) => `<li data-st="${a.st}"><div><h3>${esc(a.t)}</h3><p><b>${esc(a.d)}</b></p></div><div class="botoes"><button data-ouvir="${i}">Ouvir aviso</button>${a.item ? `<button class="forte" data-troca="${esc(a.item)}">Troquei agora</button>` : ''}</div></li>`).join('')}</ul>` : '<p>Tudo em dia. Nenhum aviso agora.</p>'}
      <label class="chave"><input type="checkbox" id="falar" ${pref.falar ? 'checked' : ''}><span>Falar os avisos em voz alta</span></label><p class="dica">Num carro de verdade, porta, temperatura e bateria só chegam na central com um módulo CANbus ou OBD.</p>`;
    },
    visual() {
      const nn = tema === 'neon', cores = nn ? ['#16e0ff', '#2f7bff', '#9b4dff', '#ff2bd6', '#ff2f4e', '#ff8a1f', '#ffe21f', '#2dffa8', '#f4fbff'] : ['#f5c400', '#e5381b', '#8e2318', '#1746ff', '#0f7d5c', '#f2f2ef', '#8a9097', '#17181b', '#ff5fa2', '#ff7a00'], par = tema === 'paredao';
      const op = (n, l, at) => `<div class="opcoes" role="radiogroup">${l.map(([val, t]) => `<button role="radio" aria-checked="${at === val}" data-muda="${n}" data-val="${val}">${t}</button>`).join('')}</div>`;
      const bol = (n, at) => `<div class="bolas" role="radiogroup">${cores.map(c => `<button role="radio" aria-checked="${at === c}" aria-label="Cor ${c}" data-muda="${n}" data-val="${c}" style="background:${c}"></button>`).join('')}<label class="livre" style="background:${esc(at)}"><input type="color" id="cor-${n}" data-cor="${n}" value="${esc(at)}" aria-label="Escolher outra cor"></label></div>`;
      return `<h2>Do seu jeito</h2><form id="f-nome"><label>Nome que aparece na tela<input id="v-nome" maxlength="28" value="${esc(p.nome)}"></label><label>Placa<input id="v-placa" maxlength="8" value="${esc(p.placa)}"></label><div class="botoes"><button class="forte">Aplicar</button></div></form>
      <h3>${par ? 'Cor das caixas' : nn ? 'Cor do traço' : 'Cor do carro'}</h3>${bol('cor', p.cor)}${tema === 'garagem' || tema === 'modao' ? '' : `<h3>${par ? 'Cor dos LEDs' : nn ? 'Cor da luz que corre' : 'Cor do neon'}</h3>${bol('neon', p.neon)}`}
      ${par ? '' : `<h3>Carro</h3>${op('corpo', nn ? [['esportivo', 'Esportivo'], ['picape', 'Picape'], ['hatch', 'Hatch']] : [['picape', 'Picape'], ['caminhonete', 'Caminhonete antiga'], ['hatch', 'Hatch']], p.corpo)}${nn ? '' : '<h3>Rodas</h3>' + op('roda', [['esportiva', 'Esportiva'], ['palito', 'Palito'], ['aco', 'De aço']], p.roda)}`}
      <h3>Desempenho</h3><label class="chave"><input type="checkbox" id="movimento" ${pref.movimento ? 'checked' : ''}><span>Animações ligadas</span></label><label class="chave"><input type="checkbox" id="leve" ${pref.leve ? 'checked' : ''}><span>Modo leve, para central mais fraca</span></label><div class="botoes"><button data-restaura>Voltar aos dados de exemplo</button></div>`;
    }
  };

  /* ---------- Desenho ---------- */
  const LED = { garagem: '#ffd800', modao: '#ff9a3c', quebrada: '#c8ff1f', paredao: '#ff3b1f' };
  function desenha() {
    document.body.style.setProperty('--led', LED[tema] || p.cor); refaz(); const av = listaAvisos().length;
    $('#casa').innerHTML = CASAS[tema]();
    $('#doca').innerHTML = [['inicio', 'Início'], ['manutencao', 'Manutenção'], ['combustivel', 'Combustível'], ['avisos', 'Avisos'], ['visual', 'Visual']].map(([id, n]) => `<button data-aba="${id}" ${aba === id ? 'aria-current="page"' : ''}>${ICO[id]}<span>${n}</span>${id === 'avisos' && av ? `<em>${av}</em>` : ''}</button>`).join('') + `<time data-v="hora"></time>`;
    const f = $('#folha'); f.hidden = aba === 'inicio'; if (aba !== 'inicio') f.innerHTML = `<button class="fecha" data-aba="inicio" aria-label="Fechar">${I('<path d="M6 6l12 12M18 6 6 18"/>')}</button>` + FOLHAS[aba]();
    $('#pinos').innerHTML = temPinos() && aba === 'inicio' ? M.map(m => `<button class="pino" data-pino="${esc(m.id)}" data-st="${m.st}" aria-pressed="${urgente().id === m.id}"><i></i><span>${esc(m.nome)}</span></button>`).join('') : '';
    $$('[data-barras]').forEach(b => b.innerHTML = '<i></i>'.repeat(+b.dataset.barras));
    if (temPinos()) { const cor = TEMAS[tema].cores; cena().pintaPecas(Object.fromEntries(M.map(m => [m.id, cor[m.st]]))); }
    vivos(true); ajusta(); if (tema === 'neon') { const n = $('.nota'), a = n.getBoundingClientRect(), t = $('#tela').getBoundingClientRect(); Traco.liga(urgente().id, { left: a.left - t.left, right: a.right - t.left, bottom: a.bottom - t.top }); }
  }
  let vistos = new Map();
  function vivos(tudo) {
    if (tudo) vistos = new Map();
    const m = urgente(), val = { km: num(Math.floor(p.km)), rodou: num(C.rodou), gasto: reais(C.gasto), autonomia: num(C.autonomia), litros: num(C.litros), vel: num(vel), velN: num(vel), temp: num(temp), tempN: num(temp), tanqueN: num(C.litros), volt: num(volt, 1), voltT: volt < 12 ? 'Bateria caindo, baixe o grave' : volt < 13 ? 'O som está puxando forte' : 'Bateria firme', hora: relogio(), musica: Som.nome, fichaN: num(m.n), fichaT: m.texto };
    for (const el of $$('[data-v]')) { const t = val[el.dataset.v]; if (vistos.get(el) !== t) { el.textContent = t; vistos.set(el, t); } }
    const giro = { vel, temp, tanque: C.pct }; for (const el of $$('[data-giro]')) el.style.transform = `rotate(${-120 + Math.min(1, giro[el.dataset.giro] / el.dataset.max) * 240}deg)`;
    for (const o of $$('[data-eqv]')) { const x = Som.ajuste[o.dataset.eqv]; o.textContent = o.dataset.eqv === 'volume' ? Math.round(x * 100) : (x > 0 ? '+' : '') + num(x, x % 1 ? 1 : 0); }
    const vt = $('.volts'); if (vt) vt.classList.toggle('mal', volt < 12);
  }
  function ajusta() { const t = $('#tela'), w = t.clientWidth, h = t.clientHeight, T = TEMAS[tema]; cena().desloca(...(w < 760 ? T.deslP : w < h * 1.15 && T.deslQ ? T.deslQ : T.desl)); cena().tamanho(w, h); }
  function abreCena() { $('#traco').hidden = tema !== 'neon'; $('#palco').hidden = tema === 'neon'; cena().abrir(tema, p); if (raiox) Cena.raiox(true); }
  function trocaTema(id) {
    tema = id; pref.tema = id; guardaPref(); p = Dados.perfil(id); foco = null; raiox = false; aba = 'inicio'; editando = null; ditos = new Set(); filaAviso = []; $('#aviso').hidden = true; vel = 0; para();
    document.body.dataset.tema = id; Som.estilo(id); $$('#temas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tema === id)); abreCena(); desenha(); vigia(true); history.replaceState(null, '', '#' + id);
  }
  const para = () => { rodando = false; $('#rodar').setAttribute('aria-pressed', false); $('#rodar').textContent = 'Rodar'; };
  const diz = (t, d, st = 'ok') => { filaAviso.unshift({ st, t, voz: d }); avisoAte = 0; };

  /* ---------- Cliques ---------- */
  $('#temas').innerHTML = Object.entries(TEMAS).map(([id, t]) => `<button data-tema="${id}">${t.nome}</button>`).join('');
  document.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.tema) return trocaTema(d.tema);
    if (d.aba) { aba = d.aba; editando = null; desenha(); $('#folha').scrollTop = 0; cena().suja(); return; }
    if (d.pino) { foco = d.pino; cena().olhar(foco); return desenha(); }
    if ('raiox' in d) { raiox = !raiox; Cena.raiox(raiox); if (raiox) Cena.olhar(urgente().id); return desenha(); }
    if (d.troca) { const it = p.itens.find(x => x.id === d.troca); it.ultKm = Math.floor(p.km); it.ultData = Dados.hoje(); for (const s of ['perto', 'vencido']) ditos.delete(it.id + s); Dados.salvar(); desenha(); return diz('Troca registrada', `${it.nome}, com ${num(p.km)} km.`); }
    if (d.edita) { editando = p.itens.find(x => x.id === d.edita); desenha(); $('#f-item').scrollIntoView({ block: 'start' }); return $('#i-nome').focus({ preventScroll: true }); }
    if ('cancela' in d) { editando = null; return desenha(); }
    if ('remove' in d) { p.itens = p.itens.filter(x => x !== editando); editando = null; foco = null; Dados.salvar(); return desenha(); }
    if (d.ouvir) { const a = listaAvisos()[d.ouvir]; const f = pref.falar; pref.falar = true; if (a) falar(a.voz); pref.falar = f; return; }
    if (d.muda) { p[d.muda] = d.val; Dados.salvar(); abreCena(); return desenha(); }
    if ('restaura' in d) { p = Dados.restaurar(tema); foco = null; abreCena(); desenha(); return vigia(true); }
    if ('som' in d) { try { Som.tocando ? Som.parar() : await Som.tocar(); } catch { diz('Não consegui tocar', 'Tente outro arquivo de áudio.', 'perto'); } return desenha(); }
    if ('arquivo' in d) return $('#arquivo').click();
  });
  document.addEventListener('submit', e => {
    e.preventDefault(); const val = id => $(id).value.trim();
    if (e.target.id === 'f-item') {
      const intKm = +val('#i-int') || 0, intMes = +val('#i-mes') || 0; if (!intKm && !intMes) { $('#i-erro').textContent = 'Diga a cada quantos km ou a cada quantos meses trocar.'; return; }
      const n = { id: editando?.id || 'p' + Date.now(), nome: val('#i-nome'), ultKm: +val('#i-km'), ultData: val('#i-data'), intKm, intMes }; if (editando) Object.assign(editando, n); else p.itens.push(n);
      editando = null; Dados.salvar(); desenha(); return diz('Salvo', `Vou acompanhar ${n.nome}.`);
    }
    if (e.target.id === 'f-tanque') { const km = +val('#t-km'); p.tanques.push({ data: Dados.hoje(), km, litros: +val('#t-litros'), valor: +val('#t-valor') }); p.km = Math.max(p.km, km); semTanque = false; ditos.delete('tanque'); Dados.salvar(); desenha(); return diz('Abastecimento registrado', `Média de ${num(C.kmL, 1)} km por litro.`); }
    if (e.target.id === 'f-nome') { p.nome = val('#v-nome') || p.nome; p.placa = val('#v-placa').toUpperCase(); Dados.salvar(); abreCena(); desenha(); }
  });
  document.addEventListener('input', e => { const k = e.target.dataset.eq; if (k) { Som.ajuste[k] = +e.target.value; Som.aplicar(); vivos(); } });
  document.addEventListener('change', async e => {
    const t = e.target; if (t.dataset.cor) { p[t.dataset.cor] = t.value; Dados.salvar(); abreCena(); desenha(); }
    if (['falar', 'movimento', 'leve'].includes(t.id)) { pref[t.id] = t.checked; guardaPref(); if (t.id === 'leve') { Cena.leve(t.checked); Traco.leve(t.checked); } if (t.id === 'movimento') botaoMov(); }
    if (t.id === 'arquivo' && t.files[0]) { try { await Som.carregar(t.files[0]); } catch { Som.largarArquivo(); diz('Não consegui tocar', 'Esse arquivo não abriu. Tente um MP3.', 'perto'); } t.value = ''; desenha(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && aba !== 'inicio') { aba = 'inicio'; desenha(); } });
  $('#rodar').onclick = () => { if (rodando) return para(); if (semTanque) return diz('Tanque vazio', 'Registre um abastecimento para voltar a rodar.', 'vencido'); rodando = true; aba = 'inicio'; $('#rodar').textContent = 'Parar'; $('#rodar').setAttribute('aria-pressed', true); desenha(); };
  $('#porta').onclick = e => { portaAberta = !portaAberta; e.target.setAttribute('aria-pressed', portaAberta); e.target.textContent = portaAberta ? 'Fechar porta' : 'Abrir porta'; vigia(); desenha(); };
  $('#quente').onclick = e => { quente = !quente; e.target.setAttribute('aria-pressed', quente); e.target.textContent = quente ? 'Esfriar motor' : 'Esquentar motor'; };
  const botaoMov = () => { $('#mov').textContent = pref.movimento ? 'Parar anima\u00e7\u00e3o' : 'Animar'; $('#mov').setAttribute('aria-pressed', pref.movimento); }; botaoMov();
  $('#mov').onclick = () => { pref.movimento = !pref.movimento; guardaPref(); botaoMov(); if (aba === 'visual') desenha(); };
  $('#cheia').onclick = () => document.fullscreenElement ? document.exitFullscreen() : $('#tela').requestFullscreen?.();

  /* ---------- Botões da moldura ---------- */
  let ligada = true;
  const energia = () => { ligada = !ligada; $('#apagada').hidden = ligada; if (!ligada && Som.tocando) Som.parar(); if (ligada) { abreCena(); desenha(); } };
  const volume = x => { Som.ajuste.volume = Math.min(1, Math.max(0, Math.round((Som.ajuste.volume + x) * 10) / 10)); Som.aplicar(); const i = $('#eq-volume'); if (i) i.value = Som.ajuste.volume; vivos(); filaAviso.unshift({ st: 'ok', t: 'Volume', voz: String(Math.round(Som.ajuste.volume * 100)), mudo: true }); avisoAte = 0; };
  const irInicio = () => { aba = 'inicio'; editando = null; desenha(); cena().suja(); };
  $('#t-liga').onclick = $('#apagada').onclick = energia; $('#t-casa').onclick = $('#t-volta').onclick = () => ligada ? irInicio() : energia();
  $('#t-mais').onclick = () => volume(.1); $('#t-menos').onclick = () => volume(-.1);

  /* ---------- Laço ---------- */
  let ant = 0, tempo = 0, cont = 0, estados = '';
  function pinos() { if (!temPinos() || aba !== 'inicio') return; const W = $('#tela').clientWidth; for (const b of $$('.pino')) { const q = cena().ponto(b.dataset.pino); b.hidden = !q; if (q) b.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`; } }
  function laco(t) {
    requestAnimationFrame(laco); if (pref.leve && t - ant < 40) return; const dt = Math.min(.05, (t - ant) / 1000 || .016); ant = t; tempo += dt; cont += dt;
    const alvo = rodando ? 86 + Math.sin(tempo * .35) * 14 : 0; vel += (alvo - vel) * (1 - Math.exp(-dt * (rodando ? .7 : 1.3))); if (!rodando && vel < .4) vel = 0;
    if (vel) { p.km += dt * vel * .07; } // tempo acelerado: uns 6 km por segundo
    temp += ((quente ? 114 : 88) - temp) * dt * .5; const n = Som.medir(); volt += (14.1 - n.forca * Som.ajuste.volume * (1 + Math.max(0, Som.ajuste.grave) / 12) * 2.6 - volt) * dt * .9;
    if (cont > .12) { cont = 0; refaz(); if (C.litros <= .5 && rodando) { semTanque = true; para(); Dados.salvar(); diz('Tanque vazio', 'Registre um abastecimento para voltar a rodar.', 'vencido'); } const s = M.map(m => m.id + m.st).join(); if (s !== estados) { if (estados && aba === 'inicio') desenha(); estados = s; } vivos(); vigia(); mostraAviso(t); }
    if ((aba === 'inicio' && ligada) || ligada && $('#tela').clientWidth > 1100) { if (tema === 'neon') Traco.estado(portaAberta, Math.max(0, Math.min(1, (temp - 96) / 14))); const r = cena().quadro(dt, vel, tempo, n, pref.movimento); if (r) pinos(); }
    const bs = $('[data-barras]'); if (bs && (Som.tocando || n.agudo > .01)) { const q = Som.barras(bs.children.length); [...bs.children].forEach((x, i) => x.style.transform = `scaleY(${Math.max(.03, q[i]).toFixed(3)})`); }
  }
  addEventListener('beforeunload', Dados.salvar);
  new ResizeObserver(ajusta).observe($('#tela'));
  if (!window.THREE) { $('#casa').textContent = 'O 3D não carregou. Confira a internet e recarregue a página.'; }
  else { Cena.iniciar($('#palco')); Traco.iniciar($('#traco')); if (pref.leve) { Cena.leve(true); Traco.leve(true); } trocaTema(tema); requestAnimationFrame(laco); }
}
