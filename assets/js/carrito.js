/* =========================================================
   CASA YES · Página del carrito
   Lee el carrito guardado en el navegador (localStorage),
   calcula el total y simula el pedido. No se cobra nada.
   ========================================================= */
const ENVIO = 4.95;
const ENVIO_GRATIS_DESDE = 60;

const lista = document.getElementById("lista-carrito");
const bloqueCarrito = document.getElementById("carrito");
const bloqueVacio = document.getElementById("carrito-vacio");
const dialogo = document.getElementById("confirmacion");

const NOMBRE_LETRA = { clasica: "clásica", manuscrita: "manuscrita", moderna: "moderna" };

function pintarCarrito() {
  const carrito = leerCarrito();
  const vacio = carrito.length === 0;
  bloqueCarrito.hidden = vacio;
  bloqueVacio.hidden = !vacio;
  if (vacio) return;

  lista.innerHTML = carrito.map((item, i) => {
    const p = PRODUCTOS.find((x) => x.id === item.id);
    if (!p) return "";
    const detalles = [];
    if (item.grabado) detalles.push(`Grabado: «${item.grabado}»`);
    if (item.letra) detalles.push(`letra ${NOMBRE_LETRA[item.letra] || item.letra}`);
    if (item.lado) detalles.push(item.lado === "dentro" ? "por dentro" : "por fuera");
    if (item.talla) detalles.push(`talla ${item.talla}`);
    if (item.ancho) detalles.push(`${item.ancho} mm`);
    if (item.metal) detalles.push({ plata: "plata 925", oro: "baño de oro 18 k", oroRosa: "baño de oro rosa" }[item.metal] || item.metal);
    if (item.acabado) detalles.push(item.acabado);
    if (item.inicial) detalles.push(`Inicial: ${item.inicial}`);
    if (item.formato) detalles.push(item.formato);
    return `
      <article class="linea-carrito">
        <img src="${BASE}assets/img/${p.imagen}?v=3" width="96" height="96" alt="">
        <div class="linea-carrito__info">
          <h3>${p.nombre}</h3>
          <p>${detalles.length ? detalles.join(" · ") : "Sin grabado (puedes indicarlo al recoger o por WhatsApp)"}</p>
        </div>
        <p class="linea-carrito__precio">${euros(item.precio || p.precio)}</p>
        <button class="quitar" type="button" data-quitar="${i}" aria-label="Quitar ${p.nombre} del carrito">Quitar</button>
      </article>`;
  }).join("");

  calcularTotal();
}

function calcularTotal() {
  const carrito = leerCarrito();
  const subtotal = carrito.reduce((suma, item) => {
    const p = PRODUCTOS.find((x) => x.id === item.id);
    return suma + (item.precio || (p ? p.precio : 0));
  }, 0);
  const conEnvio = document.querySelector('input[name="entrega"]:checked').value === "envio";
  const entrega = conEnvio && subtotal < ENVIO_GRATIS_DESDE ? ENVIO : 0;

  document.getElementById("subtotal").textContent = euros(subtotal);
  document.getElementById("coste-entrega").textContent = entrega ? euros(entrega) : "Gratis";
  document.getElementById("total").textContent = euros(subtotal + entrega);

  // Mensaje de WhatsApp con el pedido ya escrito
  const lineas = carrito.map((item) => {
    const p = PRODUCTOS.find((x) => x.id === item.id);
    return `- ${p ? p.nombre : item.id}${item.grabado ? ` (grabado: "${item.grabado}"${item.talla ? `, talla ${item.talla}` : ""})` : ""}`;
  });
  const texto = `Hola Casa Yes, quiero hacer este pedido:\n${lineas.join("\n")}\nEntrega: ${conEnvio ? "envío a domicilio" : "recogida en tienda"}\nTotal: ${euros(subtotal + entrega)}`;
  document.getElementById("pedido-whatsapp").href = "https://wa.me/?text=" + encodeURIComponent(texto);
}

// Quitar un producto
lista.addEventListener("click", (e) => {
  const boton = e.target.closest("[data-quitar]");
  if (!boton) return;
  const carrito = leerCarrito();
  const [quitado] = carrito.splice(Number(boton.dataset.quitar), 1);
  guardarCarrito(carrito);
  pintarCarrito();
  const p = PRODUCTOS.find((x) => x.id === quitado.id);
  mostrarAviso(`${p ? p.nombre : "Producto"} quitado del carrito`);
});

document.querySelectorAll('input[name="entrega"]').forEach((r) => r.addEventListener("change", calcularTotal));

// Pedido simulado: número de pedido, vaciar carrito y ventana de confirmación
document.getElementById("finalizar").addEventListener("click", () => {
  document.getElementById("numero-pedido").textContent = "CY-" + Date.now().toString().slice(-6);
  guardarCarrito([]);
  pintarCarrito();
  dialogo.showModal();
});
document.getElementById("cerrar-confirmacion").addEventListener("click", () => dialogo.close());

pintarCarrito();
