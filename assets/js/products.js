/* =========================================================
   CASA YES · Catálogo de productos
   Todos los productos están en esta lista (un "array" de objetos).
   La tienda y las fichas leen los datos de aquí: si cambias
   un precio en este archivo, cambia en toda la web.
   Precios orientativos: empresa ficticia con fines educativos.
   ========================================================= */
const PRODUCTOS = [
  {
    id: "anillo-para-siempre",
    nombre: "Anillo «Para siempre»",
    tipo: "anillos",
    precio: 45,
    descripcion: "Anillo de plata 925 con fecha o nombre grabado por dentro. El detalle que solo vosotros conocéis.",
    imagen: "fotos/anillo-para-siempre.webp",
    alt: "Anillo ancho de plata con una frase grabada, puesto en el pulgar",
    url: "tienda/anillo-grabado-plata/",
    masVendido: true,
    etiqueta: "El más vendido"
  },
  {
    id: "collar-con-nombre",
    nombre: "Collar con nombre",
    tipo: "collares",
    precio: 39,
    descripcion: "Nombre recortado en plata, cadena de 45 cm. Un regalo que no se repite.",
    imagen: "fotos/collar-con-nombre.webp",
    alt: "Collar fino de plata con colgante de dos aros sobre fondo blanco",
    url: "tienda/#collar-con-nombre",
    grabado: { etiqueta: "Nombre para el collar", ayuda: "Hasta 12 letras. Ejemplo: Lucía", max: 12 },
    masVendido: true,
    etiqueta: ""
  },
  {
    id: "pulsera-nuestra-fecha",
    nombre: "Pulsera «Nuestra fecha»",
    tipo: "pulseras",
    precio: 35,
    descripcion: "Chapa de plata con fecha y coordenadas del lugar donde empezó todo.",
    imagen: "fotos/pulsera-nuestra-fecha.webp",
    alt: "Muñeca con una pulsera fina de plata con un detalle redondo brillante",
    url: "tienda/#pulsera-nuestra-fecha",
    grabado: { etiqueta: "Fecha o coordenadas", ayuda: "Hasta 24 caracteres. Ejemplo: 14.02.2025", max: 24 },
    masVendido: true,
    etiqueta: ""
  },
  {
    id: "boton-charro-inicial",
    nombre: "Botón charro con inicial",
    tipo: "boton-charro",
    precio: 49,
    descripcion: "Botón charro de plata, filigrana tradicional, con inicial grabada. En colgante, pendientes o gemelos.",
    imagen: "fotos/boton-charro-inicial.webp",
    alt: "Botón charro de filigrana de plata: bola central, cordoncillos y corona de bolas (recreación 3D)",
    url: "boton-charro-personalizado/",
    masVendido: true,
    etiqueta: "Solo en Salamanca"
  },
  {
    id: "alianzas-grabadas",
    nombre: "Alianzas grabadas (pareja)",
    tipo: "anillos",
    precio: 89,
    descripcion: "Dos alianzas de plata con vuestros nombres. Ideal para pedidas y aniversarios.",
    imagen: "fotos/alianzas-grabadas.webp",
    alt: "Dos alianzas de plata sobre fondo blanco",
    url: "tienda/#alianzas-grabadas",
    grabado: { etiqueta: "Nombres o fecha de las alianzas", ayuda: "Hasta 20 caracteres. Ejemplo: Ana & Luis · 2026", max: 20 },
    masVendido: false,
    etiqueta: ""
  },
  {
    id: "gemelos-personalizados",
    nombre: "Gemelos personalizados",
    tipo: "gemelos",
    precio: 42,
    descripcion: "Gemelos de plata con iniciales. Para bodas y graduaciones.",
    imagen: "fotos/gemelos-personalizados.webp",
    alt: "Gemelos de plata en su caja metálica",
    url: "tienda/#gemelos-personalizados",
    grabado: { etiqueta: "Iniciales de los gemelos", ayuda: "Hasta 5 caracteres. Ejemplo: J.R.", max: 5 },
    masVendido: false,
    etiqueta: ""
  }
];
