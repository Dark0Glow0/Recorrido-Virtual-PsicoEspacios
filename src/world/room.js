import * as THREE from 'three';

// Oficina 2 – Hub París-Londres (medidas interiores, en metros)
export const ANCHO = 5.60;   // eje X
export const LARGO = 2.68;   // eje Z
const ALTO = 3.20;    // eje Y

// Grosor de cada muro
const GROSOR_IZQUIERDA = 0.40;  // muro exterior
const GROSOR_DERECHA   = 0.30;  // muro de 30
const GROSOR_FONDO     = 0.40;  // muro exterior
const GROSOR_ADELANTE  = 0.20;  // muro interior

export function crearSala(scene)
{
    const materialPiso = new THREE.MeshStandardMaterial({color: 0xa0714f});
    const materialPared = new THREE.MeshStandardMaterial({color: 0xfbf5f2});

    // Piso
    const piso = new THREE.Mesh(new THREE.BoxGeometry(ANCHO, 0.1, LARGO), materialPiso);
    piso.position.set(0, -0.05, 0);
    scene.add(piso);

    //pared del fondo
    const paredFondo = new THREE.Mesh(new THREE.BoxGeometry(ANCHO + GROSOR_IZQUIERDA + GROSOR_DERECHA, ALTO, GROSOR_FONDO), materialPared);
    paredFondo.position.set(0, ALTO / 2, -(LARGO / 2 + GROSOR_FONDO / 2));
    scene.add(paredFondo);

    //pared de adelante
    const paredAdelante = new THREE.Mesh(new THREE.BoxGeometry(ANCHO + GROSOR_IZQUIERDA + GROSOR_DERECHA, ALTO, GROSOR_ADELANTE), materialPared);
    paredAdelante.position.set(0, ALTO / 2, LARGO / 2 + GROSOR_ADELANTE / 2);
    scene.add(paredAdelante);

    //pared izquierda
    const paredIzquierda = new THREE.Mesh(new THREE.BoxGeometry(GROSOR_IZQUIERDA, ALTO, LARGO), materialPared);
    paredIzquierda.position.set(-(ANCHO / 2 + GROSOR_IZQUIERDA / 2), ALTO / 2, 0);
    scene.add(paredIzquierda);

    //pared derecha
    const paredDerecha = new THREE.Mesh(new THREE.BoxGeometry(GROSOR_DERECHA, ALTO, LARGO), materialPared);
    paredDerecha.position.set(ANCHO/2 + GROSOR_DERECHA / 2, ALTO/2, 0);
    scene.add(paredDerecha);

    //Techo
    const techo = new THREE.Mesh(new THREE.BoxGeometry(ANCHO, 0.1, LARGO), materialPared);
    techo.position.set(0, ALTO + 0.05, 0);
    scene.add(techo);

    //Escritorio
    const ESCRITORIO_LARGO = 1.20;
    const ESCRITORIO_ALTO = 0.75;
    const ESCRITORIO_FONDO = 0.60;

    const materialEscritorio = new THREE.MeshStandardMaterial({ color: 0x412722 });

    const escritorio = new THREE.Mesh(new THREE.BoxGeometry(ESCRITORIO_LARGO, ESCRITORIO_ALTO, ESCRITORIO_FONDO), materialEscritorio);
    escritorio.position.set(0, ESCRITORIO_ALTO / 2, -(LARGO / 2) + (ESCRITORIO_FONDO / 2));
    scene.add(escritorio);

    //Sillon
    const SILLON_X = 0.8;
    const SILLON_Y = 0.85;
    const SILLON_Z = 2;

    const materialSillon = new THREE.MeshStandardMaterial({ color: 0xB9D6F2 });

    const sillon = new THREE.Mesh(new THREE.BoxGeometry(SILLON_X, SILLON_Y, SILLON_Z), materialSillon);
    sillon.position.set((ANCHO / 2) - (SILLON_X / 2), SILLON_Y / 2, 0);
    scene.add(sillon);
}