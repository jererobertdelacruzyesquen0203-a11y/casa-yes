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

/* ---------- Rutas ----------
   Las páginas interiores están en subcarpetas (tienda/, carrito/...).
   <body data-base="../"> indica cuántas carpetas hay que subir para llegar al inicio. */
const BASE = document.body.dataset.base || "";

/* Formato de precio en euros al estilo español: 45 € / 4,95 € */
function euros(n) {
  return n.toLocaleString("es-ES", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }) + " €";
}

/* Crea la tarjeta de un producto (la usan la tienda y "También te puede gustar") */
function crearTarjeta(p) {
  const tieneFicha = p.url && !p.url.includes("#");
  const nombre = tieneFicha ? `<a href="${BASE}${p.url}">${p.nombre}</a>` : p.nombre;
  return `
    <article class="tarjeta" id="${p.id}">
      <div class="tarjeta__imagen"><img src="${BASE}assets/img/${p.imagen}?v=3" width="1000" height="1000" loading="lazy" alt="${p.alt}"></div>
      <div class="tarjeta__cuerpo">
        ${p.etiqueta ? `<span class="etiqueta">${p.etiqueta}</span>` : ""}
        <h3 class="tarjeta__nombre">${nombre}</h3>
        <p class="tarjeta__desc">${p.descripcion}</p>
        <div class="tarjeta__pie">
          <span class="precio">${euros(p.precio)}</span>
          ${tieneFicha
            ? `<a class="boton boton--principal boton--pequeno" href="${BASE}${p.url}">Personalizar</a>`
            : `<button class="boton boton--principal boton--pequeno" type="button" data-anadir="${p.id}">Añadir al carrito</button>`}
        </div>
      </div>
    </article>`;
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

/* Añade un producto. "opciones" guarda lo que elige el cliente:
   texto a grabar, tipo de letra, talla... (todo opcional). */
function anadirAlCarrito(id, opciones = {}) {
  const producto = (typeof PRODUCTOS !== "undefined") ? PRODUCTOS.find((p) => p.id === id) : null;
  const carrito = leerCarrito();
  carrito.push({ id, ...opciones });
  guardarCarrito(carrito);
  mostrarAviso(`${producto ? producto.nombre : "Producto"} añadido al carrito`);
}

// Cualquier botón con data-anadir="id-del-producto" añade al carrito.
// Si la joya se graba (tiene "grabado" en products.js), antes se pide el texto.
document.addEventListener("click", (e) => {
  const boton = e.target.closest("[data-anadir]");
  if (!boton) return;
  const producto = (typeof PRODUCTOS !== "undefined") ? PRODUCTOS.find((p) => p.id === boton.dataset.anadir) : null;
  if (producto && producto.grabado) pedirGrabado(producto);
  else anadirAlCarrito(boton.dataset.anadir);
});

/* Ventana "¿Qué grabamos?": <dialog> nativo del navegador.
   - showModal() bloquea la página de detrás, mueve el foco y se cierra con Esc.
   - closedby="any" permite cerrarla también tocando fuera.
   - "required" y "pattern" impiden añadir la joya sin texto (o solo con espacios). */
let dialogoGrabado, productoGrabado;
function pedirGrabado(producto) {
  if (!dialogoGrabado) {
    dialogoGrabado = document.createElement("dialog");
    dialogoGrabado.className = "dialogo";
    dialogoGrabado.setAttribute("closedby", "any");
    dialogoGrabado.setAttribute("aria-labelledby", "titulo-grabado");
    dialogoGrabado.innerHTML = `
      <form method="dialog" class="form-grabado">
        <h2 id="titulo-grabado"></h2>
        <p class="ayuda">El grabado está incluido en el precio.</p>
        <div class="campo">
          <label for="texto-grabado"></label>
          <span class="ayuda" id="ayuda-grabado"></span>
          <input id="texto-grabado" name="grabado" type="text" required pattern=".*\\S.*"
                 autocomplete="off" autofocus aria-describedby="ayuda-grabado" aria-invalid="false">
          <p class="error-grabado" id="error-grabado">Escribe el texto que quieres grabar.</p>
        </div>
        <div class="grupo-botones">
          <button class="boton boton--principal" value="anadir" id="boton-grabado"></button>
          <button class="boton boton--secundario" value="cancelar" formnovalidate>Cancelar</button>
        </div>
      </form>`;
    document.body.append(dialogoGrabado);
    const campo = dialogoGrabado.querySelector("#texto-grabado");
    const marcarError = (hayError) => {
      campo.setAttribute("aria-invalid", hayError);
      campo.setAttribute("aria-describedby", hayError ? "ayuda-grabado error-grabado" : "ayuda-grabado");
    };
    // Sin la burbuja del navegador: ya mostramos nuestro mensaje debajo del campo
    campo.addEventListener("invalid", (ev) => { ev.preventDefault(); marcarError(true); campo.focus(); });
    campo.addEventListener("input", () => { if (campo.validity.valid) marcarError(false); });
    dialogoGrabado.addEventListener("close", () => {
      if (dialogoGrabado.returnValue === "anadir") {
        anadirAlCarrito(productoGrabado.id, { grabado: campo.value.trim() });
      }
      dialogoGrabado.returnValue = "";
    });
    // Navegadores sin closedby (Safari): cerrar al pulsar y soltar fuera de la ventana
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const fuera = (ev) => {
        const r = dialogoGrabado.getBoundingClientRect();
        return ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom;
      };
      let pulsadoFuera = false;
      dialogoGrabado.addEventListener("pointerdown", (ev) => { pulsadoFuera = fuera(ev); });
      dialogoGrabado.addEventListener("pointerup", (ev) => { if (pulsadoFuera && fuera(ev)) dialogoGrabado.close(); });
    }
  }
  productoGrabado = producto;
  const form = dialogoGrabado.querySelector("form");
  const campo = form.querySelector("#texto-grabado");
  form.reset();
  campo.maxLength = producto.grabado.max;
  campo.setAttribute("aria-invalid", "false");
  campo.setAttribute("aria-describedby", "ayuda-grabado");
  form.querySelector("#titulo-grabado").textContent = producto.nombre;
  form.querySelector("label").textContent = producto.grabado.etiqueta;
  form.querySelector("#ayuda-grabado").textContent = producto.grabado.ayuda;
  form.querySelector("#boton-grabado").textContent = `Añadir al carrito · ${euros(producto.precio)}`;
  dialogoGrabado.showModal();
}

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
