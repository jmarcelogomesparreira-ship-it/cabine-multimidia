/* Cabine: dados do carro, contas de manutenção e de combustível.
   Tudo aqui é exemplo. Prazos de troca variam: confirme no manual do veículo. */
const Dados = (() => {
  const CHAVE = 'cabine-v1';
  const DIA = 864e5;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const deIso = s => { const [a, m, d] = String(s).split('-').map(Number); return new Date(a, m - 1, d); };
  const hoje = () => iso(new Date());
  const atras = n => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
  const dataBR = s => deIso(s).toLocaleDateString('pt-BR');
  const num = (n, c = 0) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
  const reais = n => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  // [id, nome, há quantos km trocou, há quantos dias, troca a cada km, troca a cada meses]
  const itens = l => (km => l.map(([id, nome, kmA, diasA, intKm, intMes]) =>
    ({ id, nome, ultKm: km - kmA, ultData: atras(diasA), intKm, intMes })));
  // [dias atrás, km atrás, litros, preço do litro]
  const tanques = l => (km => l.map(([d, k, litros, preco]) =>
    ({ data: atras(d), km: km - k, litros, valor: Math.round(litros * preco * 100) / 100 })));

  const EXEMPLO = {
    neon: { nome: 'Esportivo do Rafa', placa: 'N30N000', corpo: 'esportivo', cor: '#16e0ff', roda: 'esportiva', neon: '#ff2bd6', km: 48860, tanque: 58, comb: 'Gasolina',
      itens: itens([
        ['bomba', 'Bomba de combustível', 39860, 800, 40000, 0], ['oleo', 'Óleo do motor', 5400, 110, 10000, 12],
        ['filtro', 'Filtro de ar', 9200, 160, 10000, 12], ['freio', 'Pastilhas de freio', 17000, 300, 30000, 0],
        ['pneu', 'Rodízio dos pneus', 6100, 120, 10000, 0], ['bateria', 'Bateria', 20000, 420, 0, 30]]),
      tanques: tanques([[33, 1480, 44.1, 6.19], [22, 1010, 41.8, 6.22], [12, 540, 42.6, 6.17], [4, 160, 34.5, 6.21]]) },
    garagem: { nome: 'Picape do Marcos', placa: 'CAB1N33', corpo: 'picape', cor: '#f5c400', roda: 'esportiva', neon: '#ffffff', km: 84860, tanque: 76, comb: 'Diesel S10',
      itens: itens([
        ['bomba', 'Bomba injetora', 49860, 690, 50000, 0], ['oleo', 'Óleo do motor', 6200, 98, 10000, 12],
        ['filtro', 'Filtro de diesel', 9350, 98, 10000, 12], ['freio', 'Pastilhas de freio', 21400, 300, 40000, 0],
        ['pneu', 'Rodízio dos pneus', 7400, 130, 10000, 0], ['bateria', 'Bateria', 30100, 560, 0, 30]]),
      tanques: tanques([[41, 2010, 66.1, 6.09], [27, 1370, 62.4, 6.12], [15, 760, 59.2, 6.05], [4, 210, 54.8, 6.14]]) },
    modao: { nome: 'Caminhonete do Tião', placa: 'R0C31RO', corpo: 'caminhonete', cor: '#8e2318', roda: 'aco', neon: '#ffb347', km: 217430, tanque: 88, comb: 'Diesel S500',
      itens: itens([
        ['bomba', 'Bomba injetora', 31200, 420, 50000, 0], ['oleo', 'Óleo do motor', 7120, 150, 7500, 6],
        ['filtro', 'Filtro de ar', 4100, 80, 8000, 6], ['freio', 'Lonas de freio', 18000, 260, 35000, 0],
        ['pneu', 'Pneus de barro', 22000, 400, 45000, 0], ['bateria', 'Bateria', 9000, 210, 0, 24]]),
      tanques: tanques([[36, 1950, 71.5, 5.98], [24, 1310, 74.2, 5.95], [12, 690, 70.3, 6.02], [3, 180, 60.9, 5.99]]) },
    quebrada: { nome: 'Rebaixado do Vitinho', placa: 'Z0N4SUL', corpo: 'hatch', cor: '#1746ff', roda: 'palito', neon: '#c8ff1f', km: 61240, tanque: 50, comb: 'Etanol',
      itens: itens([
        ['oleo', 'Óleo do motor', 4300, 75, 10000, 6], ['bomba', 'Bomba de combustível', 41000, 600, 60000, 0],
        ['freio', 'Pastilhas de freio', 24850, 330, 25000, 0], ['pneu', 'Alinhamento (rebaixado)', 3200, 60, 5000, 4],
        ['filtro', 'Velas e filtro', 12000, 200, 20000, 0], ['bateria', 'Bateria', 11000, 230, 0, 24]]),
      tanques: tanques([[22, 1010, 38.2, 4.29], [15, 690, 40.1, 4.19], [8, 350, 38.6, 4.25], [2, 90, 31.4, 4.22]]) },
    paredao: { nome: 'Paredão Trinca Vidro', placa: 'GR4V3S0', corpo: 'picape', cor: '#e5381b', roda: 'esportiva', neon: '#ffd400', km: 102900, tanque: 76, comb: 'Gasolina',
      itens: itens([
        ['bateria', 'Baterias do som', 8000, 340, 0, 12], ['oleo', 'Óleo do motor', 5000, 90, 10000, 12],
        ['alternador', 'Alternador reforçado', 28000, 500, 60000, 0], ['freio', 'Pastilhas de freio', 15000, 220, 30000, 0],
        ['pneu', 'Rodízio dos pneus', 6000, 120, 10000, 0], ['bomba', 'Bomba de combustível', 30000, 500, 60000, 0]]),
      tanques: tanques([[30, 1080, 58.8, 6.19], [20, 700, 52.4, 6.22], [11, 320, 50.9, 6.15], [3, 70, 34.2, 6.18]]) }
  };
  const novo = id => { const e = EXEMPLO[id]; return { ...e, itens: e.itens(e.km), tanques: e.tanques(e.km) }; };

  let tudo = {};
  try { tudo = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { tudo = {}; }
  const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(tudo)); } catch { /* sem espaço ou bloqueado */ } };
  const perfil = id => tudo[id] || (tudo[id] = novo(id));
  const restaurar = id => { tudo[id] = novo(id); salvar(); return tudo[id]; };

  function combustivel(p) {
    const t = [...p.tanques].sort((a, b) => a.km - b.km);
    const trechos = [];
    for (let i = 1; i < t.length; i++) {
      const rodou = t[i].km - t[i - 1].km;
      if (rodou > 0 && t[i].litros > 0) trechos.push({ ...t[i], rodou, kmL: rodou / t[i].litros, porKm: t[i].valor / rodou });
    }
    const ult = t[t.length - 1], rec = trechos.slice(-3);
    const kmL = rec.length ? rec.reduce((s, x) => s + x.rodou, 0) / rec.reduce((s, x) => s + x.litros, 0) : 10;
    const preco = ult ? ult.valor / ult.litros : 0;
    const rodou = ult ? Math.max(0, p.km - ult.km) : 0;
    const usados = rodou / kmL, litros = Math.max(0, p.tanque - usados);
    const dias = t.length > 1 ? Math.max(1, (new Date() - deIso(t[0].data)) / DIA) : 1;
    return { t, trechos, ult, kmL, preco, rodou, gasto: usados * preco, litros, pct: litros / p.tanque, autonomia: litros * kmL,
      porKm: preco / kmL, kmDia: t.length > 1 ? Math.max(1, (p.km - t[0].km) / dias) : 40 };
  }

  function manutencao(p) {
    const { kmDia } = combustivel(p);
    return p.itens.map(it => {
      const usoKm = it.intKm ? (p.km - it.ultKm) / it.intKm : 0;
      const vence = it.intMes ? (() => { const d = deIso(it.ultData); d.setMonth(d.getMonth() + it.intMes); return d; })() : null;
      const ini = deIso(it.ultData);
      const usoTempo = vence ? (Date.now() - ini) / (vence - ini) : 0;
      const faltaKm = it.intKm ? Math.round(it.ultKm + it.intKm - p.km) : null;
      const diasPorKm = faltaKm === null ? Infinity : Math.round(faltaKm / kmDia);
      const diasPorData = vence ? Math.round((vence - Date.now()) / DIA) : Infinity;
      const dias = Math.min(diasPorKm, diasPorData), uso = Math.max(usoKm, usoTempo);
      const porKm = faltaKm !== null && usoKm >= usoTempo;
      const st = uso >= 1 ? 'vencido' : uso >= .9 ? 'perto' : 'ok';
      const n = porKm ? Math.abs(faltaKm) : Math.abs(diasPorData), un = porKm ? 'km' : (n === 1 ? 'dia' : 'dias');
      const verbo = st === 'vencido' ? 'Passou' : (n === 1 ? 'Falta' : 'Faltam');
      const texto = n === 0 ? 'Vence agora' : `${verbo} ${num(n)} ${un}`;
      const ritmo = st === 'vencido' ? 'Já está na hora de trocar' : `Uns ${num(Math.max(0, dias))} dias no seu ritmo`;
      const cada = [it.intKm && `${num(it.intKm)} km`, it.intMes && `${it.intMes} meses`].filter(Boolean).join(' ou ');
      return { ...it, uso, st, n, un, verbo, texto, ritmo, cada, faltaKm };
    }).sort((a, b) => b.uso - a.uso);
  }

  return { perfil, restaurar, salvar, combustivel, manutencao, hoje, dataBR, num, reais };
})();
