import * as THREE from 'three';
import './style.css';
import { Sky } from 'three/addons/objects/Sky.js'
import { crearSala, interactivos } from './world/room.js';
import { crearCalle } from './world/street.js';
import { crearControlesEscritorio, moverRig, objetoMirado } from './controls/desktopControls.js';

//Variables globales
const ALTURA_OJOS = 1.60; //Altura de los ojos del usuario promedio en metros
const VELOCIDAD_LETRAS = 40;   // letras por segundo
let textoCompleto = '';
let letrasMostradas = 0;

//Renderizado: Dibuja la escena en un canvas 
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.toneMappingExposure = 1.0;
document.querySelector('#app').appendChild(renderer.domElement);

const aviso = document.getElementById('aviso');
const info = document.getElementById('info');
const infoTitulo = document.getElementById('info-titulo');
const infoTexto = document.getElementById('info-texto');
const mira = document.getElementById('mira');
let panelAbierto = false;
let cercano = null;

//Escena: Contenedor de objetos, luces y cámaras
const scene = new THREE.Scene();

//Cielo
const sky = new Sky();
sky.scale.setScalar(900);
scene.add(sky);

const ELEVACION_SOL = 40;
const AZIMUT_SOL = 180;

const sol = new THREE.Vector3();
sol.setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - ELEVACION_SOL), THREE.MathUtils.degToRad(AZIMUT_SOL));
sky.material.uniforms.sunPosition.value.copy(sol);
sky.material.uniforms.turbidity.value = 1;

//Camara: Define el punto de vista desde el que se observa la escena
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);

//Rig: Permite controlar la cámara con el mouse
const rig = new THREE.Group();
rig.position.set(96, 0, 37.25);
rig.rotation.y = -Math.PI / 2;
scene.add(rig);

rig.add(camera);
camera.position.set(0, ALTURA_OJOS, 0);

//Controles: Permite mover la cámara con el mouse y el teclado
const { controls, keys } = crearControlesEscritorio(camera, renderer.domElement);

//Luces: Iluminan la escena y los objetos
const hemiLight = new THREE.HemisphereLight(0xffe0c8, 0xb8a48f, 1);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffd2a1, 2.5);
dirLight.position.copy(sol).multiplyScalar(10);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);

dirLight.shadow.camera.left = -6;
dirLight.shadow.camera.right = 6;
dirLight.shadow.camera.top = 6;
dirLight.shadow.camera.bottom = -6;
dirLight.shadow.normalBias = 0.02;

scene.add(dirLight);

//Geometría: Define la forma de los objetos
crearSala(scene);
scene.traverse((objeto) => {
  if (objeto.isMesh && objeto !== sky) {
    objeto.castShadow = true;
    objeto.receiveShadow = true;

    if (objeto.material.transparent) {
      objeto.castShadow = false;
    }
  }
});
crearCalle(scene);

//Animación: Actualiza la escena y la cámara en cada frame
let tiempoAnterior = 0;

function animate(tiempo) {
  const delta = (tiempo - tiempoAnterior) / 1000; // tiempo en segundos
  tiempoAnterior = tiempo;

  for (const obj of interactivos) {
    if (obj.actualizar) {
      obj.actualizar(delta);
    }
  }

  if (panelAbierto === true && letrasMostradas < textoCompleto.length) {
    letrasMostradas = letrasMostradas + VELOCIDAD_LETRAS * delta;
    if (letrasMostradas > 0) {
        infoTexto.textContent = textoCompleto.slice(0, Math.floor(letrasMostradas));
    }
}

  if (panelAbierto === false) {
    moverRig(rig, camera, keys, delta);

    // Luz según la zona: cálida en la oficina, blanca en la calle
    if (rig.position.x < 50){
      hemiLight.color.set(0xffe0c8);
      dirLight.color.set(0xffd2a1);
    }
    else if (rig.position.x >= 50){
      hemiLight.color.set(0xffffff);
      dirLight.color.set(0xe0e0e0);
    }

    cercano = objetoMirado(camera);

    if (cercano === null) {
      aviso.style.display = 'none';
    }
    if (cercano !== null) {
      aviso.style.display = 'block';
      if (cercano.aviso) {
        aviso.textContent = cercano.aviso;
      }
      else {
        aviso.textContent = 'Presiona E para ver la información';
      }
    }
  }

  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

// Ajustar al cambiar el tamaño de la ventana
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

document.addEventListener('keydown', (event) => {
  if (event.code === 'KeyE') {
    if (panelAbierto === true) {
      // cerrar el panel
      info.classList.remove('abierto');
      mira.style.display = 'block';
      controls.enabled = true;
      panelAbierto = false;
    } else {
      if (cercano !== null) {
        if (cercano.accion !== undefined) {
          cercano.accion();
        }
        if (cercano.accion === undefined) {
          // abrir el panel
          infoTitulo.textContent = cercano.nombre;
          textoCompleto = cercano.descripcion;
          letrasMostradas = -12;
          infoTexto.textContent = '';
          info.classList.add('abierto');
          mira.style.display = 'none';
          controls.enabled = false;
          aviso.style.display = 'none';
          panelAbierto = true;
        }
      }
    }
  }
});