/* =========================================================
   CASA YES · Funciones comunes a todas las páginas
   1. Menú del móvil (botón ≡)
   2. Carrito simulado (se guarda en el navegador con localStorage)
   3. Aviso emergente ("Añadido al carrito")
   4. Año actual en el pie de página
   No hay pagos reales: es un proyecto de clase.
   ========================================================= */

/* ---------- 1. Menú del móvil ---------- */
const botonMenu = document.querySelector(".boton-menu");
const menu = document.getElementById("menu-principal");

if (botonMenu && menu) {
  botonMenu.addEventListener("click", () => {
    const abierto = menu.classList.toggle("abierto");
    // aria-expanded le dice al lector de pantalla si el menú está abierto
    botonMenu.setAttribute("aria-expanded", abierto);
    botonMenu.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
  });
  // Cerrar el menú con la tecla Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("abierto")) {
      menu.classList.remove("abierto");
      botonMenu.setAttribute("aria-expanded", "false");
      botonMenu.focus();
    }
  });
}

/* ---------- 2. Carrito simulado ---------- */
const CLAVE_CARRITO = "casaYesCarrito";

function leerCarrito() {
  try { return JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || []; }
  catch { return []; }
}

function guardarCarrito(carrito) {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
  actualizarContador();
}

function actualizarContador() {
  const total = leerCarrito().length;
  document.querySelectorAll(".contador-carrito").forEach((c) => {
    c.textContent = total;
    c.hidden = total === 0;
  });
  const etiqueta = document.querySelector(".enlace-carrito");
  if (etiqueta) etiqueta.setAttribute("aria-label", `Carrito: ${total} producto${total === 1 ? "" : "s"}`);
}

/* Añade un producto. "grabado" es el texto que el cliente quiere grabar (opcional). */
function anadirAlCarrito(id, grabado = "") {
  const producto = (typeof PRODUCTOS !== "undefined") ? PRODUCTOS.find((p) => p.id === id) : null;
  const carrito = leerCarrito();
  carrito.push({ id, grabado });
  guardarCarrito(carrito);
  mostrarAviso(`${producto ? producto.nombre : "Producto"} añadido al carrito`);
}

// Cualquier botón con data-anadir="id-del-producto" añade al carrito
document.addEventListener("click", (e) => {
  const boton = e.target.closest("[data-anadir]");
  if (boton) anadirAlCarrito(boton.dataset.anadir);
});

/* ---------- 3. Aviso emergente ---------- */
let temporizadorAviso;
function mostrarAviso(texto) {
  let aviso = document.querySelector(".aviso");
  if (!aviso) {
    aviso = document.createElement("div");
    aviso.className = "aviso";
    aviso.setAttribute("role", "status");      // el lector de pantalla lo lee en voz alta
    document.body.appendChild(aviso);
  }
  aviso.textContent = texto;
  aviso.classList.add("visible");
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => aviso.classList.remove("visible"), 2600);
}

/* ---------- 4. Año en el pie ---------- */
document.querySelectorAll(".anio").forEach((a) => (a.textContent = new Date().getFullYear()));

actualizarContador();
