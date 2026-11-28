/* ==========================================================
   CREA A TU MANERA · Ilustraciones originales en SVG
   Manchas de acuarela, pinceladas y materiales dibujados.
   Se generan en el navegador: no hay imágenes externas.
   ========================================================== */
(function () {
  const C = { coral: "#F08078", turq: "#43BFC0", yel: "#F5CE55", rosa: "#E9A0C2", lila: "#A998D8",
    nar: "#F49A51", crema: "#FFF8EF", ink: "#34323A", white: "#FFFFFF", wood: "#E9BE86", metal: "#D8D3CE" };
  const col = (c) => C[c] || c;

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
    return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join("");
  }
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const f1 = (v) => v.toFixed(1);
  function blob(cx, cy, r, seed, n = 9, irr = 0.25, sy = 1) {
    const R = rng(seed), p = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, rr = r * (1 - irr + R() * irr * 2);
      p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * sy]);
    }
    let d = `M${f1(p[0][0])},${f1(p[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
      d += `C${f1(p1[0] + (p2[0] - p0[0]) / 6)},${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)},${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])},${f1(p2[1])}`;
    }
    return d + "Z";
  }
  const S = `stroke="${C.ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const s2 = `stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;

  function stain(cx, cy, r, c, seed, op = 0.6, sy = 1) {
    const k = col(c);
    return `<path d="${blob(cx, cy, r, seed, 11, 0.2, sy)}" fill="${k}" opacity="${op}" filter="url(#wc)"/>` +
      `<path d="${blob(cx, cy, r * 0.97, seed, 11, 0.2, sy)}" fill="none" stroke="${shade(k, -0.22)}" stroke-opacity=".35" stroke-width="2.5" filter="url(#wc)"/>`;
  }
  function stroke(d, c, w, op = 0.85) {
    return `<path d="${d}" fill="none" stroke="${col(c)}" stroke-width="${w}" stroke-linecap="round" opacity="${op}" filter="url(#brush)"/>`;
  }

  /* ---------- Objetos (lienzo 300 x 220) ---------- */
  const A = {};
  A.pots = (k) => {
    const cs = [k[0] || "coral", k[1] || "yel", k[2] || "turq"].map(col);
    return cs.map((c, i) => {
      const x = 46 + i * 74, y = i === 1 ? 92 : 104;
      return `<g><rect x="${x}" y="${y}" width="62" height="${190 - y}" rx="15" fill="#fff"/>` +
        `<rect x="${x}" y="${y + 30}" width="62" height="30" fill="${c}"/>` +
        `<rect x="${x}" y="${y}" width="62" height="${190 - y}" rx="15" fill="none" ${S}/>` +
        `<path d="${blob(x + 31, y - 4, 22, 7 + i, 8, 0.18, 0.55)}" fill="${c}" ${S}/>` +
        `<ellipse cx="${x + 22}" cy="${y - 9}" rx="7" ry="3" fill="#fff" opacity=".55"/></g>`;
    }).join("");
  };
  A.brush = (k) => {
    const cs = [k[0] || "turq", k[1] || "coral", k[2] || "yel"].map(col);
    return `<g transform="rotate(-24 150 110)">` + cs.map((c, i) => {
      const y = 62 + i * 40;
      return `<rect x="36" y="${y}" width="140" height="${24 - i * 3}" rx="${12 - i}" fill="${c}" ${S}/>` +
        `<rect x="174" y="${y + 2}" width="28" height="${20 - i * 3}" rx="4" fill="${C.metal}" ${S}/>` +
        `<path d="M202 ${y + 1} q38 ${10 - i} 52 ${11 - i * 1.5} q-14 ${3} -52 ${10 - i * 2} z" fill="${shade(c, -0.25)}" ${S}/>` +
        `<rect x="50" y="${y + 5}" width="60" height="5" rx="2.5" fill="#fff" opacity=".45"/>`;
    }).join("") + `</g>`;
  };
  A.roller = (k) => {
    const a = col(k[0] || "lila"), b = col(k[1] || "nar");
    return stroke("M24 176 C 90 150 170 196 282 158", a, 40, 0.6) +
      `<path d="M206 118 V146 L148 156" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect x="146" y="70" width="120" height="50" rx="22" fill="${a}" ${S}/>` +
      `<path d="M172 74 v42 M196 74 v42 M220 74 v42 M244 74 v42" stroke="${shade(a, -0.2)}" stroke-width="3" opacity=".5"/>` +
      `<rect x="58" y="146" width="92" height="26" rx="13" fill="${b}" transform="rotate(-10 104 159)" ${S}/>`;
  };
  function crayon(x, y, r, c, w = 118) {
    return `<g transform="translate(${x} ${y}) rotate(${r})"><rect width="${w}" height="30" rx="9" fill="${c}" ${S}/>` +
      `<rect x="20" y="3" width="${w * 0.45}" height="24" fill="#fff" opacity=".55"/>` +
      `<path d="M${w - 2} 4 L${w + 30} 15 L${w - 2} 26 Z" fill="${shade(c, -0.12)}" ${S}/></g>`;
  }
  A.crayons = (k) => {
    const cs = (k.length ? k : ["coral", "turq", "yel", "lila"]).map(col);
    return [[40, 70, -12], [60, 108, 6], [30, 150, -4], [90, 40, 18]].map((p, i) => crayon(p[0], p[1], p[2], cs[i % cs.length])).join("");
  };
  A.pencils = (k) => {
    const cs = (k.length ? k : ["coral", "turq", "yel"]).map(col);
    return cs.map((c, i) => `<g transform="translate(${36 + i * 6} ${58 + i * 44}) rotate(${-8 + i * 6})">` +
      `<rect x="-12" width="16" height="26" rx="5" fill="${C.rosa}" ${S}/>` +
      `<rect width="170" height="26" rx="6" fill="${c}" ${S}/><path d="M6 13 H160" stroke="${shade(c, -0.2)}" stroke-width="3" opacity=".45"/>` +
      `<path d="M170 0 L206 13 L170 26 Z" fill="#F6DDB6" ${S}/><path d="M194 8.5 L206 13 L194 17.5 Z" fill="${shade(c, -0.3)}"/></g>`).join("");
  };
  A.markers = (k) => {
    const cs = (k.length ? k : ["coral", "turq", "yel", "lila"]).map(col);
    return cs.map((c, i) => {
      const x = 48 + i * 54, y = 52 + (i % 2) * 14;
      return `<g transform="rotate(${-6 + i * 4} ${x + 20} 130)"><rect x="${x}" y="${y + 40}" width="40" height="${150 - y}" rx="14" fill="#fff" ${S}/>` +
        `<rect x="${x + 8}" y="${y + 70}" width="24" height="40" rx="6" fill="${c}"/>` +
        `<rect x="${x - 2}" y="${y}" width="44" height="50" rx="16" fill="${c}" ${S}/></g>`;
    }).join("");
  };
  A.grip = (k) => {
    const c = col(k[0] || "rosa");
    return stroke("M40 178 C 110 150 180 186 262 160", C.turq, 10, 0.7) +
      `<g transform="rotate(-14 150 110)"><rect x="30" y="98" width="200" height="24" rx="6" fill="${C.yel}" ${S}/>` +
      `<path d="M230 98 L266 110 L230 122 Z" fill="#F6DDB6" ${S}/><path d="M254 106 L266 110 L254 114 Z" fill="${C.ink}"/>` +
      `<path d="${blob(110, 110, 40, 21, 8, 0.12, 0.72)}" fill="${c}" ${S}/>` +
      `<path d="M92 92 q4 18 0 36 M110 88 q4 22 0 44 M128 92 q4 18 0 36" fill="none" stroke="${shade(c, -0.25)}" stroke-width="3" opacity=".6"/></g>`;
  };
  A.sponges = (k) => {
    const a = col(k[0] || "yel"), b = col(k[1] || "lila");
    let holes = "";
    const R = rng(4);
    for (let i = 0; i < 9; i++) holes += `<circle cx="${52 + R() * 76}" cy="${122 + R() * 46}" r="${3 + R() * 5}" fill="${shade(a, -0.18)}"/>`;
    return `<rect x="150" y="34" width="132" height="110" rx="10" fill="#fff" transform="rotate(6 216 89)" ${s2}/>` +
      stain(190, 72, 18, b, 3, 0.75) + stain(240, 92, 15, a, 5, 0.85) + stain(205, 118, 13, "coral", 8, 0.7) +
      `<rect x="40" y="110" width="100" height="70" rx="22" fill="${a}" ${S}/>` + holes +
      `<g transform="rotate(10 210 168)"><rect x="178" y="166" width="70" height="22" rx="6" fill="${b}" ${S}/>` +
      `<path d="M200 166 q13 -40 26 0" fill="${C.wood}" ${S}/></g>`;
  };
  A.textured = (k) => {
    const a = col(k[0] || "turq"), b = col(k[1] || "coral");
    return `<path d="M36 70 C 110 40 190 100 272 62" fill="none" stroke="${a}" stroke-width="30" stroke-linecap="round" opacity=".8"/>` +
      `<path d="M36 70 C 110 40 190 100 272 62" fill="none" stroke="${shade(a, -0.3)}" stroke-width="22" stroke-dasharray="1 11" stroke-linecap="round" opacity=".55"/>` +
      `<rect x="116" y="110" width="74" height="84" rx="16" fill="#fff"/><rect x="116" y="138" width="74" height="30" fill="${b}"/>` +
      `<rect x="116" y="110" width="74" height="84" rx="16" fill="none" ${S}/>` +
      `<path d="${blob(153, 104, 26, 3, 9, 0.2, 0.5)}" fill="${b}" ${S}/>` +
      `<path d="${blob(153, 104, 18, 9, 9, 0.2, 0.4)}" fill="none" stroke="${shade(b, -0.3)}" stroke-width="5" stroke-dasharray="1 7" stroke-linecap="round"/>`;
  };
  A.papers = (k) => {
    const cs = [...new Set([...k, "rosa", "turq", "yel"])].slice(0, 3).map(col);
    const pat = [
      (c) => [0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((q) => `<circle cx="${26 + q * 26}" cy="${24 + r * 26}" r="4" fill="${shade(c, -0.2)}" opacity=".5"/>`).join("")).join(""),
      (c) => [0, 1, 2, 3].map((r) => `<path d="M14 ${26 + r * 24} q16 -10 32 0 t32 0 t32 0 t32 0" fill="none" stroke="${shade(c, -0.25)}" stroke-width="3" opacity=".5"/>`).join(""),
      () => "",
    ];
    return cs.map((c, i) => `<g transform="translate(${54 + i * 34} ${30 + i * 18}) rotate(${-10 + i * 9} 76 60)">` +
      `<rect width="152" height="118" rx="8" fill="${c}" ${S}/>${pat[i % 3](c)}</g>`).join("");
  };
  A.clay = (k) => {
    const cs = [0, 1, 2, 3].map((i) => col(k[i] || ["coral", "turq", "yel", "lila"][i]));
    const ball = (x, y, r, c, sd) => `<path d="${blob(x, y, r, sd, 8, 0.1, 0.86)}" fill="${c}" ${S}/>` +
      `<ellipse cx="${x - r * 0.35}" cy="${y - r * 0.35}" rx="${r * 0.28}" ry="${r * 0.16}" fill="#fff" opacity=".45" transform="rotate(-30 ${x} ${y})"/>`;
    return `<path d="M44 182 c20 -24 50 4 74 -12 s40 -10 52 6" fill="none" stroke="${shade(cs[3] || cs[0], -0.15)}" stroke-width="22" stroke-linecap="round"/>` +
      `<path d="M44 182 c20 -24 50 4 74 -12 s40 -10 52 6" fill="none" stroke="${cs[3] || cs[0]}" stroke-width="16" stroke-linecap="round"/>` +
      ball(96, 110, 44, cs[0], 3) + ball(186, 104, 52, cs[1], 9) + ball(250, 166, 30, cs[2], 5);
  };
  A.tools = (k) => {
    const a = col(k[0] || "turq"), b = col(k[1] || "lila");
    const tool = (y, r, c, end) => `<g transform="rotate(${r} 150 ${y})"><rect x="40" y="${y - 12}" width="120" height="24" rx="12" fill="${c}" ${S}/>` +
      `<rect x="158" y="${y - 4}" width="36" height="8" rx="3" fill="${C.metal}" ${S}/>${end(194, y)}</g>`;
    return tool(70, -10, a, (x, y) => `<circle cx="${x + 18}" cy="${y}" r="16" fill="none" stroke="${C.ink}" stroke-width="5"/>`) +
      tool(118, 2, b, (x, y) => `<path d="M${x} ${y - 4} q34 -18 54 0 q-20 18 -54 4 z" fill="${C.metal}" ${S}/>`) +
      tool(166, 12, C.yel, (x, y) => `<path d="M${x} ${y - 4} L${x + 50} ${y} L${x} ${y + 4} Z" fill="${C.metal}" ${S}/>`);
  };
  A.easel = (k) => {
    const c = col(k[0] || "coral");
    return `<path d="M150 70 L150 196" stroke="${C.wood}" stroke-width="12" stroke-linecap="round"/>` +
      `<path d="M74 64 L232 46 L250 178 L60 190 Z" fill="${C.wood}" ${S}/>` +
      `<path d="M90 74 L222 60 L236 166 L78 176 Z" fill="#fff" ${s2}/>` +
      stain(130, 112, 26, c, 11, 0.8) + stain(184, 132, 20, "turq", 4, 0.75) +
      stroke("M100 156 C 140 140 180 160 222 140", "yel", 9, 0.9) +
      `<path d="M96 186 L80 210 M214 180 L232 208" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`;
  };
  A.templates = (k) => {
    const c = col(k[0] || "lila");
    return `<rect x="58" y="46" width="190" height="140" rx="16" fill="${c}" transform="rotate(-6 153 116)" ${S}/>` +
      `<g transform="rotate(-6 153 116)" fill="${C.crema}" ${s2}>` +
      `<path d="M106 128 c-24 -18 -30 -40 -12 -48 c8 -4 14 0 12 6 c-2 -6 4 -10 12 -6 c18 8 12 30 -12 48 z"/>` +
      `<path d="${blob(180, 90, 24, 31, 7, 0.08)}"/>` +
      `<path d="M186 140 l8 16 l18 2 l-13 12 l4 18 l-17 -9 l-16 9 l3 -18 l-13 -12 l18 -2 z"/></g>` +
      stroke("M40 196 C 100 178 180 204 268 182", "coral", 10, 0.7);
  };
  A.apron = (k) => {
    const c = col(k[0] || "turq");
    return `<path d="M128 28 q22 -20 44 0" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>` +
      `<path d="M120 40 h60 q4 40 30 52 l-6 106 q-54 12 -108 0 l-6 -106 q26 -12 30 -52 z" fill="${c}" ${S}/>` +
      `<rect x="122" y="128" width="56" height="38" rx="10" fill="${shade(c, 0.25)}" ${S}/>` +
      stain(110, 104, 10, "coral", 2, 0.85) + stain(190, 176, 8, "yel", 6, 0.95) + stain(170, 80, 6, "lila", 9, 0.9) +
      `<path d="M88 96 q-40 10 -60 34 M212 96 q40 10 60 34" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`;
  };
  A.kit = (k) => {
    const a = col(k[0] || "coral"), b = col(k[1] || "yel");
    return `<path d="M62 106 L74 52 L250 70 L238 116 Z" fill="${shade(a, -0.12)}" ${S}/>` +
      `<g transform="rotate(-14 150 90)"><rect x="96" y="40" width="20" height="80" rx="9" fill="${C.turq}" ${S}/><path d="M98 40 q8 -26 16 0 z" fill="${C.ink}"/></g>` +
      crayon(130, 66, -58, col("lila"), 70) +
      `<rect x="178" y="58" width="40" height="56" rx="10" fill="#fff" ${S}/><path d="${blob(198, 56, 16, 5, 8, 0.15, 0.5)}" fill="${b}" ${S}/>` +
      `<rect x="54" y="106" width="194" height="88" rx="14" fill="${a}" ${S}/>` +
      `<rect x="82" y="128" width="138" height="44" rx="10" fill="${C.crema}" ${s2}/>` +
      stroke("M96 152 C 120 138 150 162 206 146", b, 9, 1) +
      `<path d="M151 106 V194" stroke="${shade(a, -0.25)}" stroke-width="4" opacity=".35"/>`;
  };
  A.watercolor = (k) => {
    const d6 = ["coral", "turq", "yel", "rosa", "lila", "nar"], cs = [...new Set([...k, ...d6])].slice(0, 6).map(col);
    return `<rect x="34" y="74" width="232" height="96" rx="20" fill="#fff" ${S}/>` +
      cs.map((c, i) => `<rect x="${50 + (i % 3) * 72}" y="${86 + Math.floor(i / 3) * 40}" width="58" height="30" rx="10" fill="${c}" ${s2}/>`).join("") +
      `<g transform="rotate(-18 150 200)"><rect x="60" y="190" width="150" height="14" rx="7" fill="${C.ink}"/><rect x="208" y="191" width="20" height="12" rx="3" fill="${C.metal}"/>` +
      `<path d="M228 190 q26 7 34 7 q-8 0 -34 7 z" fill="#8A6A4F"/></g>`;
  };

  function hand(cx, cy, s, c, rot, seed) {
    const fingers = [[-34, -50, -18, 58], [-12, -72, -6, 70], [12, -74, 4, 72], [34, -60, 14, 62]]
      .map(([x, y, r, h]) => `<rect x="${x - 11}" y="${y - h / 2 + 10}" width="22" height="${h}" rx="11" transform="rotate(${r} ${x} ${y + 20})"/>`).join("");
    return `<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})" fill="${col(c)}" opacity=".78" filter="url(#wc)">` +
      `<path d="${blob(0, 12, 46, seed, 9, 0.08, 1.05)}"/>${fingers}<rect x="-74" y="-6" width="22" height="58" rx="11" transform="rotate(-48 -60 24)"/></g>`;
  }

  function svg(inner, vb = "0 0 300 220", label = "", cls = "") {
    const a = label ? `role="img" aria-label="${label}"` : `aria-hidden="true"`;
    return `<svg class="art ${cls}" viewBox="${vb}" ${a} focusable="false">${inner}</svg>`;
  }

  window.ART = {
    C, shade, blob, stain, stroke, svg,
    producto(p, label) {
      const bg = col(p.colores ? p.colores[0] : "turq");
      return svg(`<path d="${blob(150, 112, 104, p.id.length * 7, 10, 0.16, 0.86)}" fill="${shade(bg, 0.72)}"/>` + A[p.arte](p.colores || []), "0 0 300 220", label);
    },
    objeto(tipo, colores, label) {
      return svg(A[tipo](colores || []), "0 0 300 220", label);
    },
    taller(t, label) {
      const c = col(t.color);
      return svg(stain(150, 110, 120, c, t.id.length, 0.35, 0.78) + `<g transform="translate(30 22) scale(.8)">${A[t.arte]([t.color])}</g>`, "0 0 300 220", label);
    },
    hero(label) {
      const g = (fn, k, tr) => `<g transform="${tr}">${A[fn](k)}</g>`;
      return svg(
        `<ellipse cx="330" cy="520" rx="270" ry="26" fill="${C.ink}" opacity=".07"/>` +
        `<g transform="rotate(-4 320 270)"><rect x="70" y="70" width="520" height="400" rx="8" fill="#FFFDF8" filter="url(#shadow)"/>` +
        stain(210, 190, 92, "coral", 3, 0.62) + stain(372, 214, 84, "turq", 7, 0.55) + stain(300, 330, 74, "yel", 11, 0.7) +
        stain(470, 150, 54, "lila", 5, 0.6) + stain(176, 350, 46, "rosa", 9, 0.7) + stain(480, 330, 40, "nar", 15, 0.65) +
        stroke("M140 410 C 250 352 380 430 530 336", "nar", 22, 0.7) + `</g>` +
        hand(470, 250, 0.62, "coral", 14, 4) + hand(400, 300, 0.42, "turq", -10, 8) +
        g("pots", ["coral", "yel", "turq"], "translate(-20 300) scale(1)") +
        g("brush", ["turq", "lila", "yel"], "translate(330 310) rotate(-6) scale(1.05)") +
        g("crayons", ["coral", "lila", "yel", "turq"], "translate(400 -10) rotate(12) scale(.8)") +
        g("clay", ["rosa", "turq", "nar", "lila"], "translate(-10 -6) scale(.8)"),
        "0 0 640 560", label, "hero-art");
    },
    familia(label) {
      return svg(`<rect x="20" y="20" width="560" height="380" rx="14" fill="#FFFDF8" transform="rotate(2 300 210)"/>` +
        stain(150, 150, 70, "yel", 3, 0.55) + stain(470, 300, 80, "lila", 6, 0.45) + stain(470, 110, 40, "rosa", 9, 0.6) +
        stroke("M70 340 C 180 300 300 370 430 320", "turq", 18, 0.6) +
        hand(250, 210, 1.15, "coral", -16, 3) + hand(370, 240, 0.72, "turq", 12, 7) + hand(450, 170, 0.5, "nar", 24, 11),
        "0 0 600 420", label, "family-art");
    },
    logoMark() {
      return svg(stain(26, 26, 17, "coral", 3, 0.9) + stain(40, 34, 13, "turq", 8, 0.85) + stain(20, 40, 10, "yel", 5, 0.95), "0 0 60 60", "", "logo-mark");
    },
  };
})();
