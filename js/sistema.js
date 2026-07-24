let listaPersonajes = [];
let listaEpisodios = [];
let estadoOrden = { columna: 'id', ascendente: true, tipo: 'personajes' };
let vistaActual = 'personajes'; // 'personajes' o 'episodios'
let siguienteUrlPersonajes = null;
let siguienteUrlEpisodios = null;

// ---- Interfaz Principal ----
export async function mostrarSistema() {
    const aplicacion = document.getElementById('aplicacion') || document.getElementById('app');
    if (!aplicacion) return;

    const usuarioActual = localStorage.getItem('usuario_actual') || 'Investigador';

    aplicacion.innerHTML = /*html*/`
        <div class="contenedor-sistema">
            <header class="cabecera-sistema">
                <div>
                    <h2>Portal Rick and Morty</h2>
                    <p style="color: var(--texto-secundario, #aaa); font-size: 0.9rem; margin-top: 5px;">
                        Bienvenido/a, <strong>${usuarioActual}</strong>
                    </p>
                </div>
                <nav class="navegacion-principal" style="display: flex; gap: 10px;">
                    <button id="pestaña-personajes" class="boton-primario">Personajes</button>
                    <button id="pestaña-episodios" class="boton-secundario">Episodios</button>
                </nav>
                <div class="controles-cabecera">
                    <button id="boton-tema" class="boton-secundario">Cambiar Tema</button>
                    <button id="boton-cerrar-sesion" class="boton-primario" style="background-color: var(--color-error, #d9534f);">Cerrar Sesión</button>
                </div>
            </header>

            <main class="caja-principal">
                <div class="barra-herramientas">
                    <h3 id="titulo-seccion">Gestión de Personajes</h3>
                    <input type="text" id="buscador-general" class="entrada-texto" placeholder="Buscar por nombre...">
                </div>

                <div id="contenedor-personajes" class="contenedor-tabla">
                    <table class="tabla-datos">
                        <thead>
                            <tr>
                                <th data-columna="id" data-tipo="personajes" class="columna-ordenable">ID ↕</th>
                                <th data-columna="name" data-tipo="personajes" class="columna-ordenable">Nombre ↕</th>
                                <th data-columna="species" data-tipo="personajes" class="columna-ordenable">Especie ↕</th>
                                <th data-columna="gender" data-tipo="personajes" class="columna-ordenable">Género ↕</th>
                                <th data-columna="type" data-tipo="personajes" class="columna-ordenable">Tipo ↕</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody id="cuerpo-tabla-personajes">
                            <tr><td colspan="6" style="text-align:center;">Cargando portal...</td></tr>
                        </tbody>
                    </table>
                </div>
                <div id="contenedor-cargar-personajes" style="margin: 20px 0; text-align: center;">
                    <button id="btn-cargar-mas-personajes" class="boton-primario" style="width: 100%; padding: 12px; cursor: pointer;">Cargar más personajes</button>
                </div>

                <div id="contenedor-episodios" class="contenedor-tabla oculto">
                    <table class="tabla-datos">
                        <thead>
                            <tr>
                                <th data-columna="id" data-tipo="episodios" class="columna-ordenable">ID ↕</th>
                                <th data-columna="name" data-tipo="episodios" class="columna-ordenable">Nombre ↕</th>
                                <th data-columna="air_date" data-tipo="episodios" class="columna-ordenable">Fecha Emisión ↕</th>
                                <th data-columna="episode" data-tipo="episodios" class="columna-ordenable">Código ↕</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody id="cuerpo-tabla-episodios">
                            <tr><td colspan="5" style="text-align:center;">Cargando episodios...</td></tr>
                        </tbody>
                    </table>
                </div>
                <div id="contenedor-cargar-episodios" class="oculto" style="margin: 20px 0; text-align: center;">
                    <button id="btn-cargar-mas-episodios" class="boton-primario" style="width: 100%; padding: 12px; cursor: pointer;">Cargar más episodios</button>
                </div>
            </main>

            <div id="modal-sistema" class="modal oculto">
                <div class="caja-modal" id="contenido-modal">
                    <!-- Dinámico -->
                </div>
            </div>
        </div>
    `;

    asignarEventosGenerales();
    await cargarDatosAPI();
}

// ---- Eventos ----
function asignarEventosGenerales() {
    document.getElementById('boton-cerrar-sesion').addEventListener('click', cerrarSesion);
    document.getElementById('boton-tema').addEventListener('click', alternarTema);

    document.getElementById('pestaña-personajes').addEventListener('click', () => cambiarVista('personajes'));
    document.getElementById('pestaña-episodios').addEventListener('click', () => cambiarVista('episodios'));

    document.getElementById('btn-cargar-mas-personajes').addEventListener('click', cargarMasPersonajes);
    document.getElementById('btn-cargar-mas-episodios').addEventListener('click', cargarMasEpisodios);

    document.getElementById('buscador-general').addEventListener('input', (evento) => {
        if (vistaActual === 'personajes') renderizarTablaPersonajes(evento.target.value);
        if (vistaActual === 'episodios') renderizarTablaEpisodios(evento.target.value);
    });

    document.querySelectorAll('.columna-ordenable').forEach(encabezado => {
        encabezado.addEventListener('click', () => {
            const columna = encabezado.getAttribute('data-columna');
            const tipo = encabezado.getAttribute('data-tipo');
            ordenarDatos(columna, tipo);
        });
    });
}

// ---- Todo lo de la API ----
async function cargarDatosAPI() {
    const cachePersonajes = localStorage.getItem('cache_personajes_rickmorty');
    const cacheSiguientePer = localStorage.getItem('cache_siguiente_per');
    if (cachePersonajes) {
        listaPersonajes = JSON.parse(cachePersonajes);
        siguienteUrlPersonajes = cacheSiguientePer !== 'null' ? cacheSiguientePer : null;
        renderizarTablaPersonajes();
        actualizarVisibilidadBotonPersonajes();
    } else {
        try {
            const resPer = await fetch('https://rickandmortyapi.com/api/character');
            const datosPer = await resPer.json();
            listaPersonajes = datosPer.results.map(p => ({
                id: p.id, name: p.name, species: p.species, gender: p.gender, 
                type: p.type || 'Desconocido', image: p.image
            }));
            siguienteUrlPersonajes = datosPer.info.next;
            localStorage.setItem('cache_personajes_rickmorty', JSON.stringify(listaPersonajes));
            localStorage.setItem('cache_siguiente_per', siguienteUrlPersonajes);
            renderizarTablaPersonajes();
            actualizarVisibilidadBotonPersonajes();
        } catch (error) {
            document.getElementById('cuerpo-tabla-personajes').innerHTML = 
                `<tr><td colspan="6" style="text-align:center; color:red;">Error de red (Offline).</td></tr>`;
        }
    }

    const cacheEpisodios = localStorage.getItem('cache_episodios_rickmorty');
    const cacheSiguienteEpi = localStorage.getItem('cache_siguiente_epi');
    if (cacheEpisodios) {
        listaEpisodios = JSON.parse(cacheEpisodios);
        siguienteUrlEpisodios = cacheSiguienteEpi !== 'null' ? cacheSiguienteEpi : null;
        renderizarTablaEpisodios();
        actualizarVisibilidadBotonEpisodios();
    } else {
        try {
            const resEpi = await fetch('https://rickandmortyapi.com/api/episode');
            const datosEpi = await resEpi.json();
            listaEpisodios = datosEpi.results.map(e => ({
                id: e.id, name: e.name, air_date: e.air_date, episode: e.episode
            }));
            siguienteUrlEpisodios = datosEpi.info.next;
            localStorage.setItem('cache_episodios_rickmorty', JSON.stringify(listaEpisodios));
            localStorage.setItem('cache_siguiente_epi', siguienteUrlEpisodios);
            renderizarTablaEpisodios();
            actualizarVisibilidadBotonEpisodios();
        } catch (error) {
            document.getElementById('cuerpo-tabla-episodios').innerHTML = 
                `<tr><td colspan="5" style="text-align:center; color:red;">Error de red (Offline).</td></tr>`;
        }
    }
}

// ---- Cargar mas datos ----
async function cargarMasPersonajes() {
    if (!siguienteUrlPersonajes) return;
    const btn = document.getElementById('btn-cargar-mas-personajes');
    btn.textContent = 'Cargando...';
    btn.disabled = true;

    try {
        const res = await fetch(siguienteUrlPersonajes);
        const datos = await res.json();
        const nuevosPersonajes = datos.results.map(p => ({
            id: p.id, name: p.name, species: p.species, gender: p.gender, 
            type: p.type || 'Desconocido', image: p.image
        }));

        listaPersonajes = [...listaPersonajes, ...nuevosPersonajes];
        siguienteUrlPersonajes = datos.info.next;

        localStorage.setItem('cache_personajes_rickmorty', JSON.stringify(listaPersonajes));
        localStorage.setItem('cache_siguiente_per', siguienteUrlPersonajes);

        const filtro = document.getElementById('buscador-general').value;
        renderizarTablaPersonajes(filtro);
        actualizarVisibilidadBotonPersonajes();
    } catch (error) {
        console.error("Error al cargar más personajes:", error);
    } finally {
        btn.textContent = 'Cargar más personajes';
        btn.disabled = false;
    }
}

async function cargarMasEpisodios() {
    if (!siguienteUrlEpisodios) return;
    const btn = document.getElementById('btn-cargar-mas-episodios');
    btn.textContent = 'Cargando...';
    btn.disabled = true;

    try {
        const res = await fetch(siguienteUrlEpisodios);
        const datos = await res.json();
        const nuevosEpisodios = datos.results.map(e => ({
            id: e.id, name: e.name, air_date: e.air_date, episode: e.episode
        }));

        listaEpisodios = [...listaEpisodios, ...nuevosEpisodios];
        siguienteUrlEpisodios = datos.info.next;

        localStorage.setItem('cache_episodios_rickmorty', JSON.stringify(listaEpisodios));
        localStorage.setItem('cache_siguiente_epi', siguienteUrlEpisodios);

        const filtro = document.getElementById('buscador-general').value;
        renderizarTablaEpisodios(filtro);
        actualizarVisibilidadBotonEpisodios();
    } catch (error) {
        console.error("Error al cargar más episodios:", error);
    } finally {
        btn.textContent = 'Cargar más episodios';
        btn.disabled = false;
    }
}

function actualizarVisibilidadBotonPersonajes() {
    const contenedorBtn = document.getElementById('contenedor-cargar-personajes');
    if (!contenedorBtn) return;
    if (siguienteUrlPersonajes && vistaActual === 'personajes') {
        contenedorBtn.classList.remove('oculto');
    } else {
        contenedorBtn.classList.add('oculto');
    }
}

function actualizarVisibilidadBotonEpisodios() {
    const contenedorBtn = document.getElementById('contenedor-cargar-episodios');
    if (!contenedorBtn) return;
    if (siguienteUrlEpisodios && vistaActual === 'episodios') {
        contenedorBtn.classList.remove('oculto');
    } else {
        contenedorBtn.classList.add('oculto');
    }
}

// ---- Cambio de Vistas ----
function cambiarVista(nuevaVista) {
    vistaActual = nuevaVista;
    const contPersonajes = document.getElementById('contenedor-personajes');
    const contEpisodios = document.getElementById('contenedor-episodios');
    const contCargarPer = document.getElementById('contenedor-cargar-personajes');
    const contCargarEpi = document.getElementById('contenedor-cargar-episodios');
    const titulo = document.getElementById('titulo-seccion');
    const buscador = document.getElementById('buscador-general');
    const btnPersonajes = document.getElementById('pestaña-personajes');
    const btnEpisodios = document.getElementById('pestaña-episodios');

    buscador.value = '';

    if (vistaActual === 'personajes') {
        titulo.textContent = 'Gestión de Personajes';
        contPersonajes.classList.remove('oculto');
        contEpisodios.classList.add('oculto');
        contCargarEpi.classList.add('oculto');
        actualizarVisibilidadBotonPersonajes();
        btnPersonajes.className = 'boton-primario';
        btnEpisodios.className = 'boton-secundario';
        renderizarTablaPersonajes();
    } else {
        titulo.textContent = 'Gestión de Episodios';
        contPersonajes.classList.add('oculto');
        contCargarPer.classList.add('oculto');
        contEpisodios.classList.remove('oculto');
        actualizarVisibilidadBotonEpisodios();
        btnPersonajes.className = 'boton-secundario';
        btnEpisodios.className = 'boton-primario';
        renderizarTablaEpisodios();
    }
}

// ---- Render de Tablas ----
function renderizarTablaPersonajes(filtroTexto = '') {
    const cuerpo = document.getElementById('cuerpo-tabla-personajes');
    cuerpo.innerHTML = '';
    const termino = filtroTexto.toLowerCase();
    const filtrados = listaPersonajes.filter(p => p.name.toLowerCase().includes(termino));

    if (filtrados.length === 0) {
        cuerpo.innerHTML = `<tr><td colspan="6" style="text-align:center;">No hay resultados</td></tr>`;
        return;
    }

    filtrados.forEach(p => {
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${p.id}</td><td><strong>${p.name}</strong></td><td>${p.species}</td>
            <td>${p.gender}</td><td>${p.type}</td>
            <td><button class="boton-secundario btn-detalle-p" data-id="${p.id}">Ver Ficha</button></td>
        `;
        cuerpo.appendChild(fila);
    });

    document.querySelectorAll('.btn-detalle-p').forEach(btn => {
        btn.addEventListener('click', (e) => verDetalle('personaje', parseInt(e.target.getAttribute('data-id'))));
    });
}

function renderizarTablaEpisodios(filtroTexto = '') {
    const cuerpo = document.getElementById('cuerpo-tabla-episodios');
    cuerpo.innerHTML = '';
    const termino = filtroTexto.toLowerCase();
    const filtrados = listaEpisodios.filter(e => e.name.toLowerCase().includes(termino));

    if (filtrados.length === 0) {
        cuerpo.innerHTML = `<tr><td colspan="5" style="text-align:center;">No hay resultados</td></tr>`;
        return;
    }

    filtrados.forEach(e => {
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${e.id}</td><td><strong>${e.name}</strong></td><td>${e.air_date}</td><td>${e.episode}</td>
            <td><button class="boton-secundario btn-detalle-e" data-id="${e.id}">Ver Ficha</button></td>
        `;
        cuerpo.appendChild(fila);
    });

    document.querySelectorAll('.btn-detalle-e').forEach(btn => {
        btn.addEventListener('click', (e) => verDetalle('episodio', parseInt(e.target.getAttribute('data-id'))));
    });
}

// ---- Ordenamiento ----
function ordenarDatos(columna, tipo) {
    if (estadoOrden.columna === columna && estadoOrden.tipo === tipo) {
        estadoOrden.ascendente = !estadoOrden.ascendente;
    } else {
        estadoOrden.columna = columna;
        estadoOrden.ascendente = true;
        estadoOrden.tipo = tipo;
    }

    const arregloOrdenar = tipo === 'personajes' ? listaPersonajes : listaEpisodios;

    arregloOrdenar.sort((a, b) => {
        let valA = a[columna];
        let valB = b[columna];
        if (columna === 'id') return estadoOrden.ascendente ? valA - valB : valB - valA;
        
        valA = valA.toLowerCase(); valB = valB.toLowerCase();
        if (valA < valB) return estadoOrden.ascendente ? -1 : 1;
        if (valA > valB) return estadoOrden.ascendente ? 1 : -1;
        return 0;
    });

    const filtro = document.getElementById('buscador-general').value;
    if (tipo === 'personajes') renderizarTablaPersonajes(filtro);
    if (tipo === 'episodios') renderizarTablaEpisodios(filtro);
}

// ---- Modal para el detalle ----
function verDetalle(tipo, id) {
    const modal = document.getElementById('modal-sistema');
    const contenido = document.getElementById('contenido-modal');
    modal.classList.remove('oculto');

    if (tipo === 'personaje') {
        const p = listaPersonajes.find(x => x.id === id);
        contenido.innerHTML = /*html*/`
            <button id="cerrar-modal" class="boton-cerrar">X</button>
            <div class="encabezado-detalle">
                <img src="${p.image}" alt="${p.name}" class="imagen-personaje">
                <h3>${p.name}</h3>
            </div>
            <div class="cuerpo-detalle">
                <p><strong>ID:</strong> ${p.id}</p><p><strong>Especie:</strong> ${p.species}</p>
                <p><strong>Género:</strong> ${p.gender}</p><p><strong>Tipo:</strong> ${p.type}</p>
            </div>
            <div class="pie-detalle">
                <button id="btn-editar" class="boton-primario">Editar Personaje</button>
            </div>
        `;
        document.getElementById('btn-editar').addEventListener('click', () => formularioEdicion('personaje', p));
    } else {
        const e = listaEpisodios.find(x => x.id === id);
        contenido.innerHTML = /*html*/`
            <button id="cerrar-modal" class="boton-cerrar">X</button>
            <div class="encabezado-detalle">
                <h3>Ficha Técnica: ${e.name}</h3>
            </div>
            <div class="cuerpo-detalle">
                <p><strong>ID Episodio:</strong> ${e.id}</p>
                <p><strong>Código:</strong> ${e.episode}</p>
                <p><strong>Fecha de Emisión:</strong> ${e.air_date}</p>
            </div>
            <div class="pie-detalle">
                <button id="btn-editar" class="boton-primario">Editar Episodio</button>
            </div>
        `;
        document.getElementById('btn-editar').addEventListener('click', () => formularioEdicion('episodio', e));
    }

    document.getElementById('cerrar-modal').addEventListener('click', () => modal.classList.add('oculto'));
}

// ---- Modal para edicion ----
function formularioEdicion(tipo, dato) {
    const contenido = document.getElementById('contenido-modal');
    
    if (tipo === 'personaje') {
        contenido.innerHTML = /*html*/`
            <button id="cerrar-modal" class="boton-cerrar">X</button>
            <h3 style="margin-bottom: 15px; color: var(--color-primario);">Editar Personaje</h3>
            <form id="form-edicion" class="formulario-autenticacion">
                <div class="grupo-entrada"><label>Nombre</label><input type="text" id="ed-nombre" class="entrada-texto" value="${dato.name}" required></div>
                <div class="grupo-entrada"><label>Especie</label><input type="text" id="ed-especie" class="entrada-texto" value="${dato.species}" required></div>
                <div class="grupo-entrada"><label>Género</label><input type="text" id="ed-genero" class="entrada-texto" value="${dato.gender}" required></div>
                <div class="grupo-entrada"><label>Tipo</label><input type="text" id="ed-tipo" class="entrada-texto" value="${dato.type}"></div>
                <div class="controles-cabecera" style="margin-top: 15px;">
                    <button type="button" id="btn-cancelar" class="boton-secundario">Cancelar</button>
                    <button type="submit" class="boton-primario">Guardar</button>
                </div>
            </form>
        `;
    } else {
        contenido.innerHTML = /*html*/`
            <button id="cerrar-modal" class="boton-cerrar">X</button>
            <h3 style="margin-bottom: 15px; color: var(--color-primario);">Editar Episodio</h3>
            <form id="form-edicion" class="formulario-autenticacion">
                <div class="grupo-entrada"><label>Nombre</label><input type="text" id="ed-nombre" class="entrada-texto" value="${dato.name}" required></div>
                <div class="grupo-entrada"><label>Fecha Emisión</label><input type="text" id="ed-fecha" class="entrada-texto" value="${dato.air_date}" required></div>
                <div class="grupo-entrada"><label>Código</label><input type="text" id="ed-codigo" class="entrada-texto" value="${dato.episode}" required></div>
                <div class="controles-cabecera" style="margin-top: 15px;">
                    <button type="button" id="btn-cancelar" class="boton-secundario">Cancelar</button>
                    <button type="submit" class="boton-primario">Guardar</button>
                </div>
            </form>
        `;
    }

    document.getElementById('cerrar-modal').addEventListener('click', () => document.getElementById('modal-sistema').classList.add('oculto'));
    document.getElementById('btn-cancelar').addEventListener('click', () => verDetalle(tipo, dato.id));
    
    document.getElementById('form-edicion').addEventListener('submit', (e) => {
        e.preventDefault();
        guardarEdicion(tipo, dato.id);
    });
}

function guardarEdicion(tipo, id) {
    if (tipo === 'personaje') {
        const idx = listaPersonajes.findIndex(p => p.id === id);
        listaPersonajes[idx].name = document.getElementById('ed-nombre').value.trim();
        listaPersonajes[idx].species = document.getElementById('ed-especie').value.trim();
        listaPersonajes[idx].gender = document.getElementById('ed-genero').value.trim();
        listaPersonajes[idx].type = document.getElementById('ed-tipo').value.trim() || 'Desconocido';
        localStorage.setItem('cache_personajes_rickmorty', JSON.stringify(listaPersonajes));
        renderizarTablaPersonajes(document.getElementById('buscador-general').value);
    } else {
        const idx = listaEpisodios.findIndex(ep => ep.id === id);
        listaEpisodios[idx].name = document.getElementById('ed-nombre').value.trim();
        listaEpisodios[idx].air_date = document.getElementById('ed-fecha').value.trim();
        listaEpisodios[idx].episode = document.getElementById('ed-codigo').value.trim();
        localStorage.setItem('cache_episodios_rickmorty', JSON.stringify(listaEpisodios));
        renderizarTablaEpisodios(document.getElementById('buscador-general').value);
    }
    verDetalle(tipo, id);
}

// ---- Para el tema ----
function alternarTema() {
    document.body.classList.toggle('tema-claro');
}

function cerrarSesion() {
    localStorage.removeItem('usuario_actual');
    localStorage.removeItem('token_autenticacion');
    location.reload();
}