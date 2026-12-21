/* CASA YES · Formulario de contacto (de prueba: no envía datos) */
const formContacto = document.getElementById("form-contacto");
const errorContacto = document.getElementById("error-contacto");

formContacto.addEventListener("submit", (e) => {
  e.preventDefault();
  // checkValidity() comprueba los campos obligatorios y que el correo tenga @
  if (!formContacto.checkValidity()) {
    errorContacto.hidden = false;
    formContacto.querySelector(":invalid").focus();
    return;
  }
  errorContacto.hidden = true;
  formContacto.reset();
  mostrarAviso("¡Mensaje recibido! Te responderemos en menos de 24 h (simulación).");
});
