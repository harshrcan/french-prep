/* Verb families engine: builds full verb objects (same shape as VERBS) for any verb from its infinitive,
   using French conjugation families, then adds the imperative. Verbs already hand-written in VERBS are used as-is. */
(function () {
  'use strict';
  const CONJ = window.CONJ, BASE = {}; window.VERBS.forEach((v) => (BASE[v.i] = v));
  const ETRE = ['aller', 'venir', 'arriver', 'partir', 'entrer', 'sortir', 'monter', 'descendre', 'naître', 'mourir', 'rester', 'tomber', 'rentrer', 'retourner', 'revenir', 'devenir', 'repartir', 'ressortir', 'redescendre', 'remonter', 'parvenir', 'intervenir', 'survenir', 'décéder', 'apparaître', 'retomber', 'rentrer', 'renaître', 'redevenir', 'réapparaître'];
  const IR2 = ['partir', 'sortir', 'dormir', 'sentir', 'servir', 'mentir'];
  const six = (a) => a.slice(0, 6);
  const endsAny = (s, list) => list.find((x) => s === x || s.endsWith(x));

  // detect family from the bare infinitive
  function family(b, code) {
    if (code) return code;
    if (b.endsWith('er')) {
      if (b.endsWith('yer')) return 'yer';
      if (/é[bcdfghjklmnpqrstvz]+er$/.test(b)) return b.endsWith('ger') ? 'é_ger' : 'é_er';
      if (/e[bcdfghjklmnpqrstvz]er$/.test(b) && !/(ll|tt|ss|rr|nn|mm)er$/.test(b)) return 'e_er';
      if (b.endsWith('ger')) return 'ger';
      if (b.endsWith('cer')) return 'cer';
      return 'er';
    }
    if (b.endsWith('ir')) {
      if (b.endsWith('venir')) return 'venir';
      if (b.endsWith('tenir')) return 'tenir';
      if (b.endsWith('courir')) return 'courir';
      if (/(vrir|ffrir)$/.test(b)) return 'ouvrir';
      if (b === 'fuir' || b.endsWith('enfuir')) return 'fuir';
      if (endsAny(b, IR2)) return 'ir2';
      if (b.endsWith('cevoir')) return 'cevoir';
      if (b.endsWith('prévoir')) return 'prévoir';
      if (b.endsWith('voir')) return 'voir';
      if (b.endsWith('asseoir')) return 'asseoir';
      return 'ir';
    }
    if (b.endsWith('re')) {
      if (b.endsWith('prendre')) return 'prendre';
      if (b.endsWith('mettre')) return 'mettre';
      if (/(duire|truire|cuire)$/.test(b)) return 'duire';
      if (b.endsWith('eindre')) return 'eindre';
      if (b.endsWith('aindre')) return 'aindre';
      if (b.endsWith('oindre')) return 'oindre';
      if (b.endsWith('aître')) return 'aitre';
      if (b.endsWith('crire')) return 'crire';
      if (b.endsWith('rire')) return 'rire';
      if (b.endsWith('lire')) return 'lire';
      if (b.endsWith('suivre')) return 'suivre';
      if (b.endsWith('vivre')) return 'vivre';
      if (b.endsWith('battre')) return 'battre';
      if (b.endsWith('rompre')) return 'rompre';
      if (b.endsWith('faire')) return 'faire';
      if (b === 'redire') return 'dire';
      if (b.endsWith('dire')) return 'dire2';
      if (b.endsWith('plaire')) return 'plaire';
      if (b.endsWith('taire')) return 'taire';
      if (b.endsWith('clure')) return 'clure';
      if (b.endsWith('soudre')) return 'soudre';
      return 're';
    }
    return 'er';
  }
  const lastVowel = (stem, from, to) => { const i = stem.lastIndexOf(from); return i < 0 ? stem : stem.slice(0, i) + to + stem.slice(i + 1); };

  function build(inf, en, code) {
    // expressions: conjugate the head verb, keep the rest ("avoir peur", "tomber en panne", "se rendre compte")
    const m = inf.match(/^((?:se |s')?\S+)\s+(.+)$/);
    if (m && !/^(se|s')$/.test(m[1])) { const head = build(m[1], '', code); return Object.assign({}, head, { i: inf, e: en || '', head, tail: m[2] }); }
    const refl = /^(se |s')/.test(inf), b = inf.replace(/^(se |s')/, '');
    if (BASE[inf]) return Object.assign({}, BASE[inf], { e: en || BASE[inf].e });
    if (BASE[b] && !refl) return Object.assign({}, BASE[b], { i: inf, e: en || BASE[b].e });
    const f = family(b, code);
    const v = { i: inf, e: en || '', gen: f };
    let p, pp, fut;
    const S2 = b.slice(0, -2), S3 = b.slice(0, -3);
    const pre = (suffix) => b.slice(0, b.length - suffix.length);
    switch (f) {
      case 'er': p = [S2 + 'e', S2 + 'es', S2 + 'e', S2 + 'ons', S2 + 'ez', S2 + 'ent']; pp = S2 + 'é'; break;
      case 'ger': p = [S2 + 'e', S2 + 'es', S2 + 'e', S2 + 'eons', S2 + 'ez', S2 + 'ent']; pp = S2 + 'é'; break;
      case 'cer': p = [S2 + 'e', S2 + 'es', S2 + 'e', S2.slice(0, -1) + 'çons', S2 + 'ez', S2 + 'ent']; pp = S2 + 'é'; break;
      case 'e_er': { const a = lastVowel(S2, 'e', 'è'); p = [a + 'e', a + 'es', a + 'e', S2 + 'ons', S2 + 'ez', a + 'ent']; pp = S2 + 'é'; fut = a + 'er'; break; }
      case 'é_er': case 'é_ger': { const a = lastVowel(S2, 'é', 'è'); p = [a + 'e', a + 'es', a + 'e', S2 + (f === 'é_ger' ? 'eons' : 'ons'), S2 + 'ez', a + 'ent']; pp = S2 + 'é'; break; }
      case 'll': case 'tt': { const a = S2 + S2.slice(-1); p = [a + 'e', a + 'es', a + 'e', S2 + 'ons', S2 + 'ez', a + 'ent']; pp = S2 + 'é'; fut = a + 'er'; break; }
      case 'yer': { const a = S3 + 'i'; p = [a + 'e', a + 'es', a + 'e', S2 + 'ons', S2 + 'ez', a + 'ent']; pp = S2 + 'é'; fut = a + 'er'; break; }
      case 'ir': p = [S2 + 'is', S2 + 'is', S2 + 'it', S2 + 'issons', S2 + 'issez', S2 + 'issent']; pp = S2 + 'i'; break;
      case 'ir2': { const sg = S2.slice(0, -1); p = [sg + 's', sg + 's', sg + 't', S2 + 'ons', S2 + 'ez', S2 + 'ent']; pp = S2 + 'i'; break; }
      case 'ouvrir': p = [S2 + 'e', S2 + 'es', S2 + 'e', S2 + 'ons', S2 + 'ez', S2 + 'ent']; pp = S2.slice(0, -1) + 'ert'; break;
      case 'venir': case 'tenir': { const P = pre(f), c = f[0]; p = [P + c + 'iens', P + c + 'iens', P + c + 'ient', P + c + 'enons', P + c + 'enez', P + c + 'iennent']; pp = P + c + 'enu'; fut = P + c + 'iendr'; break; }
      case 'courir': { const P = pre('courir'); p = ['cours', 'cours', 'court', 'courons', 'courez', 'courent'].map((x) => P + x); pp = P + 'couru'; fut = P + 'courr'; break; }
      case 'fuir': { const P = pre('fuir'); p = ['fuis', 'fuis', 'fuit', 'fuyons', 'fuyez', 'fuient'].map((x) => P + x); pp = P + 'fui'; break; }
      case 'cevoir': { const P = pre('cevoir'); p = ['çois', 'çois', 'çoit', 'cevons', 'cevez', 'çoivent'].map((x) => P + x); pp = P + 'çu'; fut = P + 'cevr'; break; }
      case 'voir': { const P = pre('voir'); p = ['vois', 'vois', 'voit', 'voyons', 'voyez', 'voient'].map((x) => P + x); pp = P + 'vu'; fut = P + 'verr'; break; }
      case 'prévoir': { const P = pre('voir'); p = ['vois', 'vois', 'voit', 'voyons', 'voyez', 'voient'].map((x) => P + x); pp = P + 'vu'; fut = P + 'voir'; break; }
      case 'asseoir': { const P = pre('asseoir'); p = ['assieds', 'assieds', 'assied', 'asseyons', 'asseyez', 'asseyent'].map((x) => P + x); pp = P + 'assis'; fut = P + 'assiér'; break; }
      case 're': p = [S2 + 's', S2 + 's', S2, S2 + 'ons', S2 + 'ez', S2 + 'ent']; pp = S2 + 'u'; break;
      case 'prendre': { const P = pre('prendre'); p = ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'].map((x) => P + x); pp = P + 'pris'; break; }
      case 'mettre': { const P = pre('mettre'); p = ['mets', 'mets', 'met', 'mettons', 'mettez', 'mettent'].map((x) => P + x); pp = P + 'mis'; break; }
      case 'duire': { const s = b.slice(0, -2); p = [s + 's', s + 's', s + 't', s + 'sons', s + 'sez', s + 'sent']; pp = s + 't'; break; }
      case 'eindre': case 'aindre': case 'oindre': { const s = b.slice(0, -4), vw = f[0] === 'e' ? 'ei' : f[0] === 'a' ? 'ai' : 'oi'; const st = s.slice(0, -2) + vw; p = [st + 'ns', st + 'ns', st + 'nt', st + 'gnons', st + 'gnez', st + 'gnent']; pp = st + 'nt'; break; }
      case 'aitre': { const s = pre('aître'); p = ['ais', 'ais', 'aît', 'aissons', 'aissez', 'aissent'].map((x) => s + x); pp = s + 'u'; break; }
      case 'crire': { const P = pre('crire'); p = ['cris', 'cris', 'crit', 'crivons', 'crivez', 'crivent'].map((x) => P + x); pp = P + 'crit'; break; }
      case 'rire': { const P = pre('rire'); p = ['ris', 'ris', 'rit', 'rions', 'riez', 'rient'].map((x) => P + x); pp = P + 'ri'; break; }
      case 'lire': { const P = pre('lire'); p = ['lis', 'lis', 'lit', 'lisons', 'lisez', 'lisent'].map((x) => P + x); pp = P + 'lu'; break; }
      case 'suivre': { const P = pre('suivre'); p = ['suis', 'suis', 'suit', 'suivons', 'suivez', 'suivent'].map((x) => P + x); pp = P + 'suivi'; break; }
      case 'vivre': { const P = pre('vivre'); p = ['vis', 'vis', 'vit', 'vivons', 'vivez', 'vivent'].map((x) => P + x); pp = P + 'vécu'; break; }
      case 'battre': { const P = pre('battre'); p = ['bats', 'bats', 'bat', 'battons', 'battez', 'battent'].map((x) => P + x); pp = P + 'battu'; break; }
      case 'rompre': { const P = pre('rompre'); p = ['romps', 'romps', 'rompt', 'rompons', 'rompez', 'rompent'].map((x) => P + x); pp = P + 'rompu'; break; }
      case 'faire': { const P = pre('faire'); p = ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'].map((x) => P + x); pp = P + 'fait'; fut = P + 'fer'; v.imp = P + 'fais'; break; }
      case 'dire': { const P = pre('dire'); p = ['dis', 'dis', 'dit', 'disons', 'dites', 'disent'].map((x) => P + x); pp = P + 'dit'; break; }
      case 'dire2': { const P = pre('dire'); p = ['dis', 'dis', 'dit', 'disons', 'disez', 'disent'].map((x) => P + x); pp = P + 'dit'; break; }
      case 'plaire': { const P = pre('plaire'); p = ['plais', 'plais', 'plaît', 'plaisons', 'plaisez', 'plaisent'].map((x) => P + x); pp = P + 'plu'; break; }
      case 'taire': { const P = pre('taire'); p = ['tais', 'tais', 'tait', 'taisons', 'taisez', 'taisent'].map((x) => P + x); pp = P + 'tu'; break; }
      case 'clure': { const s = b.slice(0, -2); p = [s + 's', s + 's', s + 't', s + 'ons', s + 'ez', s + 'ent']; pp = s; break; }
      case 'soudre': { const P = pre('soudre'); p = ['sous', 'sous', 'sout', 'solvons', 'solvez', 'solvent'].map((x) => P + x); pp = P + 'solu'; break; }
      default: p = [S2 + 'e', S2 + 'es', S2 + 'e', S2 + 'ons', S2 + 'ez', S2 + 'ent']; pp = S2 + 'é';
    }
    v.p = six(p); v.pp = pp; if (fut) v.fut = fut;
    if (['neiger', 'grêler', 'geler'].includes(b) && en && /snow|hail|freez/.test(en)) v.imp3 = true;
    if (ETRE.includes(b)) v.aux = 'être';
    return v;
  }

  /* ---------- imperative (tu, nous, vous) ---------- */
  const IMP_IRR = { être: ['sois', 'soyons', 'soyez'], avoir: ['aie', 'ayons', 'ayez'], savoir: ['sache', 'sachons', 'sachez'], vouloir: ['veuille', 'veuillons', 'veuillez'] };
  const TONIC = { 1: 'toi', 3: 'nous', 4: 'vous' };
  function impForm(v, k) {
    if (v.imp3 || ![1, 3, 4].includes(k)) return null;
    const b = CONJ.base(v), idx = { 1: 0, 3: 1, 4: 2 }[k];
    let f;
    if (IMP_IRR[b]) f = IMP_IRR[b][idx];
    else { const p = v.p || CONJ.forms(v, 'present'); f = p[k]; if (k === 1 && (/es$/.test(f) || b === 'aller')) f = f.replace(/s$/, ''); }
    if (CONJ.isRefl(v)) f = f + '-' + TONIC[k];
    return f;
  }
  const _forms = CONJ.forms, _line = CONJ.line;
  CONJ.forms = (v, t) => {
    if (v.tail) return CONJ.forms(v.head, t).map((x) => (x ? x + ' ' + v.tail : x));
    return t === 'imperatif' ? [0, 1, 2, 3, 4, 5].map((k) => impForm(v, k)) : _forms(v, t);
  };
  CONJ.line = (v, t, k) => {
    if (v.tail) { const l = CONJ.line(v.head, t, k); return l ? l.replace(/ !$/, '') + ' ' + v.tail + (t === 'imperatif' ? ' !' : '') : null; }
    if (t !== 'imperatif') return _line(v, t, k); const f = impForm(v, k); return f ? f + ' !' : null;
  };
  CONJ.TENSES = { present: 'Présent', imperatif: 'Impératif', futurproche: 'Futur proche', pc: 'Passé composé', imparfait: 'Imparfait', futur: 'Futur simple', conditionnel: 'Conditionnel' };

  /* ---------- 50 verbs per topic ---------- */
  const BANK = {};
  const VB50 = {};
  Object.entries(window.VERB50 || {}).forEach(([t, txt]) => {
    VB50[t] = String(txt).trim().split('\n').map((l) => { const [inf, en, code] = l.split('|').map((x) => (x || '').trim()); if (!BANK[inf]) BANK[inf] = build(inf, en, code || ''); return BANK[inf]; });
  });
  window.VB50 = VB50; window.VBANK = BANK; CONJ.build = build;
})();
