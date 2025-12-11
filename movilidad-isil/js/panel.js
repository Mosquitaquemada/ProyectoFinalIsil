const btnMenu = document.getElementById('btn-menu');
const nav = document.getElementById('nav');
const btnEstado = document.getElementById('btnEstado');
const estadoText = document.getElementById('estadoText');
const solicitudesContainer = document.getElementById('solicitudesContainer');
const countBadge = document.getElementById('countBadge');
const btnPublicarViaje = document.getElementById('btnPublicarViaje');
const btnHistorial = document.getElementById('btnHistorial');
const btnEstadisticas = document.getElementById('btnEstadisticas');

// Datos de ejemplo
let solicitudes = [
    {
        id: 1,
        nombre: "María González",
        inicial: "MG",
        ruta: "San Isidro → Miraflores",
        hora: "14:30",
        asientos: 2,
        precio: 5,
        tipo: "Estudiante"
    },
    {
        id: 2,
        nombre: "Roberto Silva",
        inicial: "RS",
        ruta: "Miraflores → La Molina",
        hora: "18:00",
        asientos: 1,
        precio: 6,
        tipo: "Profesor"
    },
    {
        id: 3,
        nombre: "Ana Torres",
        inicial: "AT",
        ruta: "La Molina → San Isidro",
        hora: "16:30",
        asientos: 3,
        precio: 5,
        tipo: "Estudiante"
    }
];

let disponible = true;

// Menú hamburguesa
btnMenu.addEventListener('click', () => {
    nav.classList.toggle('open');
});

document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && !btnMenu.contains(e.target)) {
        nav.classList.remove('open');
    }
});

// Toggle estado
btnEstado.addEventListener('click', () => {
    disponible = !disponible;
    btnEstado.classList.toggle('active');
    
    if (disponible) {
        estadoText.textContent = '🟢 Disponible';
        estadoText.style.color = '#4caf50';
        mostrarNotificacion('Ahora estás disponible para recibir viajes', 'success');
    } else {
        estadoText.textContent = '🔴 No disponible';
        estadoText.style.color = '#f44336';
        mostrarNotificacion('Ahora no estás disponible para viajes', 'warning');
    }
});

// Acciones rápidas
btnPublicarViaje.addEventListener('click', () => {
    mostrarModalPublicarViaje();
});

btnHistorial.addEventListener('click', () => {
    mostrarNotificacion('Función de historial en desarrollo', 'info');
});

btnEstadisticas.addEventListener('click', () => {
    mostrarNotificacion('Funcionalidad de estadísticas próximamente', 'info');
});

// Renderizar solicitudes
function renderSolicitudes() {
    if (solicitudes.length === 0) {
        solicitudesContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📭</div>
                <div class="empty-title">No hay solicitudes pendientes</div>
                <div class="empty-text">Las nuevas solicitudes aparecerán aquí</div>
            </div>
        `;
        countBadge.style.display = 'none';
        return;
    }

    countBadge.textContent = solicitudes.length;
    countBadge.style.display = 'inline-block';

    solicitudesContainer.innerHTML = solicitudes.map(sol => `
        <div class="solicitud-item" data-id="${sol.id}">
            <div class="solicitud-header">
                <div class="solicitud-avatar">${sol.inicial}</div>
                <div class="solicitud-info">
                    <div class="solicitud-nombre">${sol.nombre}</div>
                    <div class="solicitud-ruta">${sol.ruta}</div>
                    <div class="solicitud-tipo">${sol.tipo === 'Estudiante' ? '🎓 Estudiante' : '👨‍🏫 Profesor'}</div>
                </div>
            </div>
            <div class="solicitud-details">
                <div class="detail">⏰ ${sol.hora}</div>
                <div class="detail">🪑 ${sol.asientos} ${sol.asientos === 1 ? 'asiento' : 'asientos'}</div>
                <div class="detail">💰 S/. ${sol.precio}</div>
            </div>
            <div class="solicitud-actions">
                <button class="btn-action btn-accept" onclick="aceptarSolicitud(${sol.id})">
                    ✓ Aceptar
                </button>
                <button class="btn-action btn-reject" onclick="rechazarSolicitud(${sol.id})">
                    ✕ Rechazar
                </button>
            </div>
        </div>
    `).join('');
}

// Aceptar solicitud
function aceptarSolicitud(id) {
    const solicitud = solicitudes.find(s => s.id === id);
    if (solicitud) {
        mostrarConfirmacion(
            `¿Aceptar solicitud de ${solicitud.nombre}?`,
            `Ruta: ${solicitud.ruta}\nHora: ${solicitud.hora}\nAsientos: ${solicitud.asientos}\nPrecio: S/. ${solicitud.precio}`,
            () => {
                mostrarNotificacion(`✅ Solicitud aceptada de ${solicitud.nombre}`, 'success');
                solicitudes = solicitudes.filter(s => s.id !== id);
                renderSolicitudes();
                actualizarEstadisticas();
            }
        );
    }
}

// Rechazar solicitud
function rechazarSolicitud(id) {
    const solicitud = solicitudes.find(s => s.id === id);
    if (solicitud) {
        mostrarConfirmacion(
            `¿Rechazar solicitud de ${solicitud.nombre}?`,
            'El pasajero será notificado del rechazo.',
            () => {
                mostrarNotificacion(`❌ Solicitud rechazada de ${solicitud.nombre}`, 'error');
                solicitudes = solicitudes.filter(s => s.id !== id);
                renderSolicitudes();
            }
        );
    }
}

// Modal para publicar viaje
function mostrarModalPublicarViaje() {
    const modalHTML = `
        <div class="modal-overlay" id="modalOverlay">
            <div class="modal">
                <div class="modal-header">
                    <h3>➕ Publicar nuevo viaje</h3>
                    <button class="modal-close" onclick="cerrarModal()">✕</button>
                </div>
                <div class="modal-content">
                    <div class="input-group">
                        <label>Origen</label>
                        <select id="modalOrigen">
                            <option value="san-isidro">San Isidro</option>
                            <option value="miraflores">Miraflores</option>
                            <option value="la-molina">La Molina</option>
                        </select>
                    </div>
                    <div class="input-group">
                        <label>Destino</label>
                        <select id="modalDestino">
                            <option value="miraflores">Miraflores</option>
                            <option value="san-isidro">San Isidro</option>
                            <option value="la-molina">La Molina</option>
                        </select>
                    </div>
                    <div class="input-group">
                        <label>Hora de salida</label>
                        <input type="time" id="modalHora" value="14:30">
                    </div>
                    <div class="input-group">
                        <label>Asientos disponibles</label>
                        <select id="modalAsientos">
                            <option value="1">1 asiento</option>
                            <option value="2" selected>2 asientos</option>
                            <option value="3">3 asientos</option>
                            <option value="4">4 asientos</option>
                        </select>
                    </div>
                    <div class="input-group">
                        <label>Precio (S/.)</label>
                        <input type="number" id="modalPrecio" value="5" min="3" max="20">
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
                    <button class="btn-primary" onclick="publicarViaje()">Publicar viaje</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Agregar estilos del modal
    const modalStyles = `
        <style>
            .modal-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.7);
                backdrop-filter: blur(10px);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 2000;
                animation: fadeIn 0.3s ease;
            }
            
            .modal {
                background: white;
                border-radius: 24px;
                padding: 32px;
                max-width: 500px;
                width: 90%;
                max-height: 90vh;
                overflow-y: auto;
                animation: slideUp 0.3s ease;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            }
            
            .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 24px;
                padding-bottom: 16px;
                border-bottom: 2px solid #e3f2fd;
            }
            
            .modal-header h3 {
                font-size: 22px;
                font-weight: 800;
                color: #01579b;
                margin: 0;
            }
            
            .modal-close {
                background: none;
                border: none;
                font-size: 24px;
                cursor: pointer;
                color: #546e7a;
                width: 40px;
                height: 40px;
                border-radius: 10px;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.3s ease;
            }
            
            .modal-close:hover {
                background: #ffebee;
                color: #d32f2f;
            }
            
            .modal-content {
                margin-bottom: 24px;
            }
            
            .modal-footer {
                display: flex;
                gap: 12px;
                justify-content: flex-end;
            }
            
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            
            @keyframes slideUp {
                from {
                    opacity: 0;
                    transform: translateY(30px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
        </style>
    `;
    
    document.head.insertAdjacentHTML('beforeend', modalStyles);
}

function cerrarModal() {
    const modal = document.getElementById('modalOverlay');
    if (modal) {
        modal.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => modal.remove(), 300);
    }
}

function publicarViaje() {
    const origen = document.getElementById('modalOrigen').value;
    const destino = document.getElementById('modalDestino').value;
    const hora = document.getElementById('modalHora').value;
    const asientos = document.getElementById('modalAsientos').value;
    const precio = document.getElementById('modalPrecio').value;
    
    if (origen === destino) {
        mostrarNotificacion('El origen y destino no pueden ser iguales', 'error');
        return;
    }
    
    cerrarModal();
    mostrarNotificacion('✅ Viaje publicado exitosamente', 'success');
}

// Funciones auxiliares
function mostrarNotificacion(mensaje, tipo) {
    const notificacion = document.createElement('div');
    notificacion.className = `notificacion notificacion-${tipo}`;
    notificacion.innerHTML = `
        <div class="notificacion-content">${mensaje}</div>
    `;
    
    document.body.appendChild(notificacion);
    
    // Estilos de notificación
    if (!document.querySelector('.notificacion-styles')) {
        const styles = `
            <style>
                .notificacion {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: white;
                    padding: 16px 24px;
                    border-radius: 12px;
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
                    z-index: 3000;
                    animation: slideInRight 0.3s ease;
                    max-width: 350px;
                    border-left: 4px solid;
                }
                
                .notificacion-success {
                    border-left-color: #4caf50;
                    background: #e8f5e9;
                    color: #2e7d32;
                }
                
                .notificacion-error {
                    border-left-color: #f44336;
                    background: #ffebee;
                    color: #c62828;
                }
                
                .notificacion-warning {
                    border-left-color: #ff9800;
                    background: #fff3e0;
                    color: #e65100;
                }
                
                .notificacion-info {
                    border-left-color: #2196f3;
                    background: #e3f2fd;
                    color: #1565c0;
                }
                
                @keyframes slideInRight {
                    from {
                        opacity: 0;
                        transform: translateX(100%);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                
                @keyframes slideOutRight {
                    from {
                        opacity: 1;
                        transform: translateX(0);
                    }
                    to {
                        opacity: 0;
                        transform: translateX(100%);
                    }
                }
            </style>
        `;
        document.head.insertAdjacentHTML('beforeend', `<div class="notificacion-styles">${styles}</div>`);
    }
    
    setTimeout(() => {
        notificacion.style.animation = 'slideOutRight 0.3s ease forwards';
        setTimeout(() => notificacion.remove(), 300);
    }, 3000);
}

function mostrarConfirmacion(titulo, mensaje, callback) {
    if (confirm(`${titulo}\n\n${mensaje}\n\n¿Estás seguro?`)) {
        callback();
    }
}

function actualizarEstadisticas() {
    // En una implementación real, aquí se actualizarían las estadísticas
    console.log('Estadísticas actualizadas');
}

// Hacer funciones globales
window.aceptarSolicitud = aceptarSolicitud;
window.rechazarSolicitud = rechazarSolicitud;
window.cerrarModal = cerrarModal;

// Inicializar
renderSolicitudes();

// Mostrar notificación de bienvenida
setTimeout(() => {
    mostrarNotificacion('🎉 ¡Bienvenido a tu panel de conductor!', 'success');
}, 1000);