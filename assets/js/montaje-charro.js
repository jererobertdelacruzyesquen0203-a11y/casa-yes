/* =========================================================
   CASA YES · «Así nace un botón charro»
   Vista despiezada en 3D que se controla con el scroll:
   el botón se desmonta (las piezas se alejan de la placa) y
   se vuelve a montar paso a paso: placa → cordoncillo →
   granulado → bolas → bola central → tu inicial por detrás.

   - Solo se mueve cuando la persona hace scroll (nada automático).
   - Con «reducir movimiento» activado o sin WebGL se queda la
     versión fija: imagen + lista de pasos (funciona sin JavaScript).
   - three.js se carga solo al acercarse a la sección.
   ========================================================= */

const seccion = document.getElementById("montaje");
if (seccion) iniciar();

function iniciar() {
  const reducir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const prueba = document.createElement("canvas");
  const hayWebGL = !!(prueba.getContext("webgl2") || prueba.getContext("webgl"));
  if (reducir || !hayWebGL) return;

  seccion.classList.add("montaje--3d");
  const pasos = [...seccion.querySelectorAll(".montaje__pasos li")];
  const barra = seccion.querySelector(".montaje__barra span");
  // Momento del scroll (0 a 1) en el que empieza cada paso del texto
  const INICIO_PASO = [0, 0.26, 0.37, 0.5, 0.62, 0.75, 0.86];
  let pasoActual = -1;

  const ALTO_CABECERA = 68;
  function progreso() {
    const r = seccion.getBoundingClientRect();
    const recorrido = r.height - (innerHeight - ALTO_CABECERA);
    return Math.min(1, Math.max(0, (ALTO_CABECERA - r.top) / recorrido));
  }
  function actualizarTexto(t) {
    let i = 0;
    while (i + 1 < INICIO_PASO.length && t >= INICIO_PASO[i + 1]) i++;
    if (i !== pasoActual) {
      pasos.forEach((li, n) => (n === i ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current")));
      pasoActual = i;
    }
    if (barra) barra.style.transform = `scaleX(${t})`;
  }

  let dibujar3D = null;   // se rellena cuando three.js termina de cargar
  let pendiente = false;
  function pedirFotograma() {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => {
      pendiente = false;
      const t = progreso();
      actualizarTexto(t);
      if (dibujar3D) dibujar3D(t);
    });
  }
  addEventListener("scroll", pedirFotograma, { passive: true });
  addEventListener("resize", pedirFotograma);
  pedirFotograma();

  // Cargar three.js cuando la sección esté a menos de una pantalla
  const vigia = new IntersectionObserver((entradas) => {
    if (!entradas[0].isIntersecting) return;
    vigia.disconnect();
    cargar3D().then((fn) => { dibujar3D = fn; seccion.classList.add("montaje--listo"); pedirFotograma(); })
              .catch(() => seccion.classList.remove("montaje--3d"));
  }, { rootMargin: "100% 0px" });
  vigia.observe(seccion);
  return pedirFotograma;
}

async function cargar3D() {
  const THREE = await import("three");
  await document.fonts.ready;

  const visor = seccion.querySelector(".montaje__visor");
  const lienzo = visor.querySelector("canvas");
  const movil = innerWidth < 700;
  const CALIDAD = movil ? { esfera: 40, tubo: 6, paso: 6 } : { esfera: 64, tubo: 8, paso: 8 };

  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, movil ? 1.75 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setClearColor(0x000000, 0);

  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(estudio(THREE), 0.03).texture;
  const sol = new THREE.DirectionalLight(0xffffff, 1.4);
  sol.position.set(-14, 34, 18);
  escena.add(sol);

  // Plata pulida (bolas), hilo algo más apagado y fondo envejecido con relieve de filigrana
  const plata = new THREE.MeshPhysicalMaterial({ color: 0xE8EAED, metalness: 1, roughness: 0.13, clearcoat: 0.4, clearcoatRoughness: 0.08 });
  const hilo = new THREE.MeshPhysicalMaterial({ color: 0xDADDE1, metalness: 1, roughness: 0.22 });
  const fondo = new THREE.MeshPhysicalMaterial({ color: 0x7A7C80, metalness: 1, roughness: 0.5, bumpMap: texturaFiligrana(THREE), bumpScale: 1.4 });

  const pieza = new THREE.Group();
  escena.add(pieza);
  const partes = [];
  function parte(capa, objeto, x = 0, z = 0) {
    objeto.position.set(x, 0, z);
    pieza.add(objeto);
    partes.push({ capa, objeto, casa: objeto.position.clone() });
    return objeto;
  }

  /* ---- piezas (mismas medidas que la imagen del botón: herramientas/render-boton-charro.html) ---- */
  function cordoncillo(radio, altura, grosor) {
    const g = new THREE.Group();
    const vueltas = Math.round((2 * Math.PI * radio) / (grosor * 3.4));
    for (const fase of [0, Math.PI]) {
      const puntos = [];
      const n = vueltas * CALIDAD.paso;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2, giro = vueltas * a + fase;
        const r = radio + grosor * 0.85 * Math.cos(giro);
        puntos.push(new THREE.Vector3(r * Math.cos(a), altura + grosor * 0.85 * Math.sin(giro), r * Math.sin(a)));
      }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos, true), n, grosor, CALIDAD.tubo, true), hilo));
    }
    return g;
  }
  function bola(radio, abertura = 68) {
    const t = THREE.MathUtils.degToRad(abertura), r = radio / Math.sin(t);
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, CALIDAD.esfera, CALIDAD.esfera / 2, 0, Math.PI * 2, 0, t), plata);
    m.position.y = 0.35 - r * Math.cos(t);
    const g = new THREE.Group(); g.add(m);
    return g;
  }
  function granito(radio) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(radio, 20, 10), plata);
    m.position.y = 0.35 + radio * 0.55;
    const g = new THREE.Group(); g.add(m);
    return g;
  }
  const enCirculo = (n, radio, desfase, fn) => {
    for (let i = 0; i < n; i++) { const a = desfase + (i / n) * Math.PI * 2; fn(radio * Math.cos(a), radio * Math.sin(a)); }
  };

  const R_EXT = 11.2, N_EXT = 12, R_BOLA = 2.25;

  // 1 · La placa (con tu inicial grabada por detrás y la anilla para coserlo)
  const placa = new THREE.Group();
  placa.add(new THREE.Mesh(new THREE.CylinderGeometry(10.4, 10.4, 0.7, 96), fondo));
  enCirculo(N_EXT, R_EXT, 0, (x, z) => {
    const lobulo = new THREE.Mesh(new THREE.CylinderGeometry(R_BOLA + 0.45, R_BOLA + 0.45, 0.7, 48), fondo);
    lobulo.position.set(x, 0, z); placa.add(lobulo);
  });
  const reverso = new THREE.Mesh(new THREE.CircleGeometry(9.6, 96), texturaInicial(THREE, plata, "J"));
  reverso.rotation.set(Math.PI / 2, 0, Math.PI);   // la letra queda derecha tras darse la vuelta
  reverso.position.y = -0.36; placa.add(reverso);
  const anilla = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.28, 16, 48), hilo);
  anilla.position.set(0, -1.2, -8.2); placa.add(anilla);   // arriba, fuera del grabado
  parte("placa", placa);

  // 2 · Cordoncillos (círculos grandes y los aros de cada bola)
  parte("cordoncillo", cordoncillo(7.55, 0.55, 0.2));
  parte("cordoncillo", cordoncillo(3.95, 0.55, 0.19));
  parte("cordoncillo", cordoncillo(2.55, 0.55, 0.17));
  enCirculo(N_EXT, R_EXT, 0, (x, z) => parte("cordoncillo", cordoncillo(R_BOLA + 0.02, 0.5, 0.17), x, z));
  enCirculo(8, 5.75, Math.PI / 8, (x, z) => parte("cordoncillo", cordoncillo(1.32, 0.45, 0.14), x, z));

  // 3 · Granulado (bolitas pequeñas)
  enCirculo(N_EXT, 8.35, Math.PI / N_EXT, (x, z) => parte("granulado", granito(0.5), x, z));
  enCirculo(8, 5.9, 0, (x, z) => parte("granulado", granito(0.42), x, z));
  enCirculo(14, 3.35, 0, (x, z) => parte("granulado", granito(0.3), x, z));

  // 4 · Bolas (8 medianas y 12 grandes)
  enCirculo(8, 5.75, Math.PI / 8, (x, z) => parte("bolas", bola(1.3), x, z));
  enCirculo(N_EXT, R_EXT, 0, (x, z) => parte("bolas", bola(R_BOLA), x, z));

  // 5 · Bola central con su remate
  const central = bola(2.45, 75);
  const remate = granito(0.5); remate.position.y = (2.45 / Math.sin(1.309)) * (1 - Math.cos(1.309)) - 0.45;
  central.add(remate);
  parte("central", central);

  // Sombra suave bajo la pieza
  const sombra = document.createElement("canvas"); sombra.width = sombra.height = 128;
  const cs = sombra.getContext("2d"), grad = cs.createRadialGradient(64, 64, 24, 64, 64, 64);
  grad.addColorStop(0, "rgba(60,50,40,.28)"); grad.addColorStop(1, "rgba(60,50,40,0)");
  cs.fillStyle = grad; cs.fillRect(0, 0, 128, 128);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sombra), transparent: true, depthWrite: false }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -2.2; escena.add(suelo);

  /* ---- hacia dónde sale volando cada pieza (siempre igual: azar con semilla) ---- */
  let semilla = 20261222;
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646;
  const DISTANCIA = { cordoncillo: 15, granulado: 21, bolas: 17, central: 13 };
  for (const p of partes) {
    p.retraso = azar();
    if (p.capa === "placa") {
      p.fuera = new THREE.Vector3(0, -2.5, 0); p.eje = new THREE.Vector3(1, 0, 0.3).normalize(); p.giro = 0.45;
      continue;
    }
    const dir = p.casa.lengthSq() < 0.01 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(p.casa.x, 0, p.casa.z).normalize();
    dir.x += (azar() - 0.5) * 0.9; dir.z += (azar() - 0.5) * 0.9; dir.y = 0.5 + azar() * 1.2;
    p.fuera = dir.normalize().multiplyScalar(DISTANCIA[p.capa] + azar() * 12);
    p.eje = new THREE.Vector3(azar() - 0.5, azar() - 0.5, azar() - 0.5).normalize();
    p.giro = (azar() * 2 - 1) * Math.PI * 1.4;
  }

  /* ---- línea de tiempo (0 = arriba de la sección, 1 = abajo) ---- */
  const VENTANA = { placa: [0.27, 0.36], cordoncillo: [0.38, 0.5], granulado: [0.51, 0.62], bolas: [0.63, 0.75], central: [0.76, 0.85] };
  const suave = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  function separacion(p, t) {
    const salida = 0.07 + p.retraso * 0.07;            // las piezas se sueltan una detrás de otra
    if (t < salida) return 0;
    const [a, b] = VENTANA[p.capa];
    if (t < a) return suave((t - salida) / 0.11);
    const inicio = a + p.retraso * (b - a) * 0.45;    // y vuelven en cascada
    return 1 - suave((t - inicio) / ((b - a) * 0.55));
  }

  const camara = new THREE.PerspectiveCamera(26, 1, 1, 500);
  const ELEVACION = THREE.MathUtils.degToRad(52);
  let distanciaBase = 70;
  function ajustar() {
    const w = visor.clientWidth, h = visor.clientHeight;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
    const mitad = THREE.MathUtils.degToRad(camara.fov / 2);
    distanciaBase = (15 / Math.tan(mitad)) / Math.min(1, camara.aspect);
  }
  ajustar();
  new ResizeObserver(() => { ajustar(); dibujar(ultimoT); }).observe(visor);

  const q = new THREE.Quaternion();
  let ultimoT = 0;
  function dibujar(t) {
    ultimoT = t;
    let total = 0;
    for (const p of partes) {
      const s = separacion(p, t);
      total += s;
      p.objeto.position.copy(p.casa).addScaledVector(p.fuera, s);
      p.objeto.quaternion.copy(q.setFromAxisAngle(p.eje, p.giro * s));
    }
    const abierto = total / partes.length;            // 0 montado … 1 todo separado
    pieza.rotation.y = 0.3 + t * Math.PI * 1.1;
    pieza.rotation.x = -suave((t - 0.87) / 0.1) * Math.PI;   // al final se da la vuelta: tu inicial
    const d = distanciaBase * (1 + 0.85 * abierto);
    camara.position.set(0, Math.sin(ELEVACION) * d, Math.cos(ELEVACION) * d);
    camara.lookAt(0, 1 + 4 * abierto, 0);
    renderer.render(escena, camara);
  }
  return dibujar;
}

/* Estudio de fotografía para los reflejos de la plata (claro arriba, franja oscura, ventanas de luz) */
function estudio(THREE) {
  const e = new THREE.Scene();
  const cupula = new THREE.SphereGeometry(50, 48, 24);
  const colores = [], c = new THREE.Color(), pos = cupula.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const h = pos.getY(i) / 50;
    const v = h < -0.5 ? 0.95 : h < 0.08 ? 0.95 - ((h + 0.5) / 0.58) * 0.89 : h < 0.4 ? 0.06 : h < 0.65 ? 0.06 + ((h - 0.4) / 0.25) * 0.3 : 0.36;
    c.setRGB(v, v * 0.99, v * 0.97); colores.push(c.r, c.g, c.b);
  }
  cupula.setAttribute("color", new THREE.Float32BufferAttribute(colores, 3));
  e.add(new THREE.Mesh(cupula, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const ventana = (an, al, x, y, z, f) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(an, al), new THREE.MeshBasicMaterial({ color: new THREE.Color(f, f, f), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m);
  };
  ventana(40, 26, -26, 30, 16, 5);
  ventana(10, 40, 32, 14, -8, 3.5);
  ventana(30, 7, 4, 9, 40, 2.2);
  ventana(14, 14, 6, 46, -6, 3);
  return e;
}

/* Relieve de filigrana para el fondo: espirales de hilo dibujadas en un lienzo */
function texturaFiligrana(THREE) {
  const l = document.createElement("canvas"); l.width = l.height = 512;
  const c = l.getContext("2d");
  c.fillStyle = "#555"; c.fillRect(0, 0, 512, 512);
  c.strokeStyle = "#E0E0E0"; c.lineWidth = 2.4; c.lineCap = "round";
  const paso = 22;
  for (let y = 0; y < 512 + paso; y += paso) {
    for (let x = 0; x < 512 + paso; x += paso) {
      const sentido = ((x / paso + y / paso) % 2) ? 1 : -1;
      c.beginPath();
      for (let a = 0; a < Math.PI * 5; a += 0.18) {
        const r = 1 + a * 0.85;
        c.lineTo(x + ((y / paso) % 2) * paso / 2 + r * Math.cos(a * sentido), y + r * Math.sin(a * sentido));
      }
      c.stroke();
    }
  }
  const t = new THREE.CanvasTexture(l);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4);
  return t;
}

/* Reverso de la placa con la inicial grabada (color + relieve del mismo dibujo) */
function texturaInicial(THREE, base, letra) {
  const l = document.createElement("canvas"); l.width = l.height = 1024;
  const c = l.getContext("2d");
  c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, 1024, 1024);
  c.strokeStyle = "#8A8A8A"; c.lineWidth = 10;
  c.beginPath(); c.arc(512, 512, 330, 0, Math.PI * 2); c.stroke();
  c.fillStyle = "#6A6A6A";
  c.font = '700 440px "Cormorant Garamond", Georgia, serif';
  c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(letra, 512, 540);
  const t = new THREE.CanvasTexture(l);
  t.colorSpace = THREE.SRGBColorSpace;
  const m = base.clone();
  m.map = t; m.bumpMap = t; m.bumpScale = -2; m.roughness = 0.2;
  return m;
}
