/* Academia Real Romana FC — Torneos y Federación
   Lee los archivos de la carpeta data/ (se actualizan a mano, ver README):
   - data/torneos.json     → tarjetas de "Nuestros torneos"
   - data/federacion.json  → ficha, tabla y partidos del torneo de la Federación
   ───────────────────────────────────────────────── */
(() => {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fecha = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); };
  const iniciales = (n) => n.replace(/\b(FC|EF|CD|Jr)\b/g, "").trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
  const cargar = (url) => fetch(url, { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const ESTADO = { "en-curso": "En curso", proximo: "Próximamente", finalizado: "Finalizado" };

  /* ── Nuestros torneos ── */
  const zonaTorneos = document.querySelector("[data-torneos]");
  if (zonaTorneos) {
    cargar("data/torneos.json").then(({ torneos }) => {
      zonaTorneos.innerHTML = torneos.map((t) => `
        <a class="torneo${t.destacado ? " torneo--destacado" : ""}" href="${esc(t.ir || t.enlace || "#")}"${t.enlace && !t.ir ? ' target="_blank" rel="noopener"' : ""}>
          <span class="torneo__estado torneo__estado--${esc(t.estado)}">${esc(ESTADO[t.estado] || t.estado)}</span>
          <strong class="torneo__nombre">${esc(t.nombre)}</strong>
          <span class="torneo__detalle">${esc(t.detalle || "")}</span>
          <span class="torneo__pie"><span>${esc(t.fechas || "")}</span><span class="torneo__ir">${esc(t.boton || "Ver")} →</span></span>
        </a>`).join("");
      zonaTorneos.removeAttribute("aria-busy");
    }).catch(() => zonaTorneos.removeAttribute("aria-busy"));
  }

  /* ── Cuenta regresiva (meses) para un torneo próximo ── */
  document.querySelectorAll("[data-faltan]").forEach((el) => {
    const meta = fecha(el.dataset.faltan), hoy = new Date();
    const meses = (meta.getFullYear() - hoy.getFullYear()) * 12 + meta.getMonth() - hoy.getMonth();
    const n = el.querySelector("strong"), t = el.querySelector("span");
    if (meses > 1) { n.textContent = meses; }
    else if (meses === 1) { n.textContent = "1"; t.textContent = "mes para el MIC"; }
    else { n.textContent = "¡Ya!"; t.textContent = "El Tren está en el MIC"; }
  });

  /* ── Federación ── */
  const fed = document.querySelector("[data-fed]");
  if (!fed) return;
  const pieza = (n) => fed.querySelector(`[data-fed-${n}]`);

  cargar("data/federacion.json").then((d) => {
    const nos = d.nuestro;
    const pos = d.tabla.findIndex((r) => r.equipo === nos);
    const fila = d.tabla[pos];
    const jugados = d.partidos.filter((p) => p.gl !== null && p.gv !== null).sort((a, b) => a.fecha.localeCompare(b.fecha));
    const pendientes = d.partidos.filter((p) => p.gl === null || p.gv === null);
    const resultado = (p) => {
      const a = p.local === nos ? p.gl : p.gv, b = p.local === nos ? p.gv : p.gl;
      return a > b ? "G" : a < b ? "P" : "E";
    };
    const NOMBRE_RES = { G: "Victoria", E: "Empate", P: "Derrota" };

    // Encabezado: fase y grupo
    pieza("fase").textContent = `${d.fase} · ${d.grupo}`;
    pieza("actualizado").textContent = fecha(d.actualizado).toLocaleDateString("es-DO", { day: "numeric", month: "long", year: "numeric" });
    fed.querySelectorAll("[data-fed-enlace]").forEach((a) => (a.href = d.enlace));

    // Ficha del equipo
    if (fila) {
      const dg = fila.gf - fila.gc;
      pieza("ficha").innerHTML = `
        <div class="fed-ficha__pos"><strong>${pos + 1}º</strong><span>de ${d.tabla.length} en ${esc(d.grupo)}</span></div>
        <div class="fed-ficha__pts"><strong>${fila.pts}</strong><span>puntos</span></div>
        <dl class="fed-ficha__datos">
          <div><dt>Jugados</dt><dd>${fila.pj}</dd></div>
          <div><dt>Ganados</dt><dd>${fila.g}</dd></div>
          <div><dt>Empatados</dt><dd>${fila.e}</dd></div>
          <div><dt>Perdidos</dt><dd>${fila.p}</dd></div>
          <div><dt>Goles a favor</dt><dd>${fila.gf}</dd></div>
          <div><dt>Goles en contra</dt><dd>${fila.gc}</dd></div>
          <div><dt>Diferencia</dt><dd>${dg > 0 ? "+" : ""}${dg}</dd></div>
          <div><dt>Rendimiento</dt><dd>${fila.pj ? Math.round((fila.pts / (fila.pj * 3)) * 100) : 0}%</dd></div>
        </dl>
        <div class="fed-ficha__racha"><span>Racha</span>${jugados.map((p) => { const r = resultado(p); return `<b class="fed-r fed-r--${r}" title="${NOMBRE_RES[r]}">${r}</b>`; }).join("")}</div>`;
    }

    // Tabla del grupo
    pieza("tabla").innerHTML = `
      <table class="fed-tabla">
        <caption>${esc(d.fase)} · ${esc(d.grupo)}</caption>
        <thead><tr><th scope="col">#</th><th scope="col" class="izq">Equipo</th><th scope="col" title="Partidos jugados">PJ</th><th scope="col" title="Ganados">G</th><th scope="col" title="Empatados">E</th><th scope="col" title="Perdidos">P</th><th scope="col" title="Diferencia de gol">DG</th><th scope="col">Pts</th></tr></thead>
        <tbody>${d.tabla.map((r, i) => { const dg = r.gf - r.gc; return `<tr${r.equipo === nos ? ' class="nuestro"' : ""}>
          <td>${i + 1}</td><th scope="row" class="izq">${r.equipo === nos ? '<img src="assets/escudo-real-romana.svg" alt="" width="22" height="22">' : `<span class="fed-ini">${esc(iniciales(r.equipo))}</span>`}${esc(r.equipo)}</th>
          <td>${r.pj}</td><td>${r.g}</td><td>${r.e}</td><td>${r.p}</td><td>${dg > 0 ? "+" : ""}${dg}</td><td><strong>${r.pts}</strong></td></tr>`; }).join("")}</tbody>
      </table>`;

    // Partidos jugados (del más reciente al más antiguo)
    pieza("partidos").innerHTML = jugados.slice().reverse().map((p) => {
      const r = resultado(p), casa = p.local === nos;
      const eq = (n) => (n === nos ? `<b>${esc(n)}</b>` : esc(n));
      return `<li class="fed-partido fed-partido--${r}">
        <span class="fed-partido__fecha"><strong>${fecha(p.fecha).getDate()}</strong>${fecha(p.fecha).toLocaleDateString("es-DO", { month: "short" }).replace(".", "")}</span>
        <span class="fed-partido__rival"><small>${casa ? "Local" : "Visitante"}${p.sede ? " · " + esc(p.sede) : ""}</small>${eq(p.local)} <i>vs</i> ${eq(p.visitante)}</span>
        <span class="fed-partido__marcador">${p.gl} – ${p.gv}</span>
        <span class="fed-partido__res">${NOMBRE_RES[r]}</span>
      </li>`;
    }).join("") || '<li class="vacio">Todavía no hay resultados.</li>';

    // Pendientes
    pieza("pendientes").innerHTML = pendientes.length
      ? pendientes.map((p) => {
          const casa = p.local === nos, rival = casa ? p.visitante : p.local;
          const cuando = p.fecha ? `${fecha(p.fecha).toLocaleDateString("es-DO", { weekday: "short", day: "numeric", month: "short" }).replace(".", "")}${p.hora ? " · " + p.hora : ""}` : "Fecha por confirmar";
          return `<li><span>${casa ? "vs" : "en"} <strong>${esc(rival)}</strong></span><small>${esc(cuando)}</small></li>`;
        }).join("")
      : '<li class="vacio">No hay partidos pendientes.</li>';

    fed.removeAttribute("aria-busy");
  }).catch(() => {
    fed.removeAttribute("aria-busy");
    pieza("ficha").innerHTML = '<p class="vacio">No pudimos cargar los datos. Consulta el torneo en Copa Fácil.</p>';
  });
})();
