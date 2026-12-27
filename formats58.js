/* Formats de séance Pyramide, Superset, EMOM et AMRAP : le même fichier sert à l'appli (Moviaden Pro, Mon Moviaden) et au site des QR codes.
   Pour chaque format : la suite d'étapes du minuteur (même forme que le circuit : prep, work, switch, rest, pause, end, plus chain),
   le texte qui le décrit, la durée estimée et les doses conseillées. */
(function () {
  const LIST = [["pyramide", "Pyramide", 2], ["superset", "Superset", 2], ["emom", "EMOM", 3], ["amrap", "AMRAP", 4]];
  /* rounds : tours (Pyramide, EMOM), séries (Superset), minutes (AMRAP). work : effort au sommet (Pyramide), effort (Superset). */
  const DEF = {pyramide: {rounds: 5, work: 40, rest: 20, pause: 60}, superset: {rounds: 3, work: 30, rest: 45, pause: 60},
    emom: {rounds: 4, work: 60, rest: 0, pause: 0}, amrap: {rounds: 10, work: 0, rest: 0, pause: 0}};
  const NB = {pyramide: [3, 8], superset: [4, 8], emom: [2, 4], amrap: [3, 6]};
  const NAME = Object.fromEntries(LIST.map(([k, l]) => [k, l]));
  const MINLV = Object.fromEntries(LIST.map(([k, , m]) => [k, m]));
  const TXT = {
    pyramide: "Un circuit dont l'effort monte jusqu'au tour du milieu, puis redescend. Effort au sommet : la durée du tour du milieu.",
    superset: "Les exercices vont par deux et s'enchaînent sans repos, puis récupération. Récup : entre deux séries ; pause : entre deux supersets.",
    emom: "Chaque minute : les répétitions de l'exercice, puis repos jusqu'à la minute suivante. Les exercices se suivent en alternance.",
    amrap: "Le plus de tours possible dans le temps donné, en enchaînant les exercices et leurs répétitions. La qualité du mouvement avant la vitesse."};
  /* Consigne affichée avant de commencer (site des QR codes, fiche). */
  const RULE = {
    pyramide: "Suis les exercices dans l'ordre : l'effort monte jusqu'au tour du milieu, puis redescend. Repère d'effort : 5 à 7 sur 10.",
    superset: "Enchaîne les deux exercices de chaque superset sans repos, puis récupère. Repère d'effort : 6 à 7 sur 10.",
    emom: "Au début de chaque minute, fais les répétitions puis récupère jusqu'à la minute suivante. Si tu n'as plus le temps de souffler, fais moins de répétitions.",
    amrap: "Enchaîne les exercices et leurs répétitions jusqu'à la fin du temps, sans te presser : la qualité du mouvement avant la vitesse. Ton nombre de tours est à battre la fois suivante."};
  const is = s => !!s && !s.game && !s.dice && Object.prototype.hasOwnProperty.call(DEF, s.fmt || "");
  const has = f => Object.prototype.hasOwnProperty.call(DEF, f || "");
  const reps = f => f === "emom" || f === "amrap";
  const R_ = s => Math.max(1, Math.trunc(+s.rounds || DEF[s.fmt].rounds));
  const r5 = v => Math.max(5, Math.round(v / 5) * 5);
  /* Pyramide : moitié de l'effort au premier et au dernier tour, effort complet au tour du milieu. */
  const fac = (r, R) => {if (R < 3) return 1; const mid = (R - 1) / 2; return .5 + .5 * (1 - Math.abs(r - mid) / mid)};
  const scale = (d, f) => String(d || "").replace(/\d+/, m => String(Math.max(1, Math.round(+m * f))));
  /* EMOM et AMRAP : répétitions conseillées selon le niveau, maintien en secondes pour les exercices statiques. */
  /* Répétitions selon le niveau : 8 (exercice de niveau 1-2) ou 10 à son propre niveau, +5 par niveau de séance au-dessus, 20 au plus,
     12 pour un exercice sauté ; maintien : 20 ou 30 s, +15 s par niveau au-dessus, 60 s au plus. lx : niveau de l'exercice ; add : palier. */
  const dose = (x, k, lx, add = 0) => {
    const l = lx || k, gap = Math.max(0, k - l), c = (window.APP && APP.CL && x && APP.CL[x.name]) || {};
    if (x && x.static) return `${Math.min(60, (l <= 2 ? 20 : 30) + 15 * gap + 3 * add)} s`;
    const jump = (c.apa || []).includes("jump");
    return `× ${Math.min(jump ? 12 : 20, (l <= 2 ? 8 : 10) + 5 * gap + add)}`;
  };
  const mmss = t => {t = Math.round(t); return t >= 60 ? `${Math.floor(t / 60)} min${t % 60 ? ` ${String(t % 60).padStart(2, "0")}` : ""}` : `${t} s`};

  /* Étapes du minuteur. h : {secs(dose, s) → secondes ou null (répétitions), two(e) → exercice des deux côtés, rest(v) → secondes ou null}. */
  function plan(s, h) {
    const f = s.fmt, n = (s.exos || []).length, R = R_(s), rest = h.rest(s.rest), L = [{k: "prep", t: 10}];
    const push = (i, r, t, extra) => {
      const two = h.two(s.exos[i]);
      L.push({k: "work", i, r, t, side: two ? "Droite" : "", ...extra});
      if (two) L.push({k: "switch", i, r, t: 5, ...extra}, {k: "work", i, r, t, side: "Gauche", ...extra});
    };
    if (f === "pyramide") {
      const rs = rest ?? DEF.pyramide.rest;
      for (let r = 0; r < R; r++) {
        const fr = fac(r, R);
        for (let i = 0; i < n; i++) {
          const e = s.exos[i], t0 = h.secs(e.dose, {...s, work: +s.work || DEF.pyramide.work});
          push(i, r, t0 != null ? r5(t0 * fr) : null, t0 != null ? {} : {dose: scale(e.dose, fr)});
          if (i < n - 1 && rs > 0) L.push({k: "rest", i, r, t: rs});
        }
        if (r < R - 1) L.push({k: "pause", i: n - 1, r, t: +s.pause || DEF.pyramide.pause});
      }
    } else if (f === "superset") {
      const rs = rest ?? DEF.superset.rest, np = Math.ceil(n / 2);
      for (let p = 0; p < np; p++) {
        const pair = 2 * p + 1 < n ? [2 * p, 2 * p + 1] : [2 * p];
        for (let r = 0; r < R; r++) {
          pair.forEach((i, j) => {push(i, r, h.secs(s.exos[i].dose, s), {pair: p}); if (j < pair.length - 1) L.push({k: "chain", i: pair[j + 1], r, t: 5, pair: p})});
          const lastSet = r === R - 1, last = lastSet && p === np - 1, i = pair[pair.length - 1];
          if (!last) {const t = lastSet ? +s.pause || DEF.superset.pause : rs; if (t > 0) L.push({k: lastSet ? "pause" : "rest", i, r, t, pair: p})}
        }
      }
    } else if (f === "emom") {
      for (let r = 0; r < R; r++) for (let i = 0; i < n; i++) L.push({k: "work", i, r, t: 60, em: 1, side: ""});
    } else if (f === "amrap") L.push({k: "work", i: 0, r: 0, t: R * 60, am: 1, side: ""});
    L.push({k: "end"});
    return L;
  }
  /* Où on en est (bandeau du minuteur). a : {at, ai} pour l'AMRAP (tours finis, exercice en cours). */
  function where(st, s, a) {
    const f = s.fmt, n = s.exos.length, R = R_(s);
    if (!st || st.k === "end") return "";
    if (st.k === "prep") return text(s).t;
    if (f === "pyramide") return st.k === "pause" ? `Fin du tour ${st.r + 1} / ${R}` : `Tour ${st.r + 1} / ${R}${st.r === Math.floor((R - 1) / 2) || st.r === Math.ceil((R - 1) / 2) ? " · sommet" : ""} · exercice ${st.i + 1} / ${n}`;
    if (f === "superset") {const np = Math.ceil(n / 2); return st.k === "pause" ? `Fin du superset ${st.pair + 1} / ${np}` : `Superset ${st.pair + 1} / ${np} · série ${st.r + 1} / ${R}`}
    if (f === "emom") return `Minute ${st.r * n + st.i + 1} / ${R * n}`;
    if (f === "amrap") return `Tour ${((a && a.at) || 0) + 1} · exercice ${((a && a.ai) || 0) + 1} / ${n}`;
    return "";
  }
  /* Titre et description du format. */
  function text(s) {
    const f = s.fmt, n = (s.exos || []).length, R = R_(s), rs = s.rest != null && s.rest !== "" ? +s.rest : DEF[f].rest, p = +s.pause || DEF[f].pause;
    if (f === "pyramide") {
      const W = +s.work || DEF.pyramide.work, seq = Array.from({length: R}, (_, r) => r5(W * fac(r, R)));
      return {t: `Pyramide · ${R} tour${R > 1 ? "s" : ""}`, d: `L’effort monte puis redescend : ${seq.join(" – ")} s par exercice${rs ? ` · ${rs} s de récup` : ""} · ${mmss(p)} entre les tours.`};
    }
    if (f === "superset") return {t: `Superset · ${R} série${R > 1 ? "s" : ""}`, d: `Exercices par deux, enchaînés sans repos${rs ? ` · ${rs} s de récup entre les séries` : ""} · ${mmss(p)} entre deux supersets.`};
    if (f === "emom") return {t: `EMOM · ${R * n} min`, d: `Chaque minute, les répétitions de l’exercice puis repos jusqu’à la minute suivante · ${n} exercices en alternance, ${R} tour${R > 1 ? "s" : ""}.`};
    if (f === "amrap") return {t: `AMRAP · ${R} min`, d: `Le plus de tours possible en ${R} minute${R > 1 ? "s" : ""} en enchaînant les exercices · la qualité du mouvement avant la vitesse.`};
    return {t: "", d: ""};
  }
  /* Durée estimée en secondes, 10 min d'échauffement et de retour au calme comprises. h : {effort(e) → secondes, two(e)}. */
  function seconds(s, h) {
    const f = s.fmt, n = (s.exos || []).length, R = R_(s), rs = s.rest != null && s.rest !== "" ? +s.rest : DEF[f].rest, p = +s.pause || DEF[f].pause;
    const one = (e, fr = 1) => (h.two(e) ? 2 : 1) * (fr === 1 ? h.effort(e) : r5(h.effort(e) * fr)) + (h.two(e) ? 5 : 0);
    if (f === "pyramide") {let t = 600; for (let r = 0; r < R; r++) t += s.exos.reduce((a, e) => a + one(e, fac(r, R)), 0) + Math.max(0, n - 1) * rs; return Math.round(t + (R - 1) * p)}
    if (f === "superset") {let t = 600; const np = Math.ceil(n / 2); for (let q = 0; q < np; q++) {const pr = s.exos.slice(2 * q, 2 * q + 2); t += R * (pr.reduce((a, e) => a + one(e), 0) + 5 * (pr.length - 1)) + (R - 1) * rs} return Math.round(t + (np - 1) * p)}
    if (f === "emom") return 600 + R * n * 60;
    if (f === "amrap") return 600 + R * 60;
    return 600;
  }
  /* Dé et cartes selon le niveau de la séance (lv58). Dé : 18 lancers (niveaux 1 à 3), 24 (niveau 4), 30 (niveau 5).
     Cartes : le paquet garde les valeurs du niveau (1 : 2 à 5 ; 2 : 2 à 7 ; 3 : 2 à 10 ; 4 : 2 à 10 et figures ; 5 : tout le paquet) et 2 jokers ;
     répétitions = valeur de la carte, figure = 12, as = 15 ; joker = 30 s de repos. Sans niveau (anciennes séances) : paquet complet, valeur + 2. */
  const CMAX = [12, 3, 5, 8, 11, 12], JOKER = 30;
  const cmax = lv => CMAX[lv || 0] ?? 12;
  const deck = lv => {const D = []; for (let su = 0; su < 4; su++) for (let v = 0; v <= cmax(lv); v++) D.push({su, v}); D.push({j: 1}, {j: 1});
    for (let i = D.length - 1; i > 0; i--) {const k = Math.floor(Math.random() * (i + 1)); [D[i], D[k]] = [D[k], D[i]]} return D};
  const deckSize = lv => 4 * (cmax(lv) + 1) + 2;
  const cardReps = (c, lv) => !lv ? c.v + 2 : c.v <= 8 ? c.v + 2 : c.v <= 11 ? 12 : 15;
  const dice = lv => lv >= 5 ? 30 : lv === 4 ? 24 : 18;
  const cardText = lv => lv ? `${deckSize(lv) - 2} cartes (${["", "2 à 5", "2 à 7", "2 à 10", "2 à 10 et figures", "tout le paquet"][lv]}) et 2 jokers · la couleur donne l’exercice, la valeur les répétitions${lv >= 4 ? ` (figure = 12${lv >= 5 ? ", as = 15" : ""})` : ""} · Joker = 30 s de repos`
    : "54 cartes · la couleur donne l’exercice, la valeur les répétitions (valet 11 à as 14) · Joker = 30 s de repos";
  window.FMT58 = {deck, deckSize, cardReps, dice, cardText, JOKER, LIST, DEF, NB, NAME, MINLV, TXT, RULE, is, has, reps, dose, plan, where, text, seconds, fac};
})();
