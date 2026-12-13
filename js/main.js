/* Academia Real Romana FC — interacciones del sitio
   ─────────────────────────────────────────────────
   CONFIGURACIÓN: edita estos datos y se actualizan en todo el sitio. */
const CLUB = {
  whatsapp: "18097686852",                       // número de WhatsApp sin "+" ni espacios
  email: "info@realromanafc.com",
  padrino: "https://padrino.realromanafc.com",   // landing "Padrino de un sueño"
  dribbli: "",                                   // enlace del club en Dribbli (vacío = se oculta el botón)
};

// Categorías por año de nacimiento. Actualízalas al empezar cada temporada.
const CATEGORIAS = [
  { nombre: "U4",      desde: 2021, hasta: 2021 },
  { nombre: "U6",      desde: 2019, hasta: 2020 },
  { nombre: "U8",      desde: 2017, hasta: 2018 },
  { nombre: "U10",     desde: 2015, hasta: 2016 },
  { nombre: "U12",     desde: 2013, hasta: 2014 },
  { nombre: "U14",     desde: 2011, hasta: 2012 },
  { nombre: "U16",     desde: 2009, hasta: 2010 },
  { nombre: "U18",     desde: 2007, hasta: 2008 },
  { nombre: "Primera", desde: 1995, hasta: 2006 },
];

/* ───────────────────────────────────────────────── */

document.documentElement.classList.add("js");
const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const waLink = (texto) => `https://wa.me/${CLUB.whatsapp}?text=${encodeURIComponent(texto)}`;

/* Fotos: las imágenes de ejemplo (stock) se reemplazan solas por las del club.
   Guarda tu foto en img/ con el nombre que indica data-foto (por ejemplo img/hero.jpg). */
document.querySelectorAll("img[data-foto]").forEach((img) => {
  const local = `img/${img.dataset.foto}.jpg`;
  const prueba = new Image();
  prueba.onload = () => { img.src = local; img.removeAttribute("srcset"); };
  prueba.src = local;
});

// Cabecera sólida al hacer scroll + barra de progreso
const cabecera = document.querySelector(".cabecera");
const progreso = document.querySelector(".progreso");
const alScroll = () => {
  const y = window.scrollY;
  cabecera?.classList.toggle("solida", y > 40);
  if (progreso) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progreso.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  }
};
window.addEventListener("scroll", alScroll, { passive: true });
alScroll();

// Menú móvil
const botonMenu = document.querySelector(".boton-menu");
const menu = document.getElementById("menu");
if (botonMenu && menu) {
  const cerrar = () => { menu.classList.remove("abierto"); cabecera.classList.remove("menu-abierto"); botonMenu.setAttribute("aria-expanded", "false"); };
  botonMenu.addEventListener("click", () => {
    const abierto = menu.classList.toggle("abierto");
    cabecera.classList.toggle("menu-abierto", abierto);
    botonMenu.setAttribute("aria-expanded", abierto);
  });
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) cerrar(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrar(); });
}

// Enlaces configurables
document.querySelectorAll("[data-wa]").forEach((a) => { a.href = waLink(a.dataset.wa || "Hola, quiero información sobre la Academia Real Romana FC."); a.target = "_blank"; a.rel = "noopener"; });
document.querySelectorAll("[data-padrino]").forEach((a) => { a.href = CLUB.padrino; });
document.querySelectorAll("[data-dribbli]").forEach((a) => { if (CLUB.dribbli) a.href = CLUB.dribbli; else a.hidden = true; });
document.querySelectorAll("[data-anio]").forEach((el) => { el.textContent = new Date().getFullYear(); });

// Cinta de valores: se duplica para un desplazamiento continuo
document.querySelectorAll(".cinta__pista").forEach((pista) => {
  const lista = pista.querySelector("ul");
  const copia = lista.cloneNode(true);
  copia.setAttribute("aria-hidden", "true");
  pista.appendChild(copia);
});

// Rejilla de categorías
const rango = (c) => (c.desde === c.hasta ? `${c.desde}` : `${c.hasta} – ${c.desde}`);
document.querySelectorAll("[data-categorias]").forEach((cont) => {
  cont.innerHTML = CATEGORIAS.map((c) => `<div class="categoria" data-cat="${c.nombre}"><strong>${c.nombre}</strong><span>Nacidos ${rango(c)}</span></div>`).join("");
});

// Buscador de categoría por año
document.querySelectorAll("[data-buscador]").forEach((form) => {
  const input = form.querySelector("input");
  const salida = form.querySelector("output");
  const zona = form.closest("section") || document;
  const buscar = () => {
    const anio = parseInt(input.value, 10);
    zona.querySelectorAll(".categoria").forEach((el) => el.classList.remove("activa"));
    if (!anio || String(anio).length !== 4) { salida.textContent = "Escribe un año de 4 cifras."; return; }
    const cat = CATEGORIAS.find((c) => anio >= c.desde && anio <= c.hasta);
    if (cat) {
      salida.innerHTML = `Juega en la categoría <strong>${cat.nombre}</strong>. ¡Te esperamos en La Estación!`;
      zona.querySelector(`.categoria[data-cat="${cat.nombre}"]`)?.classList.add("activa");
      const campo = document.getElementById("categoria");
      if (campo) campo.value = cat.nombre;
    } else {
      salida.textContent = "Escríbenos por WhatsApp y te orientamos sobre la categoría ideal.";
    }
  };
  input.addEventListener("input", buscar);
  form.addEventListener("submit", (e) => { e.preventDefault(); buscar(); });
});

// Formularios que envían el mensaje por WhatsApp
document.querySelectorAll("form[data-whatsapp]").forEach((form) => {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const datos = new FormData(form);
    const lineas = [form.dataset.whatsapp, ""];
    form.querySelectorAll("[name]").forEach((campo) => {
      if ((campo.type === "radio" || campo.type === "checkbox") && !campo.checked) return;
      if (campo.closest("[hidden]")) return;
      const valor = String(datos.get(campo.name) ?? "").trim();
      const etiqueta = campo.dataset.etiqueta || campo.name;
      if (valor && !lineas.some((l) => l.startsWith(`${etiqueta}:`))) lineas.push(`${etiqueta}: ${valor}`);
    });
    window.open(waLink(lineas.join("\n")), "_blank", "noopener");
  });
});

// Monto "Otro" en donaciones
const otroMonto = document.getElementById("monto-otro");
if (otroMonto) {
  document.querySelectorAll('input[name="monto"]').forEach((r) =>
    r.addEventListener("change", () => {
      const esOtro = r.value === "Otro" && r.checked;
      otroMonto.closest(".campo").hidden = !esOtro;
      otroMonto.required = esOtro;
    })
  );
  // Desde el juego (donar.html?balones=54): propone un dólar por balón
  const balones = Number(new URLSearchParams(location.search).get("balones"));
  if (Number.isInteger(balones) && balones > 0 && balones < 10000) {
    const otro = document.getElementById("m5");
    otro.checked = true;
    otro.dispatchEvent(new Event("change"));
    otroMonto.value = `US$${balones}`;
    const cuantos = balones === 1 ? "1 balón" : `${balones} balones`;
    document.getElementById("d-msg").value = `Recogí ${cuantos} en el juego A Todo Vapor y dono un dólar por cada uno.`;
    const aviso = document.createElement("p");
    aviso.setAttribute("role", "status");
    aviso.textContent = `¡Recogiste ${cuantos}! Te proponemos US$${balones}, un dólar por balón. Puedes cambiar el monto.`;
    otroMonto.form.querySelector("h2").after(aviso);
    const bajar = () => otroMonto.form.scrollIntoView({ behavior: "instant", block: "start" });
    if (document.readyState === "complete") bajar(); else addEventListener("load", bajar, { once: true });
  }
}

// Contadores animados
const contar = (el) => {
  const fin = parseFloat(el.dataset.contar);
  const prefijo = el.dataset.prefijo || "";
  const sufijo = el.dataset.sufijo || "";
  const fmt = (n) => prefijo + Math.round(n).toLocaleString("es-DO") + sufijo;
  if (reducido) { el.textContent = fmt(fin); return; }
  const dur = 1600, t0 = performance.now();
  const paso = (t) => {
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = fmt(fin * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
};

// Aparición al hacer scroll
const animados = document.querySelectorAll(".anim, .revela, [data-contar]");
if ("IntersectionObserver" in window && !reducido) {
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (!en.isIntersecting) return;
      if (en.target.dataset.contar) contar(en.target); else en.target.classList.add("visible");
      io.unobserve(en.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  animados.forEach((el) => io.observe(el));
} else {
  animados.forEach((el) => (el.dataset.contar ? contar(el) : el.classList.add("visible")));
}

// Parallax suave en portadas
const medias = document.querySelectorAll(".hero__media, .cab__media");
if (medias.length && !reducido) {
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (y < window.innerHeight * 1.2) medias.forEach((m) => { m.style.transform = `translateY(${y * 0.25}px)`; });
  }, { passive: true });
}
