/* ==========================================================
   CoraSol · main.js
   JavaScript mínimo: mejora progresiva. El sitio funciona sin JS
   (se ven las páginas y los formularios completos); con JS se suman
   el menú móvil, los filtros, los pasos de formulario y el impacto.
   ========================================================== */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* Los datos se cargan desde data/campanas.json con fetch (ver cargarDatos). */
  var CAMPANAS = [];
  var pagina = document.body.getAttribute("data-page");

  /* ---------- Utilidades ---------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function num(n) { return Number(n).toLocaleString("es-AR"); }
  function dinero(n) { return "$" + num(n); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function campana(id) {
    for (var i = 0; i < CAMPANAS.length; i++) if (CAMPANAS[i].id === id) return CAMPANAS[i];
    return null;
  }
  function plural(n, par) { return n === 1 ? par[0] : par[1]; }
  /* "1 filtro de agua" / "3 filtros de agua" */
  function conUnidad(c, n) { return num(n) + " " + (Number(n) === 1 ? c.unidadSing : c.unidad); }
  function hoyISO() {
    var d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }

  /* Impacto estimado de un aporte (insumos o dinero) */
  function calcularImpacto(c, tipo, cantidad, monto) {
    var unidades = tipo === "dinero" ? (Number(monto) || 0) / c.costo : Number(cantidad) || 0;
    var personas = unidades > 0 ? Math.max(1, Math.round(unidades * c.factor)) : 0;
    return { unidades: unidades, personas: personas, etiqueta: plural(personas, c.impacto) };
  }

  /* ---------- Menú móvil ---------- */
  function iniciarMenu() {
    var boton = $(".nav-toggle");
    var menu = $("#menu");
    if (!boton || !menu) return;
    var texto = $(".sr-only", boton);
    function cambiar(abierto) {
      menu.classList.toggle("is-open", abierto);
      boton.setAttribute("aria-expanded", abierto ? "true" : "false");
      if (texto) texto.textContent = abierto ? "Cerrar menú" : "Abrir menú";
    }
    boton.addEventListener("click", function () { cambiar(!menu.classList.contains("is-open")); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) { cambiar(false); boton.focus(); }
    });
  }

  /* ---------- Modal de cancelación (CSS :target + foco y tecla Esc) ---------- */
  function iniciarModal() {
    var modal = $("#cancelar");
    if (!modal) return;
    window.addEventListener("hashchange", function () {
      if (location.hash === "#cancelar") {
        var primero = $(".modal__actions .btn", modal);
        if (primero) primero.focus();
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && location.hash === "#cancelar") location.hash = "";
    });
  }

  /* ---------- Listado de campañas: búsqueda + filtros ---------- */
  /* ---------- Carga de datos (JSON) ---------- */
  var RUTA_DATOS = "data/campanas.json";

  function cargarDatos() {
    return fetch(RUTA_DATOS, { headers: { Accept: "application/json" } })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (json) {
        var lista = Array.isArray(json) ? json : json && json.campanas;
        if (!Array.isArray(lista) || !lista.length) throw new Error("JSON sin campañas");
        CAMPANAS = lista;
        return lista;
      });
  }

  function avisoDatos() {
    var main = $("main");
    if (!main || $("#aviso-datos")) return;
    var d = document.createElement("div");
    d.id = "aviso-datos";
    d.className = "container";
    d.style.paddingTop = "1rem";
    d.innerHTML =
      '<div class="alert alert--error" role="alert"><p>No pudimos cargar los datos de las campañas. ' +
      'Revisá tu conexión y <a href="' + esc(location.pathname.split("/").pop() || "index.html") + location.search + '">volvé a intentar</a>.</p></div>';
    main.insertBefore(d, main.firstChild);
  }

  /* ---------- Tarjetas de campaña (render desde el JSON) ---------- */
  function tarjetaHTML(c, h) {
    var pct = Math.min(100, Math.round((c.actual / c.meta) * 100));
    var titulo = h === 2 ? '<h2 class="h3">' + esc(c.nombre) + "</h2>" : "<h3>" + esc(c.nombre) + "</h3>";
    return (
      '<article class="card campaign" data-causa="' + esc(c.causa) + '">' +
      '<div class="card__media card__media--' + esc(c.causa) + '"><img src="img/' + esc(c.causa) + '.svg" alt="" width="80" height="80"></div>' +
      '<div class="card__body"><span class="tag">' + esc(c.causaLabel) + "</span>" + titulo +
      "<p>" + esc(c.resumen) + "</p>" +
      '<div class="progress" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Progreso de ' + esc(c.nombre) + '"><span style="width:' + pct + '%"></span></div>' +
      '<p class="progress__meta"><span><strong>' + num(c.actual) + "</strong> de " + num(c.meta) + " " + esc(c.unidad) + "</span><strong>" + pct + "%</strong></p>" +
      '<div class="card__actions">' +
      '<a class="btn btn--primary btn--sm" href="donar.html?c=' + esc(c.id) + '">Donar</a>' +
      '<a class="btn btn--secondary btn--sm" href="campana.html?id=' + esc(c.id) + '">Ver detalle</a>' +
      "</div></div></article>"
    );
  }

  /* Contenedores marcados con data-campanas="todas" | "destacadas" */
  function renderTarjetas() {
    $$("[data-campanas]").forEach(function (cont) {
      var modo = cont.getAttribute("data-campanas");
      var h = Number(cont.getAttribute("data-h")) || 3;
      var lista = CAMPANAS.filter(function (c) { return modo !== "destacadas" || c.destacada; });
      if (!lista.length) return;
      cont.innerHTML = lista.map(function (c) { return tarjetaHTML(c, h); }).join("");
    });
  }

  /* El selector de campañas del formulario de donación también sale del JSON */
  function poblarSelectorCampanas() {
    var sel = $("#campana");
    if (!sel || !CAMPANAS.length) return;
    var primera = sel.options.length ? sel.options[0].outerHTML : '<option value="">Elegí una campaña</option>';
    sel.innerHTML = primera + CAMPANAS.map(function (c) {
      return '<option value="' + esc(c.id) + '">' + esc(c.nombre) + "</option>";
    }).join("");
  }

  function iniciarFiltros() {
    var botones = $$(".filter-btn");
    var tarjetas = $$(".campaign");
    var buscador = $("#buscar");
    var salida = $("#resultado");
    var vacio = $("#sin-resultados");
    if (!botones.length) return;
    var filtro = "todas";

    function aplicar() {
      var q = buscador ? buscador.value.trim().toLowerCase() : "";
      var n = 0;
      tarjetas.forEach(function (t) {
        var okCausa = filtro === "todas" || t.getAttribute("data-causa") === filtro;
        var okTexto = !q || t.textContent.toLowerCase().indexOf(q) !== -1;
        t.hidden = !(okCausa && okTexto);
        if (!t.hidden) n++;
      });
      salida.textContent = n + (n === 1 ? " campaña encontrada" : " campañas encontradas");
      vacio.hidden = n !== 0;
    }

    botones.forEach(function (b) {
      b.addEventListener("click", function () {
        filtro = b.getAttribute("data-filter");
        botones.forEach(function (x) {
          var on = x === b;
          x.classList.toggle("is-active", on);
          x.setAttribute("aria-pressed", on ? "true" : "false");
        });
        aplicar();
      });
    });
    if (buscador) buscador.addEventListener("input", aplicar);
    var limpiar = $("#limpiar-filtros");
    if (limpiar) limpiar.addEventListener("click", function () {
      if (buscador) buscador.value = "";
      var todas = $('.filter-btn[data-filter="todas"]');
      todas.click();
      todas.focus();
    });
    aplicar();
  }

  /* ---------- Detalle de campaña (render desde el JSON) ---------- */
  function progresoHTML(c) {
    var pct = Math.min(100, Math.round((c.actual / c.meta) * 100));
    return (
      '<div class="progress" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Progreso de la campaña">' +
      '<span style="width:' + pct + '%"></span></div>' +
      '<p class="progress__meta"><span><strong>' + num(c.actual) + "</strong> de " + num(c.meta) + " " + esc(c.unidad) +
      "</span><strong>" + pct + "%</strong></p>"
    );
  }

  function iniciarDetalle() {
    var raiz = $("#detalle");
    if (!raiz) return;
    var id = new URLSearchParams(location.search).get("id");
    var c = campana(id);
    if (!c) {
      raiz.innerHTML =
        '<div class="empty-state"><h1 class="h3">No encontramos esa campaña</h1>' +
        "<p>Puede que el enlace esté incompleto o que la campaña ya haya finalizado.</p>" +
        '<a class="btn btn--primary" href="proyectos.html">Ver todas las campañas</a></div>';
      document.title = "Campaña no encontrada · CoraSol";
      return;
    }
    document.title = c.nombre + " · CoraSol";
    var falta = c.meta - c.actual;
    var necesidades = c.necesidades.map(function (n) {
      return "<li><strong>" + esc(n.item) + "</strong><span>" + esc(n.detalle) + "</span></li>";
    }).join("");
    var historia = c.historia.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
    var ej = calcularImpacto(c, "insumos", 10);

    raiz.innerHTML =
      '<div class="detail__band detail__band--' + c.causa + '">' +
      '<img src="img/' + c.causa + '.svg" alt="" width="64" height="64">' +
      '<div><span class="tag">' + esc(c.causaLabel) + "</span><h1>" + esc(c.nombre) + "</h1></div></div>" +
      '<div class="detail__aside"><div class="detail__panel">' +
      "<h2>Progreso</h2>" + progresoHTML(c) +
      "<p>Faltan <strong>" + num(falta) + " " + esc(c.unidad) + "</strong> para llegar a la meta.</p>" +
      '<div class="detail__actions">' +
      '<a class="btn btn--sol" href="donar.html?c=' + esc(c.id) + '">Quiero donar</a>' +
      '<a class="btn btn--secondary" href="voluntariado.html">Quiero ser voluntario/a</a>' +
      "</div></div></div>" +
      '<div class="detail__main">' +
      "<h2>La historia</h2>" + historia +
      "<h2>Qué necesitamos</h2><ul class=\"needs\">" + necesidades + "</ul>" +
      "<h2>Tu impacto</h2>" +
      '<div class="impact-box"><p>Con <strong>10 ' + esc(c.unidad) + "</strong> ayudás a <strong>" +
      ej.personas + " " + esc(ej.etiqueta) + "</strong>.</p></div>" +
      "</div>";
  }

  /* ---------- Validación de formularios ---------- */
  function mensaje(el) {
    var v = el.validity;
    if (v.valueMissing) return el.getAttribute("data-msg-required") || (el.type === "checkbox" ? "Tenés que aceptar para continuar." : "Completá este campo.");
    if (v.typeMismatch) return el.type === "email" ? "Ingresá un email válido, por ejemplo nombre@correo.com." : "El formato no es válido.";
    if (v.patternMismatch) return el.getAttribute("data-msg-pattern") || "El formato no es válido.";
    if (v.tooShort) return "Escribí al menos " + el.minLength + " caracteres.";
    if (v.rangeUnderflow || v.rangeOverflow) return el.getAttribute("data-msg-range") || "Revisá el valor ingresado.";
    if (v.stepMismatch) return "Ingresá un valor válido.";
    return "Revisá este campo.";
  }

  var contadorId = 0;
  function errorDe(contenedor) {
    var e = $(".field__error", contenedor);
    if (!e) {
      e = document.createElement("p");
      e.className = "field__error";
      e.id = "error-" + (++contadorId);
      e.setAttribute("role", "alert");
      e.hidden = true;
      contenedor.appendChild(e);
    }
    return e;
  }
  function marcar(el, texto) {
    var cont = el.closest(".field") || el.parentNode;
    var e = errorDe(cont);
    e.textContent = texto;
    e.hidden = false;
    el.setAttribute("aria-invalid", "true");
    el.setAttribute("aria-describedby", e.id);
  }
  function limpiar(el) {
    var cont = el.closest(".field") || el.parentNode;
    var e = $(".field__error", cont);
    if (e) e.hidden = true;
    el.removeAttribute("aria-invalid");
    el.removeAttribute("aria-describedby");
  }
  function oculto(el, raiz) {
    for (var n = el; n && n !== raiz; n = n.parentElement) if (n.hidden) return true;
    return false;
  }
  function validarCampo(el, raiz) {
    if (el.matches(":disabled") || oculto(el, raiz)) return true;
    if (!el.checkValidity()) { marcar(el, mensaje(el)); return false; }
    limpiar(el);
    return true;
  }
  function validarGrupo(g, raiz) {
    if (oculto(g, raiz)) return true;
    var hay = $$("input:checked", g).length > 0;
    var e = errorDe(g);
    if (!hay) {
      e.textContent = g.getAttribute("data-msg") || "Elegí al menos una opción.";
      e.hidden = false;
      return false;
    }
    e.hidden = true;
    return true;
  }

  /* ---------- Formulario por pasos ---------- */
  function Wizard(form, alMostrar) {
    form.noValidate = true;
    var pasos = $$(".step", form);
    var items = $$(".stepper__bar li", form);
    var texto = $(".stepper__text", form);
    var atras = $('[data-wiz="back"]', form);
    var sig = $('[data-wiz="next"]', form);
    var enviar = $('[data-wiz="submit"]', form);
    var actual = 0;

    function mostrar(i, enfocar) {
      actual = i;
      pasos.forEach(function (p, k) { p.hidden = k !== i; });
      items.forEach(function (li, k) {
        li.classList.toggle("is-done", k < i);
        li.classList.toggle("is-current", k === i);
        if (k === i) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
      });
      var titulo = $(".step__title", pasos[i]);
      texto.textContent = "Paso " + (i + 1) + " de " + pasos.length + " · " + titulo.textContent;
      atras.hidden = i === 0;
      sig.hidden = i === pasos.length - 1;
      enviar.hidden = i !== pasos.length - 1;
      if (alMostrar) alMostrar(i);
      if (enfocar) {
        titulo.setAttribute("tabindex", "-1");
        titulo.focus();
        titulo.scrollIntoView({ block: "start", behavior: "smooth" });
      }
    }

    function validarPaso(i) {
      var paso = pasos[i];
      var invalidos = [];
      $$("input,select,textarea", paso).forEach(function (el) {
        if (el.closest(".group") || el.type === "hidden" || el.type === "button") return;
        if (!validarCampo(el, paso) && !el.matches(":disabled")) invalidos.push(el);
      });
      $$(".group[data-required-group]", paso).forEach(function (g) {
        if (!validarGrupo(g, paso)) invalidos.push($("input", g));
      });
      var aviso = $(".step__alert", paso);
      if (invalidos.length) {
        if (!aviso) {
          aviso = document.createElement("div");
          aviso.className = "alert alert--error step__alert";
          aviso.setAttribute("role", "alert");
          aviso.innerHTML = "<p>Revisá los campos marcados en rojo para poder continuar.</p>";
          var desc = $(".step__desc", paso) || $(".step__title", paso);
          desc.parentNode.insertBefore(aviso, desc.nextSibling);
        }
        aviso.hidden = false;
        invalidos.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; });
        invalidos[0].focus();
        return false;
      }
      if (aviso) aviso.hidden = true;
      return true;
    }

    sig.addEventListener("click", function () { if (validarPaso(actual)) mostrar(actual + 1, true); });
    atras.addEventListener("click", function () { mostrar(actual - 1, true); });

    // Validación en vivo: al salir de un campo y al corregir uno marcado
    // Cuando ya no queda ningún campo con error, el aviso general del paso se oculta solo
    function actualizarAviso(el) {
      var paso = el.closest && el.closest(".step");
      var aviso = paso && $(".step__alert", paso);
      if (!aviso || aviso.hidden) return;
      var pendientes = $$('[aria-invalid="true"]:not(.dd__btn)', paso).length + $$(".field__error", paso).filter(function (m) { return !m.hidden; }).length;
      if (!pendientes) aviso.hidden = true;
    }
    form.addEventListener("focusout", function (e) {
      var el = e.target;
      if (el.matches && el.matches("input,select,textarea") && !el.closest(".group") && el.type !== "button" && el.value !== "") validarCampo(el);
      actualizarAviso(el);
    });
    form.addEventListener("input", function (e) {
      if (e.target.getAttribute && e.target.getAttribute("aria-invalid") === "true") validarCampo(e.target);
      actualizarAviso(e.target);
    });
    form.addEventListener("change", function (e) {
      var g = e.target.closest && e.target.closest(".group");
      if (g) { var er = $(".field__error", g); if (er && !er.hidden) validarGrupo(g); }
      actualizarAviso(e.target);
    });

    mostrar(0, false);

    return {
      paso: function () { return actual; },
      ultimo: function () { return actual === pasos.length - 1; },
      siguiente: function () { sig.click(); },
      validarTodo: function () {
        for (var i = 0; i < pasos.length; i++) {
          if (!validarPaso(i)) { mostrar(i, false); validarPaso(i); return false; }
        }
        return true;
      }
    };
  }

  function enviarConAviso(form, boton, url) {
    boton.classList.add("is-loading");
    boton.setAttribute("aria-disabled", "true");
    boton.textContent = "Enviando…";
    var estado = $("#estado-envio");
    if (estado) estado.textContent = "Enviando tus datos, un momento por favor.";
    setTimeout(function () { location.href = url; }, 900);
  }

  function resumenHTML(filas) {
    return filas.filter(function (f) { return f[1]; }).map(function (f) {
      return "<div><dt>" + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd></div>";
    }).join("");
  }

  /* ---------- Voluntariado ---------- */
  function iniciarVoluntariado() {
    var form = $("#form-voluntariado");
    if (!form) return;
    var resumen = $("#resumen");
    var w = Wizard(form, function (i) {
      if (resumen && i === 3) {
        var d = new FormData(form);
        resumen.innerHTML = resumenHTML([
          ["Nombre", d.get("nombre")],
          ["Email", d.get("email")],
          ["Teléfono", d.get("telefono")],
          ["Localidad", d.get("localidad")],
          ["Días disponibles", d.getAll("dias").join(", ")],
          ["Franja horaria", d.get("franja")],
          ["Áreas de interés", d.getAll("areas").join(", ")]
        ]);
      }
    });
    var area = $("#experiencia");
    var cont = $("#contador");
    if (area && cont) area.addEventListener("input", function () {
      cont.textContent = area.value.length + " / " + area.maxLength;
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!w.ultimo()) { w.siguiente(); return; }
      if (!w.validarTodo()) return;
      var p = new URLSearchParams({ t: "voluntario", nombre: form.nombre.value.trim() });
      enviarConAviso(form, $('[data-wiz="submit"]', form), "gracias.html?" + p.toString());
    });
  }

  /* ---------- Donación ---------- */
  function iniciarDonacion() {
    var form = $("#form-donacion");
    if (!form) return;
    var sel = form.elements.campana;
    var cant = form.elements.cantidad;
    var monto = form.elements.monto;
    var vivo = $("#impacto-vivo");
    var unidadLabel = $("#unidad-label");

    var previa = new URLSearchParams(location.search).get("c");
    if (previa && campana(previa)) sel.value = previa;
    form.elements.fecha.min = hoyISO();

    function val(nombre) {
      var r = form.querySelector('input[name="' + nombre + '"]:checked');
      return r ? r.value : "";
    }
    function conmutar(el, mostrar) {
      el.hidden = !mostrar;
      $$("input,select,textarea,button", el).forEach(function (c) {
        c.disabled = !mostrar;
        if (c.hasAttribute("data-req")) c.required = mostrar;
      });
    }
    function textoImpacto() {
      var c = campana(sel.value);
      var t = val("tipo");
      if (!c) return "Elegí una campaña para ver el impacto estimado de tu aporte.";
      var im = calcularImpacto(c, t, cant.value, monto.value);
      if (!im.personas) return "Ingresá " + (t === "dinero" ? "un monto" : "una cantidad") + " para ver el impacto estimado.";
      if (t === "dinero") {
        var u = Math.round(im.unidades * 10) / 10;
        return "Con " + dinero(Number(monto.value)) + " conseguimos aprox. " + conUnidad(c, u) + " y ayudás a " + im.personas + " " + im.etiqueta + ".";
      }
      return "Con " + conUnidad(c, Number(cant.value)) + " ayudás a " + im.personas + " " + im.etiqueta + ".";
    }
    function actualizar() {
      var t = val("tipo");
      var mi = val("modalidad_ins");
      var md = val("modalidad_din");
      $$("[data-solo]").forEach(function (el) {
        var k = el.getAttribute("data-solo");
        var mostrar =
          k === "insumos" ? t === "insumos" :
          k === "dinero" ? t === "dinero" :
          k === "retiro" ? t === "insumos" && mi === "retiro" :
          k === "transferencia" ? t === "dinero" && md === "transferencia" : true;
        conmutar(el, mostrar);
      });
      var c = campana(sel.value);
      if (unidadLabel) unidadLabel.textContent = c ? c.unidad : "unidades";
      vivo.textContent = textoImpacto();
    }

    form.addEventListener("change", actualizar);
    form.addEventListener("input", actualizar);

    // Botones de cantidad y montos rápidos
    $$("[data-qty]", form).forEach(function (b) {
      b.addEventListener("click", function () {
        var n = (parseInt(cant.value, 10) || 0) + parseInt(b.getAttribute("data-qty"), 10);
        cant.value = Math.min(9999, Math.max(1, n));
        validarCampo(cant);
        actualizar();
      });
    });
    $$("[data-monto]", form).forEach(function (b) {
      b.addEventListener("click", function () {
        monto.value = b.getAttribute("data-monto");
        validarCampo(monto);
        actualizar();
      });
    });

    var pasoResumen = 2;
    var w = Wizard(form, function (i) {
      if (i === pasoResumen) {
        var c = campana(sel.value);
        var t = val("tipo");
        var d = new FormData(form);
        var modo = t === "insumos"
          ? (val("modalidad_ins") === "retiro" ? "Retiro en tu domicilio" : "Entrega en nuestra sede")
          : (val("modalidad_din") === "tarjeta" ? "Tarjeta (simulado)" : "Transferencia bancaria");
        var filas = [
          ["Campaña", c ? c.nombre : ""],
          ["Tipo de aporte", t === "insumos" ? "Insumos" : "Dinero"],
          ["Aporte", t === "insumos" ? (c ? conUnidad(c, Number(cant.value)) : cant.value) : dinero(Number(monto.value))],
          ["Modalidad", modo],
          ["Dirección de retiro", t === "insumos" && val("modalidad_ins") === "retiro" ? d.get("direccion") : ""],
          ["Fecha preferida", t === "insumos" && d.get("fecha") ? d.get("fecha").split("-").reverse().join("/") : ""],
          ["Franja horaria", t === "insumos" ? d.get("franja") : ""],
          ["Donante", d.get("nombre")],
          ["Email", d.get("email")]
        ];
        $("#resumen").innerHTML = resumenHTML(filas);
        $("#impacto-final").textContent = textoImpacto();
      }
    });
    actualizar();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!w.ultimo()) { w.siguiente(); return; }
      if (!w.validarTodo()) return;
      var t = val("tipo");
      var p = new URLSearchParams({ t: "donacion", nombre: form.nombre.value.trim(), c: sel.value, tipo: t });
      if (t === "insumos") p.set("cant", cant.value); else p.set("monto", monto.value);
      enviarConAviso(form, $('[data-wiz="submit"]', form), "gracias.html?" + p.toString());
    });
  }

  /* ---------- Gracias + certificado ---------- */
  function codigo(texto) {
    var h = 0;
    for (var i = 0; i < texto.length; i++) h = (h * 31 + texto.charCodeAt(i)) >>> 0;
    return "CS-" + h.toString(36).toUpperCase().padStart(6, "0").slice(0, 6);
  }

  function iniciarGracias() {
    var raiz = $("#gracias");
    if (!raiz) return;
    var p = new URLSearchParams(location.search);
    var t = p.get("t");
    var nombre = (p.get("nombre") || "").trim().slice(0, 80);
    var fecha = new Date().toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" });

    if (t === "voluntario" && nombre) {
      document.title = "¡Postulación recibida! · CoraSol";
      raiz.innerHTML =
        '<div class="thanks__icon" aria-hidden="true">✓</div>' +
        "<h1>¡Gracias por sumarte, " + esc(nombre.split(" ")[0]) + "!</h1>" +
        '<p class="lead">Recibimos tu postulación como voluntario/a. Tu energía va a hacer la diferencia.</p>' +
        '<div class="alert alert--exito" role="status"><p>Te enviamos un mensaje de confirmación. Si no lo ves en unos minutos, revisá la carpeta de spam.</p></div>' +
        "<h2>¿Qué sigue?</h2>" +
        '<ol class="next-steps"><li>En las próximas 72 horas te escribimos para coordinar una charla de bienvenida.</li>' +
        "<li>Te asignamos un equipo según tus áreas de interés y tu disponibilidad.</li>" +
        "<li>Participás de tu primera jornada, ¡con el acompañamiento de otra persona voluntaria!</li></ol>" +
        '<div class="thanks__actions no-print"><a class="btn btn--primary" href="proyectos.html">Ver campañas activas</a>' +
        '<a class="btn btn--secondary" href="index.html">Volver al inicio</a></div>';
      return;
    }

    var c = campana(p.get("c") || "");
    if (t === "donacion" && nombre && c) {
      var tipo = p.get("tipo") === "dinero" ? "dinero" : "insumos";
      var im = calcularImpacto(c, tipo, p.get("cant"), p.get("monto"));
      var aporte = tipo === "dinero" ? dinero(Number(p.get("monto"))) : conUnidad(c, Number(p.get("cant")));
      document.title = "¡Gracias por tu aporte! · CoraSol";
      raiz.innerHTML =
        '<div class="thanks__icon" aria-hidden="true">✓</div>' +
        "<h1>¡Gracias, " + esc(nombre.split(" ")[0]) + "!</h1>" +
        '<p class="lead">Tu aporte a <strong>' + esc(c.nombre) + "</strong> ya está en camino.</p>" +
        '<div class="impact-box" role="status"><p>Impacto estimado: <strong>' + im.personas + " " + esc(im.etiqueta) + "</strong> gracias a tu aporte de " + esc(aporte) + ".</p></div>" +
        '<section class="certificate" aria-label="Certificado de agradecimiento">' +
        '<img src="img/logo.svg" alt="" width="62" height="56">' +
        '<p class="certificate__kicker">CoraSol · Corazón solidario</p>' +
        "<h2>Certificado de agradecimiento</h2>" +
        "<p>Agradecemos de corazón a</p>" +
        '<span class="certificate__name">' + esc(nombre) + "</span>" +
        "<p>por su aporte de <strong>" + esc(aporte) + "</strong> a la campaña <strong>" + esc(c.nombre) + "</strong>, que ayudará a " + im.personas + " " + esc(im.etiqueta) + ".</p>" +
        '<p class="certificate__meta">' + esc(fecha) + " · Código " + codigo(nombre + c.id + fecha) + "</p>" +
        "</section>" +
        '<div class="thanks__actions no-print">' +
        '<button type="button" class="btn btn--primary" id="imprimir">Descargar o imprimir certificado</button>' +
        '<a class="btn btn--secondary" href="proyectos.html">Ver otras campañas</a>' +
        '<a class="btn btn--ghost" href="index.html">Volver al inicio</a></div>';
      $("#imprimir").addEventListener("click", function () { window.print(); });
      return;
    }

    // Sin datos: estado vacío con salida clara
    document.title = "Gracias · CoraSol";
    raiz.innerHTML =
      '<div class="empty-state"><h1 class="h3">No hay nada para mostrar todavía</h1>' +
      "<p>Esta pantalla aparece después de completar una donación o una postulación.</p>" +
      '<div class="thanks__actions"><a class="btn btn--sol" href="donar.html">Hacer una donación</a>' +
      '<a class="btn btn--secondary" href="voluntariado.html">Ser voluntario/a</a>' +
      '<a class="btn btn--ghost" href="index.html">Volver al inicio</a></div></div>';
  }

  /* ---------- Desplegables propios ----------
     La lista nativa de un <select> no admite bordes redondeados, así que con JS
     se reemplaza por un desplegable accesible (patrón "select-only combobox").
     El <select> original queda oculto y es la fuente de verdad: el formulario,
     la validación y el cálculo de impacto siguen funcionando igual. */
  function iniciarSelects() {
    var uid = 0;
    $$("select.select").forEach(function (sel) {
      if (sel.closest(".dd")) return;
      var id = "dd" + (++uid);
      var wrap = document.createElement("div");
      wrap.className = "dd";
      sel.parentNode.insertBefore(wrap, sel);
      wrap.appendChild(sel);
      sel.classList.add("dd__native");
      sel.tabIndex = -1;
      sel.setAttribute("aria-hidden", "true");

      var etiqueta = sel.id ? $('label[for="' + sel.id + '"]') : null;
      if (etiqueta && !etiqueta.id) etiqueta.id = id + "-etiqueta";

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "input dd__btn";
      btn.id = id + "-btn";
      btn.setAttribute("role", "combobox");
      btn.setAttribute("aria-haspopup", "listbox");
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-controls", id + "-lista");
      if (etiqueta) btn.setAttribute("aria-labelledby", etiqueta.id + " " + btn.id);
      var valor = document.createElement("span");
      valor.className = "dd__valor";
      btn.appendChild(valor);

      var lista = document.createElement("ul");
      lista.className = "dd__list";
      lista.id = id + "-lista";
      lista.hidden = true;
      lista.setAttribute("role", "listbox");
      if (etiqueta) lista.setAttribute("aria-labelledby", etiqueta.id);
      var opts = $$("option", sel).map(function (o, i) {
        var li = document.createElement("li");
        li.className = "dd__opt" + (o.value === "" ? " dd__opt--vacio" : "");
        li.id = id + "-o" + i;
        li.setAttribute("role", "option");
        li.textContent = o.textContent.trim();
        if (o.disabled) li.setAttribute("aria-disabled", "true");
        lista.appendChild(li);
        return li;
      });
      wrap.appendChild(btn);
      wrap.appendChild(lista);

      var activo = -1, tecleado = "", temporizador;

      function pintar() {
        var o = sel.options[sel.selectedIndex];
        valor.textContent = o ? o.textContent.trim() : "";
        btn.classList.toggle("dd__btn--vacio", !o || o.value === "");
        opts.forEach(function (li, i) { li.setAttribute("aria-selected", i === sel.selectedIndex ? "true" : "false"); });
      }
      function abierto() { return !lista.hidden; }
      function marcarActivo(i, desplazar) {
        activo = i;
        opts.forEach(function (li, k) { li.classList.toggle("is-activa", k === i); });
        if (i >= 0) {
          btn.setAttribute("aria-activedescendant", opts[i].id);
          if (desplazar !== false) opts[i].scrollIntoView({ block: "nearest" });
        } else btn.removeAttribute("aria-activedescendant");
      }
      function abrir() {
        if (btn.disabled || abierto()) return;
        lista.hidden = false;
        wrap.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
        // Si abajo no entra y arriba hay más lugar, se despliega hacia arriba
        wrap.classList.remove("dd--arriba");
        var r = btn.getBoundingClientRect();
        var abajo = window.innerHeight - r.bottom, alto = Math.min(lista.scrollHeight, 336) + 12;
        if (abajo < alto && r.top > abajo) wrap.classList.add("dd--arriba");
        marcarActivo(Math.max(sel.selectedIndex, 0));
      }
      function cerrar() {
        if (!abierto()) return;
        lista.hidden = true;
        wrap.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
        marcarActivo(-1);
      }
      function elegir(i) {
        if (i < 0 || sel.options[i].disabled) return;
        var cambio = sel.selectedIndex !== i;
        sel.selectedIndex = i;
        pintar();
        if (cambio) {
          sel.dispatchEvent(new Event("input", { bubbles: true }));
          sel.dispatchEvent(new Event("change", { bubbles: true }));
        }
      }
      function buscarPorLetra(tecla) {
        tecleado += tecla.toLowerCase();
        clearTimeout(temporizador);
        temporizador = setTimeout(function () { tecleado = ""; }, 600);
        for (var i = 0; i < opts.length; i++) {
          if (opts[i].textContent.toLowerCase().indexOf(tecleado) === 0) return i;
        }
        return -1;
      }

      btn.addEventListener("click", function () { if (abierto()) cerrar(); else abrir(); });
      btn.addEventListener("keydown", function (e) {
        var k = e.key, n = opts.length;
        if (!abierto()) {
          if (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === " ") { e.preventDefault(); abrir(); }
          else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { var j = buscarPorLetra(k); if (j >= 0) elegir(j); }
          return;
        }
        if (k === "ArrowDown") { e.preventDefault(); marcarActivo(Math.min(n - 1, activo + 1)); }
        else if (k === "ArrowUp") { e.preventDefault(); marcarActivo(Math.max(0, activo - 1)); }
        else if (k === "Home") { e.preventDefault(); marcarActivo(0); }
        else if (k === "End") { e.preventDefault(); marcarActivo(n - 1); }
        else if (k === "PageDown") { e.preventDefault(); marcarActivo(Math.min(n - 1, activo + 5)); }
        else if (k === "PageUp") { e.preventDefault(); marcarActivo(Math.max(0, activo - 5)); }
        else if (k === "Enter" || k === " ") { e.preventDefault(); elegir(activo); cerrar(); }
        else if (k === "Escape") { e.preventDefault(); e.stopPropagation(); cerrar(); }
        else if (k === "Tab") cerrar();
        else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { var m = buscarPorLetra(k); if (m >= 0) marcarActivo(m); }
      });
      btn.addEventListener("blur", function () {
        cerrar();
        if (sel.value !== "" && !sel.disabled) validarCampo(sel);
      });
      lista.addEventListener("mousedown", function (e) { e.preventDefault(); });
      lista.addEventListener("pointermove", function (e) {
        var li = e.target.closest(".dd__opt");
        if (li) { var i = opts.indexOf(li); if (i !== activo) marcarActivo(i, false); }
      });
      lista.addEventListener("click", function (e) {
        var li = e.target.closest(".dd__opt");
        if (!li) return;
        elegir(opts.indexOf(li));
        cerrar();
        btn.focus();
      });
      document.addEventListener("pointerdown", function (e) { if (!wrap.contains(e.target)) cerrar(); });

      // El <select> oculto reenvía el foco (etiqueta, validación) y se mantiene sincronizado
      sel.addEventListener("focus", function () { btn.focus(); });
      sel.addEventListener("change", pintar);
      if (sel.form) sel.form.addEventListener("reset", function () { setTimeout(pintar, 0); });
      function espejo() {
        btn.disabled = sel.disabled;
        if (sel.disabled) cerrar();
        ["aria-invalid", "aria-describedby"].forEach(function (a) {
          if (sel.hasAttribute(a)) btn.setAttribute(a, sel.getAttribute(a)); else btn.removeAttribute(a);
        });
        if (sel.required) btn.setAttribute("aria-required", "true"); else btn.removeAttribute("aria-required");
      }
      new MutationObserver(espejo).observe(sel, { attributes: true, attributeFilter: ["disabled", "required", "aria-invalid", "aria-describedby"] });
      pintar();
      espejo();
    });
  }

  /* ---------- Arranque ---------- */
  var necesitaDatos = { index: 1, proyectos: 1, campana: 1, donar: 1, gracias: 1 };

  function arrancar(sinDatos) {
    iniciarMenu();
    iniciarModal();
    if (pagina === "proyectos") iniciarFiltros();
    if (pagina === "campana" && !sinDatos) iniciarDetalle();
    if (pagina === "voluntariado") iniciarVoluntariado();
    if (pagina === "donar") iniciarDonacion();
    if (pagina === "gracias" && !sinDatos) iniciarGracias();
    iniciarSelects();
  }

  if (!necesitaDatos[pagina]) {
    arrancar();
  } else {
    var estado = $("#detalle") || $("#gracias");
    if (estado) {
      estado.setAttribute("aria-busy", "true");
      estado.innerHTML = '<p class="loading" role="status">Cargando…</p>';
    }
    cargarDatos().then(function () {
      if (estado) estado.removeAttribute("aria-busy");
      renderTarjetas();
      poblarSelectorCampanas();
      arrancar();
    }).catch(function () {
      if (estado) {
        estado.removeAttribute("aria-busy");
        estado.innerHTML = '<div class="empty-state"><h1 class="h3">No pudimos cargar los datos</h1>' +
          "<p>Revisá tu conexión e intentá de nuevo.</p>" +
          '<a class="btn btn--primary" href="' + esc(location.pathname.split("/").pop() || "index.html") + esc(location.search) + '">Reintentar</a></div>';
      } else {
        avisoDatos();
      }
      arrancar(true);
    });
  }
})();
