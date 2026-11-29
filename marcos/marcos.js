/* Marcos decorativos de Rubeats · se dibujan en SVG al tamaño exacto de la fuente (cualquier formato).
   Uso: <script src="marcos.js"></script><script>dibujaMarco("barroco")</script>
   Opciones: ?grosor=1.2 (más grueso) o ?grosor=0.8 (más fino) · ?texto=@rubeatss (solo en algunos) */
(function () {
  "use strict";
  const q = new URLSearchParams(location.search);
  const n2 = (v) => Math.round(v * 100) / 100;
  const f = n2;

  // ---------- degradados reutilizables
  const metal = (id, w, h, stops) =>
    `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${w}" y2="${h}">` +
    stops.map((s, i) => `<stop offset="${f(i / (stops.length - 1))}" stop-color="${s}"/>`).join("") + `</linearGradient>`;
  const ORO = ["#fff6c2", "#e9bf55", "#8e5d10", "#f7dc84", "#b9811f", "#ffefa3", "#a8721a", "#f3d36f", "#8e5d10", "#ffe9a0"];
  const PLATA = ["#ffffff", "#cfd4dc", "#7d8592", "#f4f6f9", "#a9b0bc", "#ffffff", "#8b93a1", "#e9edf2", "#9aa2af", "#ffffff"];

  const ring = (w, h, a, th) =>
    `M${f(a)},${f(a)}H${f(w - a)}V${f(h - a)}H${f(a)}Z M${f(a + th)},${f(a + th)}V${f(h - a - th)}H${f(w - a - th)}V${f(a + th)}Z`;

  // puntos repartidos por el perímetro, con la normal hacia dentro
  function perimetro(w, h, o, paso, salto) {
    const out = [], lados = [
      { x0: o + salto, y0: o, x1: w - o - salto, y1: o, nx: 0, ny: 1 },
      { x0: w - o, y0: o + salto, x1: w - o, y1: h - o - salto, nx: -1, ny: 0 },
      { x0: w - o - salto, y0: h - o, x1: o + salto, y1: h - o, nx: 0, ny: -1 },
      { x0: o, y0: h - o - salto, x1: o, y1: o + salto, nx: 1, ny: 0 }];
    lados.forEach((l, side) => {
      const len = Math.hypot(l.x1 - l.x0, l.y1 - l.y0), n = Math.max(1, Math.round(len / paso));
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n;
        out.push({ x: l.x0 + (l.x1 - l.x0) * u, y: l.y0 + (l.y1 - l.y0) * u, nx: l.nx, ny: l.ny,
                   tx: (l.x1 - l.x0) / len, ty: (l.y1 - l.y0) / len, side, i, n });
      }
    });
    return out;
  }

  // espiral que se afina (devuelve polígono + punta)
  function voluta(cx, cy, r0, vueltas, w0, a0, dir) {
    const N = 70, k = Math.log(0.16) / (vueltas * 2 * Math.PI), P = [];
    for (let i = 0; i <= N; i++) {
      const th = (i / N) * vueltas * 2 * Math.PI, r = r0 * Math.exp(k * th), a = a0 + dir * th;
      P.push([cx + r * Math.cos(a), cy + r * Math.sin(a), 1 - i / N]);
    }
    const L = [], R = [];
    for (let i = 0; i <= N; i++) {
      const p = P[i], q2 = P[Math.min(N, i + 1)], p0 = P[Math.max(0, i - 1)];
      let tx = q2[0] - p0[0], ty = q2[1] - p0[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
      const wd = w0 * (0.18 + 0.82 * p[2]);
      L.push([p[0] - ty * wd, p[1] + tx * wd]); R.push([p[0] + ty * wd, p[1] - tx * wd]);
    }
    const d = "M" + L.map((p) => f(p[0]) + "," + f(p[1])).join("L") + "L" + R.reverse().map((p) => f(p[0]) + "," + f(p[1])).join("L") + "Z";
    return { d, fin: P[N] };
  }

  const hoja = (s) => `M0,0C${f(s * .34)},${f(-s * .2)} ${f(s * .34)},${f(-s * .62)} 0,${f(-s)}C${f(-s * .34)},${f(-s * .62)} ${f(-s * .34)},${f(-s * .2)} 0,0Z`;

  function estrella(x, y, r, fill) {
    const k = r * 0.16;
    return `<path d="M${f(x)},${f(y - r)}L${f(x + k)},${f(y - k)}L${f(x + r)},${f(y)}L${f(x + k)},${f(y + k)}L${f(x)},${f(y + r)}L${f(x - k)},${f(y + k)}L${f(x - r)},${f(y)}L${f(x - k)},${f(y - k)}Z" fill="${fill}"/>`;
  }

  // =====================================================================  ESTILOS
  const ESTILOS = {};

  // ---- 1. Barroco dorado
  ESTILOS.barroco = (w, h, t) => {
    const s = t * 2.3, r0 = t * 0.72;
    let defs = metal("oro", w, h, ORO) +
      `<linearGradient id="oroc" gradientUnits="userSpaceOnUse" spreadMethod="reflect" x1="0" y1="0" x2="${f(t * 1.7)}" y2="${f(t * 1.7)}">` +
      ORO.map((c, i) => `<stop offset="${f(i / 9)}" stop-color="${c}"/>`).join("") + `</linearGradient>
      <radialGradient id="perla" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff9d6"/><stop offset=".45" stop-color="#e2b247"/><stop offset="1" stop-color="#6e4408"/></radialGradient>
      <radialGradient id="rubi" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ffb3b3"/><stop offset=".4" stop-color="#d4122e"/><stop offset="1" stop-color="#5b0010"/></radialGradient>
      <filter id="sombra" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="${f(t * 0.16)}"/></filter>`;
    let b = `<path d="${ring(w, h, t * 0.55, t * 0.5)}" fill="#000" opacity=".7" fill-rule="evenodd" filter="url(#sombra)"/>`;
    // capas de moldura
    b += `<path d="${ring(w, h, 0, t * 0.38)}" fill="url(#oro)" fill-rule="evenodd"/>`;
    b += `<path d="${ring(w, h, t * 0.38, t * 0.13)}" fill="#3a2208" fill-rule="evenodd"/>`;
    b += `<path d="${ring(w, h, t * 0.51, t * 0.36)}" fill="url(#oro)" fill-rule="evenodd"/>`;
    b += `<path d="${ring(w, h, t * 0.87, t * 0.13)}" fill="url(#oro)" fill-rule="evenodd"/>`;
    // hilos de luz y sombra
    b += `<path d="${ring(w, h, t * 0.38, 0.01)}" stroke="#fff6c2" stroke-opacity=".85" stroke-width="1.2" fill="none"/>`;
    b += `<path d="${ring(w, h, t * 0.875, 0.01)}" stroke="#3a2208" stroke-opacity=".7" stroke-width="1.4" fill="none"/>`;
    b += `<path d="${ring(w, h, t, 0.01)}" stroke="#fff3b0" stroke-opacity=".9" stroke-width="1.6" fill="none"/>`;
    b += `<path d="${ring(w, h, 0.6, 0.01)}" stroke="#3a2208" stroke-opacity=".6" stroke-width="1.2" fill="none"/>`;
    // ingletes
    for (const [x1, y1, x2, y2] of [[0, 0, t, t], [w, 0, w - t, t], [0, h, t, h - t], [w, h, w - t, h - t]])
      b += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#3a2208" stroke-opacity=".45" stroke-width="1.3"/>`;
    // perlas
    const dp = t * 0.3;
    for (const p of perimetro(w, h, t * 0.575, dp, s * 0.88))
      b += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(dp * 0.42)}" fill="url(#perla)"/>`;
    // adorno de esquina
    let c = "";
    c += `<g fill="url(#oroc)" stroke="#5a3a08" stroke-width="${f(t * 0.012)}" stroke-opacity=".7">`;
    for (const a of [14, 34, 56, 76]) {
      const L = a === 34 || a === 56 ? 1.55 : 1.2;
      c += `<path d="${hoja(t * L)}" transform="translate(${f(t)},${f(t)}) rotate(${a + 90 - 90}) rotate(-90) rotate(90)" />`;
    }
    c += `</g>`;
    // abanico de hojas desde la esquina interior (hacia la diagonal)
    c = `<g fill="url(#oroc)" stroke="#4a2e05" stroke-width="${f(t * 0.02)}" stroke-opacity=".9">`;
    for (const a of [8, 30, 52, 74]) {
      const L = a === 30 || a === 52 ? 1.75 : 1.3;
      c += `<path d="${hoja(t * L)}" transform="translate(${f(t * 0.9)},${f(t * 0.9)}) rotate(${a + 90})"/>`;
    }
    c += `</g>`;
    // espirales a lo largo de cada borde
    const v1 = voluta(t + s * 0.95, t + r0, r0, 1.6, t * 0.2, 1.5 * Math.PI, 1);
    const v2 = voluta(t + s * 0.95, t + r0, r0, 1.6, t * 0.2, 1.5 * Math.PI, 1);
    c += `<g fill="url(#oroc)" stroke="#5a3a08" stroke-width="${f(t * 0.012)}" stroke-opacity=".7"><path d="${v1.d}"/>` +
         `<path d="${v2.d}" transform="matrix(0 1 1 0 0 0)"/></g>`;
    c += `<circle cx="${f(v1.fin[0])}" cy="${f(v1.fin[1])}" r="${f(t * 0.1)}" fill="url(#perla)"/>` +
         `<circle cx="${f(v1.fin[1])}" cy="${f(v1.fin[0])}" r="${f(t * 0.1)}" fill="url(#perla)"/>`;
    // rosetón de la esquina
    const cx = t * 0.5, rr = t * 0.4;
    c += `<circle cx="${f(cx)}" cy="${f(cx)}" r="${f(rr * 1.12)}" fill="#3a2208" opacity=".55"/>` +
         `<circle cx="${f(cx)}" cy="${f(cx)}" r="${f(rr)}" fill="url(#oroc)" stroke="#5a3a08" stroke-width="1"/>`;
    for (let i = 0; i < 8; i++)
      c += `<ellipse cx="${f(cx)}" cy="${f(cx - rr * 0.58)}" rx="${f(rr * 0.2)}" ry="${f(rr * 0.34)}" fill="#f7dc84" stroke="#7a4f0c" stroke-width=".8" transform="rotate(${i * 45} ${f(cx)} ${f(cx)})"/>`;
    c += `<circle cx="${f(cx)}" cy="${f(cx)}" r="${f(rr * 0.3)}" fill="url(#rubi)" stroke="#5a3a08" stroke-width=".8"/>` +
         `<circle cx="${f(cx - rr * 0.08)}" cy="${f(cx - rr * 0.1)}" r="${f(rr * 0.08)}" fill="#fff" opacity=".8"/>`;
    // centros de cada lado: pequeña venera
    const med = (x, y, rot) =>
      `<g transform="translate(${f(x)},${f(y)}) rotate(${rot})"><path d="M0,${f(-t * .44)}C${f(t * .38)},${f(-t * .44)} ${f(t * .5)},${f(t * .2)} 0,${f(t * .44)}C${f(-t * .5)},${f(t * .2)} ${f(-t * .38)},${f(-t * .44)} 0,${f(-t * .44)}Z" fill="url(#oroc)" stroke="#5a3a08" stroke-width="1"/>` +
      [-2, -1, 0, 1, 2].map((k) => `<line x1="0" y1="${f(t * .34)}" x2="${f(k * t * .13)}" y2="${f(-t * .3)}" stroke="#7a4f0c" stroke-width="1"/>`).join("") +
      `<circle cx="0" cy="${f(t * .02)}" r="${f(t * .09)}" fill="url(#rubi)"/></g>`;
    let m = med(w / 2, t * 0.5, 0) + med(w / 2, h - t * 0.5, 180) + med(t * 0.5, h / 2, -90) + med(w - t * 0.5, h / 2, 90);
    const flip = [["", ""], [`translate(${w},0) scale(-1,1)`], [`translate(0,${h}) scale(1,-1)`], [`translate(${w},${h}) scale(-1,-1)`]];
    let esq = "";
    for (const tr of flip) esq += `<g ${tr[0] ? `transform="${tr[0]}"` : ""}>${c}</g>`;
    return { defs, body: b + m + esq };
  };

  // ---- 2. Art Déco (jazz)
  ESTILOS.deco = (w, h, t) => {
    const defs = metal("oro", w, h, ORO) + `<linearGradient id="oroc" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${f(t * 3)}" y2="${f(t * 3)}">` +
      ORO.map((c, i) => `<stop offset="${f(i / 9)}" stop-color="${c}"/>`).join("") + `</linearGradient>
      <filter id="brillo" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${f(t * 0.1)}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
    const li = (inset, grosor) => `<rect x="${f(inset)}" y="${f(inset)}" width="${f(w - 2 * inset)}" height="${f(h - 2 * inset)}" fill="none" stroke="url(#oro)" stroke-width="${f(grosor)}"/>`;
    let b = `<path d="${ring(w, h, 0, t * 0.62)}" fill="#0a0a10" fill-opacity=".92" fill-rule="evenodd"/>`;
    b += li(t * 0.07, t * 0.1) + li(t * 0.24, t * 0.035) + li(t * 0.55, t * 0.085) + li(t * 0.4, t * 0.02);
    // abanico en cada esquina
    let c = `<g stroke="url(#oroc)" fill="none" stroke-linecap="round">`;
    for (const r of [t * 0.9, t * 1.45, t * 2.0]) c += `<path d="M${f(r)},0A${f(r)},${f(r)} 0 0 1 0,${f(r)}" stroke-width="${f(t * 0.075)}"/>`;
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * (Math.PI / 2), r1 = t * 0.9, r2 = t * (i % 2 ? 1.65 : 2.0);
      c += `<line x1="${f(Math.cos(a) * r1)}" y1="${f(Math.sin(a) * r1)}" x2="${f(Math.cos(a) * r2)}" y2="${f(Math.sin(a) * r2)}" stroke-width="${f(t * 0.07)}"/>`;
    }
    c += `</g><path d="M0,0L${f(t * 0.9)},0A${f(t * 0.9)},${f(t * 0.9)} 0 0 1 0,${f(t * 0.9)}Z" fill="#0a0a10"/>` +
         `<path d="M0,0L${f(t * 0.9)},0A${f(t * 0.9)},${f(t * 0.9)} 0 0 1 0,${f(t * 0.9)}Z" fill="none" stroke="url(#oroc)" stroke-width="${f(t * 0.06)}"/>` +
         `<circle cx="${f(t * 0.3)}" cy="${f(t * 0.3)}" r="${f(t * 0.13)}" fill="url(#oroc)"/>`;
    const flip = ["", `translate(${w},0) scale(-1,1)`, `translate(0,${h}) scale(1,-1)`, `translate(${w},${h}) scale(-1,-1)`];
    let esq = flip.map((tr) => `<g ${tr ? `transform="${tr}"` : ""}>${c}</g>`).join("");
    // rombos centrales
    const rombo = (x, y, rot) => `<g transform="translate(${f(x)},${f(y)}) rotate(${rot})"><path d="M0,${f(-t * .3)}L${f(t * .26)},0L0,${f(t * .3)}L${f(-t * .26)},0Z" fill="#0a0a10" stroke="url(#oro)" stroke-width="${f(t * .05)}"/><path d="M0,${f(-t * .14)}L${f(t * .12)},0L0,${f(t * .14)}L${f(-t * .12)},0Z" fill="url(#oro)"/></g>`;
    const mid = rombo(w / 2, t * 0.31, 0) + rombo(w / 2, h - t * 0.31, 0) + rombo(t * 0.31, h / 2, 0) + rombo(w - t * 0.31, h / 2, 0);
    // chispas
    const ch = estrella(t * 2.25, t * 0.31, t * 0.2, "#fff3b0") + estrella(w - t * 2.25, t * 0.31, t * 0.2, "#fff3b0") +
               estrella(t * 2.25, h - t * 0.31, t * 0.2, "#fff3b0") + estrella(w - t * 2.25, h - t * 0.31, t * 0.2, "#fff3b0");
    return { defs, body: `<g filter="url(#brillo)">${b + esq + mid}</g>` + ch };
  };

  // ---- 3. Madera clásica
  ESTILOS.madera = (w, h, t) => {
    const defs = metal("oro", w, h, ORO) + `
      <filter id="vetaH" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.2" numOctaves="3" seed="4" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 .13  0 0 0 0 .06  0 0 0 0 .02  2.2 0 0 0 -.7"/><feComposite in2="SourceAlpha" operator="in"/></filter>
      <filter id="vetaV" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.2 0.004" numOctaves="3" seed="9" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 .13  0 0 0 0 .06  0 0 0 0 .02  2.2 0 0 0 -.7"/><feComposite in2="SourceAlpha" operator="in"/></filter>
      <filter id="sombra" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="${f(t * 0.16)}"/></filter>`;
    const lado = (pts, col, v) => `<polygon points="${pts}" fill="${col}"/><polygon points="${pts}" fill="#000" filter="url(#veta${v})"/>`;
    const P = {
      t: `0,0 ${w},0 ${w - t},${t} ${t},${t}`, r: `${w},0 ${w},${h} ${w - t},${h - t} ${w - t},${t}`,
      b: `${w},${h} 0,${h} ${t},${h - t} ${w - t},${h - t}`, l: `0,${h} 0,0 ${t},${t} ${t},${h - t}`};
    let b = `<path d="${ring(w, h, t * 0.8, t * 0.3)}" fill="#000" opacity=".65" fill-rule="evenodd" filter="url(#sombra)"/>`;
    b += lado(P.t, "#9a6236", "H") + lado(P.r, "#63391a", "V") + lado(P.b, "#4d2a12", "H") + lado(P.l, "#7e4c27", "V");
    // bisel: filete claro exterior y oscuro interior
    b += `<path d="${ring(w, h, t * 0.1, 0.01)}" fill="none" stroke="#e7b681" stroke-opacity=".55" stroke-width="${f(t * 0.05)}"/>`;
    b += `<path d="${ring(w, h, t * 0.33, 0.01)}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="${f(t * 0.04)}"/>`;
    b += `<path d="${ring(w, h, t * 0.38, 0.01)}" fill="none" stroke="#e7b681" stroke-opacity=".4" stroke-width="${f(t * 0.03)}"/>`;
    for (const [x1, y1, x2, y2] of [[0, 0, t, t], [w, 0, w - t, t], [0, h, t, h - t], [w, h, w - t, h - t]])
      b += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#1d0d03" stroke-opacity=".6" stroke-width="1.4"/>`;
    // pestaña dorada interior
    b += `<path d="${ring(w, h, t, t * 0.14)}" fill="url(#oro)" fill-rule="evenodd"/>`;
    b += `<path d="${ring(w, h, t * 1.14, 0.01)}" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="1.4"/>`;
    b += `<path d="${ring(w, h, t, 0.01)}" fill="none" stroke="#fff3b0" stroke-opacity=".85" stroke-width="1.2"/>`;
    // tornillos/remaches en esquinas
    const rem = (x, y) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(t * 0.1)}" fill="url(#oro)" stroke="#3a2208" stroke-width="1"/><line x1="${f(x - t * 0.07)}" y1="${f(y - t * 0.07)}" x2="${f(x + t * 0.07)}" y2="${f(y + t * 0.07)}" stroke="#3a2208" stroke-width="1.2"/>`;
    b += rem(t * 0.5, t * 0.5) + rem(w - t * 0.5, t * 0.5) + rem(t * 0.5, h - t * 0.5) + rem(w - t * 0.5, h - t * 0.5);
    return { defs, body: b };
  };

  // ---- 4. Rosas
  ESTILOS.rosas = (w, h, t) => {
    const defs = `<radialGradient id="rg" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ffc2d6"/><stop offset=".5" stop-color="#e8467f"/><stop offset="1" stop-color="#8e0f3d"/></radialGradient>
      <linearGradient id="hj" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fd18a"/><stop offset="1" stop-color="#1f6b3a"/></linearGradient>
      <linearGradient id="hj2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9be3a0"/><stop offset="1" stop-color="#2a7d45"/></linearGradient>
      <filter id="sombra" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${f(t * 0.06)}"/></filter>` + metal("oro", w, h, ORO);
    let b = `<path d="${ring(w, h, t * 0.78, 0.01)}" fill="none" stroke="url(#oro)" stroke-width="${f(t * 0.045)}" stroke-opacity=".9"/>`;
    // enredadera ondulada
    const o = t * 0.5, A = t * 0.13, onda = (w + h) / 2 > 0 ? t * 1.15 : 1;
    const lados = [[o, o, w - o, o, 0, 1], [w - o, o, w - o, h - o, -1, 0], [w - o, h - o, o, h - o, 0, -1], [o, h - o, o, o, 1, 0]];
    let tallo = "", hojas = "", capullos = "";
    lados.forEach(([x0, y0, x1, y1, nx, ny]) => {
      const len = Math.hypot(x1 - x0, y1 - y0), tx = (x1 - x0) / len, ty = (y1 - y0) / len, N = Math.round(len / 4);
      let d = "";
      for (let i = 0; i <= N; i++) {
        const s = (i / N) * len, off = Math.sin((s / onda) * Math.PI * 2) * A * Math.min(1, s / (t * 1.2), (len - s) / (t * 1.2));
        d += (i ? "L" : "M") + f(x0 + tx * s + nx * off) + "," + f(y0 + ty * s + ny * off);
      }
      tallo += `<path d="${d}" fill="none" stroke="#1f5a30" stroke-width="${f(t * 0.075)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#4fae63" stroke-width="${f(t * 0.03)}" stroke-linecap="round" stroke-opacity=".8"/>`;
      const paso = onda / 2, nH = Math.max(1, Math.floor((len - t * 3.4) / paso));
      for (let k = 0; k < nH; k++) {
        const s = t * 1.7 + k * paso + paso / 2 * 0, off = Math.sin((s / onda) * Math.PI * 2) * A, lado = k % 2 ? 1 : -1;
        const px = x0 + tx * s + nx * off, py = y0 + ty * s + ny * off;
        const ang = Math.atan2(ty, tx) * 180 / Math.PI;
        hojas += `<g transform="translate(${f(px)},${f(py)}) rotate(${f(ang + (lado > 0 ? 38 : -38) + 90 * 0)}) rotate(90)"><path d="${hoja(t * 0.5)}" fill="url(#${k % 2 ? "hj" : "hj2"})" stroke="#164a29" stroke-width="1" transform="rotate(${lado > 0 ? 0 : 180})"/></g>`;
        if (k % 3 === 1) capullos += `<circle cx="${f(px - nx * lado * t * .22)}" cy="${f(py - ny * lado * t * .22)}" r="${f(t * 0.07)}" fill="#f7a6c4" stroke="#b02a5c" stroke-width="1"/>`;
      }
    });
    const rosa = (x, y, r, rot) => {
      let g = `<g transform="translate(${f(x)},${f(y)}) rotate(${rot})"><circle r="${f(r * 1.1)}" fill="#000" opacity=".28" filter="url(#sombra)" transform="translate(${f(r * .06)},${f(r * .1)})"/>`;
      g += `<circle r="${f(r)}" fill="url(#rg)" stroke="#8e0f3d" stroke-width="${f(r * 0.04)}"/>`;
      for (let i = 0; i < 6; i++) g += `<ellipse cx="0" cy="${f(-r * 0.52)}" rx="${f(r * 0.34)}" ry="${f(r * 0.4)}" fill="#ff8fb5" fill-opacity=".55" stroke="#a3144a" stroke-opacity=".6" stroke-width="${f(r * 0.03)}" transform="rotate(${i * 60})"/>`;
      g += `<circle r="${f(r * 0.5)}" fill="#d81b60" stroke="#8e0f3d" stroke-width="${f(r * 0.03)}"/>`;
      let d = ""; for (let a = 0, i = 0; a < 5.5 * Math.PI; a += 0.25, i++) { const rr = r * 0.46 * Math.exp(-a * 0.16); d += (i ? "L" : "M") + f(Math.cos(a) * rr) + "," + f(Math.sin(a) * rr); }
      g += `<path d="${d}" fill="none" stroke="#7a0b33" stroke-width="${f(r * 0.05)}" stroke-linecap="round"/>`;
      g += `<ellipse cx="${f(-r * .3)}" cy="${f(-r * .42)}" rx="${f(r * .22)}" ry="${f(r * .1)}" fill="#fff" opacity=".35" transform="rotate(-30 ${f(-r * .3)} ${f(-r * .42)})"/></g>`;
      return g;
    };
    let flores = "";
    for (const [x, y, r, rt] of [[t * 0.78, t * 0.78, t * 0.78, 10], [w - t * 0.78, t * 0.78, t * 0.78, 80], [t * 0.78, h - t * 0.78, t * 0.78, 170], [w - t * 0.78, h - t * 0.78, t * 0.78, 250]])
      flores += `<g>${hojas.length ? "" : ""}` + `<g transform="translate(${f(x)},${f(y)})">` + [0, 90, 180, 270].map((a) => `<path d="${hoja(t * 0.95)}" fill="url(#hj)" stroke="#164a29" stroke-width="1" transform="rotate(${a + 45})"/>`).join("") + `</g>` + rosa(x, y, r, rt) + `</g>`;
    const nM = (len) => 1; // una rosa mediana en cada centro
    for (const [x, y, rt] of [[w / 2, o, 20], [w / 2, h - o, 140], [o, h / 2, 90], [w - o, h / 2, 200]])
      flores += rosa(x, y, t * 0.5, rt);
    return { defs, body: b + tallo + hojas + capullos + flores };
  };

  // ---- 5. Plata y perlas
  ESTILOS.plata = (w, h, t) => {
    const defs = metal("plata", w, h, PLATA) + `<radialGradient id="perla" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#f4eee6"/><stop offset=".8" stop-color="#cdc3b6"/><stop offset="1" stop-color="#8f857a"/></radialGradient>
      <radialGradient id="zafiro" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#e3f3ff"/><stop offset=".4" stop-color="#5aa6ff"/><stop offset="1" stop-color="#10306e"/></radialGradient>
      <filter id="sombra" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="${f(t * 0.14)}"/></filter>
      <filter id="brillo" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${f(t * 0.06)}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
    let b = `<path d="${ring(w, h, t * 0.5, t * 0.5)}" fill="#000" opacity=".6" fill-rule="evenodd" filter="url(#sombra)"/>`;
    b += `<path d="${ring(w, h, 0, t * 0.3)}" fill="url(#plata)" fill-rule="evenodd"/>`;
    b += `<path d="${ring(w, h, t * 0.3, t * 0.7)}" fill="url(#plata)" fill-rule="evenodd"/>`;
    b += `<path d="${ring(w, h, t * 0.3, t * 0.7)}" fill="#3b4150" fill-opacity=".38" fill-rule="evenodd"/>`;
    b += `<path d="${ring(w, h, t * 0.33, t * 0.64)}" fill="url(#plata)" fill-rule="evenodd" opacity=".9"/>`;
    b += `<path d="${ring(w, h, t * 0.3, 0.01)}" fill="none" stroke="#515a6a" stroke-opacity=".8" stroke-width="1.4"/>`;
    b += `<path d="${ring(w, h, 0.6, 0.01)}" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.2"/>`;
    b += `<path d="${ring(w, h, t, 0.01)}" fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="1.6"/>`;
    b += `<path d="${ring(w, h, t * 0.985, 0.01)}" fill="none" stroke="#515a6a" stroke-opacity=".7" stroke-width="1.2"/>`;
    for (const [x1, y1, x2, y2] of [[0, 0, t, t], [w, 0, w - t, t], [0, h, t, h - t], [w, h, w - t, h - t]])
      b += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#515a6a" stroke-opacity=".45" stroke-width="1.2"/>`;
    // hilera de perlas
    const dp = t * 0.5, rp = t * 0.235;
    for (const p of perimetro(w, h, t * 0.65, dp, t * 1.15))
      b += `<ellipse cx="${f(p.x + t * .03)}" cy="${f(p.y + t * .05)}" rx="${f(rp)}" ry="${f(rp * 0.96)}" fill="#000" opacity=".3"/><circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(rp)}" fill="url(#perla)"/><circle cx="${f(p.x - rp * .3)}" cy="${f(p.y - rp * .32)}" r="${f(rp * .2)}" fill="#fff" opacity=".85"/>`;
    // esquinas: joya + corona de perlas + destello
    let esq = "";
    for (const [x, y] of [[t * 0.5, t * 0.5], [w - t * 0.5, t * 0.5], [t * 0.5, h - t * 0.5], [w - t * 0.5, h - t * 0.5]]) {
      esq += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(t * 0.46)}" fill="url(#plata)" stroke="#515a6a" stroke-width="1.3"/>`;
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; esq += `<circle cx="${f(x + Math.cos(a) * t * .36)}" cy="${f(y + Math.sin(a) * t * .36)}" r="${f(t * .08)}" fill="url(#perla)"/>`; }
      esq += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(t * 0.2)}" fill="url(#zafiro)" stroke="#e8f1ff" stroke-width="1.2"/><circle cx="${f(x - t * .06)}" cy="${f(y - t * .07)}" r="${f(t * .05)}" fill="#fff" opacity=".9"/>`;
    }
    const spark = estrella(t * 0.5 + t * 1.1, t * 0.5, t * 0.34, "#ffffff") + estrella(w - t * 0.5 - t * 1.1, h - t * 0.5, t * 0.34, "#ffffff") + estrella(w - t * 0.5, t * 0.5 + t * 1.1, t * 0.24, "#ffffff") + estrella(t * 0.5, h - t * 0.5 - t * 1.1, t * 0.24, "#ffffff");
    return { defs, body: b + esq + `<g filter="url(#brillo)" opacity=".95">${spark}</g>` };
  };

  // ---- 6. Luces (guirnalda)
  ESTILOS.luces = (w, h, t) => {
    const defs = `<filter id="brillo" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${f(t * 0.07)}"/></filter>
      <style>.lz{animation:parp 2.6s ease-in-out infinite}@keyframes parp{0%,100%{opacity:1}50%{opacity:.55}}</style>`;
    const cols = ["#ffd27a", "#ff8fb7", "#fff0b8", "#8fe3ff", "#c6a4ff"];
    const o = t * 0.45;
    let cable = "", luces = "";
    const lados = [[o, o, w - o, o, 0, 1], [w - o, o, w - o, h - o, -1, 0], [w - o, h - o, o, h - o, 0, -1], [o, h - o, o, o, 1, 0]];
    let k = 0;
    lados.forEach(([x0, y0, x1, y1, nx, ny]) => {
      const len = Math.hypot(x1 - x0, y1 - y0), tx = (x1 - x0) / len, ty = (y1 - y0) / len, n = Math.max(2, Math.round(len / (t * 1.15)));
      let d = `M${f(x0)},${f(y0)}`;
      for (let i = 0; i < n; i++) {
        const sa = (i / n) * len, sb = ((i + 1) / n) * len, sm = (sa + sb) / 2, sag = t * 0.3;
        d += `Q${f(x0 + tx * sm + nx * sag * 1.6)},${f(y0 + ty * sm + ny * sag * 1.6)} ${f(x0 + tx * sb)},${f(y0 + ty * sb)}`;
      }
      cable += `<path d="${d}" fill="none" stroke="#10201a" stroke-width="${f(t * 0.05)}" stroke-linecap="round" opacity=".9"/>`;
      for (let i = 0; i < n; i++) {
        const s = ((i + 0.5) / n) * len, bx = x0 + tx * s + nx * t * 0.3 * 1.6 * 0.5 * 1.0, by = y0 + ty * s + ny * t * 0.3 * 1.6 * 0.5;
        const px = bx + nx * t * 0.16, py = by + ny * t * 0.16, col = cols[k++ % cols.length], dl = -((k * 0.73) % 2.6);
        luces += `<g class="lz" style="animation-delay:${f(dl)}s">` +
          `<circle cx="${f(px)}" cy="${f(py)}" r="${f(t * 0.7)}" fill="${col}" opacity=".16" filter="url(#brillo)"/>` +
          `<circle cx="${f(px)}" cy="${f(py)}" r="${f(t * 0.34)}" fill="${col}" opacity=".4" filter="url(#brillo)"/></g>` +
          `<rect x="${f(bx - t * .05)}" y="${f(by - t * .05)}" width="${f(t * .1)}" height="${f(t * .1)}" rx="1" fill="#1a2a22" transform="rotate(${f(Math.atan2(ty, tx) * 180 / Math.PI)} ${f(bx)} ${f(by)})"/>` +
          `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(t * 0.115)}" ry="${f(t * 0.165)}" fill="${col}" transform="rotate(${f(Math.atan2(ny, nx) * 180 / Math.PI - 90)} ${f(px)} ${f(py)})"/>` +
          `<circle cx="${f(px - t * .03)}" cy="${f(py - t * .04)}" r="${f(t * .04)}" fill="#fff" opacity=".9"/>`;
      }
    });
    return { defs, body: cable + luces };
  };

  // =====================================================================  RENDER
  window.dibujaMarco = function (nombre) {
    const fn = ESTILOS[nombre];
    const pinta = () => {
      const w = Math.max(100, innerWidth), h = Math.max(100, innerHeight), u = Math.min(w, h);
      const g = parseFloat(q.get("grosor")) || 1, t = Math.max(14, Math.min(u * 0.085, 110)) * Math.max(0.5, Math.min(2, g));
      const r = fn(w, h, t);
      document.body.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${r.defs}</defs>${r.body}</svg>`;
    };
    document.documentElement.style.cssText = "margin:0;background:transparent;overflow:hidden";
    document.body.style.cssText = "margin:0;background:transparent;overflow:hidden";
    pinta(); addEventListener("resize", pinta);
  };
  window.MARCOS_ESTILOS = Object.keys(ESTILOS);
})();
