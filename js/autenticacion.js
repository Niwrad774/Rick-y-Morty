import { mostrarSistema } from "./sistema.js";
export function comprobarSesion() {
    return localStorage.getItem('token_autenticacion') !== null;
}

// ---- Logueo ----
export function mostrarInicioDeSesion() {
    const aplicacion = document.getElementById('aplicacion');
    if (!aplicacion) return;

    aplicacion.innerHTML = /*html*/`
        <div class="caja-de-logueo">
            <h2 class="titulo-caja">Iniciar Sesión</h2>
            <p class="subtitulo-caja">Bienvenido al Sistema de Rick and Morty</p>

            <form id="formulario-login" class="formulario-autenticacion">
                <div class="grupo-entrada">
                    <label class="etiqueta-texto" for="usuario-login">Usuario</label>
                    <input type="text" id="usuario-login" class="entrada-texto" required placeholder="Ingresa tu usuario">
                </div>

                <div class="grupo-entrada">
                    <label class="etiqueta-texto" for="clave-login">Contraseña</label>
                    <input type="password" id="clave-login" class="entrada-texto" required placeholder="Ingresa tu contraseña">
                </div>
                
                <button type="submit" id="boton-ingresar" class="boton-primario">Ingresar</button>
                <button type="button" id="enlace-registro" class="boton-secundario">¿No tienes cuenta? Regístrate</button>
                <button type="button" id="enlace-recuperar" class="boton-secundario">¿Olvidaste tu contraseña?</button>
            </form>

            <div id="mensaje-error-login" class="mensaje-error oculto"></div>
        </div>
    `;

    document.getElementById('enlace-registro').addEventListener('click', mostrarRegistro);
    document.getElementById('enlace-recuperar').addEventListener('click', mostrarRecuperacion);

    document.getElementById('formulario-login').addEventListener('submit', (evento) => {
        evento.preventDefault();
        
        const usuario = document.getElementById('usuario-login').value.trim();
        const clave = document.getElementById('clave-login').value.trim();
        const cajaError = document.getElementById('mensaje-error-login');

        const usuariosGuardados = JSON.parse(localStorage.getItem('base_datos_usuarios') || '{}');
        
        if (usuariosGuardados[usuario] && usuariosGuardados[usuario].clave === clave) {
            localStorage.setItem('token_autenticacion', 'sesion_activa_123');
            localStorage.setItem('usuario_actual', usuario);
            cajaError.classList.add('oculto');
            
            alert('¡Login exitoso! Redirigiendo a Gestión de Personajes...');
            mostrarSistema();
        } else {
            cajaError.textContent = "Usuario o contraseña incorrectos.";
            cajaError.classList.remove('oculto');
        }
    });
}

// ---- Registro ----
export function mostrarRegistro() {
    const aplicacion = document.getElementById('aplicacion');
    if (!aplicacion) return;

    aplicacion.innerHTML = /*html*/`
        <div class="caja-de-logueo">
            <h2 class="titulo-caja">Crear Cuenta</h2>
            <p class="subtitulo-caja">Únete al portal interdimensional</p>

            <form id="formulario-registro" class="formulario-autenticacion">
                <div class="grupo-entrada">
                    <label class="etiqueta-texto" for="usuario-reg">Nuevo Usuario</label>
                    <input type="text" id="usuario-reg" class="entrada-texto" required placeholder="Ej: MortySmith">
                </div>

                <div class="grupo-entrada">
                    <label class="etiqueta-texto" for="clave-reg">Contraseña</label>
                    <input type="password" id="clave-reg" class="entrada-texto" required placeholder="Mínimo 4 caracteres">
                </div>

                <div class="grupo-entrada">
                    <label class="etiqueta-texto" for="palabra-seguridad">Palabra de Seguridad (Para recuperar clave)</label>
                    <input type="text" id="palabra-seguridad" class="entrada-texto" required placeholder="Ej: Nombre de tu primera mascota">
                </div>
                
                <button type="submit" class="boton-primario">Registrarme</button>
                <button type="button" id="volver-login-desde-reg" class="boton-secundario">Ya tengo cuenta, iniciar sesión</button>
            </form>

            <div id="mensaje-error-reg" class="mensaje-error oculto"></div>
            <div id="mensaje-exito-reg" class="mensaje-exito oculto"></div>
        </div>
    `;

    document.getElementById('volver-login-desde-reg').addEventListener('click', mostrarInicioDeSesion);

    document.getElementById('formulario-registro').addEventListener('submit', (evento) => {
        evento.preventDefault();

        const usuario = document.getElementById('usuario-reg').value.trim();
        const clave = document.getElementById('clave-reg').value.trim();
        const palabraSeguridad = document.getElementById('palabra-seguridad').value.trim().toLowerCase();
        
        const cajaError = document.getElementById('mensaje-error-reg');
        const cajaExito = document.getElementById('mensaje-exito-reg');

        cajaError.classList.add('oculto');
        cajaExito.classList.add('oculto');

        if (clave.length < 4) {
            cajaError.textContent = "La contraseña debe tener al menos 4 caracteres.";
            cajaError.classList.remove('oculto');
            return;
        }

        const usuariosGuardados = JSON.parse(localStorage.getItem('base_datos_usuarios') || '{}');

        if (usuariosGuardados[usuario]) {
            cajaError.textContent = "Este nombre de usuario ya está en uso.";
            cajaError.classList.remove('oculto');
            return;
        }

        usuariosGuardados[usuario] = {
            clave: clave,
            seguridad: palabraSeguridad
        };
        localStorage.setItem('base_datos_usuarios', JSON.stringify(usuariosGuardados));

        cajaExito.textContent = "Cuenta creada con éxito. Redirigiendo...";
        cajaExito.classList.remove('oculto');

        setTimeout(() => {
            mostrarInicioDeSesion();
        }, 1500);
    });
}

// ---- Recuperacion de contrasena ----
export function mostrarRecuperacion() {
    const aplicacion = document.getElementById('aplicacion');
    if (!aplicacion) return;

    aplicacion.innerHTML = /*html*/`
        <div class="caja-de-logueo">
            <h2 class="titulo-caja">Recuperar Acceso</h2>
            <p class="subtitulo-caja">Restablece tu contraseña mediante tu palabra de seguridad</p>

            <form id="formulario-recuperar" class="formulario-autenticacion">
                <div class="grupo-entrada">
                    <label class="etiqueta-texto" for="usuario-rec">Tu Usuario</label>
                    <input type="text" id="usuario-rec" class="entrada-texto" required placeholder="Usuario registrado">
                </div>

                <div class="grupo-entrada">
                    <label class="etiqueta-texto" for="seguridad-rec">Palabra de Seguridad</label>
                    <input type="text" id="seguridad-rec" class="entrada-texto" required placeholder="La que usaste al registrarte">
                </div>

                <div class="grupo-entrada oculto" id="caja-nueva-clave">
                    <label class="etiqueta-texto" for="nueva-clave-rec">Nueva Contraseña</label>
                    <input type="password" id="nueva-clave-rec" class="entrada-texto" placeholder="Ingresa tu nueva clave">
                </div>
                
                <button type="submit" id="boton-recuperar" class="boton-primario">Verificar Seguridad</button>
                <button type="button" id="volver-login-desde-rec" class="boton-secundario">Volver al inicio de sesión</button>
            </form>

            <div id="mensaje-error-rec" class="mensaje-error oculto"></div>
            <div id="mensaje-exito-rec" class="mensaje-exito oculto"></div>
        </div>
    `;

    document.getElementById('volver-login-desde-rec').addEventListener('click', mostrarInicioDeSesion);

    let faseRestablecer = false;

    document.getElementById('formulario-recuperar').addEventListener('submit', (evento) => {
        evento.preventDefault();

        const usuario = document.getElementById('usuario-rec').value.trim();
        const palabraSeguridad = document.getElementById('seguridad-rec').value.trim().toLowerCase();
        
        const cajaError = document.getElementById('mensaje-error-rec');
        const cajaExito = document.getElementById('mensaje-exito-rec');
        const cajaNuevaClave = document.getElementById('caja-nueva-clave');
        const botonRecuperar = document.getElementById('boton-recuperar');
        const inputNuevaClave = document.getElementById('nueva-clave-rec');

        cajaError.classList.add('oculto');
        cajaExito.classList.add('oculto');

        const usuariosGuardados = JSON.parse(localStorage.getItem('base_datos_usuarios') || '{}');

        if (!faseRestablecer) {
            if (usuariosGuardados[usuario] && usuariosGuardados[usuario].seguridad === palabraSeguridad) {
                cajaNuevaClave.classList.remove('oculto');
                document.getElementById('usuario-rec').disabled = true;
                document.getElementById('seguridad-rec').disabled = true;
                
                botonRecuperar.textContent = "Guardar Nueva Contraseña";
                inputNuevaClave.required = true;
                faseRestablecer = true;
            } else {
                cajaError.textContent = "El usuario o la palabra de seguridad son incorrectos.";
                cajaError.classList.remove('oculto');
            }
        } 
        else {
            const nuevaClave = inputNuevaClave.value.trim();
            if (nuevaClave.length < 4) {
                cajaError.textContent = "La nueva contraseña debe tener al menos 4 caracteres.";
                cajaError.classList.remove('oculto');
                return;
            }

            usuariosGuardados[usuario].clave = nuevaClave;
            localStorage.setItem('base_datos_usuarios', JSON.stringify(usuariosGuardados));

            cajaExito.textContent = "Contraseña actualizada exitosamente.";
            cajaExito.classList.remove('oculto');
            botonRecuperar.disabled = true;

            setTimeout(() => {
                mostrarInicioDeSesion();
            }, 2000);
        }
    });
}