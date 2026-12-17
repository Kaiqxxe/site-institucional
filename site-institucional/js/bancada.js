/**
 * Bancada interativa da Visao Informatica:
 * computador, notebook, nobreak e impressora em desenho isometrico Hairline.
 * Suporta ponteiro, toque, sincronizacao externa e navegacao por teclado.
 */
const {
  Cam, facing, fillet, fit, poly, proj, rad, ringAt, rrect, seg, unproj,
  tdone, tset, tval, tween, disposer, flatDot, mk, place, pointer, prism, put, reflect, register, rings, solid,
} = HL;

const PX0 = -8, PY0 = -8, PX1 = 128, PY1 = 112, PB = 7;
const PARTS = [
  { key: "computadores", code: "PC 01", x0: 4, y0: 4, x1: 46, y1: 44, h: 48, hitZ: 24, r: 3.5, b: 1.1 },
  { key: "notebooks", code: "NB 02", x0: 60, y0: 6, x1: 114, y1: 44, h: 36, hitZ: 14, r: 3.5, b: 1.1 },
  { key: "nobreaks", code: "UPS 03", x0: 8, y0: 60, x1: 42, y1: 96, h: 28, hitZ: 15, r: 4, b: 1.2 },
  { key: "impressoras", code: "PRT 04", x0: 56, y0: 58, x1: 114, y1: 98, h: 22, hitZ: 12, r: 4, b: 1.2 },
];

function drawSolid(P, front, x0, y0, x1, y1, r, b, z0, z1) {
  const [ring, inner] = rings(x0, y0, x1, y1, r, b);
  return prism(P, front, ring, inner, z0, z1);
}

function drawComputer(P, front, p, lift) {
  const z0 = lift;
  const base = drawSolid(P, front, p.x0 + 8, p.y0 + 16, p.x1 - 4, p.y1 - 4, 2.5, 0.9, z0, z0 + 4);
  const col = drawSolid(P, front, p.x0 + 17, p.y0 + 11, p.x0 + 27, p.y0 + 21, 1.5, 0.6, z0 + 4, z0 + 11);
  const scr = drawSolid(P, front, p.x0 + 2, p.y0 + 2, p.x1, p.y0 + 14, 2.5, 1.0, z0 + 10, z0 + 44);
  const bezel = seg(P(p.x0 + 6, p.y0 + 14, z0 + 15), P(p.x1 - 4, p.y0 + 14, z0 + 15)) +
    seg(P(p.x0 + 6, p.y0 + 14, z0 + 39), P(p.x1 - 4, p.y0 + 14, z0 + 39));
  return { extra: base, neck: col, top: scr, feat: bezel, dotPt: P(p.x1 - 6, p.y1 - 8, z0 + 4) };
}

function drawNotebook(P, front, p, lift) {
  const z0 = lift, z1 = lift + 4.2;
  const base = drawSolid(P, front, p.x0, p.y0 + 12, p.x1, p.y1, 3, 1.0, z0, z1);
  const kb = seg(P(p.x0 + 6, p.y0 + 17, z1), P(p.x1 - 6, p.y0 + 17, z1)) +
    seg(P(p.x0 + 6, p.y0 + 23, z1), P(p.x1 - 6, p.y0 + 23, z1)) +
    seg(P(p.x0 + 18, p.y1 - 7, z1), P(p.x1 - 18, p.y1 - 7, z1));
  const th = rad(-15), s = Math.sin(th), c = Math.cos(th), H = 31, W = p.x1 - p.x0;
  const shape = fillet([[0, 0], [W, 0], [W, H], [0, H]], [2, 2, 3, 3]);
  const w = (u, v) => P(p.x0 + u, p.y0 + 12 + v * s, z1 + v * c);
  const scr = seg(w(4, 4), w(W - 4, 4)) + seg(w(W - 4, 4), w(W - 4, H - 4)) +
    seg(w(W - 4, H - 4), w(4, H - 4)) + seg(w(4, H - 4), w(4, 4));
  return { extra: base, lid: poly(shape.map((q) => w(q[0], q[1]))), feat: kb + scr, dotPt: P(p.x0 + 7, p.y1 - 4, z1) };
}

function drawNobreak(P, front, p, lift) {
  const z0 = lift, z1 = lift + p.h;
  const body = drawSolid(P, front, p.x0, p.y0, p.x1, p.y1, p.r, p.b, z0, z1);
  const feat = seg(P(p.x0 + 7, p.y1, z0 + 17), P(p.x1 - 7, p.y1, z0 + 17)) +
    seg(P(p.x0 + 7, p.y1, z0 + 12), P(p.x1 - 7, p.y1, z0 + 12)) +
    seg(P(p.x1, p.y0 + 7, z1 - 7), P(p.x1, p.y1 - 7, z1 - 7)) +
    seg(P(p.x1, p.y0 + 7, z1 - 12), P(p.x1, p.y1 - 7, z1 - 12));
  return { top: body, feat, dotPt: P((p.x0 + p.x1) / 2, p.y1 - 5, z1) };
}

function drawPrinter(P, front, p, lift) {
  const z0 = lift, z1 = lift + p.h;
  const W = 28, H = 20, px0 = (p.x0 + p.x1 - W) / 2, py0 = p.y0 + 9;
  const th = rad(-16), s = Math.sin(th), c = Math.cos(th);
  const sheet = fillet([[0, 0], [W, 0], [W, H], [0, H]], [1.5, 1.5, 2, 2]);
  const w = (u, v) => P(px0 + u, py0 + v * s, z1 - 4 + v * c);
  const paper = poly(sheet.map((q) => w(q[0], q[1])));
  const body = drawSolid(P, front, p.x0, p.y0 + 6, p.x1, p.y1 - 4, p.r, p.b, z0, z1 - 5);
  const scan = drawSolid(P, front, p.x0 + 2, p.y0 + 8, p.x1 - 2, p.y1 - 6, 3, 1.0, z1 - 5, z1);
  const tray = drawSolid(P, front, px0 + 2, p.y1 - 4, px0 + W - 2, p.y1 + 5, 1.5, 0.5, z0 + 2, z0 + 4.5);
  return { extra: body, neck: tray, paper, top: scan, feat: "", dotPt: P(p.x1 - 9, p.y1 - 10, z1) };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let liftMax = value, pinned = 0, act = -1;

  const C = Cam(45, 0.5, 1.54);
  fit(C, [
    [PX0, PY0, -PB], [PX1, PY1, -PB], [PX1, PY0, -PB], [PX0, PY1, -PB],
    [4, 4, 44 + 28], [60, 6, 36 + 28], [56, 98, 22 + 28],
  ], 200, 178);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const pOut = rrect(PX0, PY0, PX1, PY1, 9, 6), pIn = rrect(PX0 + 2.2, PY0 + 2.2, PX1 - 2.2, PY1 - 2.2, 6.8, 6);
  reflect(svg, g, P, front, pOut, -PB, 12);
  put(solid(g), prism(P, front, pOut, pIn, -PB, 0));

  for (const p of PARTS) {
    mk("path", { d: poly(ringAt(P, rrect(p.x0 - 2, p.y0 - 2, p.x1 + 2, p.y1 + 2, 5, 5), 0.2)), class: "nf lo" }, g);
  }

  const order = [0, 2, 1, 3];
  const els = [];
  for (const idx of order) {
    const p = PARTS[idx];
    const grp = mk("g", {}, g);
    const guide = mk("path", { class: "dash nf" }, grp);
    const paper = idx === 3 ? mk("path", { class: "lo" }, grp) : null;
    const extra = (idx === 0 || idx === 1 || idx === 3) ? solid(grp) : null;
    const neck = (idx === 0 || idx === 3) ? solid(grp) : null;
    const top = idx !== 1 ? solid(grp) : null;
    const lid = idx === 1 ? mk("path", { class: "sil" }, grp) : null;
    const feat = mk("path", { class: "nf lo" }, grp);
    const dot = flatDot(grp, C, 1.7, idx === 0 ? "dot" : "dot m");
    els[idx] = { p, grp, guide, paper, extra, neck, top, lid, feat, dot, z: tween(idx === 0 ? 14 : 0), drawn: NaN };
  }

  function drawOne(idx, lift) {
    if (Math.abs(lift - els[idx].drawn) < 0.01) return;
    const it = els[idx], p = it.p;
    it.drawn = lift;
    it.guide.setAttribute("d", lift > 1.5
      ? seg(P(p.x0 + 2, p.y1 - 2, 0.2), P(p.x0 + 2, p.y1 - 2, lift)) +
        seg(P(p.x1 - 2, p.y1 - 2, 0.2), P(p.x1 - 2, p.y1 - 2, lift)) +
        seg(P(p.x1 - 2, p.y0 + 2, 0.2), P(p.x1 - 2, p.y0 + 2, lift))
      : "");
    const d = idx === 0 ? drawComputer(P, front, p, lift)
      : idx === 1 ? drawNotebook(P, front, p, lift)
      : idx === 2 ? drawNobreak(P, front, p, lift)
      : drawPrinter(P, front, p, lift);
    if (it.paper) it.paper.setAttribute("d", d.paper);
    if (it.extra) put(it.extra, d.extra);
    if (it.neck) put(it.neck, d.neck);
    if (it.top) put(it.top, d.top);
    if (it.lid) it.lid.setAttribute("d", d.lid);
    it.feat.setAttribute("d", d.feat);
    place(it.dot, d.dotPt);
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (let i = 0; i < 4; i++) {
      drawOne(i, tval(els[i].z, now));
      if (!tdone(els[i].z, now)) moving = true;
    }
    return moving;
  });
  bag.add(B.unregister);

  function hit([sx, sy]) {
    for (const idx of [3, 1, 2, 0]) {
      const p = PARTS[idx], [wx, wy] = unproj(C, sx, sy, p.hitZ);
      if (wx >= p.x0 - 5 && wx <= p.x1 + 5 && wy >= p.y0 - 5 && wy <= p.y1 + 5) return idx;
    }
    return -1;
  }

  function setActive(a, force) {
    const next = a < 0 ? pinned : a;
    if (next === act && !force) return;
    const now = performance.now(), from = next >= 0 ? next : Math.max(0, act);
    act = next;
    for (let i = 0; i < 4; i++) {
      const target = next < 0 ? (i === 0 ? 12 : 0) : (i === next ? (pinned >= 0 && a < 0 ? Math.min(liftMax, 14) : liftMax) : 0);
      tset(els[i].z, target, now, Math.abs(i - from) * 40);
      const hi = next >= 0 ? i === next : i === 0;
      if (els[i].top) els[i].top.sil.classList.toggle("hi", hi);
      if (els[i].extra) els[i].extra.sil.classList.toggle("hi", hi);
      if (els[i].neck) els[i].neck.sil.classList.toggle("hi", hi);
      if (els[i].lid) els[i].lid.classList.toggle("hi", hi);
      els[i].feat.classList.toggle("hi", next >= 0 && i === next);
      els[i].dot.setAttribute("class", hi ? "dot" : "dot m");
    }
    read.textContent = next < 0 ? "PC 01" : PARTS[next].code;
    B.wake();
  }

  setActive(0, true);

  bag.on(stage, "bancada:sync", (e) => {
    const idx = PARTS.findIndex((p) => p.key === e.detail?.key);
    if (idx >= 0) {
      pinned = idx;
      setActive(idx, true);
    }
  });

  bag.on(stage, "keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const dir = e.key === "ArrowRight" ? 1 : -1;
    const next = (pinned + dir + PARTS.length) % PARTS.length;
    pinned = next;
    setActive(next, true);
    stage.dispatchEvent(new CustomEvent("bancada:select", { detail: { index: next, key: PARTS[next].key } }));
  });

  bag.add(pointer(stage, {
    move: (pt) => setActive(hit(pt)),
    down: (pt) => {
      const idx = hit(pt);
      if (idx >= 0) {
        pinned = idx;
        setActive(idx, true);
        stage.dispatchEvent(new CustomEvent("bancada:select", { detail: { index: idx, key: PARTS[idx].key } }));
      }
    },
    leave: () => setActive(-1),
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { liftMax = v; if (act >= 0) { tset(els[act].z, liftMax, performance.now(), 0); B.wake(); } },
    destroy: bag.dispose,
  };
}

hairline({
  name: "bancada",
  means: "Quatro equipamentos da Visao Informatica na bancada tecnica: computador, notebook, nobreak e impressora.",
  rules: [1, 2, 4, 9],
  range: [12, 22, 30],
  tour: [[202, 134], [258, 178], [142, 186], [202, 232], null],
  mount,
});
