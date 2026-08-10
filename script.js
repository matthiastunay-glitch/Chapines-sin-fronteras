/* ================================================================
   CHAPINES SIN FRONTERAS - script.js (versión GitHub Pages / estática)
   ================================================================ */

// ============ DATOS POR DEFECTO ============
const DEFAULT_NECESIDADES = [
    {
        id: 1,
        titulo: "Apoyo a las comunidades afectadas del país de Venezuela",
        ubicacion: " 📍 Venezuela, Venezuela",
        descripcion: "Apoyar a las comunidades afectadas por el terremoto en Venezuela.",
        imagen: "https://s.yimg.com/ny/api/res/1.2/bbCHjIY7bTkQ5QF4C1F.7w--/YXBwaWQ9aGlnaGxhbmRlcjt3PTk2MDtoPTYzNg--/https://media.zenfs.com/en/the_weather_network_616/d439e2e0c159abdd012c1fff32bc0fb9",
        meta: 2000,
        porcentaje: 50
    }
];

const DEFAULT_CONFIG = {
    // Pon aquí tu número real: código de país + número, SIN + y SIN espacios
    whatsappNumero: "+50249288268",
    whatsappMensaje: "Hola, quiero saber más sobre Chapines Sin Fronteras",
    // Estilo del párrafo de bienvenida en la sección Inicio
    heroFontSize: 18,       // en px
    heroColor: "#1c1c1c"    // hex
};

// ============ ALMACENAMIENTO (localStorage) ============
function cargarNecesidades() {
    const data = localStorage.getItem('csf_necesidades');
    return data ? JSON.parse(data) : DEFAULT_NECESIDADES;
}

function guardarNecesidades(lista) {
    localStorage.setItem('csf_necesidades', JSON.stringify(lista));
}

function cargarConfig() {
    const data = localStorage.getItem('csf_config');
    // merge con DEFAULT_CONFIG para que si agregamos campos nuevos (como heroFontSize)
    // los sitios que ya tenían datos guardados no se rompan
    return data ? { ...DEFAULT_CONFIG, ...JSON.parse(data) } : { ...DEFAULT_CONFIG };
}

function guardarConfig(config) {
    localStorage.setItem('csf_config', JSON.stringify(config));
}

// ============ RENDER DE NECESIDADES ============
function renderNecesidades() {
    const contenedor = document.getElementById('necesidades-container');
    if (!contenedor) return;
    const lista = cargarNecesidades();

    contenedor.innerHTML = lista.map(n => `
        <div class="card-necesidad" data-id="${n.id}">
            <div class="img-container">
                <img src="${escapeHTML(n.imagen)}" alt="${escapeHTML(n.titulo)}">
            </div>
            <div class="card-body">
                <h3>${escapeHTML(n.titulo)}</h3>
                <p>📍 ${escapeHTML(n.ubicacion)}</p>
                <p>${escapeHTML(n.descripcion)}</p>
                <div style="display: flex; justify-content: space-between; font-weight: bold; margin-top: 15px;">
                    <span>${n.porcentaje}% recaudado</span>
                    <span>Meta: Q.${n.meta}</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" data-target="${n.porcentaje}" style="width:0%;"></div>
                </div>
            </div>
        </div>
    `).join('');

    const seccion = document.getElementById('necesidades');
    if (seccion && seccion.classList.contains('activa')) {
        animarBarrasProgreso();
    }
}

// Escapa HTML para que texto guardado no se interprete como código
// en la página (protección básica tipo XSS del lado del cliente).
function escapeHTML(texto) {
    const div = document.createElement('div');
    div.textContent = texto ?? '';
    return div.innerHTML;
}

// ============ ANIMACIÓN DE BARRAS DE PROGRESO ============
function animarBarrasProgreso() {
    const barras = document.querySelectorAll('#necesidades .progress-fill');
    barras.forEach(barra => {
        const objetivo = barra.getAttribute('data-target') || 0;
        barra.style.width = '0%';
        void barra.offsetWidth; // forzar reflow para que siempre anime
        requestAnimationFrame(() => {
            barra.style.width = objetivo + '%';
        });
    });
}

// ============ ESTILO DEL TEXTO DE BIENVENIDA ============
function aplicarEstiloHero() {
    const config = cargarConfig();
    const texto = document.getElementById('texto-hero');
    if (!texto) return;
    texto.style.fontSize = config.heroFontSize + 'px';
    texto.style.color = config.heroColor;
}

function guardarEstiloHero() {
    const tamano = Number(document.getElementById('input-hero-tamano').value) || DEFAULT_CONFIG.heroFontSize;
    const color = document.getElementById('input-hero-color').value || DEFAULT_CONFIG.heroColor;
    const config = cargarConfig();
    config.heroFontSize = Math.min(60, Math.max(10, tamano));
    config.heroColor = color;
    guardarConfig(config);
    aplicarEstiloHero();
    alert('Estilo del texto actualizado ✔');
}

// ============ NAVEGACIÓN ============
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');
    if (sidebar && overlay) {
        sidebar.classList.toggle('abierto');
        overlay.classList.toggle('activo');
    }
}

function mostrarSeccion(idSeccion) {
    document.querySelectorAll('.seccion').forEach(sec => sec.classList.remove('activa'));
    const seccionAparecer = document.getElementById(idSeccion);
    if (seccionAparecer) seccionAparecer.classList.add('activa');

    if (idSeccion === 'necesidades') {
        animarBarrasProgreso();
    }

    const sidebar = document.getElementById('sidebar');
    if (sidebar && sidebar.classList.contains('abierto')) {
        toggleSidebar();
    }
}

function navegarA(idSeccion) {
    mostrarSeccion(idSeccion);
}

// ============ BOTÓN FLOTANTE DE WHATSAPP ============
function renderBotonWhatsapp() {
    const config = cargarConfig();
    const boton = document.getElementById('btn-whatsapp');
    if (!boton) return;
    const texto = encodeURIComponent(config.whatsappMensaje);
    boton.href = `https://wa.me/${config.whatsappNumero}?text=${texto}`;
}

/* ================================================================
   PANEL DE ADMINISTRADOR

   OJO BRO - LEE ESTO:
   Este es un sitio 100% estático (GitHub Pages no corre servidor),
   así que NO existe forma de tener un login realmente inviolable.
   Cualquiera que abra el "Inspeccionar" (F12) puede ver este código.

   Lo que sí hacemos: guardamos un HASH (SHA-256) de la contraseña en
   vez de la contraseña en texto plano. Detiene a curiosos casuales,
   NO a alguien que sepa editar el localStorage a mano. Si algún día
   necesitas seguridad real (donaciones de dinero reales, etc.) hay
   que migrar a un backend con autenticación en servidor.
   ================================================================ */

const ADMIN_HASH_KEY = 'csf_admin_hash';
// Hash SHA-256 de la contraseña por defecto: "chapines123"
const HASH_POR_DEFECTO = "2ac3bb127fe97d1754585f82934c23e07fbd068dde70586ff40f8c49ce2fd380";

async function sha256(texto) {
    const buffer = new TextEncoder().encode(texto);
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(hashBuffer))
        .map(b => b.toString(16).padStart(2, '0')).join('');
}

function obtenerHashGuardado() {
    return localStorage.getItem(ADMIN_HASH_KEY) || HASH_POR_DEFECTO;
}

let sesionAdmin = false;

function abrirLoginAdmin() {
    document.getElementById('modal-login').classList.add('activo');
    document.getElementById('input-password').value = '';
    document.getElementById('login-error').style.display = 'none';
    setTimeout(() => document.getElementById('input-password').focus(), 100);
}

function cerrarLoginAdmin() {
    document.getElementById('modal-login').classList.remove('activo');
}

async function verificarLogin() {
    const intento = document.getElementById('input-password').value;
    const hashIntento = await sha256(intento);
    if (hashIntento === obtenerHashGuardado()) {
        sesionAdmin = true;
        cerrarLoginAdmin();
        abrirPanelAdmin();
    } else {
        document.getElementById('login-error').style.display = 'block';
    }
}

function abrirPanelAdmin() {
    if (!sesionAdmin) {
        abrirLoginAdmin();
        return;
    }
    renderPanelAdmin();
    document.getElementById('modal-admin').classList.add('activo');
}

function cerrarPanelAdmin() {
    document.getElementById('modal-admin').classList.remove('activo');
}

function renderPanelAdmin() {
    const lista = cargarNecesidades();
    const config = cargarConfig();
    const cont = document.getElementById('admin-lista-necesidades');

    cont.innerHTML = lista.map(n => `
        <div class="admin-item">
            <strong>${n.titulo}</strong>
            <div class="admin-item-fields">
                <label>Título <input type="text" data-campo="titulo" data-id="${n.id}" value="${n.titulo}"></label>
                <label>Ubicación <input type="text" data-campo="ubicacion" data-id="${n.id}" value="${n.ubicacion}"></label>
                <label>Descripción <textarea data-campo="descripcion" data-id="${n.id}">${n.descripcion}</textarea></label>
                <label>Imagen (URL) <input type="text" data-campo="imagen" data-id="${n.id}" value="${n.imagen}"></label>
                <label>...o sube una imagen <input type="file" accept="image/*" data-campo="imagen-file" data-id="${n.id}"></label>
                <label>Meta (Q) <input type="number" data-campo="meta" data-id="${n.id}" value="${n.meta}"></label>
                <label>Porcentaje recaudado <input type="number" min="0" max="100" data-campo="porcentaje" data-id="${n.id}" value="${n.porcentaje}"></label>
            </div>
            <div class="admin-item-botones">
                <button onclick="guardarEdicionNecesidad(${n.id})">💾 Guardar</button>
                <button onclick="eliminarNecesidad(${n.id})" class="btn-peligro">🗑 Eliminar</button>
            </div>
        </div>
    `).join('');

    document.getElementById('input-whatsapp-numero').value = config.whatsappNumero;
    document.getElementById('input-whatsapp-mensaje').value = config.whatsappMensaje;
    document.getElementById('input-hero-tamano').value = config.heroFontSize;
    document.getElementById('input-hero-color').value = config.heroColor;
}

function guardarEdicionNecesidad(id) {
    const lista = cargarNecesidades();
    const item = lista.find(n => n.id === id);
    if (!item) return;

    const campos = document.querySelectorAll(`[data-id="${id}"]`);
    let pendienteImagen = false;

    campos.forEach(campo => {
        const nombreCampo = campo.getAttribute('data-campo');
        if (nombreCampo === 'imagen-file') {
            const archivo = campo.files[0];
            if (archivo) {
                pendienteImagen = true;
                const lector = new FileReader();
                lector.onload = e => {
                    item.imagen = e.target.result;
                    guardarNecesidades(lista);
                    renderNecesidades();
                    renderPanelAdmin();
                };
                lector.readAsDataURL(archivo);
            }
        } else if (nombreCampo === 'meta' || nombreCampo === 'porcentaje') {
            item[nombreCampo] = Number(campo.value);
        } else if (nombreCampo) {
            item[nombreCampo] = campo.value;
        }
    });

    guardarNecesidades(lista);
    renderNecesidades();
    if (!pendienteImagen) {
        alert('Guardado ✔');
    }
}

function eliminarNecesidad(id) {
    if (!confirm('¿Seguro que quieres eliminar esta necesidad?')) return;
    let lista = cargarNecesidades();
    lista = lista.filter(n => n.id !== id);
    guardarNecesidades(lista);
    renderNecesidades();
    renderPanelAdmin();
}

function agregarNecesidad() {
    const lista = cargarNecesidades();
    const nuevoId = lista.length ? Math.max(...lista.map(n => n.id)) + 1 : 1;
    lista.push({
        id: nuevoId,
        titulo: "Nueva necesidad (edítala)",
        ubicacion: "Ubicación",
        descripcion: "Descripción de la necesidad.",
        imagen: "https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=600",
        meta: 1000,
        porcentaje: 0
    });
    guardarNecesidades(lista);
    renderNecesidades();
    renderPanelAdmin();
}

function guardarConfigWhatsapp() {
    const numero = document.getElementById('input-whatsapp-numero').value.trim();
    const mensaje = document.getElementById('input-whatsapp-mensaje').value.trim();
    const config = cargarConfig();
    config.whatsappNumero = numero;
    config.whatsappMensaje = mensaje;
    guardarConfig(config);
    renderBotonWhatsapp();
    alert('Número de WhatsApp actualizado ✔');
}

async function cambiarPasswordAdmin() {
    const nueva = document.getElementById('input-nueva-password').value;
    if (!nueva || nueva.length < 6) {
        alert('Usa una contraseña de al menos 6 caracteres.');
        return;
    }
    const hash = await sha256(nueva);
    localStorage.setItem(ADMIN_HASH_KEY, hash);
    document.getElementById('input-nueva-password').value = '';
    alert('Contraseña actualizada ✔ (recuérdala, no hay forma de recuperarla)');
}

// ============ INICIALIZACIÓN ============
document.addEventListener('DOMContentLoaded', () => {
    renderNecesidades();
    renderBotonWhatsapp();
    aplicarEstiloHero();
});
