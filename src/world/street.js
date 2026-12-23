import * as THREE from 'three';
import { call } from 'three/tsl';

//variables calle alameda
const VEREDA_ALTO = 0.3;
const PARQUE_ANCHO = 8.5;
const VEREDA_SUR_ANCHO = 15.9;
const CALZADA_SUR_ANCHO = 16.4;
const CALZADA_NORTE_ANCHO = 15.4;
const VEREDA_NORTE_ANCHO = 13.8;
const CALZADA_ROTACION = - Math.PI / 2;

const ALAMEDA_LARGO = 50;

//Variables Metro
const METRO_LARGO = 10;
const METRO_ANCHO = 4.30;
const METRO_ENTRADA_ALTO = 2.70;
const METRO_ALTO = 3.40;
const METRO_GROSOR = 0.15;
const METRO_SEPARACION = 1;

const METRO_TECHO_ALTO = METRO_ALTO - METRO_ENTRADA_ALTO;

const ESCALERA_MARGEN = 0.05;  
const ESCALERA_LARGO = METRO_LARGO - METRO_GROSOR - ESCALERA_MARGEN;
const METRO_DIST_SERRANO = 5;

//Variables calle serrano
const SERRANO_ANCHO = 14;
const SERRANO_LARGO = 91.2;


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

function crearSalidaMetro(padre){
    const metro = new THREE.Group();

    // Pared norte
    crearCaja(metro, METRO_LARGO, METRO_ENTRADA_ALTO, METRO_GROSOR, 0x35605A, 0, METRO_ENTRADA_ALTO / 2, -(METRO_ANCHO / 2 - METRO_GROSOR / 2));
    // Pared sur
    crearCaja(metro, METRO_LARGO, METRO_ENTRADA_ALTO, METRO_GROSOR, 0x35605A, 0, METRO_ENTRADA_ALTO / 2, METRO_ANCHO / 2 - METRO_GROSOR / 2);
    // Pared fondo
    crearCaja(metro, METRO_GROSOR, METRO_ENTRADA_ALTO, METRO_ANCHO, 0x35605A, -(METRO_LARGO /2 - METRO_GROSOR / 2), METRO_ENTRADA_ALTO / 2, 0);
    // Techo
    crearCaja(metro, METRO_LARGO, METRO_TECHO_ALTO, METRO_ANCHO, 0x35605A, 0, METRO_ENTRADA_ALTO + METRO_TECHO_ALTO / 2, 0);
    // Entrada
    crearPlano(metro, ESCALERA_LARGO, METRO_ANCHO - METRO_GROSOR * 2, 0x000000, CALZADA_ROTACION, (METRO_LARGO / 2) - ESCALERA_MARGEN - (ESCALERA_LARGO / 2), 0.01, 0);

    metro.position.set(-(METRO_DIST_SERRANO + METRO_LARGO / 2), 0, -(VEREDA_SUR_ANCHO - METRO_SEPARACION - METRO_ANCHO / 2));
    padre.add(metro);
}


export function crearCalle(scene){
    const calle = new THREE.Group();
    // Vereda sur
    crearCaja(calle, ALAMEDA_LARGO, VEREDA_ALTO, VEREDA_SUR_ANCHO, 0xB5B0A8, 0, -VEREDA_ALTO / 2, -VEREDA_SUR_ANCHO / 2);
    // Calzada sur
    crearPlano(calle, ALAMEDA_LARGO, CALZADA_SUR_ANCHO, 0x3A3A3A, CALZADA_ROTACION, 0, -VEREDA_ALTO, -(VEREDA_SUR_ANCHO + CALZADA_SUR_ANCHO / 2));
    // Parque (bandejón)
    crearCaja(calle, ALAMEDA_LARGO, VEREDA_ALTO, PARQUE_ANCHO, 0x5A7D3A, 0, -VEREDA_ALTO / 2, -(VEREDA_SUR_ANCHO + CALZADA_SUR_ANCHO + PARQUE_ANCHO / 2));
    // Calzada norte
    crearPlano(calle, ALAMEDA_LARGO, CALZADA_NORTE_ANCHO, 0x3A3A3A, CALZADA_ROTACION, 0, -VEREDA_ALTO, -(VEREDA_SUR_ANCHO + CALZADA_SUR_ANCHO + PARQUE_ANCHO + CALZADA_NORTE_ANCHO / 2));
    // Vereda norte
    crearCaja(calle, ALAMEDA_LARGO, VEREDA_ALTO, VEREDA_NORTE_ANCHO, 0xB5B0A8, 0, -VEREDA_ALTO / 2, -(VEREDA_SUR_ANCHO + CALZADA_SUR_ANCHO + PARQUE_ANCHO + CALZADA_NORTE_ANCHO + VEREDA_NORTE_ANCHO / 2));
    // Paseo serrano
    crearCaja(calle, SERRANO_ANCHO, VEREDA_ALTO, SERRANO_LARGO, 0xB5B0A8, SERRANO_ANCHO / 2, -(VEREDA_ALTO / 2) , SERRANO_LARGO / 2);

    crearSalidaMetro(calle);

    calle.position.set(100, 0, 50);
    scene.add(calle);
}