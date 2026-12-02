/* Academia Real Romana FC — Competiciones en vivo
   Fuente: Dribbli, publicado por la Liga del Este (se actualiza solo).
   ───────────────────────────────────────────────── */
const COMP = {
  fuente: "https://ligadeleste.eslrd.com/data/dribbli.json",
  base: "https://ligadeleste.eslrd.com/",
  clubId: "1966",               // Academia Real Romana en Dribbli
};

const DIVISION = { premier: "Premier", super: "Super Copa", primera: "Primera División", genesis: "Génesis" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fecha = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); };
const fmtFecha = (iso, opts = { weekday: "short", day: "numeric", month: "short" }) => fecha(iso).toLocaleDateString("es-DO", opts).replace(".", "");
const hoy = () => { const h = new Date(); return new Date(h.getFullYear(), h.getMonth(), h.getDate()); };

async function cargarDatos() {
  const r = await fetch(COMP.fuente, { cache: "no-cache" });
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json();
}

function preparar(data) {
  const equipos = data.teams;
  const esNuestro = (id) => equipos[id]?.clubId === COMP.clubId;
  const logo = (id) => (equipos[id]?.logo ? COMP.base + equipos[id].logo : esNuestro(id) ? "assets/escudo-real-romana.svg" : "");
  const nombre = (id) => equipos[id]?.name || "Por definir";
  const corto = (id) => nombre(id).replace("Academia Real Romana", "Real Romana");
  const cats = Object.entries(data.categories).map(([id, c]) => ({ id, ...c, titulo: `${DIVISION[c.division] || c.division} ${c.label}` }));
  const partidos = cats.flatMap((c) => c.schedule.map((p) => ({ ...p, cat: c })));
  const jugado = (p) => p.hs !== null && p.as !== null;
  const nuestros = partidos.filter((p) => esNuestro(p.home) || esNuestro(p.away));
  return { data, equipos, esNuestro, logo, nombre, corto, cats, partidos, jugado, nuestros };
}

function racha(ctx, cat, teamId) {
  return cat.schedule
    .filter((p) => ctx.jugado(p) && (p.home === teamId || p.away === teamId))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    .slice(-5)
    .map((p) => {
      const gf = p.home === teamId ? p.hs : p.as, gc = p.home === teamId ? p.as : p.hs;
      return gf > gc ? "G" : gf < gc ? "P" : "E";
    });
}
const rachaHTML = (r) => r.length
  ? `<span class="racha">${r.map((x) => `<b class="r-${x}" title="${{ G: "Ganado", E: "Empatado", P: "Perdido" }[x]}">${x}</b>`).join("")}</span>`
  : `<span class="racha racha--vacia">Sin partidos aún</span>`;

const escudo = (ctx, id, cls = "") => {
  const src = ctx.logo(id);
  return src ? `<img class="escudo-eq ${cls}" src="${src}" alt="" loading="lazy" width="40" height="40">` : `<span class="escudo-eq escudo-eq--vacio ${cls}"></span>`;
};

function tarjetaPartido(ctx, p) {
  const jug = ctx.jugado(p);
  const lado = (id, goles) => `<div class="partido__eq${ctx.esNuestro(id) ? " nuestro" : ""}">${escudo(ctx, id)}<span>${esc(ctx.corto(id))}</span>${jug ? `<strong>${goles}</strong>` : ""}</div>`;
  let estado = "";
  if (jug) {
    const nos = ctx.esNuestro(p.home) ? p.hs - p.as : p.as - p.hs;
    estado = nos > 0 ? '<span class="chip-res r-G">Victoria</span>' : nos < 0 ? '<span class="chip-res r-P">Derrota</span>' : '<span class="chip-res r-E">Empate</span>';
  }
  return `<article class="partido">
    <header><span class="partido__cat">${esc(p.cat.titulo)}</span>${estado || `<span class="partido__hora">${esc(p.time || "")}</span>`}</header>
    ${lado(p.home, p.hs)}${lado(p.away, p.as)}
    <footer><span>${fmtFecha(p.date)}</span><span>${esc(p.venue || "")}</span></footer>
  </article>`;
}

/* ── Bloques ── */
function resumen(ctx, el) {
  const jugados = ctx.nuestros.filter(ctx.jugado);
  let g = 0, e = 0, gf = 0;
  jugados.forEach((p) => {
    const a = ctx.esNuestro(p.home) ? p.hs : p.as, b = ctx.esNuestro(p.home) ? p.as : p.hs;
    gf += a; if (a > b) g++; else if (a === b) e++;
  });
  const equipos = new Set(ctx.nuestros.flatMap((p) => [p.home, p.away]).filter(ctx.esNuestro)).size;
  const datos = [[equipos, "equipos en competencia"], [jugados.length, "partidos jugados"], [g, "victorias"], [gf, "goles a favor"]];
  el.innerHTML = datos.map(([n, t]) => `<div><strong data-contar="${n}">${n}</strong><span>${t}</span></div>`).join("");
}

function listaPartidos(ctx, el, tipo, max) {
  const h = hoy();
  let lista = tipo === "proximos"
    ? ctx.nuestros.filter((p) => !ctx.jugado(p) && fecha(p.date) >= h).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    : ctx.nuestros.filter(ctx.jugado).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  lista = lista.slice(0, max);
  el.innerHTML = lista.length ? lista.map((p) => tarjetaPartido(ctx, p)).join("")
    : `<p class="vacio">${tipo === "proximos" ? "No hay partidos programados por ahora." : "Todavía no hay resultados."}</p>`;
}

function nuestrosEquipos(ctx, el) {
  const filas = [];
  ctx.cats.forEach((c) => (c.standings[0]?.rows || []).forEach((r) => {
    if (!ctx.esNuestro(r.team)) return;
    filas.push({ c, r, total: c.standings[0].rows.length });
  }));
  el.innerHTML = filas.map(({ c, r, total }) => `<button class="mi-equipo" type="button" data-ir="${c.id}">
      <span class="mi-equipo__pos"><strong>${r.pos}º</strong><small>de ${total}</small></span>
      <span class="mi-equipo__info"><span class="mi-equipo__cat">${esc(c.titulo)}</span><span class="mi-equipo__nom">${esc(ctx.corto(r.team))}</span>${rachaHTML(racha(ctx, c, r.team))}</span>
      <span class="mi-equipo__pts"><strong>${r.pts}</strong><small>pts</small></span>
    </button>`).join("") || '<p class="vacio">Aún no hay tablas publicadas.</p>';
  el.querySelectorAll("[data-ir]").forEach((b) => b.addEventListener("click", () => {
    document.querySelector(`.pestanas [data-cat="${b.dataset.ir}"]`)?.click();
    document.getElementById("tablas")?.scrollIntoView();
  }));
}

function tablas(ctx, el) {
  const conNuestros = ctx.cats.filter((c) => c.schedule.some((p) => ctx.esNuestro(p.home) || ctx.esNuestro(p.away)));
  const orden = ["premier", "super", "primera"];
  conNuestros.sort((a, b) => orden.indexOf(a.division) - orden.indexOf(b.division));
  const pest = el.querySelector(".pestanas"), cont = el.querySelector(".tabla-cont");
  pest.innerHTML = conNuestros.map((c, i) => `<button type="button" role="tab" data-cat="${c.id}" aria-selected="${i === 0}">${esc(c.titulo)}</button>`).join("");
  const pintar = (c) => {
    const rows = c.standings[0]?.rows || [];
    const lideres = (c.leaders || []).slice(0, 5);
    cont.innerHTML = `<div class="tabla-grid">
      <div class="tabla-scroll"><table class="tabla">
        <caption>${esc(c.name)} · ${esc(c.standings[0]?.name || "")}</caption>
        <thead><tr><th scope="col">#</th><th scope="col" class="izq">Equipo</th><th scope="col" title="Partidos jugados">PJ</th><th scope="col" title="Ganados">G</th><th scope="col" title="Empatados">E</th><th scope="col" title="Perdidos">P</th><th scope="col" class="opc" title="Goles a favor">GF</th><th scope="col" class="opc" title="Goles en contra">GC</th><th scope="col" title="Diferencia de gol">DG</th><th scope="col">Pts</th><th scope="col" class="opc izq">Últimos</th></tr></thead>
        <tbody>${rows.map((r) => `<tr class="${ctx.esNuestro(r.team) ? "nuestro" : ""}">
          <td>${r.pos}</td><th scope="row" class="izq"><span class="eq">${escudo(ctx, r.team)}${esc(ctx.nombre(r.team))}</span></th>
          <td>${r.pj}</td><td>${r.g}</td><td>${r.e}</td><td>${r.p}</td><td class="opc">${r.gf}</td><td class="opc">${r.gc}</td><td>${r.dg > 0 ? "+" : ""}${r.dg}</td><td><strong>${r.pts}</strong></td>
          <td class="opc izq">${rachaHTML(racha(ctx, c, r.team))}</td></tr>`).join("")}</tbody>
      </table></div>
      <aside class="goleadores"><h3>Goleadores</h3>${lideres.length ? `<ol>${lideres.map((l) => `<li class="${ctx.esNuestro(l.team) ? "nuestro" : ""}"><span>${esc(l.player)}<small>${esc(ctx.corto(l.team))}</small></span><strong>${l.goals}</strong></li>`).join("")}</ol>` : '<p class="vacio">Sin goles registrados.</p>'}</aside>
    </div>`;
  };
  pest.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    pest.querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", x === b));
    pintar(conNuestros.find((c) => c.id === b.dataset.cat));
  });
  if (conNuestros[0]) pintar(conNuestros[0]);
}

/* ── Arranque ── */
(async () => {
  const zonas = document.querySelectorAll("[data-comp]");
  if (!zonas.length) return;
  try {
    const ctx = preparar(await cargarDatos());
    zonas.forEach((el) => {
      const t = el.dataset.comp;
      if (t === "resumen") resumen(ctx, el);
      if (t === "proximos") listaPartidos(ctx, el, "proximos", +el.dataset.max || 6);
      if (t === "resultados") listaPartidos(ctx, el, "resultados", +el.dataset.max || 6);
      if (t === "equipos") nuestrosEquipos(ctx, el);
      if (t === "tablas") tablas(ctx, el);
      if (t === "actualizado") el.textContent = new Date(ctx.data.updatedAt).toLocaleString("es-DO", { dateStyle: "long", timeStyle: "short" });
      el.removeAttribute("aria-busy");
    });
    document.dispatchEvent(new CustomEvent("comp:listo"));
  } catch (err) {
    console.warn("Competiciones: no se pudieron cargar los datos", err);
    zonas.forEach((el) => {
      if (el.dataset.comp === "actualizado") return;
      el.removeAttribute("aria-busy");
      el.innerHTML = `<p class="vacio">No pudimos cargar los datos ahora mismo. Consulta la jornada en <a href="https://ligadeleste.eslrd.com" target="_blank" rel="noopener">ligadeleste.eslrd.com</a>.</p>`;
    });
  }
})();
