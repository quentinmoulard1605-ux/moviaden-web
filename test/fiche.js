/* Fiche A4 (séance + guide de séance) et export PDF, à partir d'une séance de la bibliothèque. */
{
const NAVY = "#1B3454", TEAL = "#00A4A6", INK = "#222B36", LINE = "#DDE3E7", TINT = "#F3F8F9", MUTE = "#5d6873", CORAL = "#d9483a";
const LVC = [TEAL, NAVY, CORAL], LEVELS = ["Facile", "Standard", "Difficile"];
const PICTO_CSS = ".picto path{fill:none;stroke-linecap:round;stroke-linejoin:round}.picto .n{stroke:#13324a}.picto .nh{fill:#13324a}.picto .f{stroke:#8fb1c6}.picto .p{stroke:#b98d62;stroke-width:4.5}.picto .w{fill:#c9d3d6}.picto .g{stroke:#d6dde2;stroke-width:3}.picto .a{stroke:#f26b3a;stroke-width:3}.picto .bd rect{fill:#f26b3a}.picto .bd text{fill:#fff;font:700 12px system-ui,sans-serif}";
const ZMAP = {"Cuisses": "Jambes", "Mollets": "Jambes", "Biceps": "Bras", "Triceps": "Bras", "Dos, bras": "Dos", "Pectoraux, bras": "Bras", "Obliques": "Abdos",
  "Abdos, épaules": "Abdos", "Haut du dos": "Dos", "Fessiers, bas du dos": "Fessiers", "Cardio, bras": "Cardio", "Cuisses, cardio": "Cardio", "Jambes, abdos": "Jambes",
  "Abdos, cardio": "Abdos", "Cuisses, fessiers": "Jambes", "Obliques, épaules": "Abdos", "Fessiers, cuisses": "Fessiers"};
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const CHEV = '<svg viewBox="0 0 12 20" style="width:9px;height:16px"><path d="M2 2 L10 10 L2 18" fill="none" stroke="#9aa7b2" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_MOV = '<svg viewBox="0 0 16 12" style="width:13px;height:10px"><path d="M2 4 H12 M9 1 L12 4 L9 7 M14 8 H4 M7 5 L4 8 L7 11" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_STA = '<svg viewBox="0 0 12 12" style="width:10px;height:10px"><rect x="2" y="1.5" width="2.6" height="9" rx="1" fill="currentColor"/><rect x="7.4" y="1.5" width="2.6" height="9" rx="1" fill="currentColor"/></svg>';

function die(n, size = 22) {
  const P = {1: [[5, 5]], 2: [[2.6, 2.6], [7.4, 7.4]], 3: [[2.6, 2.6], [5, 5], [7.4, 7.4]], 4: [[2.6, 2.6], [7.4, 2.6], [2.6, 7.4], [7.4, 7.4]],
    5: [[2.6, 2.6], [7.4, 2.6], [5, 5], [2.6, 7.4], [7.4, 7.4]], 6: [[2.6, 2.4], [7.4, 2.4], [2.6, 5], [7.4, 5], [2.6, 7.6], [7.4, 7.6]]}[n] || [];
  return `<svg viewBox="0 0 10 10" style="width:${size}px;height:${size}px;flex:none"><rect x="0.3" y="0.3" width="9.4" height="9.4" rx="2" fill="${TEAL}"/>${P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.05" fill="#fff"/>`).join("")}</svg>`;
}
/* Couleurs de cartes (format « cartes » : une couleur = un exercice), en SVG pour que le PDF les rende partout. */
const SUIT_P = ['<path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3.1 4.5 6.9 4.5c2.2 0 3.9 1.3 5.1 3 1.2-1.7 2.9-3 5.1-3 3.8 0 6 3.8 4.5 7.2C19.5 16.4 12 21 12 21z"/>',
  '<path d="M12 2.5c-2.6 3.8-8.6 7-8.6 11.3 0 2.7 2.1 4.6 4.5 4.6 1.4 0 2.6-.6 3.3-1.6L10 21.5h4l-1.2-4.7c.7 1 1.9 1.6 3.3 1.6 2.4 0 4.5-1.9 4.5-4.6 0-4.3-6-7.5-8.6-11.3z"/>',
  '<circle cx="12" cy="7.2" r="4.3"/><circle cx="6.8" cy="13.6" r="4.3"/><circle cx="17.2" cy="13.6" r="4.3"/><path d="M12 11.5l-2.2 10h4.4z"/>',
  '<path d="M12 2l7.8 10L12 22 4.2 12z"/>'];
const SUIT_C = [CORAL, NAVY, NAVY, CORAL];
function suit(i, size = 22, color) {
  return `<svg viewBox="0 0 24 24" style="width:${size}px;height:${size}px;flex:none" aria-hidden="true"><g fill="${color || SUIT_C[i]}">${SUIT_P[i] || ""}</g></svg>`;
}
const pill = t => `<span style="display:inline-flex;align-items:center;vertical-align:1px;margin-right:6px;padding:1px 8px;border-radius:99px;background:${CORAL};color:#fff;font-size:10.5px;font-weight:700">${esc(t)}</span>`;
const tag = st => {const c = st ? NAVY : TEAL; return `<span style="display:inline-flex;align-items:center;gap:4px;vertical-align:1px;margin-right:6px;padding:1px 7px;border:1.5px solid ${c};border-radius:99px;color:${c};font-size:10px;font-weight:700;letter-spacing:.04em">${st ? ICON_STA : ICON_MOV}${st ? "STATIQUE" : "MOUVEMENT"}</span>`};
const nameSize = n => n.length <= 20 ? 16 : (n.length <= 24 ? 14.5 : 13.5);
const fit = svg => svg ? svg.replace('class="picto"', `class="picto" style="position:absolute;top:0;bottom:0;left:0;right:0;width:100%;height:100%;display:block;overflow:hidden"`) : "";

function qrSvg(url) {
  if (!window.qrcode) return "";
  let q;try{q=qrcode(0,"M");q.addData(url32(url));q.make()}catch{return ""}
  const n = q.getModuleCount(); let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n} ${n}" style="display:block;width:100%;height:auto" shape-rendering="crispEdges"><path d="${d}" fill="${NAVY}"/></svg>`;
}

/* s = {disp, title, obj, mat, work, rest, rounds, duration, reps, dice, exos:[{x (exercice de la bibliothèque ou libre), dose}]} */
/* Nouvelle carte : une image (réaliste, sinon dessin standard) + variantes plus facile / plus difficile en texte. */
const ARW = (up, c) => `<svg viewBox="0 0 10 8" style="width:8px;height:7px;vertical-align:0;margin-right:4px"><path d="${up ? "M1 7 L5 1 L9 7Z" : "M1 1 L5 7 L9 1Z"}" fill="${c}"/></svg>`;
/* Positions permises pour les variantes : niveau 1 assis, niveaux 2 et 3 sans sol ; « tile » = niveau 1 à 5, ou ancienne famille. */
const posOk = t => (t === 1 || t === "DOUX") ? ["assis"] : ((t === 2 || t === 3) || t === "MODÉRÉ") ? ["assis", "debout"] : null;
function cardV2(e, x, lv, tile, soft,group) {
  const A = window.APP || {};
  const own = e.img || x.img || "", photo = own || (A.imgPdf ? A.imgPdf(x.name) : "") || "";
  /* Variantes : l'échelon juste en dessous / au-dessus dans la famille de l'exercice. La place est gardée même sans variante, pour aligner les photos d'une ligne à l'autre. */
  /* Séances douce et modérée : pas de variante au sol. */
  const okPos = posOk(tile);
  const nb = A.neighbors ? A.neighbors(x.name, okPos,group) : null;
  let easy = e.easy != null ? e.easy : nb ? nb.easy : "", hard = e.hard != null ? e.hard : nb ? nb.hard : "";
  /* Pas d'exercice voisin : on propose l'adaptation du même exercice (niveaux 1 et 3 de la bibliothèque), en texte normal. */
  const L = x.levels || [], tip = k => group?"":(L[k] && L[k][0]) || "";
  const easyTip = !easy && tip(0), hardTip = !hard && tip(2);
  const visual = photo ? `<div style="flex:1 1 0;min-height:0;position:relative"><div role="img"${own ? "" : ` data-pc="${esc(photo)}"`} style="position:absolute;top:0;bottom:0;left:0;right:0;background:url('${esc(CROPS.get(photo) || photo)}') center bottom / contain no-repeat"></div></div>`
    : x.svg ? `<div style="flex:1 1 0;min-height:0;position:relative;overflow:hidden">${fit(x.svg[1])}</div>`
    : `<div style="flex:1;display:grid;place-items:center;border:1.5px dashed ${LINE};border-radius:10px;color:${MUTE};font-size:12px;padding:6px;overflow:hidden">${esc(x.move||"Consigne à préciser")}</div>`;
  const vb = (up, t, c, adapt) => t ? `<div style="flex:1 1 0;min-width:0;border-left:3px solid ${c};background:${TINT};border-radius:0 6px 6px 0;padding:4px 9px 4px;box-sizing:border-box;height:50px">
    <div style="font-size:10.5px;font-weight:700;color:${c};letter-spacing:.05em;white-space:nowrap">${ARW(up, c)}${up ? (soft ? "PLUS INTENSE" : "PLUS DIFFICILE") : (soft ? "PLUS DOUX" : "PLUS FACILE")}</div>
    <div style="font-size:12.5px;font-weight:${adapt ? 400 : 600};line-height:1.18;margin-top:1px;max-height:29.5px;overflow:hidden">${esc(t)}</div></div>` : `<div style="flex:1 1 0"></div>`;
  return `<div style="flex:1 1 0;min-height:0;display:flex;flex-direction:column;gap:6px">${visual}<div style="flex:none;height:50px;display:flex;gap:8px">${vb(false, easy || easyTip, TEAL, !easy) + vb(true, hard || hardTip, CORAL, !hard)}</div></div>`;
}

function recto(s, qrUrl) {s=normal35(s);
  const cards = s.exos.map((e, i) => {
    const A0 = window.APP || {}, x = e.x && A0.tx ? {...e.x, ...A0.tx(e.x.name)} : e.x, lv = x.levels || [["", ""], ["", ""], ["", ""]];
    let subs = x.svg ? lv.map((l, k) => `<div style="flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:3px">
      <div style="flex:1 1 0;min-height:50px;position:relative;overflow:hidden">${fit(x.svg[k])}</div>
      <div style="height:3px;border-radius:2px;background:${LVC[k]};opacity:.85"></div>
      <div style="display:flex;justify-content:center;height:30px;text-align:center;padding-top:2px;overflow:hidden"><span style="font-weight:600;font-size:11.5px;line-height:1.2">${esc(l[0])}</span></div>
      <div style="height:24px;font-size:10px;color:${MUTE};line-height:1.2;text-align:center;overflow:hidden;white-space:nowrap">${esc(l[1] || "")}</div></div>`).join("")
      : `<div style="flex:1;display:grid;place-items:center;border:1.5px dashed ${LINE};border-radius:10px;color:${MUTE};font-size:12px">Photo à venir</div>`;
    const name = x.name.toUpperCase();
    if (s.v2 !== false) subs = cardV2(e, x, lv, +s.lv || s.tile, s.routine,s.group29);
    return `<div style="display:flex;flex-direction:column;min-height:0">` +
      (s.game === "cartes" ? `<div style="display:flex;align-items:center;gap:8px">${suit(i)}<span style="font-size:${nameSize(name)}px;font-weight:700;color:${NAVY};line-height:1.1;white-space:nowrap">${esc(name)}</span>`
        : s.dice ? `<div style="display:flex;align-items:center;gap:8px">${die(i + 1)}<span style="font-size:${nameSize(name)}px;font-weight:700;color:${NAVY};line-height:1.1;white-space:nowrap">${esc(name)}</span>`
        : `<div style="display:flex;align-items:center;gap:7px"><span style="flex:none;width:4px;height:18px;border-radius:2px;background:${TEAL}"></span><span style="font-size:${nameSize(name)}px;font-weight:700;color:${NAVY};line-height:1.1;white-space:nowrap">${String(i + 1).padStart(2, "0")}&#160; ${esc(name)}</span>`) +
      (s.routine ? "" : `<span style="margin-left:auto;font-size:11px;color:${MUTE};white-space:nowrap;padding-left:8px">${esc(ZMAP[x.zone] || x.zone || "")}</span>`) + `</div>
      <div style="font-size:${s.routine ? 13 : s.v2 !== false ? 14 : 12.5}px;font-weight:500;line-height:1.3;margin:5px 0 0 11px">${tag(x.static)}${twoSides27(e,s) ? pill(s.fmt==="tabata"?(s.work||20)+" s · D/G alternés":(e.dose||((+s.work||30)+" s"))+(/côté|cote/i.test(e.dose||"")?"":" par côté")+" · 5 s de transition") : e.dose ? pill(e.dose) : ""}${!s.routine&&recovery28.custom(s)&&i<s.exos.length-1?pill("Récup "+recovery28.after(e,s)+" s"):""}${esc(x.move || "")}${x.prep27?" "+esc(x.prep27):""}</div>
      <div style="font-size:${s.routine ? 12 : s.v2 !== false ? 12.5 : 11.5}px;color:${MUTE};line-height:1.3;margin:3px 0 ${s.v2 !== false ? 6 : 8}px 11px">${esc((x.cues || []).join(" · "))}</div>
      <div style="flex:1 1 0;min-height:0;display:flex;gap:7px">${subs}</div></div>`;
  }).join("");
  const mid = s.game === "cartes" ? `<div style="display:flex;align-items:center;gap:10px"><span style="flex:none;display:grid;grid-template-columns:repeat(2,13px);gap:2px">${suit(0, 13)}${suit(1, 13)}${suit(2, 13)}${suit(3, 13)}</span><div><div style="font-size:11px;font-weight:700;color:${CORAL};letter-spacing:.03em">UN PAQUET DE 54 CARTES</div><div style="font-size:12px;margin-top:2px;line-height:1.3">Jusqu'à la fin du paquet · couleur = exercice · valeur = répétitions (V 11, D 12, R 13, As 14) · Joker : 2 min de repos · sans récup</div></div></div>`
    : s.dice ? `<div style="display:flex;align-items:center;gap:10px">${die(5, 26)}<div><div style="font-size:11px;font-weight:700;color:${CORAL};letter-spacing:.03em">${s.draws || 30} LANCERS DE DÉ</div><div style="font-size:12px;margin-top:2px;line-height:1.3">Le chiffre du dé = l'exercice à faire · on enchaîne sans récup · même chiffre 3 fois → relancer</div></div></div>`
    : window.FMT58 && FMT58.is(s) ? (t => `<div style="font-size:11px;font-weight:700;color:${CORAL};letter-spacing:.03em">${esc(t.t.toUpperCase())}</div><div style="font-size:12px;margin-top:2px;line-height:1.3">${esc(t.d)}</div>`)(FMT58.text(s))
    : s.fmt === "tabata" ? `<div style="font-size:11px;font-weight:700;color:${CORAL};letter-spacing:.03em">TABATA · ${s.rounds} × ${s.work} S / ${s.rest} S</div><div style="font-size:12px;margin-top:2px">Par exercice · ${tdur(s.pause || 120)} entre les exercices · effort à 7-8 sur 10</div>`
    : s.fmt === "serie" ? `<div style="font-size:11px;font-weight:700;color:${CORAL};letter-spacing:.03em">${s.rounds} SÉRIES PAR EXERCICE</div><div style="font-size:12px;margin-top:2px">${s.reps ? "" : `${s.work} s effort · `}${s.rest} s récup entre les séries · ${tdur(s.pause || 90)} entre les exercices</div>`
    : `<div style="font-size:11px;font-weight:700;color:${CORAL};letter-spacing:.03em">CIRCUIT × ${s.rounds} TOURS</div><div style="font-size:12px;margin-top:2px">${recovery28.custom(s)?`${s.reps?"":s.work+" s effort · "}récup indiquée${+s.rounds>1?" · pause "+tdur(s.pause||90):""}`:s.reps ? `${s.rest} s récup · ${tdur(s.pause || 90)} entre les tours` : `${s.work} s effort · ${s.rest} s récup · pause ${tdur(s.pause || 90)}`}</div>`;
  const legend = s.v2 !== false ? ""
    : `<div style="display:flex;justify-content:flex-end;gap:16px;font-size:11px;font-weight:500;color:${MUTE}">${LEVELS.map((n, k) => `<span style="display:flex;align-items:center;gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:${LVC[k]}"></span>${n}</span>`).join("")}</div>`;
  const box = (t, v) => `<div style="flex:1 1 0;min-width:0;background:${TINT};border-radius:8px;padding:8px 12px"><div style="font-size:11px;font-weight:700;color:${NAVY};letter-spacing:.03em;white-space:nowrap">${t}</div><div style="font-size:12px;margin-top:2px">${v}</div></div>`;
  const title = s.title || "RENFORCEMENT MUSCULAIRE";
  return `<div class="a4" style="width:794px;height:1123px;box-sizing:border-box;background:#fff;color:${INK};font-family:Inter,system-ui,sans-serif;display:flex;flex-direction:column;overflow:hidden;border-top:7px solid ${NAVY}">
  <div style="padding:20px 36px 0;display:flex;gap:16px;align-items:center">
    <div style="flex:none;width:70px;height:78px;border-radius:10px;background:${s.kind === "mob" ? NAVY : TEAL};color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center"><div style="font-size:${s.routine ? 8.5 : 10.5}px;font-weight:700;letter-spacing:.06em">${s.tile || (s.dice ? "SÉANCE" : "CIRCUIT")}</div><div style="font-size:38px;font-weight:800;line-height:1">${esc(s.disp)}</div></div>
    <div style="flex:1 1 auto;min-width:0"><h1 style="margin:0;font-size:${title.length <= 23 ? 31 : 27}px;line-height:1.05;font-weight:800;color:${NAVY};white-space:nowrap;font-family:Inter,system-ui,sans-serif">${esc(title)}</h1>
      <div style="margin-top:7px;font-size:14px">${s.routine ? esc(s.obj) : `Objectif&#160; ·&#160; ${esc(s.obj)}`}</div>
      <div style="display:flex;gap:16px;margin-top:5px;font-size:12px;font-weight:700;color:${NAVY};letter-spacing:.02em;flex-wrap:wrap"><span>DURÉE ${recovery28.label(s).toUpperCase()}</span><span style="color:${LINE}">|</span><span>MATÉRIEL : ${esc((s.mat || "").toUpperCase())}</span></div></div>
    <div style="flex:none;width:96px;display:flex;flex-direction:column;align-items:center;gap:4px${qrUrl === "none" ? ";visibility:hidden" : ""}"><div style="width:86px">${qrUrl && qrUrl !== "none" ? qrSvg(qrUrl) : `<div style="width:86px;height:86px;border:1.5px dashed ${LINE};border-radius:8px"></div>`}</div><div style="font-size:11px;font-weight:700;color:${NAVY};white-space:nowrap">Scannez-moi</div></div>
  </div>
  <div style="margin:12px 36px 0;height:2px;background:${NAVY}"></div>
  ${s.routine ? `<div style="margin:12px 36px 0;background:${s.kind === "mob" ? TINT : "#FDEAE7"};border-radius:8px;padding:8px 12px"><div style="font-size:11px;font-weight:700;color:${CORAL};letter-spacing:.03em">${s.kind === "mob" ? "10 MOUVEMENTS LENTS PAR EXERCICE" : "TENIR 30 S · 2 FOIS DE CHAQUE CÔTÉ"}</div><div style="font-size:12px;margin-top:2px;line-height:1.3">${s.kind === "mob" ? "Amplitude confortable, en respirant calmement · à faire avant la séance pour s'échauffer" : "Jusqu'à une tension légère, jamais une douleur · sans à-coups · en respirant calmement"}</div></div>` : `<div style="padding:12px 36px 0;display:flex;gap:8px;align-items:stretch">${box("ÉCHAUFFEMENT", "5 min")}<div style="flex:none;display:flex;align-items:center">${CHEV}</div>
    <div style="flex:2.3 1 0;min-width:0;background:#FDEAE7;border-radius:8px;padding:8px 12px">${mid}</div><div style="flex:none;display:flex;align-items:center">${CHEV}</div>${box("RETOUR AU CALME", "5 min")}</div>`}
  <div style="flex:1 1 0;min-height:0;padding:10px 36px 0;display:flex;flex-direction:column;gap:6px">${legend}
    <div style="flex:1 1 0;min-height:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(${Math.max(s.routine ? 3 : 2, Math.ceil(s.exos.length / 2))},minmax(0,1fr));column-gap:24px;row-gap:${s.routine ? 12 : 16}px;background-image:linear-gradient(${LINE},${LINE});background-size:1px 100%;background-position:center;background-repeat:no-repeat">${cards}</div></div>
  <div style="margin:8px 36px 0;padding:6px 0 0;border-top:1px solid ${LINE};font-size:9.5px;line-height:1.3;color:${MUTE};text-align:center">Ne remplace pas un avis médical. Demandez conseil avant de commencer ; arrêtez en cas de douleur, de vertige ou de malaise.</div>
  <div style="margin:0 36px;padding:4px 0 12px;display:flex;justify-content:space-between;gap:12px;font-size:10.5px;color:${MUTE}"><span>Conçu par <b style="font-weight:600;color:${INK}">Quentin MOULARD</b>, enseignant APA</span><span>© 2026 · Reproduction interdite</span></div>
</div>`;
}

/* Photos de la bibliothèque : on retire le blanc autour au moment d'afficher la fiche (avant : un 2e jeu d'images recadrées, imgf/). */
const CROPS = new Map(), CROPP = new Map();
function cropSrc(src) {
  if (CROPS.has(src)) return Promise.resolve(CROPS.get(src));
  if (CROPP.has(src)) return CROPP.get(src);
  const p = new Promise(ok => {
    const im = new Image();
    im.onload = () => {
      try {
        const W = im.naturalWidth, H = im.naturalHeight, c = document.createElement("canvas"); c.width = W; c.height = H;
        const g = c.getContext("2d"); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, W, H).data;
        let x0 = W, y0 = H, x1 = -1, y1 = -1;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {const i = (y * W + x) * 4; if (255 - Math.min(d[i], d[i + 1], d[i + 2]) > 18) {if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y}}
        if (x1 < 0) {CROPS.set(src, src); return ok(src)}
        const m = 10; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(W - 1, x1 + m); y1 = Math.min(H - 1, y1 + m);
        const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.min(1, 900 / w, 600 / h), o = document.createElement("canvas");
        o.width = Math.round(w * k); o.height = Math.round(h * k);
        const og = o.getContext("2d"); og.imageSmoothingQuality = "high"; og.drawImage(c, x0, y0, w, h, 0, 0, o.width, o.height);
        const url = o.toDataURL("image/jpeg", 0.88); CROPS.set(src, url); ok(url);
      } catch (e) {CROPS.set(src, src); ok(src)}
    };
    im.onerror = () => ok(src);
    im.src = src;
  }).finally(() => CROPP.delete(src));
  CROPP.set(src, p); return p;
}
async function fixCrops(root) {
  await Promise.all([...root.querySelectorAll("[data-pc]")].map(async el => {const u = await cropSrc(el.dataset.pc); el.style.backgroundImage = `url("${u}")`; el.removeAttribute("data-pc")}));
}
/* Aperçus à l'écran : dès qu'une fiche apparaît, on recadre ses photos. */
new MutationObserver(ms => {for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && (n.matches("[data-pc]") || n.querySelector("[data-pc]"))) fixCrops(n.matches("[data-pc]") ? n.parentNode : n)}).observe(document.documentElement, {childList: true, subtree: true});

/* Durée lisible : 90 → « ${tdur(s.pause || 90)} », 120 → « 2 min », 45 → « 45 s ». */
const tdur = t => t >= 60 ? `${Math.floor(t / 60)} min${t % 60 ? " " + String(t % 60).padStart(2, "0") : ""}` : `${t} s`;

/* Outil PDF (400 Ko) chargé à la première fiche seulement, pour un démarrage plus léger. */
const LIBS = ["jspdf.umd.min.js"];
const loadScript = src => new Promise((ok, ko) => {const t = document.createElement("script"); t.src = src; t.onload = ok; t.onerror = () => ko(new Error("lib")); document.head.appendChild(t)});
let libsP = null;
const loadLibs = () => window.jspdf ? Promise.resolve() : libsP || (libsP = Promise.all(LIBS.map(loadScript)).catch(e => {libsP = null; throw e}));
window.mvLibs = loadLibs;
const loadQR = () => Promise.resolve();
function url32(value){
 if(!value||value==="none")return "";
 const u=new URL(String(value).trim());
 if(u.protocol!=="https:"||u.username||u.password||u.href.length>450)throw Error("Utilise un lien HTTPS de 450 caractères maximum, sans identifiants.");
 return u.href
}
async function pdf32(s,link,hi=true,comfort=false,guide=true,preview=false){await loadLibs();s=normal35(s);
 const url=url32(link),doc=new jspdf.jsPDF({unit:"pt",format:"a4",compress:true,putOnlyUsedFonts:true});
 const W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight(),margin=26,right=W-margin,width=right-margin,col=(width-14)/2,blue="#163451",teal="#006C70",ink="#23374A",muted="#445B6B",red="#A7352A",light="#EDF6F6";
 const clean=v=>String(v??"").replace(/\s+/g," ").replace(/→/g,"vers").replace(/[^\x20-\xffŒœ’–—“”]/g," ").trim();
 const font=(size,bold=false)=>{doc.setFont("helvetica",bold?"bold":"normal");doc.setFontSize(size)};
 const wrap=(t,w,size,b=false)=>{font(size,b);return doc.splitTextToSize(clean(t),w-2)};
 const txt=(t,x,y,z=11,b=false,color=ink,align="left")=>{font(z,b);doc.setTextColor(color);doc.text(clean(t),x,y,{align})};
 const lines=(a,x,y,z,b=false,color=ink)=>{for(const t of a){txt(t,x,y+z,z,b,color);y+=z*1.17}return y};
 const box=(x,y,w,h,c)=>{doc.setFillColor(c);doc.rect(x,y,w,h,"F")};
 const img=(im,x,y,w,h)=>{const k=Math.min(w/im.width,h/im.height);doc.addImage(im.src,im.type,x+(w-im.width*k)/2,y+(h-im.height*k)/2,im.width*k,im.height*k)};
 async function picture(src){
  if(!src)return null;
  try{const im=new Image();im.src=await cropSrc(src);await im.decode();if(!/^data:image\/(png|jpeg)/.test(im.src)&&!/\.jpe?g(\?|$)/i.test(im.src))return null;return {src:im.src,type:im.src.startsWith("data:image/png")?"PNG":"JPEG",width:im.naturalWidth,height:im.naturalHeight}}catch{return null}
 }
 const game=s.game||(s.dice?"de":""),kind=game||s.fmt||"circuit",tab=kind==="tabata",serie=kind==="serie",N=s.exos.length;
 const f58=window.FMT58&&FMT58.is(s),format=s.routine?"Routine":({cartes:"Cartes",de:"Dé",tabata:"Tabata",serie:"Séries",circuit:"Circuit",...(window.FMT58?FMT58.NAME:{})})[kind]||"Circuit";
 const suitNames=["Coeur","Pique","Trèfle","Carreau"],label=i=>game==="cartes"?suitNames[i]:game==="de"?"Dé "+(i+1):String(i+1).padStart(2,"0");
 const time=t=>t>=60?Math.floor(t/60)+" min"+(t%60?" "+t%60+" s":""):t+" s";
 const rest=s.rest??(tab?10:30),pause=time(+s.pause||(tab?120:90)),work=s.work||(tab?20:30),R=s.rounds||(tab?8:3);
 const rule=s.routine?s.obj:f58?FMT58.text(s).d:game==="cartes"?(window.FMT58?FMT58.cardText(s.lv58):"54 cartes · Couleur = exercice · Valeur = répétitions · Joker = 30 s de repos"):game==="de"?(s.draws||30)+" lancers · Suivre le numéro du dé, sans récupération programmée":tab||serie?R+" séries par exercice · "+(tab?work+" s d’effort":"Dose indiquée")+" · "+rest+" s de repos entre séries · "+pause+" entre exercices":R+" tours · "+(recovery28.custom(s)?"Récupération indiquée par exercice":rest+" s de récupération")+" · "+pause+" entre les tours";
 let qr;
 if(url){const q=qrcode(0,"M");q.addData(url);q.make();let n=q.getModuleCount();qr=()=>{
  const size=86,x=right-size,y=13,k=size/(n+8);
  box(x,y,size,size,"#FFFFFF");
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))box(x+(j+4)*k,y+(i+4)*k,k+.025,k+.025,blue);
  txt("Scannez-moi",x+43,107,9,true,blue,"center");doc.link(x,y,size,96,{url});
 }}
 const title=s.title||"RENFORCEMENT MUSCULAIRE",tw=width-(qr?102:0);
 const coral="#FCE9E5";
 function round(x,y,w,h,color,r=5){doc.setFillColor(color);doc.roundedRect(x,y,w,h,r,r,"F")}
 function head(guide=false){
  /* Pavé du niveau aux couleurs de l'échelle commune (1 à 5) ; anciennes fiches sans niveau : turquoise. */
  const LC={1:["#8FD3D1","#0B4F50"],2:["#00797A","#FFFFFF"],3:["#1B3454","#FFFFFF"],4:["#FFAE97","#6B2410"],5:["#C4482A","#FFFFFF"]}[+s.lv]||["#009B9D","#FFFFFF"];
  box(0,0,W,6,blue);round(margin,21,59,64,LC[0],7);
  function centered(v,y,z){font(z,true);txt(v,margin+29.5,y,Math.min(z,z*51/Math.max(1,doc.getTextWidth(clean(v)))),true,LC[1],"center")}
  centered(s.tile||"MOUV’",40,9);centered(s.disp||"01",73,28);
  if(qr)qr();
  const x=margin+71,w=tw-71;
  let y=lines(wrap(guide?"GUIDE DE SÉANCE":title,w,20,true),x,20,20,true,blue)+5;
  y=lines(wrap("Objectif · "+(s.obj||format),w,11,true),x,y,11,true)+4;
  y=lines(wrap(format.toUpperCase()+"    /    "+recovery28.label(s),w,10,true),x,y,10,true,teal);
  y=Math.max(90,y+4);
  if(!guide)y=lines(wrap("Matériel · "+(matTxt(s.mat)||"Aucun"),tw,10),margin,y,10,false,muted);
  y=Math.max(y+8,qr?113:100);box(margin,y,width,1,blue);y+=10;
  if(guide)return y;
  const side=s.routine?0:130,a=wrap(rule,width-2*side-17,10,true),h=Math.max(42,14+a.length*12);
  if(side)["ÉCHAUFFEMENT","RETOUR AU CALME"].forEach((v,i)=>{const u=i?right-120:margin;round(u,y,120,h,light);txt(v,u+8,y+16,9,true,blue);txt("5 min",u+8,y+31,10)});
  round(margin+side,y,width-2*side,h,coral);lines(a,margin+side+8,y+6,10,true,red);
  return y+h+11
 }
 const footer=(i,total)=>{box(margin,H-38,width,1,teal);txt(((()=>{let n=s.author;if(n==null)try{n=JSON.parse(localStorage.getItem("bib-name")||"null")}catch(e){}n=String(n||"").trim();return n?n+"  ·  ":""})())+"Enseignant APA     /     Créé avec Moviaden",margin,H-21,9,true,blue);txt(format+"   ·   "+i+" / "+total,right,H-21,9,true,teal,"right")};
 const cards=await Promise.all(s.exos.map(async(e,i)=>{
  const x={...e.x,...(APP.tx?.(e.x.name)||{})},v=APP.neighbors?.(x.name,posOk(+s.lv||s.tile),s.group29)||{};
  const alt=(a,k)=>e[a]??(v[a]||(!s.group29&&x.levels?.[k]?.[0])||"");
  let dose=game==="cartes"?"Selon la carte":tab?work+" s":e.dose||(s.routine?"":work+" s");
  if(twoSides27(e,s))dose+=tab?" · D/G alternés":(/côté|cote/i.test(dose)?"":" par côté")+" · Changez en 5 s";
  if(!s.routine&&recovery28.custom(s)&&i<N-1)dose+="  ·  Récup "+recovery28.after(e,s)+" s";
  let photo=await picture(e.img||x.img||APP.imgPdf?.(x.name));
  if(!photo&&x.svg?.[1]){
   const svg=x.svg[1].replace(/<svg([^>]*)>/,'<svg $1><style>'+PICTO_CSS+'</style>');
   photo=await picture("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg))
  }
  return {x,i,photo,dose,alts:s.routine?[]:[alt("easy",0),alt("hard",2)]}
 }));
 const missing=cards.filter(c=>!c.photo);
 if(missing.length&&!await mvAsk("Illustration indisponible pour "+missing.map(c=>c.x.name).join(", ")+". Continuer avec un repère texte ?",{ok:"Continuer"}))throw Error("Export annulé.");
 const compact=!comfort&&N>=5&&N<=6;
 const z=comfort?12:compact?9.5:10.5,small=comfort?11:compact?8.6:9.5;
 function measure(c,w){
  const u=c.x,parts=[];
  const add=(str,size,b,color)=>{if(str)parts.push({a:wrap(str,w-12,size,b),size,b,color})};
  add(label(c.i)+"  "+u.name.toUpperCase(),comfort?14:compact?10.7:12,true,blue);
  add(u.zone,small,false,muted);
  const tags=[u.static?"II   STATIQUE":"MOUVEMENT",...c.dose.split("  ·  ")].filter(Boolean);
  let offset=0,row=0;
  tags.forEach((v,i)=>{font(small,true);const len=doc.getTextWidth(clean(v))+16;
   if(len>w-12){add(v,small,true,red);return}
   if(offset+len>w-12){row++;offset=0}
   parts.push({tag:v,len,offset,row,i});offset+=len+5
  });
  parts.push({gap:(row+1)*(small+9)+2});
  if(u.prep27)add("Préparation · "+u.prep27,small,false,muted);
  add(u.move||u.dep,z,false,ink);
  add((u.cues||[]).join(" · "),small,false,muted);
  const alternatives=c.alts.map(t=>t?wrap(t,(w-6)/2-15,small):[]);
  const aheight=alternatives.some(a=>a.length)?24+Math.max(...alternatives.map(a=>a.length))*small*1.17:0;
  return {c,parts,alternatives,aheight,height:parts.reduce((s,p)=>s+(p.tag?0:p.gap||p.a.length*p.size*1.17+3),0)+aheight+16}
 }
 let y0=head(),bottom=H-(s.routine||guide?44:78),space=bottom-y0;
 function pagePlan(list){
  const each=(list.length<=2&&list.length===1)?width:col,rows=[];
  for(let j=0;j<list.length;j+=2)rows.push(list.slice(j,j+2).map(c=>measure(c,each)));
  const h=space/rows.length;
  if(compact&&list.length>=5){
   const heights=rows.map(row=>Math.max(...row.map(m=>m.height)));
   const available=(space-heights.reduce((a,b)=>a+b,0))/rows.length;
   if(available>=49)return [{rows,h,each,sizes:heights.map(v=>v+available)}];
   throw Error("Le texte dépasse le recto. Raccourcis les consignes ou choisis Confort pour répartir les exercices sur deux pages.");
  }
  if(rows.some(row=>row.some(m=>m.height+(comfort?85:63)>h))){
   if(list.length===1)throw Error("Texte trop long pour une page A4. Raccourcis la consigne de "+list[0].x.name);
   const cut=Math.ceil(list.length/2);return [...pagePlan(list.slice(0,cut)),...pagePlan(list.slice(cut))]
  }
  return [{rows,h,each}]
 }
 const pages=[];
 const cap=comfort||N>6?4:6;
 for(let j=0;j<N;j+=cap)pages.push(...pagePlan(cards.slice(j,j+cap)));
 const total=pages.length+(s.routine||!guide?0:1);if(preview)return total;
 pages.forEach(({rows,h,each,sizes},p)=>{
  if(p){doc.addPage();head()}
  rows.forEach((row,r)=>row.forEach(({c,parts,alternatives,aheight},k)=>{
   const x=margin+k*(each+14),y=y0+(sizes?sizes.slice(0,r).reduce((a,b)=>a+b,0):h*r),end=y+(sizes?sizes[r]:h)-7;
   box(x,y+4,3,15,"#009B9D");let t=y+3;
   for(const a of parts){
    if(a.tag){const u=x+5+a.offset,v=t+a.row*(small+9);round(u,v,a.len,small+6,[light,red,coral][a.i]||coral,7);txt(a.tag,u+8,v+small+1,small,true,[teal,"#FFFFFF",red][a.i]||red)}
    else if(a.gap)t+=a.gap;
    else t=lines(a.a,x+7,t,a.size,a.b,a.color)+3;
   }
   if(c.photo)img(c.photo,x+5,t,each-10,end-aheight-t-4);
   else txt("Illustration indisponible",x+5,t+22,small,true,red);
   let pos=end-aheight;
   alternatives.forEach((a,i)=>{if(!a.length)return;const w=(each-6)/2,u=x+i*(w+6),color=i?red:teal;
    round(u,pos,w,aheight,light);box(u,pos,3,aheight,color);txt(i?"+  PLUS DIFFICILE":"-  PLUS FACILE",u+7,pos+12,9,true,color);lines(a,u+7,pos+15,small)
   })
  }));
  if(!s.routine&&!guide)lines(wrap("Arrêtez en cas de douleur, malaise, vertige, palpitations ou essoufflement inhabituel. Urgence · 15 ou 112. Cette fiche ne remplace pas un avis médical.",width,10),margin,H-73,10,false,red);
  footer(p+1,total)
 });
 if(!s.routine&&guide){
  doc.addPage();let y=head(true);
  function block(t,v){
   txt(t,margin,y+13,12,true,teal);
   y=lines(wrap(v,width,11),margin,y+18,11,false,ink)+12;
  }
  /* Pictos aux couleurs de l'appli (à la place des anciens dessins) */
  const PICTO=['<path d="M32 14a18 18 0 1 1-15.6 9" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M13 13l3.6 10.4L27 20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="32" r="5" fill="#FF7A59"/>',
   '<path d="M14 24c4-4 8-4 12 0s8 4 12 0 8-4 12 0M14 34c4-4 8-4 12 0s8 4 12 0 8-4 12 0M14 44c4-4 8-4 12 0s8 4 12 0 8-4 12 0" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>'];
  const icons=await Promise.all(PICTO.map(p=>new Promise(res=>{const im=new Image();im.onload=()=>{const c=document.createElement("canvas");c.width=c.height=192;c.getContext("2d").drawImage(im,0,0,192,192);res(c.toDataURL("image/png"))};im.onerror=()=>res(null);
   im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="192" height="192"><rect width="64" height="64" rx="16" fill="#00A4A6"/>'+p+'</svg>')})));
  ["ÉCHAUFFEMENT","RETOUR AU CALME"].forEach((a,i)=>{
   const x=margin+i*(col+14);box(x,y,3,15,teal);txt(a+"   ·   5 MIN",x+8,y+12,12,true,blue);
   round(x,y+23,col,88,light);if(icons[i])doc.addImage(icons[i],"PNG",x+10,y+38,50,50);
   txt(i?"Étirements et relaxation":"Mobilité articulaire",x+69,y+46,11,true,teal);
   lines(wrap(i?"Revenir au calme à son rythme, sans forcer, en respirant.":"Mobiliser doucement toutes les articulations, de la tête aux pieds.",col-78,11),x+69,y+56,11)
  });y+=122;
  block(""+format.toUpperCase(),game==="cartes"?(window.FMT58?FMT58.cardText(s.lv58)+".":"Coeur, pique, trèfle et carreau indiquent le mouvement. Après un joker, 30 s de repos."):game==="de"?"Faire l’exercice correspondant à chaque lancer. Si le même chiffre apparaît trois fois de suite, relancer le dé.":tab?"Finir les intervalles d’un exercice avant de passer au suivant. Repère d’effort de la fiche Tabata · 7 à 8 sur 10.":serie?"Terminer les séries d’un exercice avant de passer au suivant. Respecter les temps de récupération indiqués.":"Suivre les numéros dans l’ordre et reprendre au premier exercice à chaque tour. Repère du circuit · 5 à 6 sur 10.");
  txt("FAIRE ÉVOLUER LA SÉANCE   ·   Un seul changement à la fois",margin,y+11,11,true,blue);y+=20;
  ["PLUS FACILE","PLUS DIFFICILE"].forEach((v,i)=>{
   const x=margin+i*(col+14);txt(v,x,y+11,10,true,i?red:teal);
   ["Effort","Récupération","Amplitude","Appui"].forEach((k,j)=>{
    const t=y+29+j*16;txt(k,x,t,10,true,blue);txt((i?["Allonger la durée","Raccourcir la pause","Augmenter le mouvement","Réduire l’appui"]:["Réduire la durée","Allonger la pause","Réduire le mouvement","Ajouter un appui"])[j],x+94,t,10);box(x,t+4,col,0.8,light)
   })
  });y+=92;txt("MON EFFORT SUR 10",margin,y+11,12,true,blue);y+=20;
  ["Très facile","Facile","Difficile","Très difficile","Maximal"].forEach((v,i)=>{
   const x=margin+i*width/5,color=i<3?blue:"#FFFFFF";round(x,y,width/5-2,38,["#A2CED7","#69BEB1","#FFBD74","#C84932","#992524"][i]);
   txt(["0 à 2","3 à 4","5 à 6","7 à 8","9 à 10"][i],x+8,y+15,10,true,color);txt(v,x+8,y+29,10,true,color)
  });y+=46;
  block("MON SUIVI","Après chaque séance, noter la date, ce qui a été fait et l’effort ressenti sur 10.");
  const cols=["Date",game==="cartes"?"Cartes":game==="de"?"Lancers":tab||serie?"Séries":"Tours","Effort /10","Remarques"];
  const widths=[84,70,74,width-228];
  const room=H-152-y,count=Math.min(12,Math.floor(room/24)-1),rh=Math.min(30,room/(count+1));
  if(count<2)throw Error("En-tête trop long pour le tableau de suivi. Raccourcis le titre ou l’objectif.");
  for(let i=0;i<=count;i++){
   let x=margin;const h=i?rh:24;
   cols.forEach((v,j)=>{if(!i)box(x,y,widths[j],h,blue);doc.setDrawColor("#97ABBB");doc.rect(x,y,widths[j],h);if(!i)txt(v,x+widths[j]/2,y+16,10,true,"#FFFFFF","center");x+=widths[j]});y+=h
  }
  box(margin,H-144,width,95,"#FCEFEA");
  txt("SÉCURITÉ    /    ARRÊTEZ-VOUS SI…",margin+10,H-124,11,true,red);
  lines(wrap("Douleur dans la poitrine, palpitations, malaise ou vertige, essoufflement inhabituel qui ne passe pas au repos, douleur articulaire vive. Respirez sans bloquer. Urgence · 15 ou 112. Cette fiche ne remplace pas un avis médical.",width-26,11),margin+10,H-116,11,false,ink);
  footer(total,total)
 }
 return doc.output("arraybuffer")
}

window.FICHE = {recto, pdf:pdf32, url32, loadQR, qrSvg, die, suit, fixCrops, tdur};
}
