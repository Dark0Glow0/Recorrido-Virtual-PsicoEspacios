import * as THREE from 'three';

//variables calle alameda
const VEREDA_ANCHO  = 11;
const VEREDA_ALTO = 0.3;
const PARQUE_ANCHO = 8;
const CALZADA_ANCHO = 13;
const CALZADA_ROTACION = - Math.PI / 2;

const ALAMEDA_LARGO = 50;

function crearPlano(group, medidaX, medidaZ, color, rotX, posX, posY, posZ){
    const plano = new THREE.Mesh(new THREE.PlaneGeometry(medidaX, medidaZ), new THREE.MeshStandardMaterial({ color: color}));
    plano.rotation.x = rotX;
    plano.position.set(posX, posY, posZ);
    group.add(plano);
    return plano;
}

function crearCaja(group, medidaX, medidaY, medidaZ, color, posX, posY, posZ){
    const vereda = new THREE.Mesh(new THREE.BoxGeometry(medidaX, medidaY, medidaZ), new THREE.MeshStandardMaterial({ color: color}));
    vereda.position.set(posX, posY, posZ);
    group.add(vereda);
    return vereda;
}


export function crearCalle(scene){
    const calle = new THREE.Group();
    crearCaja(calle, ALAMEDA_LARGO, VEREDA_ALTO, VEREDA_ANCHO, 0xB5B0A8, 0, -VEREDA_ALTO / 2, -VEREDA_ANCHO / 2);
    crearPlano(calle, ALAMEDA_LARGO, CALZADA_ANCHO, 0x3A3A3A, CALZADA_ROTACION, 0, -VEREDA_ALTO, -(VEREDA_ANCHO + CALZADA_ANCHO / 2));
    crearCaja(calle, ALAMEDA_LARGO, VEREDA_ALTO, PARQUE_ANCHO, 0x5A7D3A, 0, -VEREDA_ALTO / 2, -(VEREDA_ANCHO + CALZADA_ANCHO + PARQUE_ANCHO / 2));
    crearPlano(calle, ALAMEDA_LARGO, CALZADA_ANCHO, 0x3A3A3A, CALZADA_ROTACION, 0, -VEREDA_ALTO, -(VEREDA_ANCHO + CALZADA_ANCHO + PARQUE_ANCHO + (CALZADA_ANCHO / 2)));
    crearCaja(calle, ALAMEDA_LARGO, VEREDA_ALTO, VEREDA_ANCHO, 0xB5B0A8, 0, -VEREDA_ALTO / 2, -(VEREDA_ANCHO + CALZADA_ANCHO + PARQUE_ANCHO + CALZADA_ANCHO + (VEREDA_ANCHO / 2)));

    calle.position.set(100, 0, 50);
    scene.add(calle);
}