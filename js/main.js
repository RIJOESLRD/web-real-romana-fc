/* Academia Real Romana FC — interacciones del sitio
   ─────────────────────────────────────────────────
   CONFIGURACIÓN: edita estos datos y se actualizan en todo el sitio. */
const CLUB = {
  whatsapp: "18295131547",          // número de WhatsApp sin "+" ni espacios
  email: "info@realromanafc.com",
  dribbli: "",                       // enlace a la página del club en Dribbli (vacío = se oculta el botón)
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

const waLink = (texto) => `https://wa.me/${CLUB.whatsapp}?text=${encodeURIComponent(texto)}`;

// Menú móvil
const botonMenu = document.querySelector(".boton-menu");
const menu = document.getElementById("menu");
if (botonMenu && menu) {
  botonMenu.addEventListener("click", () => {
    const abierto = menu.classList.toggle("abierto");
    botonMenu.setAttribute("aria-expanded", abierto);
  });
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) { menu.classList.remove("abierto"); botonMenu.setAttribute("aria-expanded", "false"); }
  });
}

// Enlaces configurables
document.querySelectorAll("[data-wa]").forEach((a) => { a.href = waLink(a.dataset.wa || "Hola, quiero información sobre la Academia Real Romana FC."); a.target = "_blank"; a.rel = "noopener"; });
document.querySelectorAll("[data-dribbli]").forEach((a) => { if (CLUB.dribbli) { a.href = CLUB.dribbli; } else { a.hidden = true; } });
document.querySelectorAll("[data-anio]").forEach((el) => { el.textContent = new Date().getFullYear(); });

// Si una foto aún no existe, se oculta y queda el fondo azul de la marca
document.querySelectorAll("img[data-foto]").forEach((img) => {
  const ocultar = () => { img.style.visibility = "hidden"; };
  if (img.complete && img.naturalWidth === 0) ocultar();
  img.addEventListener("error", ocultar);
});

// Rejilla de categorías
const rangoTexto = (c) => (c.desde === c.hasta ? `${c.desde}` : `${c.hasta} – ${c.desde}`);
document.querySelectorAll("[data-categorias]").forEach((cont) => {
  cont.innerHTML = CATEGORIAS.map((c) =>
    `<div class="categoria" data-cat="${c.nombre}"><strong>${c.nombre}</strong><span>Nacidos ${rangoTexto(c)}</span></div>`
  ).join("");
});

// Buscador de categoría por año
document.querySelectorAll("[data-buscador]").forEach((form) => {
  const input = form.querySelector("input");
  const salida = form.querySelector("output");
  const seccion = form.closest("section") || document;
  const buscar = () => {
    const anio = parseInt(input.value, 10);
    seccion.querySelectorAll(".categoria").forEach((el) => el.classList.remove("activa"));
    if (!anio || String(anio).length !== 4) { salida.textContent = ""; return; }
    const cat = CATEGORIAS.find((c) => anio >= c.desde && anio <= c.hasta);
    if (cat) {
      salida.innerHTML = `Tu hijo o hija juega en la categoría <strong>${cat.nombre}</strong>. ¡Te esperamos en La Estación!`;
      seccion.querySelector(`.categoria[data-cat="${cat.nombre}"]`)?.classList.add("activa");
    } else {
      salida.textContent = "Escríbenos por WhatsApp y te orientamos sobre la categoría ideal.";
    }
    const campo = document.getElementById("categoria");
    if (campo && cat) campo.value = cat.nombre;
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
      const valor = String(datos.get(campo.name) ?? "").trim();
      const etiqueta = campo.dataset.etiqueta || campo.name;
      if (valor && !lineas.some((l) => l.startsWith(`${etiqueta}:`))) lineas.push(`${etiqueta}: ${valor}`);
    });
    window.open(waLink(lineas.join("\n")), "_blank", "noopener");
  });
});

// Montos de donación: "Otro" activa el campo libre
const otroMonto = document.getElementById("monto-otro");
if (otroMonto) {
  document.querySelectorAll('input[name="monto"]').forEach((r) =>
    r.addEventListener("change", () => {
      const esOtro = r.value === "Otro" && r.checked;
      otroMonto.closest(".campo").hidden = !esOtro;
      otroMonto.required = esOtro;
    })
  );
}

// Animación suave al aparecer
const aparecen = document.querySelectorAll(".aparece");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  aparecen.forEach((el) => io.observe(el));
} else {
  aparecen.forEach((el) => el.classList.add("visible"));
}
