
const lienzo = document.getElementById("lienzo");
const ctx = lienzo.getContext("2d");

let dibujando = false;
let ultimoX = 0;
let ultimoY = 0;
// HERRAMIENTAS DE DIBUJO
let grosorLapiz = 1;
let colorLapiz = "#292824";

let gomaActiva = false;

document.querySelectorAll(".grosor").forEach(boton => {
    boton.addEventListener("click", () => {
        grosorLapiz = Number(boton.dataset.grosor);

        document.querySelectorAll(".grosor").forEach(b => {
            b.classList.remove("activo");
        });

        boton.classList.add("activo");
    });
});

document.querySelectorAll(".color").forEach(boton => {
    boton.addEventListener("click", () => {
        colorLapiz = boton.dataset.color;
        gomaActiva = false;
        document.getElementById("goma").classList.remove("activo");

        document.querySelectorAll(".color").forEach(b => {
            b.classList.remove("activo");
        });

        boton.classList.add("activo");
    });
});
// GOMA
document.getElementById("goma").addEventListener("click", (e) => {
    gomaActiva = !gomaActiva;
    e.currentTarget.classList.toggle("activo", gomaActiva);
});
// TIEMPO
const DURACION = 8 * 60 * 1000;
const INICIO = 16 * 60;
let comienzo = null;
let terminado = false;

// ENERGÍA
const ENERGIA_INICIAL = 50;
let energia = ENERGIA_INICIAL;
let tiempoDibujando = 0;
let ultimoFrame = null;

// OBLIGACIONES
let obligacionesAtendidas = 0;
let bloqueadoHasta = 0;
let proximaNotificacion = 20000;
let notificacionActiva = false;
let estadoHasta = 0;
let ignoradasSeguidas = 0;

// TAREAS Y COSTOS
const tareas = [
    {
        texto: "Tu jefe: Necesito que revises este informe para mañana.",
        energia: 3,
        bloqueo: 4
    },
    {
        texto: "Nuevo correo laboral: Hay algunos cambios que tenés que hacer.",
        energia: 2,
        bloqueo: 2
    },
    {
        texto: "Mensaje del trabajo: ¿Podés conectarte un momento?",
        energia: 2,
        bloqueo: 2
    },
    {
        texto: "Hay ropa acumulada para lavar.",
        energia: 1,
        bloqueo: 1
    },
    {
        texto: "Tenés que preparar la cena.",
        energia: 2,
        bloqueo: 3
    },
    {
        texto: "Hay que hacer las compras.",
        energia: 4,
        bloqueo: 5
    },
    {
        texto: "Hay un trámite pendiente.",
        energia: 3,
        bloqueo: 4
    },
    {
        texto: "Tenés que pagar una factura.",
        energia: 1,
        bloqueo: 1
    },
    {
        texto: "Mamá te llamó (3 llamadas perdidas).",
        energia: 1,
        bloqueo: 1
    },
    {
        texto: "Tenés que responder un mensaje pendiente.",
        energia: 1,
        bloqueo: 1
    },
    {
        texto: "Tenés que ayudar a tu hijo con la tarea.",
        energia: 2,
        bloqueo: 3
    },
    {
        texto: "Mañana hay reunión de padres en la escuela.",
        energia: 2,
        bloqueo: 2
    },
    {
        texto: "Tu hija necesita materiales para una actividad escolar.",
        energia: 2,
        bloqueo: 2
    },
    {
        texto: "Hay que preparar las mochilas para mañana.",
        energia: 2,
        bloqueo: 2
    },
    {
        texto: "Tenés que llevar a los chicos a una actividad.",
        energia: 3,
        bloqueo: 4
    }
];

// AJUSTAR LIENZO
function ajustarLienzo() {
    const rect = lienzo.getBoundingClientRect();

    lienzo.width = rect.width * window.devicePixelRatio;
    lienzo.height = rect.height * window.devicePixelRatio;

    ctx.setTransform(
        window.devicePixelRatio, 0,
        0, window.devicePixelRatio,
        0, 0
    );

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
}

// POSICIÓN DEL MOUSE
function posicionMouse(evento) {
    const rect = lienzo.getBoundingClientRect();

    return {
        x: evento.clientX - rect.left,
        y: evento.clientY - rect.top
    };
}

// INICIAR SIMULACIÓN
function iniciarSimulacion() {
    if (comienzo !== null) return;

    comienzo = performance.now();
    ultimoFrame = comienzo;

    requestAnimationFrame(actualizar);
}

// COMENZAR DIBUJO
lienzo.addEventListener("pointerdown", (evento) => {
        if (terminado || notificacionActiva || performance.now() < bloqueadoHasta) return;
    iniciarSimulacion();

    dibujando = true;

    const p = posicionMouse(evento);
    ultimoX = p.x;
    ultimoY = p.y;

    lienzo.setPointerCapture(evento.pointerId);
});

// DIBUJAR
// DIBUJAR
lienzo.addEventListener("pointermove", (evento) => {
    if (!dibujando || terminado || notificacionActiva) return;
    if (performance.now() < bloqueadoHasta) return;

    const p = posicionMouse(evento);

    const grosores = {
        1: 1,
        2: 3,
        3: 6
    };

    ctx.beginPath();
    ctx.moveTo(ultimoX, ultimoY);
    ctx.lineTo(p.x, p.y);

    if (gomaActiva) {
        ctx.globalCompositeOperation = "destination-out";
        ctx.lineWidth = grosores[grosorLapiz] * 8;
    } else {
        ctx.globalCompositeOperation = "source-over";
        ctx.lineWidth = grosores[grosorLapiz];
        ctx.strokeStyle = colorLapiz;
    }

    ctx.globalAlpha = 1;
    ctx.stroke();

    ctx.globalCompositeOperation = "source-over";

    ultimoX = p.x;
    ultimoY = p.y;
});


// DETENER DIBUJO
lienzo.addEventListener("pointerup", () => {
    dibujando = false;
});
lienzo.addEventListener("pointercancel", () => {
    dibujando = false;
});

// CREAR ESTILOS DE NOTIFICACIONES
const estilos = document.createElement("style");

estilos.textContent = `
.dibujo {
    position: relative;
}
    .notificaciones {
    position: absolute;
    inset: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
}

.notificaciones.activa {
    pointer-events: auto;
    background: rgba(41, 40, 36, 0.55);
}

.notificaciones.activa .notificacion {
    position: relative;
    top: auto;
    right: auto;
    transform: none;
    width: min(560px, calc(100% - 48px));
    padding: 35px;
}

.notificaciones.activa .notificacion-cabecera {
    font-size: 13px;
    margin-bottom: 22px;
}

.notificaciones.activa .notificacion-texto {
    font-size: 20px;
    line-height: 1.6;
    margin-bottom: 30px;
}

.notificaciones.activa .notificacion-botones {
    gap: 15px;
}

.notificaciones.activa .notificacion-botones button {
    padding: 17px;
    font-size: 13px;
}

.notificacion {
    position: absolute;
    top: 65px;
    right: 20px;
    z-index: 10;
    width: min(340px, calc(100% - 40px));
    padding: 20px;
    background: #292824;
    color: #f3eee3;
    font-family: 'IBM Plex Mono', monospace;
    box-shadow: 5px 5px 0 rgba(0,0,0,0.18);
}

.notificacion-cabecera {
    font-size: 10px;
    letter-spacing: 1px;
    opacity: 0.65;
    margin-bottom: 14px;
}

.notificacion-texto {
    font-size: 13px;
    line-height: 1.6;
    margin-bottom: 20px;
}

.notificacion-botones {
    display: flex;
    gap: 8px;
}

.notificacion-botones button {
    flex: 1;
    padding: 11px 5px;
    border: 1px solid #f3eee3;
    background: transparent;
    color: #f3eee3;
    font-family: inherit;
    font-size: 10px;
    cursor: pointer;
}

.notificacion-botones button:hover {
    background: #f3eee3;
    color: #292824;
}

.estado-obligacion {
    position: absolute;
    bottom: 18px;
    left: 18px;
    z-index: 5;
    padding: 16px 22px;
    background: #292824;
    color: #f3eee3;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 15px;
    display: none;
}
`;

document.head.appendChild(estilos);

// CONTENEDOR DE NOTIFICACIONES
const contenedorNotificaciones = document.createElement("div");
contenedorNotificaciones.className = "notificaciones";
document.querySelector(".dibujo").appendChild(contenedorNotificaciones);

// INDICADOR DE ESTADO
const estado = document.createElement("div");
estado.className = "estado-obligacion";
document.querySelector(".dibujo").appendChild(estado);

// MOSTRAR NOTIFICACIÓN
function mostrarNotificacion() {
    if (terminado || notificacionActiva) return;

    const tarea = tareas[Math.floor(Math.random() * tareas.length)];

    notificacionActiva = true;

    const tarjeta = document.createElement("div");
    tarjeta.className = "notificacion";
contenedorNotificaciones.classList.add("activa");

    tarjeta.innerHTML = `
        <div class="notificacion-cabecera">
            NUEVA OBLIGACIÓN
        </div>

        <div class="notificacion-texto">
            ${tarea.texto}
        </div>

        <div class="notificacion-botones">
            <button class="atender">ATENDER</button>
            <button class="ignorar">IGNORAR</button>
        </div>
    `;

    contenedorNotificaciones.appendChild(tarjeta);
    if (ignoradasSeguidas >= 1) {
        const botonIgnorar = tarjeta.querySelector(".ignorar");
        botonIgnorar.disabled = true;
        botonIgnorar.style.opacity = "0.3";
        botonIgnorar.style.pointerEvents = "none";
    }
    tarjeta.querySelector(".atender").addEventListener("click", () => {
        atenderObligacion(tarea, tarjeta);
    });

    tarjeta.querySelector(".ignorar").addEventListener("click", () => {
        ignorarObligacion(tarjeta);
    });
}

// ATENDER OBLIGACIÓN
function atenderObligacion(tarea, tarjeta) {
    if (terminado) return;
ignoradasSeguidas = 0;
    energia = Math.max(0, energia - tarea.energia);
    obligacionesAtendidas++;

    // // BLOQUEO FIJO DE 10 SEGUNDOS PARA TODAS LAS OBLIGACIONES
    const duracionBloqueo = 10;

    bloqueadoHasta = performance.now() + duracionBloqueo * 1000;
    dibujando = false;

    tarjeta.remove();
    contenedorNotificaciones.classList.remove("activa");
    notificacionActiva = false;

    estado.textContent =
        `OBLIGACIÓN ATENDIDA · ${duracionBloqueo} SEGUNDOS`;

    estado.style.display = "block";
    estadoHasta = bloqueadoHasta;

    actualizarDatos();
    programarNotificacion();
}

// IGNORAR OBLIGACIÓN
function ignorarObligacion(tarjeta) {
    if (terminado) return;
 ignoradasSeguidas++;
    
    tarjeta.remove();
    contenedorNotificaciones.classList.remove("activa");
    notificacionActiva = false;

    energia = Math.max(0, energia - 0.5);

    borrarParteDelDibujo();

    estado.textContent = "OBLIGACIÓN IGNORADA";
    estado.style.display = "block";
    estadoHasta = performance.now() + 2500;

    actualizarDatos();
    programarNotificacion();
}

// BORRAR PARTE DEL DIBUJO
function borrarParteDelDibujo() {
    const ancho = lienzo.clientWidth;
    const alto = lienzo.clientHeight;

    ctx.save();
    ctx.globalCompositeOperation = "destination-out";

    for (let i = 0; i < 2; i++) {
        const x = Math.random() * ancho;
        const y = Math.random() * alto;

        const radioX = ancho * (0.10 + Math.random() * 0.08);
        const radioY = alto * (0.08 + Math.random() * 0.08);

        ctx.beginPath();
        ctx.ellipse(
            x, y,
            radioX,
            radioY,
            Math.random() * Math.PI,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }

    ctx.restore();
}

// PROGRAMAR SIGUIENTE NOTIFICACIÓN
function programarNotificacion() {
    const intervalo = 20000;

    proximaNotificacion =
        performance.now() - comienzo + intervalo;
}

// ACTUALIZAR DATOS VISIBLES
function actualizarDatos() {
    document.getElementById("energia").textContent =
        Math.round(energia) + " %";

    document.querySelector(".nivel-energia").style.width =
        energia + "%";

    const contadores = document.querySelectorAll("footer strong");

    contadores[1].textContent = obligacionesAtendidas;
}

// ACTUALIZAR RELOJ, ENERGÍA Y SIMULACIÓN
function actualizar(ahora) {
    if (terminado) return;

    const delta = (ahora - ultimoFrame) / 1000;
    ultimoFrame = ahora;

    const transcurrido = ahora - comienzo;
    const progreso = Math.min(transcurrido / DURACION, 1);

    // RELOJ
    const minutos = Math.floor(progreso * 480);
    const horaTotal = INICIO + minutos;

    const hora = Math.floor(horaTotal / 60) % 24;
    const minuto = horaTotal % 60;

    document.getElementById("reloj").textContent =
        String(hora).padStart(2, "0") + ":" +
        String(minuto).padStart(2, "0");

    // ENERGÍA
    energia -= 0.035 * delta;

    if (dibujando && ahora >= bloqueadoHasta) {
        tiempoDibujando += delta;
        energia -= 0.025 * delta;
    }

    energia = Math.max(0, energia);

    actualizarDatos();

    // TIEMPO DE CREACIÓN
    const minutosDibujo = Math.floor(tiempoDibujando / 60);
    const segundosDibujo = Math.floor(tiempoDibujando % 60);

    document.querySelector("footer strong").textContent =
        String(minutosDibujo).padStart(2, "0") + ":" +
        String(segundosDibujo).padStart(2, "0");

    // NOTIFICACIONES
    if (
        !notificacionActiva &&
        transcurrido >= proximaNotificacion
    ) {
        mostrarNotificacion();
    }

    // ESTADO DE OBLIGACIÓN
    if (ahora >= estadoHasta && estado.style.display === "block") {
        estado.style.display = "none";
    }

    if (ahora < bloqueadoHasta) {
        const restantes = Math.ceil((bloqueadoHasta - ahora) / 1000);
        estado.textContent = `DIBUJO BLOQUEADO · ${restantes} SEGUNDOS`;
        estado.style.display = "block";
    }


   // FINAL
if (progreso >= 1 || energia <= 0) {
    terminado = true;
    dibujando = false;

    document.getElementById("reloj").textContent = "00:00";

    contenedorNotificaciones.innerHTML = "";
    estado.style.display = "none";

    const minutosDibujo = Math.floor(tiempoDibujando / 60);
    const segundosDibujo = Math.floor(tiempoDibujando % 60);

    const mensajeFinal = document.createElement("div");
    mensajeFinal.className = "notificacion";

    mensajeFinal.style.width = "min(360px, calc(100% - 40px))";
    mensajeFinal.style.top = "50%";
    mensajeFinal.style.right = "50%";
    mensajeFinal.style.transform = "translate(50%, -50%)";
    mensajeFinal.style.padding = "25px";

    mensajeFinal.innerHTML = `
        <div class="notificacion-cabecera">
            FIN DE LA SIMULACIÓN · 00:00
        </div>

        <div style="font-size: 20px; line-height: 1.4; margin-bottom: 25px;">
            Terminó tu tiempo libre.
        </div>

        <div style="font-size: 11px; line-height: 2.4;">
            TIEMPO DE CREACIÓN:
            <strong>${String(minutosDibujo).padStart(2, "0")}:${String(segundosDibujo).padStart(2, "0")}</strong>
            <br>

            OBLIGACIONES ATENDIDAS:
            <strong>${obligacionesAtendidas}</strong>
            
            
            <br>

            ENERGÍA RESTANTE:
            <strong>${Math.round(energia)} %</strong>
        </div>

        <button id="reiniciar" style="
            width: 100%;
            margin-top: 25px;
            padding: 13px;
            background: #f3eee3;
            color: #292824;
            border: none;
            font-family: inherit;
            font-size: 11px;
            cursor: pointer;
        ">
            VOLVER A EMPEZAR
        </button>
    `;

    contenedorNotificaciones.appendChild(mensajeFinal);

    document.getElementById("reiniciar").addEventListener("click", () => {
        location.reload();
    });

        return;
}

requestAnimationFrame(actualizar);
}

// PREPARAR
ajustarLienzo();
actualizarDatos();
window.addEventListener("resize", ajustarLienzo);
