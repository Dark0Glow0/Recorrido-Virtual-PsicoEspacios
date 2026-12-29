import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { LARGO, ANCHO, muebles, interactivos } from '../world/room.js';
import { obstaculos, LIMITES_CALLE, pisos, PISO_EMBUDO } from '../world/street.js';
import * as THREE from 'three';
import { XYZLoader } from 'three/examples/jsm/Addons.js';

export function crearControlesEscritorio(camera, domElement) {
    const controls = new PointerLockControls(camera, domElement);

    // al hacer click en el canvas, se activa el control de puntero
    domElement.addEventListener('click', () => {
        controls.lock();
    });

    const keys = {
        adelante: false,
        atras: false,
        izquierda: false,
        derecha: false
    };

    document.addEventListener('keydown', (event) => {
        if (event.code === 'KeyW') keys.adelante = true;
        if (event.code === 'KeyS') keys.atras = true;
        if (event.code === 'KeyA') keys.izquierda = true;
        if (event.code === 'KeyD') keys.derecha = true;
    });

    document.addEventListener('keyup', (event) => {
        if (event.code === 'KeyW') keys.adelante = false;
        if (event.code === 'KeyS') keys.atras = false;
        if (event.code === 'KeyA') keys.izquierda = false;
        if (event.code === 'KeyD') keys.derecha = false;
    });

    return { controls, keys };
}

const VELOCIDAD = 1.4; // metros por segundo

// La persona es un círculo de este radio visto desde arriba
const RADIO_PERSONA = 0.30;

// Límites de las paredes: cara interior de la pared, menos el radio
const X_MAX = (ANCHO / 2) - RADIO_PERSONA;   //  2.50
const X_MIN = -(ANCHO / 2) + RADIO_PERSONA;  // -2.50
const Z_MAX = (LARGO / 2) - RADIO_PERSONA;   //  1.04
const Z_MIN = -(LARGO / 2) + RADIO_PERSONA;  // -1.04

// ¿El punto (x, z) cae dentro de algún obstáculo?
function chocaConObstaculo(x, z) {
    for (const m of muebles) {
        if (
            x > m.xMin - RADIO_PERSONA &&
            x < m.xMax + RADIO_PERSONA &&
            z > m.zMin - RADIO_PERSONA &&
            z < m.zMax + RADIO_PERSONA
        ) {
            return true;
        }
    }
    for (const e of obstaculos) {
        if (
            x > e.xMin - RADIO_PERSONA &&
            x < e.xMax + RADIO_PERSONA &&
            z > e.zMin - RADIO_PERSONA &&
            z < e.zMax + RADIO_PERSONA
        ) {
            return true;
        }
    }
    return false;
}


const raycaster = new THREE.Raycaster();
const CENTRO_PANTALLA = new THREE.Vector2(0, 0);
const DISTANCIA_MIRADA = 1.5; // metros desde los ojos

export function objetoMirado(camera) {
    // 1) Apuntar el rayo al centro de la pantalla
    raycaster.setFromCamera(CENTRO_PANTALLA, camera);

    // 2) Juntar los meshes de todos los muebles en una lista
    const objetos = [];
    for (const m of interactivos) {
        objetos.push(m.mesh);
    }

    // 3) Disparar el rayo
    const golpes = raycaster.intersectObjects(objetos);

    // 4) ¿No tocó nada? → null
    if (golpes.length === 0) {
        return null;
    }

    // 5) El más cercano. ¿Está demasiado lejos? → null
    const primero = golpes[0];
    if (primero.distance > DISTANCIA_MIRADA) {
        return null;
    }

    // 6) Buscar qué mueble de la lista tiene ese mesh
    for (const m of interactivos) {
        if (m.mesh === primero.object) {
            return m;
        }
    }
    return null;
}

export function moverRig(rig, camera, keys, delta) {
    // Hacia dónde mira la cámara, aplanado sobre el piso
    const adelante = new THREE.Vector3();
    camera.getWorldDirection(adelante);
    adelante.y = 0;
    adelante.normalize();

    // La derecha, perpendicular a "adelante"
    const derecha = new THREE.Vector3();
    derecha.crossVectors(adelante, new THREE.Vector3(0, 1, 0));

    const direccion = new THREE.Vector3();
    if (keys.adelante) { direccion.add(adelante); }
    if (keys.atras) { direccion.sub(adelante); }
    if (keys.izquierda) { direccion.sub(derecha); }
    if (keys.derecha) { direccion.add(derecha); }

    // Largo 1, para que la diagonal no sea más rápida
    direccion.normalize();

    // Posición de prueba: una copia que movemos sin tocar el rig
    const siguiente = rig.position.clone();
    siguiente.addScaledVector(direccion, VELOCIDAD * delta);

    // Probar solo el movimiento en X (la z se queda donde está)
    if (chocaConObstaculo(siguiente.x, rig.position.z) === false) {
        rig.position.x = siguiente.x;
    }

    // Probar solo el movimiento en Z (con la x ya actualizada)
    if (chocaConObstaculo(rig.position.x, siguiente.z) === false) {
        rig.position.z = siguiente.z;
    }

    // Paredes de la oficina: solo si el jugador está en la oficina
    if (rig.position.x < 50) {
        if (rig.position.x > X_MAX) { rig.position.x = X_MAX; }
        if (rig.position.x < X_MIN) { rig.position.x = X_MIN; }
        if (rig.position.z > Z_MAX) { rig.position.z = Z_MAX; }
        if (rig.position.z < Z_MIN) { rig.position.z = Z_MIN; }
    }
    // Límites de la calle: solo si el jugador está en la calle
    if (rig.position.x >= 50) {
        if (rig.position.x < LIMITES_CALLE.xMin + RADIO_PERSONA) { rig.position.x = LIMITES_CALLE.xMin + RADIO_PERSONA; }
        if (rig.position.x > LIMITES_CALLE.xMax - RADIO_PERSONA) { rig.position.x = LIMITES_CALLE.xMax - RADIO_PERSONA; }
        if (rig.position.z < LIMITES_CALLE.zMin + RADIO_PERSONA) { rig.position.z = LIMITES_CALLE.zMin + RADIO_PERSONA; }
        if (rig.position.z > LIMITES_CALLE.zMax - RADIO_PERSONA) { rig.position.z = LIMITES_CALLE.zMax - RADIO_PERSONA; }
    }

    let alturaPiso = 0;
    for (const p of pisos){
        if(rig.position.x > p.xMin && rig.position.x < p.xMax && rig.position.z > p.zMin && rig.position.z < p.zMax){
            alturaPiso = p.altura;
        }
    }

    const fraccion = (rig.position.z - PISO_EMBUDO.zInicio) / (PISO_EMBUDO.zFin - PISO_EMBUDO.zInicio);
    const xDiagonal = PISO_EMBUDO.xAncha + (PISO_EMBUDO.xAngosta - PISO_EMBUDO.xAncha) * fraccion;
    if (rig.position.z > PISO_EMBUDO.zInicio && rig.position.z < PISO_EMBUDO.zFin && rig.position.x > xDiagonal && rig.position.x < PISO_EMBUDO.xAncha){
        alturaPiso = 0;
    }

    rig.position.y = alturaPiso;
}