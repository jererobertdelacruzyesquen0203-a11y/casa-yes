/* =========================================================
   CASA YES · Configurador 3D del anillo
   Dibuja un anillo de plata en 3D con three.js (librería
   gratuita de gráficos 3D para la web, licencia MIT).
   - El grabado se escribe en una "textura" (una imagen que
     envuelve el anillo) y se hunde con un mapa de relieve.
   - El cliente puede girarlo con el dedo o el ratón.
   - Cambia en directo: texto, letra, dentro/fuera, ancho,
     metal (plata o baño de oro) y acabado (pulido o mate).
   Si el navegador no puede mostrar 3D, se queda el dibujo
   plano (SVG) que ya había.
   ========================================================= */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const visor = document.getElementById("visor3d");
const formulario = document.getElementById("configurador");

/* ---------- Medidas del anillo (en milímetros, escala real) ---------- */
const RADIO_INTERIOR = 8.5;   // talla media (~17 mm de diámetro)
const GROSOR = 1.6;           // grosor de la plata
const RADIO_EXTERIOR = RADIO_INTERIOR + GROSOR;
const SEGMENTOS = 256;        // cuantos más, más redondo

/* ---------- Colores y acabados ---------- */
const METALES = {
  plata: { color: 0xE9EBEE, nombre: "Plata 925" },
  oro:   { color: 0xF3C978, nombre: "Plata con baño de oro" }
};
const ACABADOS = { pulido: 0.1, mate: 0.32 };   // rugosidad: 0 = espejo, 1 = muy mate
const LETRAS = {
  clasica: "600 {t}px 'Cormorant Garamond', Georgia, serif",
  manuscrita: "{t}px 'Segoe Script', 'Brush Script MT', 'Dancing Script', cursive",
  moderna: "500 {t}px Inter, system-ui, sans-serif"
};

function comprobarWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch { return false; }
}

if (visor && formulario && comprobarWebGL()) iniciar();

function iniciar() {
  /* ---------- Escena, cámara y "motor" de dibujo ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute("role", "img");
  renderer.domElement.setAttribute("aria-label", "Anillo en 3D con tu grabado. Arrástralo para girarlo.");
  visor.prepend(renderer.domElement);

  const escena = new THREE.Scene();
  // Reflejos realistas: un "estudio fotográfico" virtual que se refleja en el metal
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camara = new THREE.PerspectiveCamera(32, 1, 1, 200);
  camara.position.set(0, 17, 38);

  const controles = new OrbitControls(camara, renderer.domElement);
  controles.enableDamping = true;     // giro suave, con inercia
  controles.enablePan = false;
  controles.minDistance = 22;
  controles.maxDistance = 60;
  controles.autoRotate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  controles.autoRotateSpeed = 1.2;
  controles.target.set(0, 0, 0);

  /* ---------- Material del metal ---------- */
  const metal = new THREE.MeshPhysicalMaterial({
    color: METALES.plata.color, metalness: 1, roughness: ACABADOS.pulido,
    clearcoat: 0.3, clearcoatRoughness: 0.2
  });
  const metalCanto = metal.clone();

  /* ---------- Sombra suave bajo el anillo ---------- */
  const lienzoSombra = document.createElement("canvas");
  lienzoSombra.width = lienzoSombra.height = 256;
  const cs = lienzoSombra.getContext("2d");
  const g = cs.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, "rgba(60,48,30,.35)"); g.addColorStop(1, "rgba(60,48,30,0)");
  cs.fillStyle = g; cs.fillRect(0, 0, 256, 256);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(34, 34),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lienzoSombra), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2;
  escena.add(sombra);

  const anillo = new THREE.Group();
  escena.add(anillo);

  /* ---------- Textura del grabado ----------
     Se dibuja el texto en un lienzo (canvas) del tamaño de la
     superficie desenrollada del anillo: largo = circunferencia. */
  function texturaGrabado(texto, letra, radio, alto, espejo) {
    const ancho = 4096;
    const altoPx = Math.max(64, Math.round(ancho * alto / (2 * Math.PI * radio)));
    const lienzo = document.createElement("canvas");
    lienzo.width = ancho; lienzo.height = altoPx;
    const c = lienzo.getContext("2d");
    c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, ancho, altoPx);
    if (texto) {
      // Tamaño de letra: como mucho el 55 % del ancho del anillo y que el texto
      // no ocupe más de una cuarta parte de la vuelta (para que se lea de frente)
      let tam = Math.round(altoPx * 0.55);
      c.font = LETRAS[letra].replace("{t}", tam);
      const maximo = ancho * 0.24;
      const medida = c.measureText(texto).width;
      if (medida > maximo) { tam = Math.floor(tam * maximo / medida); c.font = LETRAS[letra].replace("{t}", tam); }
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillStyle = "#6A6A6A";
      if (espejo) { c.translate(ancho, 0); c.scale(-1, 1); }   // por dentro se lee desde el otro lado
      c.fillText(texto, ancho / 2, altoPx * 0.54);
    }
    const t = new THREE.CanvasTexture(lienzo);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }

  /* ---------- Construir el anillo ----------
     4 piezas: cara exterior, cara interior y dos cantos redondeados. */
  function construir(o) {
    anillo.children.forEach((m) => { m.geometry.dispose(); if (m.material !== metalCanto) { m.material.map?.dispose(); m.material.dispose(); } });
    anillo.clear();

    const alto = o.ancho;                 // ancho del anillo en mm (3, 4 o 6)
    const rCanto = GROSOR / 2;          // radio del canto (de dentro a fuera)
    const altoCanto = 0.6;              // el canto es un óvalo aplanado (borde "comfort")
    const recta = Math.max(alto - 2 * altoCanto, 0.2);   // parte recta de las caras, donde va el grabado

    const texto = o.texto.trim();
    const fuera = o.lado === "fuera";

    // Cara exterior (el texto mira hacia la cámara: thetaStart = PI)
    const matFuera = metal.clone();
    if (fuera && texto) {
      const tx = texturaGrabado(texto, o.letra, RADIO_EXTERIOR, recta, false);
      matFuera.map = tx; matFuera.bumpMap = tx; matFuera.bumpScale = -2.2;
    }
    const exterior = new THREE.Mesh(new THREE.CylinderGeometry(RADIO_EXTERIOR, RADIO_EXTERIOR, recta, SEGMENTOS, 1, true, Math.PI, Math.PI * 2), matFuera);

    // Cara interior (se ve desde dentro: BackSide y texto en espejo)
    const matDentro = metal.clone();
    matDentro.side = THREE.BackSide;
    if (!fuera && texto) {
      const tx = texturaGrabado(texto, o.letra, RADIO_INTERIOR, recta, true);
      matDentro.map = tx; matDentro.bumpMap = tx; matDentro.bumpScale = 2.2;
    }
    const interior = new THREE.Mesh(new THREE.CylinderGeometry(RADIO_INTERIOR, RADIO_INTERIOR, recta, SEGMENTOS, 1, true), matDentro);

    // Cantos redondeados (media circunferencia girada alrededor del eje)
    const centro = (RADIO_INTERIOR + RADIO_EXTERIOR) / 2;
    function canto(arriba) {
      const puntos = [];
      for (let i = 0; i <= 24; i++) {
        const a = arriba ? Math.PI * (i / 24) : Math.PI + Math.PI * (i / 24);
        puntos.push(new THREE.Vector2(centro + Math.cos(a) * rCanto, (arriba ? recta / 2 : -recta / 2) + Math.sin(a) * altoCanto));
      }
      const m = new THREE.Mesh(new THREE.LatheGeometry(puntos, SEGMENTOS), metalCanto);
      m.material.side = THREE.DoubleSide;
      return m;
    }
    anillo.add(exterior, interior, canto(true), canto(false));
    anillo.position.y = recta / 2 + altoCanto;   // apoyado en la sombra
    sombra.position.y = 0.01;
    controles.target.set(0, anillo.position.y, 0);
  }

  function aplicarMetal(o) {
    const color = METALES[o.metal].color, rug = ACABADOS[o.acabado];
    const barniz = o.acabado === "mate" ? 0 : 0.3;   // el mate no tiene brillo extra
    [metal, metalCanto, ...anillo.children.map((m) => m.material)].forEach((m) => {
      m.color.setHex(color); m.roughness = rug; m.clearcoat = barniz;
    });
  }

  /* ---------- Leer el formulario ---------- */
  function opciones() {
    const v = (n) => formulario.querySelector(`input[name="${n}"]:checked`)?.value;
    return {
      texto: document.getElementById("grabado").value,
      letra: v("letra") || "clasica",
      lado: v("lado") || "dentro",
      ancho: Number(v("ancho") || 4),
      metal: v("metal") || "plata",
      acabado: v("acabado") || "pulido"
    };
  }

  let ultima = "";
  function actualizar(e) {
    const o = opciones();
    const clave = [o.texto, o.letra, o.lado, o.ancho].join("|");
    if (clave !== ultima) { construir(o); ultima = clave; }
    aplicarMetal(o);
    // Si cambia el texto, la letra o el lado, giramos la cámara para que se vea el grabado
    const campo = e?.target?.name;
    if (campo === "grabado" || campo === "letra" || campo === "lado") {
      controles.autoRotate = false;
      irA(o.lado);
    }
  }

  /* ---------- Vistas de cámara (dentro / fuera) ---------- */
  let destino = null;
  function irA(lado) {
    const r = camara.position.distanceTo(controles.target);
    // Por fuera: cámara casi a la altura del anillo. Por dentro: desde arriba, mirando la pared del fondo.
    const dir = lado === "fuera" ? new THREE.Vector3(0, 0.22, 1) : new THREE.Vector3(0, 0.75, 1);
    destino = dir.normalize().multiplyScalar(r).add(controles.target);
  }
  formulario.addEventListener("input", actualizar);
  formulario.addEventListener("change", actualizar);
  controles.addEventListener("start", () => { destino = null; controles.autoRotate = false; });

  document.getElementById("vista-reset")?.addEventListener("click", () => {
    camara.position.set(0, 17, 38); controles.autoRotate = true; irA(opciones().lado);
  });
  document.getElementById("vista-foto")?.addEventListener("click", () => {
    renderer.render(escena, camara);
    const a = document.createElement("a");
    a.download = "mi-anillo-casa-yes.png";
    a.href = renderer.domElement.toDataURL("image/png");
    a.click();
    if (typeof mostrarAviso === "function") mostrarAviso("Foto de tu diseño guardada");
  });

  /* ---------- Tamaño del visor ---------- */
  function ajustar() {
    const w = visor.clientWidth, h = visor.clientHeight;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
  }
  new ResizeObserver(ajustar).observe(visor);
  ajustar();

  /* ---------- Bucle de animación ---------- */
  function animar() {
    if (destino) {
      camara.position.lerp(destino, 0.08);
      if (camara.position.distanceTo(destino) < 0.05) destino = null;
    }
    controles.update();
    renderer.render(escena, camara);
    requestAnimationFrame(animar);
  }

  // Esperamos a que carguen las tipografías para que el grabado salga con la letra buena
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    actualizar();
    visor.classList.add("listo");                    // oculta el dibujo plano y muestra el 3D
    document.querySelector(".vista-previa")?.classList.add("con-3d");
    animar();
  });
}
