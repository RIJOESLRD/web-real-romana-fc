/* Top 10 del mes de A Todo Vapor.
   TOP_URL: dirección de la base de datos de Firebase (Realtime Database), sin barra al final.
   Vacía: en la copia de prueba guarda solo en este equipo; en la web el Top 10 no aparece. */
{
const TOP_URL = "https://real-romana-juego-default-rtdb.firebaseio.com";
const PRUEBA = !TOP_URL && "prueba" in document.documentElement.dataset;
const MAXIMO = 5000; // igual que en firebase-reglas.json
const FEAS = /put[ao]|mierd|co[ñn]o|cabr[oó]n|pendej|maric[oó]n|verga|culo|mamag|singar|fuck|shit|bitch/i;
let memoria = {};
const leer = k => { try { return localStorage.getItem(k) ?? memoria[k] ?? null; } catch { return memoria[k] ?? null; } };
const poner = (k, v) => { memoria[k] = v; try { localStorage.setItem(k, v); } catch {} };
let equipo = leer("atv-equipo");
if (!equipo) { equipo = [...crypto.getRandomValues(new Uint8Array(9))].map(n => (n % 36).toString(36)).join(""); poner("atv-equipo", equipo); }

// El mes cambia con la hora dominicana (UTC-4)
const mesDe = t => new Date(t - 4 * 3600e3).toISOString().slice(0, 7);
const mes = (atras = 0) => { const [a, m] = mesDe(Date.now()).split("-").map(Number); return new Date(Date.UTC(a, m - 1 - atras, 1)).toISOString().slice(0, 7); };
const nombreMes = m => new Date(m + "-15T12:00:00Z").toLocaleDateString("es-DO", { month: "long", timeZone: "UTC" });
const clave = apodo => equipo + "-" + apodo.toLowerCase().replace(/ /g, "_");

async function pide(ruta, opciones) {
  const r = await fetch(`${TOP_URL}/top/${ruta}`, { ...opciones, signal: AbortSignal.timeout(9000) });
  if (!r.ok) throw new Error("top " + r.status);
  return r.json();
}
const local = m => { try { return JSON.parse(leer("atv-top-" + m)) || {}; } catch { return {}; } };

async function lista(m = mes()) {
  const d = PRUEBA ? local(m) : await pide(`${m}.json?orderBy=${encodeURIComponent('"balones"')}&limitToLast=50`) || {};
  return Object.entries(d).map(([id, f]) => ({ id, ...f }))
    .filter(f => Number.isInteger(f.balones) && typeof f.apodo === "string" && mesDe(f.fecha) === m)
    .sort((a, b) => b.balones - a.balones || a.fecha - b.fecha);
}
// Devuelve el apodo limpio o lanza un mensaje para la persona
function revisa(texto) {
  const a = texto.normalize("NFC").trim().replace(/\s+/g, " ");
  if (a.length < 2 || a.length > 12) throw new RangeError("Escribe un apodo de 2 a 12 letras.");
  if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 ]+$/.test(a)) throw new RangeError("Usa solo letras, números y espacios.");
  if (/\d{5}/.test(a)) throw new RangeError("No pongas tu teléfono: usa un apodo.");
  if (FEAS.test(a.replace(/ /g, ""))) throw new RangeError("Elige otro apodo, con respeto para todos.");
  return a;
}
async function guarda(texto, balones, cat) {
  const apodo = revisa(texto), m = mes(), id = clave(apodo);
  if (!(balones > 0 && balones <= MAXIMO)) throw new RangeError("Esta puntuación no se puede guardar.");
  const antes = PRUEBA ? local(m)[id] : await pide(`${m}/${encodeURIComponent(id)}.json`);
  const mejora = !antes || balones > antes.balones;
  if (mejora) {
    if (PRUEBA) poner("atv-top-" + m, JSON.stringify({ ...local(m), [id]: { apodo, balones, cat, fecha: Date.now() } }));
    else await pide(`${m}/${encodeURIComponent(id)}.json`, { method: "PUT", body: JSON.stringify({ apodo, balones, cat, fecha: { ".sv": "timestamp" } }) });
  }
  poner("atv-apodo", apodo);
  return { id, mejora, mejor: mejora ? balones : antes.balones, puesto: (await lista(m)).findIndex(f => f.id === id) + 1 };
}
window.atvTop = { activo: !!TOP_URL || PRUEBA, prueba: PRUEBA, lista, guarda, mes, nombreMes, apodo: () => leer("atv-apodo") || "" };
}
