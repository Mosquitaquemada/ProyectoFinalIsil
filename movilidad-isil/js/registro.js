const form = document.getElementById('registroForm');
const btnNext = document.getElementById('btnNext');
const btnPrev = document.getElementById('btnPrev');
const progressBar = document.getElementById('progressBar');
const formButtons = document.getElementById('formButtons');
const successScreen = document.getElementById('successScreen');
const btnMenu = document.getElementById('btn-menu');
const nav = document.getElementById('nav');

let currentStep = 1;
const totalSteps = 4;

// Menú hamburguesa
btnMenu.addEventListener('click', () => {
    nav.classList.toggle('open');
});

document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && !btnMenu.contains(e.target)) {
        nav.classList.remove('open');
    }
});

// File upload handlers
function setupFileUpload(inputId, displayId) {
    const input = document.getElementById(inputId);
    const display = document.getElementById(displayId);
    
    input.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            display.innerHTML = `<div class="file-name">📎 ${file.name}</div>`;
        }
    });
}

setupFileUpload('licencia', 'licenciaName');
setupFileUpload('soat', 'soatName');
setupFileUpload('tarjeta', 'tarjetaName');

// Validar sección actual
function validateCurrentSection() {
    const section = document.getElementById(`section${currentStep}`);
    const inputs = section.querySelectorAll('input[required], select[required], textarea[required]');
    
    let isValid = true;
    inputs.forEach(input => {
        if (input.type === 'checkbox') {
            if (!input.checked) isValid = false;
        } else if (input.type === 'radio') {
            const radioGroup = section.querySelectorAll(`input[name="${input.name}"]`);
            const isChecked = Array.from(radioGroup).some(radio => radio.checked);
            if (!isChecked) isValid = false;
        } else if (input.type === 'file') {
            if (!input.files || input.files.length === 0) isValid = false;
        } else {
            if (!input.value.trim()) isValid = false;
        }
    });
    
    return isValid;
}

// Mostrar sección
function showSection(step) {
    // Ocultar todas las secciones
    document.querySelectorAll('.form-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Mostrar sección actual
    document.getElementById(`section${step}`).classList.add('active');
    
    // Actualizar progress bar
    const progress = (step / totalSteps) * 100;
    progressBar.style.width = `${progress}%`;
    
    // Actualizar steps
    for (let i = 1; i <= totalSteps; i++) {
        const stepEl = document.getElementById(`step${i}`);
        stepEl.classList.remove('active', 'completed');
        
        if (i < step) {
            stepEl.classList.add('completed');
        } else if (i === step) {
            stepEl.classList.add('active');
        }
    }
    
    // Mostrar/ocultar botones
    btnPrev.style.display = step === 1 ? 'none' : 'block';
    
    if (step === totalSteps) {
        btnNext.textContent = '✓ Enviar registro';
    } else {
        btnNext.textContent = 'Siguiente →';
    }
    
    // Scroll al inicio
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Botón siguiente
btnNext.addEventListener('click', () => {
    if (!validateCurrentSection()) {
        alert('Por favor completa todos los campos requeridos antes de continuar.');
        return;
    }
    
    if (currentStep < totalSteps) {
        currentStep++;
        showSection(currentStep);
    } else {
        // Enviar formulario
        enviarRegistro();
    }
});

// Botón anterior
btnPrev.addEventListener('click', () => {
    if (currentStep > 1) {
        currentStep--;
        showSection(currentStep);
    }
});

// Enviar registro
function enviarRegistro() {
    // Validaciones finales
    if (!document.getElementById('terminos').checked) {
        alert('Debes aceptar los términos y condiciones.');
        return;
    }
    
    if (!document.getElementById('verificacion').checked) {
        alert('Debes confirmar que tu información es verdadera.');
        return;
    }
    
    // Simular envío
    btnNext.disabled = true;
    btnNext.textContent = 'Enviando...';
    
    setTimeout(() => {
        // Ocultar formulario
        document.querySelectorAll('.form-section').forEach(section => {
            section.style.display = 'none';
        });
        formButtons.style.display = 'none';
        
        // Mostrar pantalla de éxito
        successScreen.classList.add('active');
        
        // Ocultar barra de progreso
        document.querySelector('.progress-container').style.display = 'none';
        
        // Agregar animación de confeti
        mostrarConfeti();
    }, 2000);
}

// Validación en tiempo real del email
document.getElementById('email').addEventListener('blur', (e) => {
    const email = e.target.value;
    if (email && !email.endsWith('@isil.pe')) {
        alert('Debes usar tu correo institucional de ISIL (@isil.pe)');
        e.target.value = '';
    }
});

// Formatear placa
document.getElementById('placa').addEventListener('input', (e) => {
    let value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (value.length > 3 && !value.includes('-')) {
        value = value.slice(0, 3) + '-' + value.slice(3);
    }
    e.target.value = value;
});

// Formatear teléfono
document.getElementById('telefono').addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 9) value = value.slice(0, 9);
    
    if (value.length > 3 && value.length <= 6) {
        value = value.slice(0, 3) + ' ' + value.slice(3);
    } else if (value.length > 6) {
        value = value.slice(0, 3) + ' ' + value.slice(3, 6) + ' ' + value.slice(6);
    }
    
    e.target.value = value;
});

// Efecto de confeti para éxito
function mostrarConfeti() {
    const confetti = document.createElement('div');
    confetti.style.position = 'fixed';
    confetti.style.top = '0';
    confetti.style.left = '0';
    confetti.style.width = '100%';
    confetti.style.height = '100%';
    confetti.style.pointerEvents = 'none';
    confetti.style.zIndex = '1000';
    confetti.style.overflow = 'hidden';
    document.body.appendChild(confetti);
    
    // Crear partículas de confeti
    for (let i = 0; i < 150; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'absolute';
        particle.style.width = '10px';
        particle.style.height = '10px';
        particle.style.background = ['#40c4ff', '#0288d1', '#01579b', '#64d5ff', '#bbdefb'][Math.floor(Math.random() * 5)];
        particle.style.borderRadius = '50%';
        particle.style.left = Math.random() * 100 + 'vw';
        particle.style.top = '-10px';
        particle.style.opacity = '0';
        
        const animation = particle.animate([
            { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
            { transform: `translateY(${window.innerHeight + 100}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }
        ], {
            duration: 3000 + Math.random() * 2000,
            delay: Math.random() * 1000
        });
        
        confetti.appendChild(particle);
        
        // Eliminar después de la animación
        animation.onfinish = () => {
            particle.remove();
            if (confetti.children.length === 0) {
                confetti.remove();
            }
        };
    }
}