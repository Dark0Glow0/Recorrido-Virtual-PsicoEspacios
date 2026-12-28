import * as THREE from 'three';

// Posición de la calle en el mundo
const CALLE_X = 100;
const CALLE_Z = 50;

// Alameda 
const VEREDA_ALTO = 0.3;
const CALZADA_ROTACION = -Math.PI / 2;

const ALAMEDA_LARGO = 270;
const VEREDA_SUR_ANCHO = 15.9;
const CALZADA_SUR_ANCHO = 16.4;
const PARQUE_ANCHO = 8.5;
const CALZADA_NORTE_ANCHO = 15.4;
const VEREDA_NORTE_ANCHO = 13.8;
const ALAMEDA_ANCHO_TOTAL = VEREDA_SUR_ANCHO + CALZADA_SUR_ANCHO + PARQUE_ANCHO + CALZADA_NORTE_ANCHO + VEREDA_NORTE_ANCHO;

// Salida del metro 
const METRO_LARGO = 10;
const METRO_ANCHO = 4.30;
const METRO_ENTRADA_ALTO = 2.70;
const METRO_ALTO = 3.40;
const METRO_GROSOR = 0.15;
const METRO_SEPARACION = 1;
const METRO_DIST_SERRANO = 5;
const METRO_TECHO_ALTO = METRO_ALTO - METRO_ENTRADA_ALTO;

const ESCALERA_MARGEN = 0.05;
const ESCALERA_LARGO = METRO_LARGO - METRO_GROSOR - ESCALERA_MARGEN;

// Serrano 
const SERRANO_ANCHO = 12.5;
const SERRANO_LARGO = 91.2;          // paseo peatonal

const SERRANO_CALLE_LARGO = 18;      // tramo con calzada
const SERRANO_VEREDA_PONIENTE = 2.2;
const SERRANO_VEREDA_ORIENTE = 4.56;
const SERRANO_CALZADA_ANCHO = SERRANO_ANCHO - SERRANO_VEREDA_PONIENTE - SERRANO_VEREDA_ORIENTE;

// París 
const PARIS_LARGO = 47.7;            // desde la fachada oriente de Serrano hasta el Hub
const PARIS_VEREDA_ANCHO = 1.26;
const PARIS_CALZADA_ANCHO = 5;
const PARIS_ANCHO = PARIS_VEREDA_ANCHO * 2 + PARIS_CALZADA_ANCHO;

// Hnos Clark
const HNOS_CLARK_ANCHO = 3.21;

// Esquina Serrano con París (calculadas con ambas calles)
const SERRANO_VEREDA_ORIENTE_LARGO = SERRANO_CALLE_LARGO - PARIS_ANCHO;
const PARIS_LARGO_TOTAL = PARIS_LARGO + SERRANO_VEREDA_ORIENTE;
const PARIS_VEREDA_NORTE_LARGO = PARIS_LARGO_TOTAL + SERRANO_CALZADA_ANCHO;
const SERRANO_CALZADA_LARGO = SERRANO_CALLE_LARGO - PARIS_VEREDA_ANCHO;

// Edificios (manzanas)
const MANZANA_PONIENTE_FRENTE = 26.1;   
const MANZANA_PONIENTE_FONDO = 71.7;    
const MANZANA_PONIENTE_ALTO = 24;   

// Manzana oriente (Serrano → Londres, en escalera por la diagonal)
const MANZANA_ORIENTE_FONDO = SERRANO_LARGO / 2;   
const MANZANA_ORIENTE_FRENTE_1 = 112.7;            
const MANZANA_ORIENTE_FRENTE_2 = 88.3;             
const MANZANA_ORIENTE_ALTO_1 = 27;   
const MANZANA_ORIENTE_ALTO_2 = 21;   

// Manzana norte (torres del otro lado de la Alameda, se ven de lejos)
const MANZANA_NORTE_FONDO = 30;
const MANZANA_NORTE_ALTO = 45;

// Manzana sur (Serviu): Hnos. Clark, Arturo Prat, Alonso de Ovalle y Serrano
const MANZANA_SUR_FRENTE = 60.72;
const MANZANA_SUR_FONDO = 145.08;
const MANZANA_SUR_ALTO = 24;

// Limites
export const LIMITES_CALLE = {
    xMin: CALLE_X - MANZANA_PONIENTE_FRENTE,
    xMax: CALLE_X + SERRANO_ANCHO + MANZANA_ORIENTE_FRENTE_1,
    zMin: CALLE_Z - VEREDA_SUR_ANCHO,
    zMax: CALLE_Z + SERRANO_LARGO + SERRANO_CALLE_LARGO,
};

export const obstaculos = [];
export const pisos = [];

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

function agregarObstaculo(cx, cz, medidaX, medidaZ) {
    obstaculos.push({
        xMin: CALLE_X + cx - medidaX / 2,
        xMax: CALLE_X + cx + medidaX / 2,
        zMin: CALLE_Z + cz - medidaZ / 2,
        zMax: CALLE_Z + cz + medidaZ / 2
    });
}

function agregarPiso(cx, cz, medidaX, medidaZ, altura){
    pisos.push({
        xMin: CALLE_X + cx - medidaX / 2,
        xMax: CALLE_X + cx + medidaX / 2,
        zMin: CALLE_Z + cz - medidaZ / 2,
        zMax: CALLE_Z + cz + medidaZ / 2,
        altura: altura
    });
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
    agregarObstaculo(metro.position.x, metro.position.z, METRO_LARGO, METRO_ANCHO);
    padre.add(metro);
}


export function crearCalle(scene){
    const calle = new THREE.Group();
    // Alameda - Vereda sur
    crearCaja(calle, ALAMEDA_LARGO, VEREDA_ALTO, VEREDA_SUR_ANCHO, 0xB5B0A8, 0, -VEREDA_ALTO / 2, -VEREDA_SUR_ANCHO / 2);
    // Alameda - Calzada sur
    crearPlano(calle, ALAMEDA_LARGO, CALZADA_SUR_ANCHO, 0x3A3A3A, CALZADA_ROTACION, 0, -VEREDA_ALTO, -(VEREDA_SUR_ANCHO + CALZADA_SUR_ANCHO / 2));
    // Alameda - Parque (bandejón)
    crearCaja(calle, ALAMEDA_LARGO, VEREDA_ALTO, PARQUE_ANCHO, 0x5A7D3A, 0, -VEREDA_ALTO / 2, -(VEREDA_SUR_ANCHO + CALZADA_SUR_ANCHO + PARQUE_ANCHO / 2));
    // Alameda - Calzada norte
    crearPlano(calle, ALAMEDA_LARGO, CALZADA_NORTE_ANCHO, 0x3A3A3A, CALZADA_ROTACION, 0, -VEREDA_ALTO, -(VEREDA_SUR_ANCHO + CALZADA_SUR_ANCHO + PARQUE_ANCHO + CALZADA_NORTE_ANCHO / 2));
    // Alameda - Vereda norte
    crearCaja(calle, ALAMEDA_LARGO, VEREDA_ALTO, VEREDA_NORTE_ANCHO, 0xB5B0A8, 0, -VEREDA_ALTO / 2, -(VEREDA_SUR_ANCHO + CALZADA_SUR_ANCHO + PARQUE_ANCHO + CALZADA_NORTE_ANCHO + VEREDA_NORTE_ANCHO / 2));
    // Paseo serrano
    crearCaja(calle, SERRANO_ANCHO, VEREDA_ALTO, SERRANO_LARGO, 0xB5B0A8, SERRANO_ANCHO / 2, -(VEREDA_ALTO / 2) , SERRANO_LARGO / 2);
    // Serrano - vereda poniente
    crearCaja(calle, SERRANO_VEREDA_PONIENTE, VEREDA_ALTO, SERRANO_CALLE_LARGO, 0xB5B0A8, SERRANO_VEREDA_PONIENTE / 2, -(VEREDA_ALTO / 2), SERRANO_LARGO + SERRANO_CALLE_LARGO / 2);
    // Serrano - calzada
    crearPlano(calle, SERRANO_CALZADA_ANCHO, SERRANO_CALZADA_LARGO, 0x3A3A3A, CALZADA_ROTACION, SERRANO_VEREDA_PONIENTE + SERRANO_CALZADA_ANCHO / 2, -VEREDA_ALTO, SERRANO_LARGO + PARIS_VEREDA_ANCHO + SERRANO_CALZADA_LARGO / 2);
    agregarPiso(SERRANO_VEREDA_PONIENTE + SERRANO_CALZADA_ANCHO / 2, SERRANO_LARGO + PARIS_VEREDA_ANCHO + SERRANO_CALZADA_LARGO / 2, SERRANO_CALZADA_ANCHO, SERRANO_CALZADA_LARGO, -VEREDA_ALTO);
    // Serrano - vereda oriente
    crearCaja(calle, SERRANO_VEREDA_ORIENTE, VEREDA_ALTO, SERRANO_VEREDA_ORIENTE_LARGO, 0xB5B0A8, SERRANO_ANCHO - SERRANO_VEREDA_ORIENTE / 2, -(VEREDA_ALTO / 2), SERRANO_LARGO + PARIS_ANCHO + SERRANO_VEREDA_ORIENTE_LARGO / 2);
    // Paris - vereda norte
    crearCaja(calle, PARIS_VEREDA_NORTE_LARGO, VEREDA_ALTO, PARIS_VEREDA_ANCHO, 0xB5B0A8, SERRANO_VEREDA_PONIENTE + PARIS_VEREDA_NORTE_LARGO / 2, -(VEREDA_ALTO / 2), SERRANO_LARGO + PARIS_VEREDA_ANCHO / 2);
    // Paris - calzada
    crearPlano(calle, PARIS_LARGO_TOTAL, PARIS_CALZADA_ANCHO, 0x3A3A3A, CALZADA_ROTACION, SERRANO_ANCHO - SERRANO_VEREDA_ORIENTE + PARIS_LARGO_TOTAL / 2, -VEREDA_ALTO, SERRANO_LARGO + PARIS_VEREDA_ANCHO + PARIS_CALZADA_ANCHO / 2);
    agregarPiso(SERRANO_ANCHO - SERRANO_VEREDA_ORIENTE + PARIS_LARGO_TOTAL / 2, SERRANO_LARGO + PARIS_VEREDA_ANCHO + PARIS_CALZADA_ANCHO / 2, PARIS_LARGO_TOTAL, PARIS_CALZADA_ANCHO, -VEREDA_ALTO);
    // Paris - vereda sur
    crearCaja(calle, PARIS_LARGO_TOTAL, VEREDA_ALTO, PARIS_VEREDA_ANCHO, 0xB5B0A8, SERRANO_ANCHO - SERRANO_VEREDA_ORIENTE + PARIS_LARGO_TOTAL / 2, -(VEREDA_ALTO / 2), SERRANO_LARGO + PARIS_VEREDA_ANCHO + PARIS_CALZADA_ANCHO + PARIS_VEREDA_ANCHO / 2);

    // Manzana poniente (Minvu)
    crearCaja(calle, MANZANA_PONIENTE_FRENTE, MANZANA_PONIENTE_ALTO, MANZANA_PONIENTE_FONDO, 0xC0504D, -MANZANA_PONIENTE_FRENTE / 2, MANZANA_PONIENTE_ALTO / 2, MANZANA_PONIENTE_FONDO / 2);
    agregarObstaculo(-MANZANA_PONIENTE_FRENTE / 2, MANZANA_PONIENTE_FONDO / 2, MANZANA_PONIENTE_FRENTE, MANZANA_PONIENTE_FONDO);
    // Manzana oriente - caja 1 (mitad norte, Alameda)
    crearCaja(calle, MANZANA_ORIENTE_FRENTE_1, MANZANA_ORIENTE_ALTO_1, MANZANA_ORIENTE_FONDO, 0x4F81BD, SERRANO_ANCHO + MANZANA_ORIENTE_FRENTE_1 / 2, MANZANA_ORIENTE_ALTO_1 / 2, MANZANA_ORIENTE_FONDO / 2);
    agregarObstaculo(SERRANO_ANCHO + MANZANA_ORIENTE_FRENTE_1 / 2, MANZANA_ORIENTE_FONDO / 2, MANZANA_ORIENTE_FRENTE_1, MANZANA_ORIENTE_FONDO);
    // Manzana oriente - caja 2 (mitad sur, junto a París)
    crearCaja(calle, MANZANA_ORIENTE_FRENTE_2, MANZANA_ORIENTE_ALTO_2, MANZANA_ORIENTE_FONDO, 0xF79646, SERRANO_ANCHO + MANZANA_ORIENTE_FRENTE_2 / 2, MANZANA_ORIENTE_ALTO_2 / 2, MANZANA_ORIENTE_FONDO + MANZANA_ORIENTE_FONDO / 2);
    agregarObstaculo(SERRANO_ANCHO + MANZANA_ORIENTE_FRENTE_2 / 2, MANZANA_ORIENTE_FONDO + MANZANA_ORIENTE_FONDO / 2, MANZANA_ORIENTE_FRENTE_2, MANZANA_ORIENTE_FONDO);
    // Manzana Norte alameda
    crearCaja(calle, ALAMEDA_LARGO, MANZANA_NORTE_ALTO, MANZANA_NORTE_FONDO, 0xE8C547, 0, MANZANA_NORTE_ALTO / 2, -(ALAMEDA_ANCHO_TOTAL + MANZANA_NORTE_FONDO / 2));
    agregarObstaculo(0,  -(ALAMEDA_ANCHO_TOTAL + MANZANA_NORTE_FONDO / 2), ALAMEDA_LARGO, MANZANA_NORTE_FONDO);
    // Manzana Hnos Clack sur
    crearCaja(calle, MANZANA_SUR_FRENTE, MANZANA_SUR_ALTO, MANZANA_SUR_FONDO, 0x4BC6B9, -(MANZANA_SUR_FRENTE / 2), MANZANA_SUR_ALTO / 2, MANZANA_PONIENTE_FONDO + HNOS_CLARK_ANCHO + MANZANA_SUR_FONDO / 2);
    agregarObstaculo(-(MANZANA_SUR_FRENTE / 2),  MANZANA_PONIENTE_FONDO + HNOS_CLARK_ANCHO + MANZANA_SUR_FONDO / 2, MANZANA_SUR_FRENTE, MANZANA_SUR_FONDO);

    crearSalidaMetro(calle);

    calle.position.set(CALLE_X, 0, CALLE_Z);
    scene.add(calle);
}