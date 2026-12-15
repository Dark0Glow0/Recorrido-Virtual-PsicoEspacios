import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { LARGO, ANCHO } from '../world/room';
import * as THREE from 'three';
import { Const } from 'three/tsl';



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

const VELOCIDAD = 1.4; // velocidad de movimiento

const RADIO_PERSONA = 0.30;
const X_MAX = 2.50;
const X_MIN = -2.50;
const Z_MAX = 1.04;
const Z_MIN = -1.04;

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

    // Movemos el rig: dirección × velocidad × tiempo
    rig.position.addScaledVector(direccion, VELOCIDAD * delta);

    if (rig.position.x > X_MAX) {
        rig.position.x = X_MAX;
    }
    if (rig.position.x < X_MIN) {
        rig.position.x = X_MIN;
    }
    if (rig.position.z > Z_MAX) {
        rig.position.z = Z_MAX;
    }
    if (rig.position.z < Z_MIN) {
        rig.position.z = Z_MIN;
    }
}

