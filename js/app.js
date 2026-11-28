/* NOVO DEALS: sitio estático. Datos en data/datos.json (editar a mano para actualizar). */
(function () {
  "use strict";
  var TZ = "America/Chicago";
  var LANG_KEY = "novodeals_lang";
  var lang = (function () { try { return localStorage.getItem(LANG_KEY) === "en" ? "en" : "es"; } catch (e) { return "es"; } })();
  var DATA = null;

  var UI = {
    es: {
      nav_home: "Inicio", nav_stores: "Tiendas", nav_cal: "Calendario", nav_join: "Registro", nav_priv: "Privacidad",
      today_title: "Ofertas de hoy", today_in: "Austin, ", today_none: "Hoy no hay descuentos fijos publicados para estas tiendas.",
      upcoming_title: "Próximas fechas", upcoming_none: "No hay fechas especiales publicadas en los próximos días.",
      applies: "Aplica en", stores_word: "tiendas", store_word: "tienda", see_stores: "Ver tiendas",
      source: "Fuente", verified_on: "consultada el", sources: "Fuentes",
      all: "Todos", f_op: "Tienda u organización", f_status: "Estado de los datos", f_format: "Formato", f_search: "Buscar por nombre, dirección o código postal",
      fmt_store: "Tienda", fmt_outlet: "Outlet", fmt_all: "Todos los formatos",
      address: "Dirección", phone: "Teléfono", hours: "Horario", discounts: "Descuentos fijos", alerts: "Cómo recibir sus alertas",
      no_rules: "No hay descuentos fijos verificados para este local.", no_alerts: "Sin canal de alertas verificado.",
      map: "Ver en el mapa", results: "resultados", no_results: "Ningún local coincide con los filtros.",
      every_day: "Todos los días", second_sat: "2.º sábado de cada mes", until: "hasta",
      week_next7: "Próximos 7 días", week_pattern: "Patrón semanal fijo", col_day: "Día", col_store: "Organización", col_disc: "Descuento", col_status: "Estado",
      loading_err: "No se pudieron cargar los datos. Recarga la página.",
      f_sending: "Enviando…", f_ok: "¡Listo! Quedaste en la lista. Gracias.", f_dup: "Ese correo ya estaba en la lista. Gracias.",
      f_err_email: "Escribe un correo válido.", f_err_zip: "El código postal debe tener 5 dígitos.", f_err_consent: "Necesitamos tu consentimiento para guardar tu correo.",
      f_err_net: "No se pudo guardar. Intenta de nuevo en un momento.",
      days: ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
      days_s: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"], locale: "es-US"
    },
    en: {
      nav_home: "Home", nav_stores: "Stores", nav_cal: "Calendar", nav_join: "Sign up", nav_priv: "Privacy",
      today_title: "Today's deals", today_in: "Austin, ", today_none: "No fixed discounts are published for these stores today.",
      upcoming_title: "Coming up", upcoming_none: "No special dates are published for the next few days.",
      applies: "Applies at", stores_word: "stores", store_word: "store", see_stores: "See stores",
      source: "Source", verified_on: "checked on", sources: "Sources",
      all: "All", f_op: "Store or organization", f_status: "Data status", f_format: "Format", f_search: "Search by name, address or ZIP code",
      fmt_store: "Store", fmt_outlet: "Outlet", fmt_all: "All formats",
      address: "Address", phone: "Phone", hours: "Hours", discounts: "Fixed discounts", alerts: "How to get their alerts",
      no_rules: "No verified fixed discounts for this location.", no_alerts: "No verified alert channel.",
      map: "View on map", results: "results", no_results: "No location matches the filters.",
      every_day: "Every day", second_sat: "2nd Saturday of each month", until: "through",
      week_next7: "Next 7 days", week_pattern: "Fixed weekly pattern", col_day: "Day", col_store: "Organization", col_disc: "Discount", col_status: "Status",
      loading_err: "Could not load the data. Reload the page.",
      f_sending: "Sending…", f_ok: "Done! You're on the list. Thank you.", f_dup: "That email was already on the list. Thank you.",
      f_err_email: "Enter a valid email.", f_err_zip: "ZIP code must be 5 digits.", f_err_consent: "We need your consent to store your email.",
      f_err_net: "Could not save. Please try again in a moment.",
      days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      days_s: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], locale: "en-US"
    }
  };
  function t(k) { return UI[lang][k]; }
  function L(o) { return o ? (o[lang] || o.es) : ""; }

  /* ---------- DOM helper (sin innerHTML: todo es texto) ---------- */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "class") el.className = attrs[k];
      else if (k === "text") el.textContent = attrs[k];
      else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) el.setAttribute(k, attrs[k]);
    }
    (function add(list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (c === null || c === undefined || c === false) continue;
        if (Array.isArray(c)) add(c);
        else el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      }
    })(Array.prototype.slice.call(arguments, 2));
    return el;
  }
  function a(href, text, extra) { var o = { href: href, text: text, rel: "noopener noreferrer", target: "_blank" }; if (extra) for (var k in extra) o[k] = extra[k]; return h("a", o); }

  /* ---------- Fechas en hora de Austin ---------- */
  function austinToday() {
    return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  }
  function parts(ymd) { var p = ymd.split("-"); return { y: +p[0], m: +p[1], d: +p[2] }; }
  function addDays(ymd, n) { var p = parts(ymd); var dt = new Date(Date.UTC(p.y, p.m - 1, p.d + n)); return dt.toISOString().slice(0, 10); }
  function dow(ymd) { var p = parts(ymd); return new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay(); }
  function fmtDate(ymd, opts) { var p = parts(ymd); return new Intl.DateTimeFormat(t("locale"), Object.assign({ timeZone: "UTC" }, opts)).format(new Date(Date.UTC(p.y, p.m - 1, p.d))); }
  function ruleActive(r, ymd) {
    if (r.hasta && ymd > r.hasta) return false;
    if (r.fecha) return r.fecha === ymd;
    if (r.segundo_sabado) { var d = parts(ymd).d; return dow(ymd) === 6 && d >= 8 && d <= 14; }
    if (r.dias) return r.dias.indexOf(dow(ymd)) >= 0;
    return false;
  }
  function ruleWhen(r) {
    if (r.fecha) return fmtDate(r.fecha, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
    if (r.segundo_sabado) return t("second_sat");
    if (r.dias.length === 7) return t("every_day");
    return r.dias.map(function (d) { return t("days")[d]; }).join(", ") + (r.hasta ? " (" + t("until") + " " + fmtDate(r.hasta, { month: "short", day: "numeric", year: "numeric" }) + ")" : "");
  }

  /* ---------- Datos ---------- */
  function storesForRule(r) {
    return DATA.tiendas.filter(function (s) {
      if (s.operador !== r.operador) return false;
      if (r.tiendas && r.tiendas.indexOf(s.id) < 0) return false;
      return r.aplica_a === "outlets" ? s.formato === "outlet" : s.formato === "tienda";
    });
  }
  function rulesForStore(s) { return DATA.reglas.filter(function (r) { return storesForRule(r).indexOf(s) >= 0; }); }
  function chip(estado) { return h("span", { class: "chip " + estado, text: L(DATA.estados[estado]) }); }
  function srcLinks(ids) {
    var wrap = h("p", { class: "meta" }, t("source") + ": ");
    ids.forEach(function (id, i) {
      var f = DATA.fuentes[id];
      if (i) wrap.appendChild(document.createTextNode(" · "));
      wrap.appendChild(a(f.url, f.nombre));
      wrap.appendChild(document.createTextNode(" (" + (f.tipo === "oficial" ? (lang === "es" ? "oficial" : "official") : (lang === "es" ? "tercero" : "third-party")) + ", " + t("verified_on") + " " + fmtDate(f.consultada, { month: "short", day: "numeric", year: "numeric" }) + ")"));
    });
    return wrap;
  }
  function pctBadge(r) { return r.porcentaje ? h("span", { class: "pct", text: r.porcentaje + "%" }) : null; }

  /* ---------- Cabecera y pie ---------- */
  function chrome() {
    var page = document.body.getAttribute("data-page");
    var nav = [["index.html", "nav_home", "home"], ["tiendas.html", "nav_stores", "stores"], ["calendario.html", "nav_cal", "cal"], ["index.html#registro", "nav_join", ""], ["privacidad.html", "nav_priv", "priv"]];
    var header = h("header", { class: "site" }, h("div", { class: "wrap" },
      h("a", { class: "brand", href: "index.html", "aria-label": "NOVO DEALS" }, brandSvg(), h("span", null, "NOVO ", h("b", { text: "DEALS" }))),
      h("nav", { class: "main", "aria-label": "principal" }, nav.map(function (n) { return h("a", { href: n[0], text: t(n[1]), "aria-current": n[2] && n[2] === page ? "page" : null }); }),
        h("button", { class: "langbtn", type: "button", id: "langbtn", "aria-label": lang === "es" ? "Switch to English" : "Cambiar a español", text: lang === "es" ? "EN" : "ES" }))));
    var banner = h("div", { class: "banner" }, h("div", { class: "wrap" },
      h("span", { "data-l": "es", text: "Sitio en construcción. NOVO DEALS no tiene afiliación con ninguna de las tiendas mencionadas. Datos verificados el " }),
      h("span", { "data-l": "en", text: "Site under construction. NOVO DEALS is not affiliated with any of the stores mentioned. Data checked on " }),
      h("strong", { text: fmtDate(DATA.meta.verificado_el, { month: "long", day: "numeric", year: "numeric" }) }), "."));
    var footer = h("footer", { class: "site" }, h("div", { class: "wrap" },
      h("p", { "data-l": "es" }, "NOVO DEALS es un proyecto independiente de ahorro en Austin, Texas. No está afiliado, patrocinado ni respaldado por Goodwill, Texas Thrift, Thrift Town, The Salvation Army, Habitat for Humanity, Austin Pets Alive!, Savers ni ninguna otra tienda mencionada; sus nombres pertenecen a sus dueños y se usan solo para identificar la fuente de cada dato."),
      h("p", { "data-l": "en" }, "NOVO DEALS is an independent savings project in Austin, Texas. It is not affiliated with, sponsored or endorsed by Goodwill, Texas Thrift, Thrift Town, The Salvation Army, Habitat for Humanity, Austin Pets Alive!, Savers or any other store mentioned; their names belong to their owners and are used only to identify each data source."),
      h("p", { "data-l": "es" }, "Los datos pueden cambiar sin aviso: confirma con la tienda antes de ir. No incluimos precios ni estadísticas inventadas."),
      h("p", { "data-l": "en" }, "Data may change without notice: confirm with the store before you go. We do not include made-up prices or statistics."),
      h("p", null, a("privacidad.html", t("nav_priv"), { target: null }))));
    var old = document.getElementById("chrome-top"); var bot = document.getElementById("chrome-bottom");
    old.replaceWith(h("div", null, header, banner)); bot.replaceWith(footer);
    document.getElementById("langbtn").addEventListener("click", function () {
      lang = lang === "es" ? "en" : "es";
      try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
      location.reload();
    });
  }
  function brandSvg() {
    var ns = "http://www.w3.org/2000/svg";
    var s = document.createElementNS(ns, "svg"); s.setAttribute("viewBox", "0 0 64 64"); s.setAttribute("aria-hidden", "true");
    var r = document.createElementNS(ns, "rect"); r.setAttribute("width", "64"); r.setAttribute("height", "64"); r.setAttribute("rx", "14"); r.setAttribute("fill", "#f2a33a");
    var p = document.createElementNS(ns, "path"); p.setAttribute("d", "M14 30 32 12h18v18L32 48z"); p.setAttribute("fill", "#0b3d30");
    var c = document.createElementNS(ns, "circle"); c.setAttribute("cx", "41"); c.setAttribute("cy", "23"); c.setAttribute("r", "4"); c.setAttribute("fill", "#f2a33a");
    s.appendChild(r); s.appendChild(p); s.appendChild(c); return s;
  }

  /* ---------- Tarjeta de oferta ---------- */
  function dealCard(r, ymd) {
    var st = storesForRule(r);
    var op = DATA.operadores[r.operador];
    var details = h("details", null, h("summary", { text: t("applies") + " " + st.length + " " + (st.length === 1 ? t("store_word") : t("stores_word")) }),
      h("ul", null, st.map(function (s) { return h("li", null, h("a", { href: "tiendas.html#" + s.id, text: s.nombre })); })));
    return h("article", { class: "card" },
      h("p", { class: "meta", text: op.nombre }),
      h("h3", null, pctBadge(r), L(r.titulo)),
      h("p", { text: L(r.detalle) }),
      h("p", null, chip(r.estado)),
      r.nota ? h("p", { class: "note", text: L(r.nota) }) : null,
      st.length ? details : null,
      srcLinks(r.fuente));
  }
  var ORDER = { oficial: 0, tercero: 1, pendiente: 2 };
  function sortRules(arr) { return arr.slice().sort(function (x, y) { return (ORDER[x.estado] - ORDER[y.estado]) || ((y.porcentaje || 0) - (x.porcentaje || 0)); }); }

  /* ---------- Páginas ---------- */
  function pageHome() {
    var today = austinToday();
    var hoy = DATA.reglas.filter(function (r) { return ruleActive(r, today); });
    var cont = document.getElementById("hoy-cards");
    document.getElementById("hoy-fecha").textContent = t("today_in") + fmtDate(today, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
    if (!hoy.length) cont.appendChild(h("p", { text: t("today_none") }));
    sortRules(hoy).forEach(function (r) { cont.appendChild(dealCard(r, today)); });
    var up = [];
    for (var i = 1; i <= 45; i++) {
      var d = addDays(today, i);
      DATA.reglas.forEach(function (r) { if ((r.fecha || r.segundo_sabado) && ruleActive(r, d)) up.push({ d: d, r: r }); });
      if (up.length >= 6) break;
    }
    var upc = document.getElementById("prox-cards");
    if (!up.length) upc.appendChild(h("p", { text: t("upcoming_none") }));
    up.forEach(function (x) {
      upc.appendChild(h("article", { class: "card" },
        h("p", { class: "meta", text: fmtDate(x.d, { weekday: "long", month: "long", day: "numeric", year: "numeric" }) + " · " + DATA.operadores[x.r.operador].nombre }),
        h("h3", null, pctBadge(x.r), L(x.r.titulo)), h("p", { text: L(x.r.detalle) }), h("p", null, chip(x.r.estado)),
        x.r.nota ? h("p", { class: "note", text: L(x.r.nota) }) : null, srcLinks(x.r.fuente)));
    });
    legend(document.getElementById("legend-home"));
    wireForm();
  }
  function legend(el) {
    if (!el) return;
    ["oficial", "tercero", "pendiente"].forEach(function (k) { el.appendChild(chip(k)); });
  }

  function pageStores() {
    legend(document.getElementById("legend-stores"));
    var fOp = document.getElementById("f-op"), fSt = document.getElementById("f-status"), fFm = document.getElementById("f-format"), fQ = document.getElementById("f-q");
    fOp.appendChild(h("option", { value: "", text: t("all") }));
    Object.keys(DATA.operadores).forEach(function (k) { fOp.appendChild(h("option", { value: k, text: DATA.operadores[k].nombre })); });
    fSt.appendChild(h("option", { value: "", text: t("all") }));
    Object.keys(DATA.estados).forEach(function (k) { fSt.appendChild(h("option", { value: k, text: L(DATA.estados[k]) })); });
    fFm.appendChild(h("option", { value: "", text: t("fmt_all") })); fFm.appendChild(h("option", { value: "tienda", text: t("fmt_store") })); fFm.appendChild(h("option", { value: "outlet", text: t("fmt_outlet") }));
    fQ.setAttribute("placeholder", t("f_search"));
    var list = document.getElementById("store-list"), count = document.getElementById("store-count");
    function storeCard(s) {
      var op = DATA.operadores[s.operador], rules = rulesForStore(s);
      var q = encodeURIComponent(s.direccion + ", Austin, TX " + s.zip);
      var el = h("article", { class: "card store", id: s.id },
        h("p", { class: "meta", text: op.nombre + (s.formato === "outlet" ? " · " + t("fmt_outlet") : "") }),
        h("h3", { text: s.nombre }),
        h("p", null, h("strong", { text: t("address") + ": " }), s.direccion + ", Austin, TX" + (s.zip ? " " + s.zip : ""), " · ", a("https://www.google.com/maps/search/?api=1&query=" + q, t("map"))),
        h("p", null, h("strong", { text: t("phone") + ": " }), h("a", { href: "tel:+1" + s.telefono.replace(/\D/g, ""), text: s.telefono })),
        h("p", null, h("strong", { text: t("hours") + ": " }), L(s.horario) + " ", chip(s.horario_estado)),
        s.nota ? h("p", { class: "note", text: L(s.nota) }) : null,
        h("p", null, h("strong", { text: t("discounts") + ":" })));
      var ul = h("ul");
      if (!rules.length) ul.appendChild(h("li", { text: t("no_rules") }));
      sortRules(rules).forEach(function (r) {
        var li = h("li", null, h("strong", { text: ruleWhen(r) + ": " }), pctBadge(r), L(r.titulo) + " ", chip(r.estado));
        if (r.nota) li.appendChild(h("div", { class: "meta", text: L(r.nota) }));
        ul.appendChild(li);
      });
      el.appendChild(ul);
      if (s.formato === "outlet" && s.operador === "goodwill") el.appendChild(h("p", { class: "note", text: lang === "es" ? "Los descuentos semanales de Goodwill no aplican en los Outlets; solo se listan las ofertas con fecha publicadas para Outlets." : "Goodwill's weekly discounts do not apply at Outlets; only dated Outlet offers are listed." }));
      var al = h("details", null, h("summary", { text: t("alerts") }));
      var aul = h("ul");
      if (!op.alertas.length) aul.appendChild(h("li", { text: t("no_alerts") }));
      op.alertas.forEach(function (x) { aul.appendChild(h("li", null, a(x.url, L(x.titulo)))); });
      al.appendChild(aul); if (op.notas) al.appendChild(h("p", { class: "meta", text: L(op.notas) }));
      el.appendChild(al);
      var ids = [s.fuente]; if (s.horario_fuente !== s.fuente) ids.push(s.horario_fuente);
      rules.forEach(function (r) { r.fuente.forEach(function (f) { if (ids.indexOf(f) < 0) ids.push(f); }); });
      var srcd = h("details", null, h("summary", { text: t("sources") }), srcLinks(ids));
      el.appendChild(srcd);
      el.appendChild(h("p", { class: "meta" }, chip(s.estado), " ", (lang === "es" ? "Datos del local (dirección y teléfono)" : "Location data (address and phone)")));
      return el;
    }
    function render() {
      var q = fQ.value.trim().toLowerCase();
      var res = DATA.tiendas.filter(function (s) {
        if (fOp.value && s.operador !== fOp.value) return false;
        if (fFm.value && s.formato !== fFm.value) return false;
        if (fSt.value) {
          var any = s.estado === fSt.value || s.horario_estado === fSt.value || rulesForStore(s).some(function (r) { return r.estado === fSt.value; });
          if (!any) return false;
        }
        if (q && (s.nombre + " " + s.direccion + " " + s.zip).toLowerCase().indexOf(q) < 0) return false;
        return true;
      });
      list.textContent = "";
      res.forEach(function (s) { list.appendChild(storeCard(s)); });
      if (!res.length) list.appendChild(h("p", { text: t("no_results") }));
      count.textContent = res.length + " " + t("results");
      if (location.hash) { var e = document.getElementById(location.hash.slice(1)); if (e) e.scrollIntoView(); }
    }
    [fOp, fSt, fFm].forEach(function (e) { e.addEventListener("change", render); }); fQ.addEventListener("input", render);
    render();
  }

  function pageCalendar() {
    legend(document.getElementById("legend-cal"));
    var today = austinToday(), wk = document.getElementById("week");
    for (var i = 0; i < 7; i++) {
      var d = addDays(today, i);
      var items = sortRules(DATA.reglas.filter(function (r) { return ruleActive(r, d); }));
      var ul = h("ul");
      if (!items.length) ul.appendChild(h("li", { class: "meta", text: "—" }));
      items.forEach(function (r) {
        ul.appendChild(h("li", null, h("div", { class: "meta", text: DATA.operadores[r.operador].nombre }), h("div", null, pctBadge(r), L(r.titulo)), chip(r.estado),
          r.nota && /pendiente|pending/i.test(L(r.nota)) ? h("div", { class: "meta", text: L(r.nota) }) : null));
      });
      wk.appendChild(h("div", { class: "day" + (i === 0 ? " today" : "") }, h("h3", { text: fmtDate(d, { weekday: "long", month: "short", day: "numeric" }) }), ul));
    }
    var body = document.getElementById("pattern-body");
    var rec = DATA.reglas.filter(function (r) { return r.dias; }).sort(function (x, y) {
      function k(r) { var m = r.dias.length === 7 ? 7 : (r.dias[0] + 6) % 7; return m; } // lunes primero
      return k(x) - k(y) || (ORDER[x.estado] - ORDER[y.estado]);
    });
    rec.forEach(function (r) {
      body.appendChild(h("tr", null, h("td", { text: ruleWhen(r) }), h("td", { text: DATA.operadores[r.operador].nombre }), h("td", null, pctBadge(r), L(r.titulo)), h("td", null, chip(r.estado))));
    });
    var extra = DATA.reglas.filter(function (r) { return !r.dias; });
    extra.forEach(function (r) {
      body.appendChild(h("tr", null, h("td", { text: ruleWhen(r) }), h("td", { text: DATA.operadores[r.operador].nombre }), h("td", null, pctBadge(r), L(r.titulo)), h("td", null, chip(r.estado))));
    });
  }

  /* ---------- Formulario de lista de espera ---------- */
  function wireForm() {
    var form = document.getElementById("wl"); if (!form) return;
    var msg = document.getElementById("wl-msg"), btn = document.getElementById("wl-btn");
    document.getElementById("wl-lang").value = lang;
    var client = null;
    function getClient() {
      if (client) return client;
      var c = window.NOVO_CONFIG;
      client = window.supabase.createClient(c.SUPABASE_URL, c.SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
      return client;
    }
    function show(kind, text) { msg.className = "msg " + kind; msg.textContent = text; }
    btn.addEventListener("click", async function () {
      var email = document.getElementById("wl-email").value.trim();
      var zip = document.getElementById("wl-zip").value.trim();
      var consent = document.getElementById("wl-consent").checked;
      if (document.getElementById("wl-site").value) return; // honeypot
      if (!/^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(email) || email.length > 254) return show("err", t("f_err_email"));
      if (zip && !/^[0-9]{5}$/.test(zip)) return show("err", t("f_err_zip"));
      if (!consent) return show("err", t("f_err_consent"));
      var intereses = Array.prototype.map.call(form.querySelectorAll('input[name="interes"]:checked'), function (x) { return x.value; });
      var qs = new URLSearchParams(location.search);
      var fuente = (qs.get("utm_source") || (document.referrer ? new URL(document.referrer).hostname : "directo")).slice(0, 100);
      var row = { email: email, zip_code: zip || null, intereses: intereses, idioma: document.getElementById("wl-lang").value === "en" ? "en" : "es", fuente: fuente,
        utm_medium: (qs.get("utm_medium") || "").slice(0, 100) || null, utm_campaign: (qs.get("utm_campaign") || "").slice(0, 100) || null, consentimiento: true };
      btn.disabled = true; show("ok", t("f_sending"));
      try {
        var res = await getClient().from(window.NOVO_CONFIG.TABLE).insert(row);
        if (res.error) {
          if (res.error.code === "23505") show("ok", t("f_dup")); else show("err", t("f_err_net"));
        } else { show("ok", t("f_ok")); form.reset(); document.getElementById("wl-lang").value = lang; }
      } catch (e) { show("err", t("f_err_net")); }
      btn.disabled = false;
    });
  }

  /* ---------- Arranque ---------- */
  document.documentElement.lang = lang;
  fetch("data/datos.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (d) {
    DATA = d; chrome();
    var page = document.body.getAttribute("data-page");
    if (page === "home") pageHome(); else if (page === "stores") pageStores(); else if (page === "cal") pageCalendar();
    document.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
  }).catch(function (err) {
    if (window.console) console.error(err);
    var m = document.getElementById("chrome-top"); if (m) m.replaceWith(h("p", { class: "wrap", text: UI.es.loading_err }));
  });
})();
