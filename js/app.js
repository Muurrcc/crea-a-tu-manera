/* ==========================================================
   CREA A TU MANERA · Aplicación (router, vistas, carrito, formularios)
   Sin dependencias ni paso de compilación: funciona abriendo
   index.html o con cualquier servidor estático.
   ========================================================== */
(function () {
  "use strict";
  const { CATEGORIAS, PRODUCTOS, CATEGORIAS_TALLER, TALLERES, BONOS, ART } = window;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const eur = (n) => n.toLocaleString("es-ES", { style: "currency", currency: "EUR" });
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const catName = (id) => (CATEGORIAS.find((c) => c.id === id) || {}).nombre || "";
  const tCatName = (id) => (CATEGORIAS_TALLER.find((c) => c.id === id) || {}).nombre || "";
  const byId = (id) => PRODUCTOS.find((p) => p.id === id);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Almacenamiento seguro ---------------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } },
  };

  /* ---------------- Carrito ----------------
     Capa de servicio: para conectar un backend real, sustituye
     estas funciones por llamadas a la API de pedidos. */
  const Cart = {
    items: store.get("cam-cart", []).filter((i) => byId(i.id)),
    save() { store.set("cam-cart", this.items); updateCartBadge(); renderDrawer(); if (route().name === "carrito") render(); },
    add(id, qty = 1) {
      const it = this.items.find((i) => i.id === id);
      if (it) it.qty = Math.min(99, it.qty + qty); else this.items.push({ id, qty });
      this.save(); toast(`Añadido al carrito: ${byId(id).nombre}`);
    },
    setQty(id, qty) {
      const it = this.items.find((i) => i.id === id); if (!it) return;
      if (qty < 1) return this.remove(id);
      it.qty = Math.min(99, qty); this.save();
    },
    remove(id) { const p = byId(id); this.items = this.items.filter((i) => i.id !== id); this.save(); toast(`Eliminado: ${p.nombre}`); },
    count() { return this.items.reduce((a, i) => a + i.qty, 0); },
    total() { return this.items.reduce((a, i) => a + byId(i.id).precio * i.qty, 0); },
  };

  /* ---------------- Router ---------------- */
  function route() {
    const h = location.hash.replace(/^#/, "") || "/";
    const [path, qs] = h.split("?");
    const parts = path.split("/").filter(Boolean);
    const q = new URLSearchParams(qs || "");
    if (!parts.length) return { name: "inicio", q };
    if (parts[0] === "tienda" && parts[1]) return { name: "producto", id: parts[1], q };
    const map = { tienda: "tienda", talleres: "talleres", "sobre-nosotros": "sobre", contacto: "contacto", carrito: "carrito", legal: "legal" };
    return { name: map[parts[0]] || "404", id: parts[1], q };
  }

  const SEO = {
    inicio: ["Crea a tu manera · Material artístico inclusivo y talleres creativos", "Tienda de material artístico inclusivo y talleres de arte para niños, niñas y familias. Descubre, prueba y crea a tu manera."],
    tienda: ["Tienda de material artístico inclusivo · Crea a tu manera", "Material creativo y materiales adaptados para niños: pinturas, pinceles de mango grueso, plastilina, arte sensorial y kits creativos."],
    talleres: ["Talleres de arte infantiles y en familia · Crea a tu manera", "Talleres de pintura, modelado, arte sensorial y actividades creativas para familias, adaptados a diferentes necesidades."],
    sobre: ["Sobre nosotros · El arte es de todos · Crea a tu manera", "Nuestra filosofía: acercar el arte a todos los niños y niñas, con y sin discapacidad, para que creen a su manera."],
    contacto: ["Contacto · Crea a tu manera", "Escríbenos para consultas sobre productos, materiales adaptados, talleres, colegios, entidades y colaboraciones."],
    carrito: ["Tu carrito · Crea a tu manera", "Revisa los productos de tu carrito."],
    legal: ["Información legal · Crea a tu manera", "Información legal de Crea a tu manera."],
    "404": ["Página no encontrada · Crea a tu manera", "La página que buscas no existe."],
  };
  function setSeo(name, title, desc) {
    const [t, d] = SEO[name] || SEO.inicio;
    document.title = title || t;
    $('meta[name="description"]').setAttribute("content", desc || d);
  }

  let lastRoute = "";
  function render() {
    const r = route();
    const main = $("#main");
    const views = { inicio: vInicio, tienda: vTienda, producto: vProducto, talleres: vTalleres, sobre: vSobre, contacto: vContacto, carrito: vCarrito, legal: vLegal, "404": v404 };
    main.innerHTML = (views[r.name] || v404)(r);
    if (r.name !== "producto" && r.name !== "legal") setSeo(r.name);
    $$(".main-nav a").forEach((a) => {
      const on = a.dataset.nav === r.name || (a.dataset.nav === "tienda" && r.name === "producto");
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    closeMenu();
    bindView(r);
    const key = r.name + (r.id || "");
    if (key !== lastRoute) {
      window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
      if (lastRoute) { const h1 = $("h1", main); if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); } }
      lastRoute = key;
    }
    revealInit();
  }

  /* ---------------- Componentes ---------------- */
  const hl = (t, c = "yel") => `<span class="hl hl-${c}">${t}</span>`;
  const sectionHead = (kicker, title, text = "", center = true) =>
    `<div class="section-head ${center ? "center" : ""}">${kicker ? `<p class="kicker">${kicker}</p>` : ""}<h2>${title}</h2>${text ? `<p class="lead">${text}</p>` : ""}</div>`;

  function productCard(p) {
    return `<article class="card product-card reveal">
      <a class="card-media bg-${p.colores[0]}" href="#/tienda/${p.id}" tabindex="-1" aria-hidden="true">${ART.producto(p)}</a>
      <div class="card-body">
        <p class="card-cat">${catName(p.cat)}</p>
        <h3><a href="#/tienda/${p.id}">${esc(p.nombre)}</a></h3>
        <p class="card-text">${esc(p.resumen)}</p>
        <div class="card-foot">
          <p class="price"><span class="sr-only">Precio: </span>${eur(p.precio)}</p>
          <button class="btn btn-small btn-ink" type="button" data-add="${p.id}" aria-label="Añadir ${esc(p.nombre)} al carrito">Añadir</button>
        </div>
      </div></article>`;
  }

  function tallerMeta(t) {
    return `<ul class="meta">
      <li><span>Edad</span>${t.edad}</li>
      <li><span>Duración</span>${t.duracion ? t.duracion + " min" : "Por definir"}</li>
      <li><span>Precio</span>${t.precio ? eur(t.precio).replace(",00", "") + (t.precioNota ? ` <small>(${t.precioNota})</small>` : "") : "Por definir"}</li></ul>`;
  }
  function tallerCard(t, compact = false) {
    return `<article class="card taller-card reveal">
      <div class="card-media bg-${t.color}">${ART.taller(t)}</div>
      <div class="card-body">
        <p class="card-cat">${tCatName(t.cat)}</p>
        <h3>${t.nombre}</h3>
        <p class="card-text">${t.descripcion}</p>
        ${compact ? "" : tallerMeta(t)}
        ${compact ? "" : `<button class="btn btn-small btn-ink" type="button" data-reserve="${t.id}">Solicitar reserva</button>`}
      </div></article>`;
  }

  function field(o) {
    const id = o.id, err = `${id}-err`, req = o.required ? ' required aria-required="true"' : "";
    const hint = o.hint ? `<p class="hint" id="${id}-hint">${o.hint}</p>` : "";
    const desc = `aria-describedby="${o.hint ? id + "-hint " : ""}${err}"`;
    let input;
    if (o.type === "select") input = `<select id="${id}" name="${o.name}" ${desc}${req}><option value="">Elige una opción</option>${o.options.map((x) => `<option value="${esc(x[0])}">${esc(x[1])}</option>`).join("")}</select>`;
    else if (o.type === "textarea") input = `<textarea id="${id}" name="${o.name}" rows="${o.rows || 5}" ${desc}${req}${o.max ? ` maxlength="${o.max}"` : ""}></textarea>`;
    else if (o.type === "checkbox") return `<div class="field check"><input type="checkbox" id="${id}" name="${o.name}" ${desc}${req}><label for="${id}">${o.label}</label><p class="error" id="${err}"></p></div>`;
    else input = `<input id="${id}" name="${o.name}" type="${o.type || "text"}" ${desc}${req}${o.auto ? ` autocomplete="${o.auto}"` : ""}${o.min != null ? ` min="${o.min}"` : ""}${o.maxv != null ? ` max="${o.maxv}"` : ""}${o.value ? ` value="${o.value}"` : ""}>`;
    return `<div class="field ${o.wide ? "wide" : ""}"><label for="${id}">${o.label}${o.required ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="opt">(opcional)</span>'}</label>${hint}${input}<p class="error" id="${err}"></p></div>`;
  }
  const privacyField = (id) => field({ id, name: "privacidad", type: "checkbox", required: true,
    label: `He leído y acepto la <a href="#/legal/privacidad">política de privacidad</a>.` });

  /* ---------------- Vistas ---------------- */
  function vInicio() {
    const cats = [["pintura", "Pintura y dibujo"], ["ergonomicas", "Materiales ergonómicos"], ["modelado", "Modelado y plastilina"], ["sensoriales", "Arte sensorial"], ["kits", "Kits creativos"]];
    const talleresHome = ["pequenos-artistas", "manos-creativas", "arte-sensorial", "collage-y-manualidades", "arte-en-familia"].map((id) => TALLERES.find((t) => t.id === id));
    const valores = [
      ["Creatividad para todos", "Cada niño y cada niña tiene su forma de expresarse. Aquí todas caben.", "coral"],
      ["Materiales inclusivos", "Seleccionamos herramientas de agarre cómodo, texturas y soportes para que nadie se quede fuera.", "turq"],
      ["Prueba antes de comprar", "Toca, prueba y pregunta. Usa los materiales en los talleres y decide después cuál te llevas.", "yel"],
      ["Experiencias para compartir", "Talleres para crear con otros niños, con la familia o con el cole.", "lila"],
    ];
    return `
    <section class="hero">
      <div class="wrap hero-in">
        <div class="hero-copy">
          <p class="kicker">El arte es de todos</p>
          <h1>Aquí la creatividad ${hl("no tiene límites", "coral")}</h1>
          <p class="lead">Un espacio donde descubrir materiales artísticos inclusivos, experimentar con nuevas técnicas y disfrutar creando a tu manera.</p>
          <div class="btn-row">
            <a class="btn btn-coral" href="#/tienda">Descubre la tienda</a>
            <a class="btn btn-outline" href="#/talleres">Explora los talleres</a>
          </div>
          <ul class="hero-points">
            <li>Material artístico inclusivo</li><li>Talleres adaptados</li><li>Prueba antes de comprar</li>
          </ul>
        </div>
        <div class="hero-visual">${ART.hero("Ilustración de una mesa creativa: manchas de acuarela, huellas de manos pintadas, botes de pintura, pinceles, ceras y plastilina")}</div>
      </div>
    </section>

    <section class="section">
      <div class="wrap split">
        <div class="reveal">
          <p class="kicker">Mucho más que una tienda</p>
          <h2>Una tienda donde la creatividad ${hl("se vive", "turq")}</h2>
          <p class="lead">Crea a tu manera une una tienda de material artístico inclusivo con un espacio de talleres creativos. Las dos partes se alimentan entre sí.</p>
          <p>En los talleres, los niños y niñas usan los materiales de la tienda. Así las familias ven cómo funcionan de verdad, descubren cuál resulta más cómodo y pueden llevárselo a casa para seguir creando.</p>
        </div>
        <ol class="steps reveal">
          <li><span class="step-n bg-coral">1</span><div><h3>Descubre</h3><p>Materiales para pintar, modelar y explorar texturas.</p></div></li>
          <li><span class="step-n bg-turq">2</span><div><h3>Prueba</h3><p>Úsalos en un taller o en nuestra mesa de prueba.</p></div></li>
          <li><span class="step-n bg-yel">3</span><div><h3>Crea en casa</h3><p>Llévate el que mejor te funcione y sigue creando.</p></div></li>
        </ol>
      </div>
    </section>

    <section class="section paper">
      <div class="wrap">
        ${sectionHead("Nuestra tienda", `Materiales para ${hl("crear a tu manera")}`, "Ordenados por actividad para que encontrar lo que buscas sea fácil.")}
        <div class="cat-grid">
          ${cats.map(([id, nombre]) => { const c = CATEGORIAS.find((x) => x.id === id); return `
          <a class="cat-card reveal bg-soft-${c.color}" href="#/tienda?cat=${id}">
            ${ART.objeto(c.arte, [c.color])}
            <span class="cat-name">${nombre}</span><span class="cat-go" aria-hidden="true">Ver →</span></a>`; }).join("")}
        </div>
        <div class="center mt-l"><a class="btn btn-ink" href="#/tienda">Ver todos los productos</a></div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        ${sectionHead("Nuestros talleres", `Talleres para ${hl("imaginar y experimentar", "rosa")}`, "Actividades compartidas en las que cada uno participa a su manera, con los apoyos que necesite.")}
        <div class="taller-row">${talleresHome.map((t) => tallerCard(t, true)).join("")}</div>
        <div class="center mt-l"><a class="btn btn-ink" href="#/talleres">Descubrir talleres</a></div>
      </div>
    </section>

    <section class="section tint-turq">
      <div class="wrap">
        ${sectionHead("¿Qué nos hace diferentes?", "Cuatro cosas que nos importan mucho")}
        <div class="values">${valores.map((v, i) => `<article class="value reveal"><span class="value-n bg-${v[2]}" aria-hidden="true">${i + 1}</span><h3>${v[0]}</h3><p>${v[1]}</p></article>`).join("")}</div>
      </div>
    </section>

    <section class="section">
      <div class="wrap split family">
        <div class="family-art reveal">${ART.familia("Ilustración de huellas de manos pintadas de una persona adulta y de niños sobre papel")}</div>
        <div class="reveal">
          <p class="kicker">Crea en familia</p>
          <h2>Porque cada persona tiene su manera de crear ${hl("y todas son especiales", "lila")}</h2>
          <p class="lead">Crear juntos es aún mejor. En los talleres familiares, niños y adultos comparten pinceles, colores e ideas, cada uno a su ritmo.</p>
          <a class="btn btn-coral" href="#/talleres?cat=familia">Ver talleres en familia</a>
        </div>
      </div>
    </section>

    <section class="brand-quote">
      <div class="wrap"><p>No solo compras creatividad. <strong>La vives.</strong></p></div>
    </section>

    <section class="section">
      <div class="wrap newsletter reveal">
        <div>
          <h2>Ideas, novedades y próximos talleres</h2>
          <p>Suscríbete y te contaremos qué hay de nuevo en la tienda y cuándo abrimos inscripciones.</p>
        </div>
        <form class="form" id="newsletter-form" novalidate data-form="newsletter">
          ${field({ id: "nl-email", name: "email", type: "email", label: "Correo electrónico", required: true, auto: "email" })}
          ${privacyField("nl-priv")}
          <button class="btn btn-ink" type="submit">Quiero recibir novedades</button>
          <div class="form-status" role="status"></div>
        </form>
      </div>
    </section>`;
  }

  /* ---------- Tienda ---------- */
  const shop = { cat: "todas", q: "", sort: "destacados", max: 40 };
  function filteredProducts() {
    let list = PRODUCTOS.filter((p) => (shop.cat === "todas" || p.cat === shop.cat) && p.precio <= shop.max &&
      (!shop.q || norm(p.nombre + " " + p.resumen + " " + catName(p.cat)).includes(norm(shop.q))));
    const s = { "precio-asc": (a, b) => a.precio - b.precio, "precio-desc": (a, b) => b.precio - a.precio, nombre: (a, b) => a.nombre.localeCompare(b.nombre, "es"),
      destacados: (a, b) => (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0) };
    return list.sort(s[shop.sort]);
  }
  function shopGrid() {
    const list = filteredProducts();
    const label = shop.cat === "todas" ? "Todos los productos" : catName(shop.cat);
    return `<p class="results" role="status">${label}: <strong>${list.length}</strong> ${list.length === 1 ? "producto" : "productos"}</p>` +
      (list.length ? `<div class="product-grid">${list.map(productCard).join("")}</div>` :
        `<div class="empty"><h3>No hemos encontrado productos</h3><p>Prueba con otra palabra o quita algún filtro.</p><button class="btn btn-outline" type="button" data-action="reset-filters">Quitar filtros</button></div>`);
  }
  function vTienda(r) {
    const c = r.q.get("cat");
    shop.cat = CATEGORIAS.some((x) => x.id === c) ? c : "todas";
    if (r.q.get("q") != null) shop.q = r.q.get("q");
    const catBtn = (id, nombre, n) => `<li><button type="button" class="chip ${shop.cat === id ? "on" : ""}" data-cat="${id}" aria-pressed="${shop.cat === id}">${nombre} <span class="n">${n}</span></button></li>`;
    return `
    <section class="page-head bg-soft-coral">
      <div class="wrap page-head-in">
        <div><p class="kicker">Tienda online</p><h1>Material artístico ${hl("inclusivo")}</h1>
        <p class="lead">Pinturas, herramientas ergonómicas, materiales sensoriales y kits para crear en casa.</p></div>
        <div class="page-head-art">${ART.objeto("pots", ["coral", "yel", "turq"])}</div>
      </div>
    </section>
    <section class="section pt-s">
      <div class="wrap shop">
        <aside class="filters" aria-label="Filtros de productos">
          <h2 class="filters-title">Categorías</h2>
          <ul class="chips-v">${catBtn("todas", "Todas", PRODUCTOS.length)}${CATEGORIAS.map((x) => catBtn(x.id, x.nombre, PRODUCTOS.filter((p) => p.cat === x.id).length)).join("")}</ul>
          <div class="field mt">
            <label for="f-max">Precio máximo: <output id="f-max-out" for="f-max">${eur(shop.max)}</output></label>
            <input type="range" id="f-max" min="5" max="40" step="1" value="${shop.max}">
          </div>
        </aside>
        <div>
          <div class="toolbar">
            <div class="field grow"><label for="f-q" class="sr-only">Buscar en la tienda</label>
              <input type="search" id="f-q" placeholder="Buscar en la tienda…" value="${esc(shop.q)}"></div>
            <div class="field"><label for="f-sort" class="sr-only">Ordenar por</label>
              <select id="f-sort">${[["destacados", "Destacados"], ["precio-asc", "Precio: menor a mayor"], ["precio-desc", "Precio: mayor a menor"], ["nombre", "Nombre (A-Z)"]]
                .map(([v, t]) => `<option value="${v}" ${shop.sort === v ? "selected" : ""}>Ordenar: ${t}</option>`).join("")}</select></div>
          </div>
          <div id="shop-grid">${shopGrid()}</div>
        </div>
      </div>
    </section>`;
  }

  function vProducto(r) {
    const p = byId(r.id);
    if (!p) return v404();
    setSeo("producto", `${p.nombre} · Tienda Crea a tu manera`, `${p.resumen} ${p.uso}`);
    const rel = PRODUCTOS.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 3);
    return `
    <div class="wrap">
      <nav class="crumbs" aria-label="Ruta de navegación"><ol><li><a href="#/">Inicio</a></li><li><a href="#/tienda">Tienda</a></li><li><a href="#/tienda?cat=${p.cat}">${catName(p.cat)}</a></li><li aria-current="page">${esc(p.nombre)}</li></ol></nav>
      <article class="product">
        <div class="product-media bg-soft-${p.colores[0]}">${ART.producto(p, "Ilustración de " + p.nombre)}</div>
        <div class="product-info">
          <p class="card-cat">${catName(p.cat)}</p>
          <h1>${esc(p.nombre)}</h1>
          <p class="lead">${esc(p.resumen)}</p>
          <p class="price big">${eur(p.precio)}</p>
          <div class="buy">
            <div class="qty" role="group" aria-label="Cantidad">
              <button type="button" class="qty-btn" data-step="-1" aria-label="Quitar una unidad">−</button>
              <input type="number" id="p-qty" value="1" min="1" max="99" aria-label="Cantidad" inputmode="numeric">
              <button type="button" class="qty-btn" data-step="1" aria-label="Añadir una unidad">+</button>
            </div>
            <button class="btn btn-coral" type="button" data-add-qty="${p.id}">Añadir al carrito</button>
          </div>
          <dl class="spec">
            <div><dt>Qué es</dt><dd>${p.que}</dd></div>
            <div><dt>Para qué se utiliza</dt><dd>${p.uso}</dd></div>
            <div><dt>Características</dt><dd><ul>${p.caracteristicas.map((c) => `<li>${c}</li>`).join("")}</ul></dd></div>
            <div><dt>Cómo facilita la experiencia creativa</dt><dd>${p.facilita}</dd></div>
            ${p.contiene ? `<div><dt>Qué contiene</dt><dd><ul>${p.contiene.map((c) => `<li>${c}</li>`).join("")}</ul></dd></div>` : ""}
          </dl>
          <p class="try">¿Quieres probarlo antes? Lo usamos en nuestros <a href="#/talleres">talleres</a>, o <a href="#/contacto?motivo=materiales">pregúntanos</a> qué opción encaja mejor.</p>
        </div>
      </article>
      ${rel.length ? `<section class="section pt-s"><h2 class="h-small">También te puede interesar</h2><div class="product-grid">${rel.map(productCard).join("")}</div></section>` : ""}
    </div>`;
  }

  /* ---------- Talleres ---------- */
  let tFilter = "todos";
  function tallerGrid() {
    const list = TALLERES.filter((t) => tFilter === "todos" || t.cat === tFilter);
    return `<p class="results" role="status"><strong>${list.length}</strong> ${list.length === 1 ? "taller" : "talleres"}</p>` +
      (list.length ? `<div class="taller-grid">${list.map((t) => tallerCard(t)).join("")}</div>` : `<div class="empty"><p>No hay talleres en esta categoría todavía.</p></div>`);
  }
  function vTalleres(r) {
    const c = r.q.get("cat");
    tFilter = CATEGORIAS_TALLER.some((x) => x.id === c) ? c : "todos";
    const chip = (id, n) => `<li><button type="button" class="chip ${tFilter === id ? "on" : ""}" data-tcat="${id}" aria-pressed="${tFilter === id}">${n}</button></li>`;
    const opts = TALLERES.map((t) => [t.id, t.nombre]);
    return `
    <section class="page-head bg-soft-turq">
      <div class="wrap page-head-in">
        <div><p class="kicker">Talleres creativos</p><h1>Talleres para imaginar, experimentar ${hl("y disfrutar", "coral")}</h1>
        <p class="lead">No organizamos talleres separados por norma: son actividades compartidas donde cada uno participa a su manera, con los apoyos que necesite.</p></div>
        <div class="page-head-art">${ART.objeto("easel", ["turq"])}</div>
      </div>
    </section>
    <section class="section pt-s">
      <div class="wrap">
        <h2 class="sr-only">Lista de talleres</h2>
        <ul class="chips-h" aria-label="Filtrar talleres por tipo">${chip("todos", "Todos")}${CATEGORIAS_TALLER.map((x) => chip(x.id, x.nombre)).join("")}</ul>
        <div id="taller-grid">${tallerGrid()}</div>
      </div>
    </section>

    <section class="section tint-yel">
      <div class="wrap split">
        <div class="reveal">
          <p class="kicker">Calendario de talleres</p>
          <h2>Las próximas fechas se publicarán aquí</h2>
          <p class="lead">Todavía no hay fechas ni plazas publicadas. Puedes enviarnos una solicitud con el taller y la franja que prefieras, y te avisaremos cuando abramos inscripciones.</p>
          <p class="muted">También habrá grupos reducidos y sesiones más individualizadas cuando hagan falta.</p>
        </div>
        <div class="bonos reveal">${BONOS.map((b) => `<div class="bono"><span class="dot bg-${b.color}" aria-hidden="true"></span><div><h3>${b.nombre}</h3><p>${b.detalle}</p></div></div>`).join("")}
          <p class="muted small">Precios orientativos con el material incluido. Los apoyos en los talleres de grupo no se pagan aparte: la inclusión no es un extra.</p></div>
      </div>
    </section>

    <section class="section" id="reserva">
      <div class="wrap form-wrap">
        ${sectionHead("Reserva", "Solicita tu plaza", "Rellena el formulario y prepararemos tu reserva. Te responderemos para confirmar fecha y plaza.", false)}
        <form class="form grid-2" id="reserva-form" novalidate data-form="reserva">
          ${field({ id: "r-taller", name: "taller", type: "select", label: "Taller", required: true, options: opts })}
          ${field({ id: "r-franja", name: "franja", type: "select", label: "Franja preferida", required: true, options: [["manana", "Mañanas"], ["tarde", "Tardes"], ["finde", "Fines de semana"], ["vacaciones", "Periodos de vacaciones"]] })}
          ${field({ id: "r-nombre", name: "nombre", label: "Nombre de la persona adulta responsable", required: true, auto: "name" })}
          ${field({ id: "r-email", name: "email", type: "email", label: "Correo electrónico", required: true, auto: "email" })}
          ${field({ id: "r-part", name: "participantes", type: "number", label: "Número de participantes", required: true, min: 1, maxv: 20, value: "1" })}
          ${field({ id: "r-edad", name: "edades", label: "Edades de los participantes", hint: "Por ejemplo: 4 y 7 años." })}
          ${field({ id: "r-apoyos", name: "apoyos", type: "textarea", wide: true, rows: 4, max: 600, label: "¿Hay algo que debamos saber para preparar los apoyos?", hint: "Cuéntanos lo que quieras para que todo el mundo esté a gusto. No es obligatorio." })}
          <div class="wide">${privacyField("r-priv")}</div>
          <div class="wide"><button class="btn btn-coral" type="submit">Preparar solicitud de reserva</button></div>
          <div class="form-status wide" role="status"></div>
        </form>
      </div>
    </section>`;
  }

  /* ---------- Sobre nosotros ---------- */
  function vSobre() {
    const v = [["Inclusión", "No es un servicio añadido para algunos niños: es el corazón de todo lo que hacemos.", "coral"],
      ["Libertad de expresión", "Cada uno crea a su manera, sin un único resultado correcto.", "turq"],
      ["Experimentación", "Probar, mezclar, equivocarse y volver a empezar forma parte del arte.", "yel"],
      ["Accesibilidad", "Espacios, materiales y actividades pensados para que todo el mundo pueda participar.", "lila"],
      ["Creatividad", "Materiales y propuestas para descubrir formas nuevas de expresarse.", "nar"],
      ["Familias", "Acompañamos a las familias para encontrar los materiales que mejor funcionan en casa.", "rosa"]];
    return `
    <section class="page-head bg-soft-lila">
      <div class="wrap page-head-in">
        <div><p class="kicker">Sobre nosotros</p><h1>Acercar el arte a ${hl("todos los niños y niñas", "turq")}</h1>
        <p class="lead">Queremos que cada niño y cada niña pueda expresarse libremente, explorar sus capacidades y disfrutar creando.</p></div>
        <div class="page-head-art">${ART.objeto("brush", ["lila", "coral", "yel"])}</div>
      </div>
    </section>
    <section class="section">
      <div class="wrap split">
        <div class="reveal">
          <h2>Cómo nació la idea</h2>
          <p class="lead">Todo empezó con una lluvia de ideas: un espacio de juego inclusivo, talleres de arte sin barreras, un laboratorio de talentos…</p>
          <p>Nos gustaban todas, así que cogimos lo mejor de cada una. De ahí salió Crea a tu manera: una tienda de material artístico inclusivo con su propio espacio de talleres creativos.</p>
          <p>Nos dimos cuenta de algo muy sencillo: muchas familias no saben qué material funciona mejor hasta que lo prueban. Por eso quisimos un lugar donde se pudiera tocar, probar y preguntar antes de comprar, y donde los materiales se usaran en talleres reales.</p>
        </div>
        <blockquote class="quote-card reveal"><p>«En una tienda, además de comprar creatividad, también puedes vivirla.»</p></blockquote>
      </div>
    </section>
    <section class="section tint-turq">
      <div class="wrap">
        ${sectionHead("Lo que nos mueve", "Nuestros valores")}
        <div class="values six">${v.map((x, i) => `<article class="value reveal"><span class="value-n bg-${x[2]}" aria-hidden="true">${i + 1}</span><h3>${x[0]}</h3><p>${x[1]}</p></article>`).join("")}</div>
      </div>
    </section>
    <section class="section">
      <div class="wrap center reveal">
        <h2>¿Te apetece crear con nosotros?</h2>
        <div class="btn-row center"><a class="btn btn-coral" href="#/talleres">Ver talleres</a><a class="btn btn-outline" href="#/contacto">Escríbenos</a></div>
      </div>
    </section>`;
  }

  /* ---------- Contacto ---------- */
  const MOTIVOS = [["productos", "Productos"], ["materiales", "Materiales adaptados"], ["talleres", "Talleres"], ["centros", "Colegios y entidades"], ["colaboraciones", "Colaboraciones"], ["otro", "Otra consulta"]];
  function vContacto(r) {
    const m = r.q.get("motivo");
    const accesos = [["productos", "Productos", "Dudas sobre el catálogo o un pedido.", "coral"], ["materiales", "Materiales adaptados", "Te ayudamos a elegir según cada necesidad.", "turq"],
      ["talleres", "Talleres", "Inscripciones, horarios y apoyos.", "yel"], ["centros", "Colegios y entidades", "Packs de materiales y talleres para grupos.", "lila"], ["colaboraciones", "Colaboraciones", "Proyectos con profesionales y entidades.", "rosa"]];
    setTimeout(() => { if (m) { const s = $("#c-motivo"); if (s) s.value = m; } }, 0);
    return `
    <section class="page-head bg-soft-yel">
      <div class="wrap page-head-in">
        <div><p class="kicker">Contacto</p><h1>Hablemos ${hl("de crear", "coral")}</h1>
        <p class="lead">Cuéntanos qué necesitas y te responderemos lo antes posible.</p></div>
        <div class="page-head-art">${ART.objeto("papers", ["yel", "coral", "turq"])}</div>
      </div>
    </section>
    <section class="section pt-s">
      <div class="wrap">
        <h2 class="h-small">¿Sobre qué quieres consultarnos?</h2>
        <div class="accesos">${accesos.map((a) => `<button type="button" class="acceso" data-motivo="${a[0]}"><span class="dot bg-${a[3]}" aria-hidden="true"></span><strong>${a[1]}</strong><span>${a[2]}</span></button>`).join("")}</div>
      </div>
    </section>
    <section class="section pt-s">
      <div class="wrap form-wrap">
        <form class="form grid-2" id="contacto-form" novalidate data-form="contacto">
          ${field({ id: "c-motivo", name: "motivo", type: "select", label: "Motivo de la consulta", required: true, options: MOTIVOS })}
          ${field({ id: "c-nombre", name: "nombre", label: "Nombre", required: true, auto: "name" })}
          ${field({ id: "c-email", name: "email", type: "email", label: "Correo electrónico", required: true, auto: "email", wide: true })}
          ${field({ id: "c-msg", name: "mensaje", type: "textarea", label: "Mensaje", required: true, wide: true, rows: 6, max: 1500 })}
          <div class="wide">${privacyField("c-priv")}</div>
          <div class="wide"><button class="btn btn-coral" type="submit">Enviar mensaje</button></div>
          <div class="form-status wide" role="status"></div>
        </form>
      </div>
    </section>`;
  }

  /* ---------- Carrito ---------- */
  function cartLines(editable = true) {
    return Cart.items.map((i) => {
      const p = byId(i.id);
      return `<li class="line"><a class="line-img bg-soft-${p.colores[0]}" href="#/tienda/${p.id}" tabindex="-1" aria-hidden="true">${ART.producto(p)}</a>
        <div class="line-info"><a href="#/tienda/${p.id}">${esc(p.nombre)}</a><span class="muted small">${eur(p.precio)} / ud.</span>
        ${editable ? `<div class="qty small" role="group" aria-label="Cantidad de ${esc(p.nombre)}">
          <button type="button" class="qty-btn" data-qty="${p.id}" data-d="-1" aria-label="Quitar una unidad de ${esc(p.nombre)}">−</button>
          <span class="qty-n" aria-live="polite">${i.qty}</span>
          <button type="button" class="qty-btn" data-qty="${p.id}" data-d="1" aria-label="Añadir una unidad de ${esc(p.nombre)}">+</button></div>` : ""}</div>
        <div class="line-end"><strong>${eur(p.precio * i.qty)}</strong>${editable ? `<button type="button" class="link-btn" data-remove="${p.id}" aria-label="Eliminar ${esc(p.nombre)} del carrito">Eliminar</button>` : ""}</div></li>`;
    }).join("");
  }
  function vCarrito() {
    if (!Cart.items.length) return `<section class="section"><div class="wrap center empty-cart"><h1>Tu carrito está vacío</h1><p class="lead">Echa un vistazo a la tienda y descubre materiales para crear a tu manera.</p><a class="btn btn-coral" href="#/tienda">Ir a la tienda</a></div></section>`;
    return `<section class="section"><div class="wrap">
      <h1>Tu carrito</h1>
      <div class="cart-page">
        <ul class="lines">${cartLines()}</ul>
        <aside class="summary" aria-labelledby="sum-title">
          <h2 id="sum-title">Resumen del pedido</h2>
          <dl><div><dt>Productos (${Cart.count()})</dt><dd>${eur(Cart.total())}</dd></div>
          <div><dt>Envío</dt><dd>Por definir</dd></div>
          <div class="total"><dt>Total</dt><dd>${eur(Cart.total())}</dd></div></dl>
          <button class="btn btn-coral btn-block" type="button" data-action="checkout">Finalizar compra</button>
          <div class="checkout-msg" role="alert"></div>
          <a class="link-arrow" href="#/tienda">← Seguir comprando</a>
        </aside>
      </div></div></section>`;
  }
  function renderDrawer() {
    const d = $("#cart-drawer");
    d.innerHTML = `<div class="drawer-head"><h2 id="cart-title">Tu carrito</h2><button class="icon-btn" type="button" data-action="close-cart" aria-label="Cerrar carrito"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>` +
      (Cart.items.length ? `<ul class="lines">${cartLines()}</ul><div class="drawer-foot"><p class="drawer-total"><span>Total</span><strong>${eur(Cart.total())}</strong></p><a class="btn btn-coral btn-block" href="#/carrito" data-action="close-cart">Ver resumen del pedido</a></div>`
        : `<div class="drawer-empty"><p>Todavía no has añadido nada.</p><a class="btn btn-outline" href="#/tienda" data-action="close-cart">Ir a la tienda</a></div>`);
  }
  function updateCartBadge() {
    const n = Cart.count();
    $$(".cart-count").forEach((e) => { e.textContent = n; e.classList.toggle("on", n > 0); });
    $(".cart-btn").setAttribute("aria-label", `Abrir carrito, ${n} ${n === 1 ? "producto" : "productos"}`);
  }

  /* ---------- Legal ---------- */
  const LEGAL = {
    privacidad: ["Política de privacidad", "cómo se tratan los datos personales que se recogen en los formularios (contacto, reservas y novedades)",
      ["Identidad y datos de contacto del responsable del tratamiento.", "Qué datos se recogen y con qué finalidad.", "Base legal del tratamiento.", "Tiempo de conservación de los datos.", "Destinatarios y encargados del tratamiento.", "Derechos de las personas usuarias y cómo ejercerlos."]],
    "aviso-legal": ["Aviso legal", "quién es el titular de la web y las condiciones de uso",
      ["Nombre o razón social, NIF y domicilio del titular.", "Datos de contacto.", "Condiciones de uso del sitio web.", "Propiedad intelectual e industrial."]],
    cookies: ["Política de cookies", "qué cookies o tecnologías de almacenamiento usa la web",
      ["Qué cookies se utilizan y con qué finalidad.", "Cómo aceptarlas, rechazarlas o configurarlas.", "Cookies de terceros, si las hubiera."]],
    condiciones: ["Condiciones de compra", "cómo funcionan las compras en la tienda online",
      ["Proceso de compra y formas de pago.", "Plazos y gastos de envío.", "Derecho de desistimiento, devoluciones y garantías.", "Condiciones de inscripción y cancelación de talleres."]],
  };
  function vLegal(r) {
    const d = LEGAL[r.id];
    if (!d) return v404();
    setSeo("legal", `${d[0]} · Crea a tu manera`, `${d[0]} de Crea a tu manera.`);
    return `<section class="section"><div class="wrap narrow">
      <p class="kicker">Información legal</p><h1>${d[0]}</h1>
      <div class="notice">Documento en preparación.</div>
      <p>En este documento se explica ${d[1]}, incluyendo:</p>
      <ul class="list">${d[2].map((x) => `<li>${x}</li>`).join("")}</ul>
    </div></section>`;
  }
  function v404() {
    setSeo("404");
    return `<section class="section"><div class="wrap center"><h1>Ups, esta página no existe</h1><p class="lead">Quizá se ha movido o el enlace no es correcto.</p><a class="btn btn-coral" href="#/">Volver al inicio</a></div></section>`;
  }

  /* ---------------- Formularios ---------------- */
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function validate(form) {
    let first = null;
    $$("input, select, textarea", form).forEach((el) => {
      const err = $(`#${el.id}-err`, form); if (!err) return;
      let msg = "";
      if (el.type === "checkbox") { if (el.required && !el.checked) msg = "Debes aceptar la política de privacidad para continuar."; }
      else if (el.required && !el.value.trim()) msg = el.tagName === "SELECT" ? "Elige una opción." : "Este campo es obligatorio.";
      else if (el.type === "email" && el.value && !EMAIL.test(el.value.trim())) msg = "Escribe un correo válido, por ejemplo nombre@correo.com.";
      else if (el.type === "number" && el.value && (+el.value < +el.min || +el.value > +el.max)) msg = `Escribe un número entre ${el.min} y ${el.max}.`;
      err.textContent = msg ? "⚠ " + msg : "";
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      if (msg && !first) first = el;
    });
    if (first) first.focus();
    return !first;
  }
  const NEXT = {
    newsletter: "La suscripción online estará disponible muy pronto. ¡Vuelve en unos días!",
    reserva: "Las reservas online estarán disponibles muy pronto. Mientras tanto, guarda este resumen con los datos de tu solicitud.",
    contacto: "El envío de mensajes desde la web estará disponible muy pronto.",
  };
  function onSubmit(e) {
    const form = e.target.closest("form[data-form]"); if (!form) return;
    e.preventDefault();
    const status = $(".form-status", form);
    if (!validate(form)) { status.className = "form-status wide err"; status.textContent = "Revisa los campos marcados."; return; }
    const data = Object.fromEntries(new FormData(form));
    /* Punto de integración: aquí se enviaría `data` al backend
       (p. ej. POST /api/reservas, /api/contacto o /api/newsletter). */
    const rows = Object.entries(data).filter(([k, v]) => v && k !== "privacidad").map(([k, v]) => {
      let val = v;
      if (k === "taller") val = (TALLERES.find((t) => t.id === v) || {}).nombre || v;
      if (k === "motivo") val = (MOTIVOS.find((m) => m[0] === v) || [])[1] || v;
      if (k === "franja") val = $(`#r-franja option[value="${v}"]`, form)?.textContent || v;
      return `<li><span>${esc(k.charAt(0).toUpperCase() + k.slice(1))}</span> ${esc(val)}</li>`;
    }).join("");
    status.className = "form-status wide ok";
    status.innerHTML = `<strong>¡Gracias! Tu ${form.dataset.form === "newsletter" ? "suscripción" : form.dataset.form === "reserva" ? "solicitud" : "mensaje"} está lista.</strong><p>${NEXT[form.dataset.form]}</p>` +
      (form.dataset.form !== "newsletter" ? `<ul class="sum">${rows}</ul>` : "");
    status.setAttribute("tabindex", "-1"); status.focus();
  }

  /* ---------------- Buscador global ---------------- */
  function searchResults(q) {
    const box = $("#search-results");
    if (!q.trim()) { box.innerHTML = `<p class="muted">Escribe para buscar entre productos y talleres.</p>`; return; }
    const n = norm(q);
    const ps = PRODUCTOS.filter((p) => norm(p.nombre + " " + p.resumen + " " + catName(p.cat)).includes(n)).slice(0, 6);
    const ts = TALLERES.filter((t) => norm(t.nombre + " " + t.descripcion + " " + tCatName(t.cat)).includes(n)).slice(0, 4);
    box.innerHTML = (!ps.length && !ts.length) ? `<p>No hay resultados para «${esc(q)}».</p>` :
      (ps.length ? `<h3>Productos</h3><ul>${ps.map((p) => `<li><a href="#/tienda/${p.id}"><span class="dot bg-${p.colores[0]}" aria-hidden="true"></span>${esc(p.nombre)}<small>${catName(p.cat)}</small></a></li>`).join("")}</ul>` : "") +
      (ts.length ? `<h3>Talleres</h3><ul>${ts.map((t) => `<li><a href="#/talleres?cat=${t.cat}"><span class="dot bg-${t.color}" aria-hidden="true"></span>${t.nombre}<small>${tCatName(t.cat)}</small></a></li>`).join("")}</ul>` : "") +
      `<a class="link-arrow" href="#/tienda?q=${encodeURIComponent(q)}">Ver todos los resultados en la tienda →</a>`;
  }

  /* ---------------- Interacciones ---------------- */
  let lastFocus = null;
  function openCart() {
    lastFocus = document.activeElement;
    renderDrawer();
    $("#cart-drawer").hidden = false; $(".drawer-backdrop").hidden = false;
    document.body.classList.add("no-scroll");
    requestAnimationFrame(() => { $("#cart-drawer").classList.add("open"); $("#cart-drawer .icon-btn").focus(); });
  }
  function closeCart() {
    const d = $("#cart-drawer"); if (d.hidden) return;
    d.classList.remove("open"); $(".drawer-backdrop").hidden = true; document.body.classList.remove("no-scroll");
    setTimeout(() => { d.hidden = true; }, reduceMotion ? 0 : 250);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }
  function closeMenu() { const b = $(".menu-btn"); b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-label", "Abrir menú"); $("#main-nav").classList.remove("open"); }

  let toastT;
  function toast(msg) { const t = $(".toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600); }

  function bindView(r) {
    if (r.name === "tienda") {
      const upd = () => { $("#shop-grid").innerHTML = shopGrid(); revealInit(); };
      $("#f-q").addEventListener("input", (e) => { shop.q = e.target.value; upd(); });
      $("#f-sort").addEventListener("change", (e) => { shop.sort = e.target.value; upd(); });
      $("#f-max").addEventListener("input", (e) => { shop.max = +e.target.value; $("#f-max-out").textContent = eur(shop.max); upd(); });
    }
    if (r.name === "producto") {
      const q = $("#p-qty");
      $$(".qty-btn[data-step]").forEach((b) => b.addEventListener("click", () => { q.value = Math.max(1, Math.min(99, (+q.value || 1) + +b.dataset.step)); }));
    }
  }

  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, a"); if (!t) return;
    const d = t.dataset;
    if (d.add) Cart.add(d.add);
    else if (d.addQty) { Cart.add(d.addQty, Math.max(1, Math.min(99, +$("#p-qty").value || 1))); }
    else if (d.qty) { const it = Cart.items.find((i) => i.id === d.qty); Cart.setQty(d.qty, it.qty + +d.d); }
    else if (d.remove) Cart.remove(d.remove);
    else if (d.cat) { history.replaceState(null, "", d.cat === "todas" ? "#/tienda" : `#/tienda?cat=${d.cat}`); shop.cat = d.cat;
      $$(".chips-v .chip").forEach((c) => { const on = c.dataset.cat === d.cat; c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); });
      $("#shop-grid").innerHTML = shopGrid(); revealInit(); }
    else if (d.tcat) { tFilter = d.tcat; history.replaceState(null, "", d.tcat === "todos" ? "#/talleres" : `#/talleres?cat=${d.tcat}`);
      $$(".chips-h .chip").forEach((c) => { const on = c.dataset.tcat === d.tcat; c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); });
      $("#taller-grid").innerHTML = tallerGrid(); revealInit(); }
    else if (d.reserve) { const s = $("#r-taller"); s.value = d.reserve; $("#reserva").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); setTimeout(() => $("#r-franja").focus({ preventScroll: true }), reduceMotion ? 0 : 500); }
    else if (d.motivo) { const s = $("#c-motivo"); s.value = d.motivo; $("#contacto-form").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" }); setTimeout(() => $("#c-nombre").focus({ preventScroll: true }), reduceMotion ? 0 : 450); }
    else if (d.action === "open-cart") openCart();
    else if (d.action === "close-cart") closeCart();
    else if (d.action === "open-search") { const dl = $("#search-dialog"); dl.showModal(); $("#search-input").value = ""; searchResults(""); $("#search-input").focus(); }
    else if (d.action === "reset-filters") { shop.cat = "todas"; shop.q = ""; shop.max = 40; location.hash = "#/tienda"; render(); }
    else if (d.action === "checkout") { $(".checkout-msg").innerHTML = `<strong>La compra online estará disponible muy pronto.</strong> Tu carrito se queda guardado para cuando abramos.`; }
    if (t.closest("#search-results a")) $("#search-dialog").close();
  });
  $(".menu-btn").addEventListener("click", (e) => {
    const b = e.currentTarget, open = b.getAttribute("aria-expanded") !== "true";
    b.setAttribute("aria-expanded", open); b.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    $("#main-nav").classList.toggle("open", open);
  });
  document.addEventListener("submit", onSubmit);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeCart(); closeMenu(); } });
  $("#search-input").addEventListener("input", (e) => searchResults(e.target.value));
  $("#search-dialog").addEventListener("click", (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });

  /* Animación suave al aparecer (desactivada con movimiento reducido) */
  let io;
  function revealInit() {
    const els = $$(".reveal:not(.in)");
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    io = io || new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => io.observe(e));
  }

  /* Inicio */
  $$(".logo-mark-slot").forEach((s) => (s.outerHTML = ART.logoMark()));
  $("#year").textContent = new Date().getFullYear();
  window.addEventListener("hashchange", render);
  updateCartBadge();
  render();
})();
