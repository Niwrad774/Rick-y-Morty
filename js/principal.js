import { comprobarSesion, mostrarInicioDeSesion } from "./autenticacion.js";
import { mostrarSistema } from "./sistema.js";

document.addEventListener('DOMContentLoaded', () => {
    if (comprobarSesion()) {
        mostrarSistema();
    } else {
        mostrarInicioDeSesion();
    }
});