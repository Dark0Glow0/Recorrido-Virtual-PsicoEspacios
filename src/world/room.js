import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Oficina 2 – Hub París-Londres (medidas interiores, en metros)
export const ANCHO = 2.68;   // eje X
export const LARGO = 5.60;   // eje Z
const ALTO = 3.20;    // eje Y

export const muebles = [];
export const interactivos = [];

const loader = new GLTFLoader();

// Grosor de cada muro
const GROSOR_IZQUIERDA = 0.40;  // muro exterior
const GROSOR_DERECHA = 0.20;  // muro de 20
const GROSOR_FONDO = 0.40;  // muro exterior
const GROSOR_ADELANTE = 0.30;  // muro interior

export function crearSala(scene) {

    function cargarModelo(ruta, x, y, z) {
        loader.load(import.meta.env.BASE_URL + ruta, (gltf) => {
            const modelo = gltf.scene;
            modelo.position.set(x, y, z);
            modelo.traverse((objeto) => {
                if (objeto.isMesh) {
                    objeto.castShadow = true;
                    objeto.receiveShadow = true;
                }
            });
            scene.add(modelo);
        });
    }

    const materialPiso = new THREE.MeshStandardMaterial({ color: 0xa0714f });
    const materialPared = new THREE.MeshStandardMaterial({ color: 0xfbf5f2 });

    // Piso
    const piso = new THREE.Mesh(new THREE.BoxGeometry(ANCHO, 0.1, LARGO), materialPiso);
    piso.position.set(0, -0.05, 0);
    scene.add(piso);

    //Ventana en la pared del fondo
    const VENTANA_ANCHO = 1.20;
    const VENTANA_ALTO = 1.30;
    const VENTANA_ALFEIZAR = 0.90;     // altura desde el piso
    const VENTANA_SEPARACION = 0.60;   // desde la pared izquierda
    const SOLAPE = 0.01;

    // Bordes (los mismos que calculaste)
    const PARED_X_INICIO = -(ANCHO / 2) - GROSOR_IZQUIERDA;
    const PARED_X_FIN = (ANCHO / 2) + GROSOR_DERECHA;
    const VENTANA_X_INICIO = -(ANCHO / 2) + VENTANA_SEPARACION;
    const VENTANA_X_FIN = VENTANA_X_INICIO + VENTANA_ANCHO;
    const VENTANA_Y_FIN = VENTANA_ALFEIZAR + VENTANA_ALTO;
    const FONDO_Z = -(LARGO / 2) - (GROSOR_FONDO / 2);

    const anchoIzquierda = VENTANA_X_INICIO - PARED_X_INICIO + SOLAPE;
    const fondoIzquierda = new THREE.Mesh(new THREE.BoxGeometry(anchoIzquierda, ALTO, GROSOR_FONDO), materialPared);
    fondoIzquierda.position.set(PARED_X_INICIO + (anchoIzquierda / 2), ALTO / 2, FONDO_Z);
    scene.add(fondoIzquierda);

    const anchoDerecha = PARED_X_FIN - VENTANA_X_FIN + SOLAPE;
    const fondoDerecha = new THREE.Mesh(new THREE.BoxGeometry(anchoDerecha, ALTO, GROSOR_FONDO), materialPared);
    fondoDerecha.position.set(VENTANA_X_FIN - SOLAPE + (anchoDerecha / 2), ALTO / 2, FONDO_Z);
    scene.add(fondoDerecha);

    const fondoAbajo = new THREE.Mesh(new THREE.BoxGeometry(VENTANA_ANCHO, VENTANA_ALFEIZAR, GROSOR_FONDO), materialPared);
    fondoAbajo.position.set(VENTANA_X_INICIO + (VENTANA_ANCHO / 2), VENTANA_ALFEIZAR / 2, FONDO_Z);
    scene.add(fondoAbajo);

    const altoArriba = ALTO - VENTANA_Y_FIN;
    const fondoArriba = new THREE.Mesh(new THREE.BoxGeometry(VENTANA_ANCHO, altoArriba, GROSOR_FONDO), materialPared);
    fondoArriba.position.set(VENTANA_X_INICIO + (VENTANA_ANCHO / 2), VENTANA_Y_FIN + (altoArriba / 2), FONDO_Z);
    scene.add(fondoArriba);

    //Vidrio de la ventana
    const VIDRIO_GROSOR = 0.01;

    const vidrio = new THREE.Mesh(new THREE.BoxGeometry(VENTANA_ANCHO, VENTANA_ALTO, VIDRIO_GROSOR), new THREE.MeshStandardMaterial({ color: 0xbfd9e6, transparent: true, opacity: 0.25 }));
    vidrio.position.set(VENTANA_X_INICIO + (VENTANA_ANCHO / 2), VENTANA_ALFEIZAR + (VENTANA_ALTO / 2), FONDO_Z);
    scene.add(vidrio);

    //Cortina 
    const CORTINA_MARGEN = 0.10;
    const CORTINA_ANCHO = VENTANA_ANCHO + (CORTINA_MARGEN * 2);
    const CORTINA_ALTO = VENTANA_ALTO + (CORTINA_MARGEN * 2);
    const CORTINA_GROSOR = 0.03;
    const CORTINA_SEPARACION = 0.05;
    const CORTINA_ARRIBA = VENTANA_ALFEIZAR + VENTANA_ALTO + CORTINA_MARGEN;

    const materialCortina = new THREE.MeshStandardMaterial({ color: 0x2A2A2A });

    const cortina = new THREE.Mesh(new THREE.BoxGeometry(CORTINA_ANCHO, CORTINA_ALTO, CORTINA_GROSOR), materialCortina);
    cortina.position.set(VENTANA_X_INICIO + (VENTANA_ANCHO / 2), CORTINA_ARRIBA - (CORTINA_ALTO / 2), -(LARGO / 2) + CORTINA_SEPARACION + (CORTINA_GROSOR / 2));
    scene.add(cortina);

    const VELOCIDAD_CORTINA = 0.5;   // cuánta escala avanza por segundo
    let objetivoCortina = 1;          // 1 = bajada, 0.05 = enrollada
    let cortinaBajando = true;   // true = el último movimiento fue hacia abajo

    interactivos.push({
        nombre: 'Cortina',
        aviso: 'E para subir o bajar la cortina',
        descripcion: 'Sube o Baja la cortina',
        mesh: cortina,
        accion: function () {
            if (cortina.scale.y !== objetivoCortina) {
                objetivoCortina = cortina.scale.y;
            }
            else {
                // si llegó a un extremo, invertir la dirección
                if (cortina.scale.y === 1) {
                    cortinaBajando = false;
                }
                if (cortina.scale.y === 0.05) {
                    cortinaBajando = true;
                }
                // moverse según la dirección
                if (cortinaBajando === true) {
                    objetivoCortina = 1;
                } else {
                    objetivoCortina = 0.05;
                }
            }
        },

        actualizar: function (delta) {
            if (cortina.scale.y < objetivoCortina) {
                cortina.scale.y = cortina.scale.y + VELOCIDAD_CORTINA * delta;
                if (cortina.scale.y > objetivoCortina) {
                    cortina.scale.y = objetivoCortina;
                }
            }

            if (cortina.scale.y > objetivoCortina) {
                cortina.scale.y = cortina.scale.y - VELOCIDAD_CORTINA * delta;
                if (cortina.scale.y < objetivoCortina) {
                    cortina.scale.y = objetivoCortina;
                }
            }
            cortina.position.y = CORTINA_ARRIBA - (CORTINA_ALTO * cortina.scale.y) / 2;
        }
    });

    //pared de adelante
    const paredAdelante = new THREE.Mesh(new THREE.BoxGeometry(ANCHO + GROSOR_IZQUIERDA + GROSOR_DERECHA, ALTO, GROSOR_ADELANTE), materialPared);
    paredAdelante.position.set((PARED_X_INICIO + PARED_X_FIN) / 2, ALTO / 2, LARGO / 2 + GROSOR_ADELANTE / 2);
    scene.add(paredAdelante);

    //pared izquierda
    const paredIzquierda = new THREE.Mesh(new THREE.BoxGeometry(GROSOR_IZQUIERDA, ALTO, LARGO), materialPared);
    paredIzquierda.position.set(-(ANCHO / 2 + GROSOR_IZQUIERDA / 2), ALTO / 2, 0);
    scene.add(paredIzquierda);

    //pared derecha
    const paredDerecha = new THREE.Mesh(new THREE.BoxGeometry(GROSOR_DERECHA, ALTO, LARGO), materialPared);
    paredDerecha.position.set(ANCHO / 2 + GROSOR_DERECHA / 2, ALTO / 2, 0);
    scene.add(paredDerecha);

    //Techo
    const techo = new THREE.Mesh(new THREE.BoxGeometry(PARED_X_FIN - PARED_X_INICIO, 0.1, LARGO + GROSOR_FONDO + GROSOR_ADELANTE), materialPared);
    techo.position.set((PARED_X_INICIO + PARED_X_FIN) / 2, ALTO + 0.05, (GROSOR_ADELANTE - GROSOR_FONDO) / 2);
    scene.add(techo);

    //Escritorio
    const ESCRITORIO_LARGO = 1.60;
    const ESCRITORIO_ALTO = 0.75;
    const ESCRITORIO_FONDO = 0.60;
    const ESCRITORIO_SEPARACION = 0.80;

    const materialEscritorio = new THREE.MeshStandardMaterial({ color: 0x8C8279 });

    const escritorio = new THREE.Mesh(new THREE.BoxGeometry(ESCRITORIO_LARGO, ESCRITORIO_ALTO, ESCRITORIO_FONDO), materialEscritorio);
    escritorio.position.set(-(ANCHO / 2) + (ESCRITORIO_LARGO / 2), ESCRITORIO_ALTO / 2, (LARGO / 2) - ESCRITORIO_SEPARACION - (ESCRITORIO_FONDO / 2));
    scene.add(escritorio);

    escritorio.visible = false;
    cargarModelo('models/Mesa.glb', escritorio.position.x, 0, escritorio.position.z);
    muebles.push({
        nombre: 'Escritorio',
        descripcion: ' Escritorio de trabajo para el profesional, con espacio para computador y documentos.',
        mesh: escritorio,
        xMin: escritorio.position.x - (ESCRITORIO_LARGO / 2),
        xMax: escritorio.position.x + (ESCRITORIO_LARGO / 2),
        zMin: escritorio.position.z - (ESCRITORIO_FONDO / 2),
        zMax: escritorio.position.z + (ESCRITORIO_FONDO / 2),
    });

    //Sillon Izq
    const SILLON_X = 0.40;
    const SILLON_Y = 0.80;
    const SILLON_Z = 1.75;
    const SILLON_SEPARACION = 0.30;

    const materialSillones = new THREE.MeshStandardMaterial({ color: 0x96C3CE });

    const sillonIzquierdo = new THREE.Mesh(new THREE.BoxGeometry(SILLON_X, SILLON_Y, SILLON_Z), materialSillones);
    sillonIzquierdo.position.set(-(ANCHO / 2) + (SILLON_X / 2), SILLON_Y / 2, -(LARGO / 2) + SILLON_SEPARACION + (SILLON_Z / 2));
    scene.add(sillonIzquierdo);
    muebles.push({
        nombre: 'Sillon Izquierdo',
        descripcion: ' Sillón Izquierdo para pacientes en la zona de atención.',
        mesh: sillonIzquierdo,
        xMin: sillonIzquierdo.position.x - (SILLON_X / 2),
        xMax: sillonIzquierdo.position.x + (SILLON_X / 2),
        zMin: sillonIzquierdo.position.z - (SILLON_Z / 2),
        zMax: sillonIzquierdo.position.z + (SILLON_Z / 2),
    });

    //Sillon Der
    const sillonDerecho = new THREE.Mesh(new THREE.BoxGeometry(SILLON_X, SILLON_Y, SILLON_Z), materialSillones);
    sillonDerecho.position.set((ANCHO / 2) - (SILLON_X / 2), SILLON_Y / 2, -(LARGO / 2) + SILLON_SEPARACION + (SILLON_Z / 2));
    scene.add(sillonDerecho);
    muebles.push({
        nombre: 'Sillon Derecho',
        descripcion: ' Sillón Derecho para pacientes en la zona de atención.',
        mesh: sillonDerecho,
        xMin: sillonDerecho.position.x - (SILLON_X / 2),
        xMax: sillonDerecho.position.x + (SILLON_X / 2),
        zMin: sillonDerecho.position.z - (SILLON_Z / 2),
        zMax: sillonDerecho.position.z + (SILLON_Z / 2),
    });

    //Alfombra (sin collider: se puede pisar)
    const ALFOMBRA_X = 1.50;
    const ALFOMBRA_Z = 1.90;
    const ALFOMBRA_SEPARACION_X = 0.60; // distancia a la pared izquierda
    const ALFOMBRA_SEPARACION_Z = 0.25; // distancia a la pared del fondo

    cargarModelo('models/Alfombra.glb', -(ANCHO / 2) + ALFOMBRA_SEPARACION_X + (ALFOMBRA_X / 2), 0, -(LARGO / 2) + ALFOMBRA_SEPARACION_Z + (ALFOMBRA_Z / 2));

    //Repisa
    const REPISA_X = 1.40;
    const REPISA_Y = 1.40;
    const REPISA_Z = 0.65;
    const REPISA_SEPARACION = 2.50; // distancia a la pared del fondo

    const materialRepisa = new THREE.MeshStandardMaterial({ color: 0xA67B5B });

    const repisa = new THREE.Mesh(new THREE.BoxGeometry(REPISA_X, REPISA_Y, REPISA_Z), materialRepisa);
    repisa.position.set(-(ANCHO / 2) + (REPISA_X / 2), REPISA_Y / 2, -(LARGO / 2) + REPISA_SEPARACION + (REPISA_Z / 2));
    scene.add(repisa);

    repisa.visible = false;
    cargarModelo('models/Cajon.glb', repisa.position.x, 0, repisa.position.z);
    cargarModelo('models/Librera.glb', repisa.position.x, REPISA_Y / 2, repisa.position.z);
    cargarModelo('models/Libros.glb', repisa.position.x, REPISA_Y / 2, repisa.position.z);
    muebles.push({
        nombre: 'Cajonera y estantería',
        descripcion: ' Cajonera de cuatro cajones para guardar material de trabajo, con una estantería encima para libros y objetos de apoyo.',
        mesh: repisa,
        xMin: repisa.position.x - (REPISA_X / 2),
        xMax: repisa.position.x + (REPISA_X / 2),
        zMin: repisa.position.z - (REPISA_Z / 2),
        zMax: repisa.position.z + (REPISA_Z / 2),
    });

    //pufs
    const PUFS_X = 0.78;
    const PUFS_Y = 0.51;
    const PUFS_Z = 0.62;
    const PUFS_SEPARACION_X = 0.53;
    const PUFS_SEPARACION_Z = 0.19;

    const pufs = new THREE.Mesh(new THREE.BoxGeometry(PUFS_X, PUFS_Y, PUFS_Z));
    pufs.position.set((ANCHO / 2) - PUFS_SEPARACION_X - (PUFS_X / 2), PUFS_Y / 2, -(LARGO / 2) + PUFS_SEPARACION_Z + (PUFS_Z / 2));
    scene.add(pufs);
    pufs.visible = false;

    cargarModelo('models/Circular.glb', pufs.position.x, 0, pufs.position.z);
    muebles.push({
        nombre: 'Pufs',
        mesh: pufs,
        descripcion: ' Asientos bajos y cómodos, ideales para sesiones con niños o asientos extra en terapia familiar.',
        xMin: pufs.position.x - (PUFS_X / 2),
        xMax: pufs.position.x + (PUFS_X / 2),
        zMin: pufs.position.z - (PUFS_Z / 2),
        zMax: pufs.position.z + (PUFS_Z / 2),
    });

    // Todos los muebles también se pueden mirar con la E
    for (const m of muebles) {
        interactivos.push(m);
    }

    //Placa de la oficina
    const PLACA_X = 0.02;
    const PLACA_Y = 0.20;
    const PLACA_Z = 0.30;

    const placa = new THREE.Mesh(new THREE.BoxGeometry(PLACA_X, PLACA_Y, PLACA_Z), new THREE.MeshStandardMaterial({ color: 0xC8303F }));
    placa.position.set((ANCHO / 2) - (PLACA_X / 2), 1.50, 2.00);
    scene.add(placa);

    // Solo interactiva: NO va en muebles (no choca)
    interactivos.push({
        nombre: 'Oficina 2 · PsicoEspacios',
        aviso: 'E para leer la información de la habitación',
        descripcion: ' Box de atención en el Hub París-Londres. Mide 5,60 × 2,68 m (unos 15 m²). Cuenta con zona de atención con dos sillones, escritorio de trabajo y repisa.',
        mesh: placa,
    });

    //plafón del techo
    const PLAFON_RADIO = 0.30;
    const PLAFON_ALTO = 0.08;

    //Aro negro
    const cuerpoPlafon = new THREE.Mesh(new THREE.CylinderGeometry(PLAFON_RADIO, PLAFON_RADIO, PLAFON_ALTO, 32), new THREE.MeshStandardMaterial({ color: 0x1a1a1a }));
    cuerpoPlafon.position.set(0, ALTO - (PLAFON_ALTO / 2), 0);
    scene.add(cuerpoPlafon);

    //Disco brillante
    const discoLuz = new THREE.Mesh(new THREE.CylinderGeometry(PLAFON_RADIO * 0.8, PLAFON_RADIO * 0.8, 0.01, 32), new THREE.MeshBasicMaterial({ color: 0xfff1dd }));
    discoLuz.position.set(0, ALTO - PLAFON_ALTO, 0);
    scene.add(discoLuz);

    //La Luz
    const luzTecho = new THREE.SpotLight(0xffe6c4, 8, 0, Math.PI / 2.5, 0.8, 2);
    luzTecho.position.set(0, ALTO - PLAFON_ALTO - 0.05, 0);
    luzTecho.target.position.set(0, 0, 0);
    scene.add(luzTecho);
    scene.add(luzTecho.target);

    //Interruptor
    const INTERRUPTOR_X = 0.02;
    const INTERRUPTOR_Y = 0.12;
    const INTERRUPTOR_Z = 0.08;

    const interruptor = new THREE.Mesh(new THREE.BoxGeometry(INTERRUPTOR_X, INTERRUPTOR_Y, INTERRUPTOR_Z), new THREE.MeshStandardMaterial({ color: 0xeeeeed }));
    interruptor.position.set((ANCHO / 2) - (INTERRUPTOR_X / 2), 1.10, 1.70);
    scene.add(interruptor);

    interactivos.push({
        nombre: 'Interruptor',
        aviso: 'E para prender/apagar la luz',
        descripcion: 'Enciende o apaga la luz del techo.',
        mesh: interruptor,
        accion: () => {
            luzTecho.visible = !luzTecho.visible;   // si estaba prendida, se apaga, y al revés
            discoLuz.visible = luzTecho.visible;    // el disco brilla solo si la luz está prendida
        },
    });
}