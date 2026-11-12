/* ==========================================================
   CoraSol · main.js
   JavaScript mínimo: mejora progresiva. El sitio funciona sin JS
   (se ven las páginas y los formularios completos); con JS se suman
   el menú móvil, los filtros, los pasos de formulario y el impacto.
   ========================================================== */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var CAMPANAS = window.CORASOL_CAMPANAS || [];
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

  /* ---------- Detalle de campaña (render desde data.js) ---------- */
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
    form.addEventListener("focusout", function (e) {
      var el = e.target;
      if (el.matches && el.matches("input,select,textarea") && !el.closest(".group") && el.type !== "button" && el.value !== "") validarCampo(el);
    });
    form.addEventListener("input", function (e) {
      if (e.target.getAttribute && e.target.getAttribute("aria-invalid") === "true") validarCampo(e.target);
    });
    form.addEventListener("change", function (e) {
      var g = e.target.closest && e.target.closest(".group");
      if (g) { var er = $(".field__error", g); if (er && !er.hidden) validarGrupo(g); }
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
        '<img src="img/logo.svg" alt="" width="56" height="56">' +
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

  /* ---------- Arranque ---------- */
  iniciarMenu();
  iniciarModal();
  if (pagina === "proyectos") iniciarFiltros();
  if (pagina === "campana") iniciarDetalle();
  if (pagina === "voluntariado") iniciarVoluntariado();
  if (pagina === "donar") iniciarDonacion();
  if (pagina === "gracias") iniciarGracias();
})();
