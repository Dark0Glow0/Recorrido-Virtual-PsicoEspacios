import * as THREE from 'three';
import './style.css';

//Variables globales
const ALTURA_OJOS = 1.65; //Altura de los ojos del usuario promedio en metros

//Renderizado: Dibuja la escena en un canvas 
const renderer = new THREE.WebGLRenderer({antialias: true});
renderer.setSize(window.innerWidth, window.innerHeight);
document.querySelector('#app').appendChild(renderer.domElement);

//Escena: Contenedor de objetos, luces y cámaras
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xfbf5f2);

//Camara: Define el punto de vista desde el que se observa la escena
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, ALTURA_OJOS, 5);

//Luces: Iluminan la escena y los objetos
const hemiLight = new THREE.HemisphereLight(0xffe0c8, 0x5a4636, 1);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffd2a1, 2.5);
dirLight.position.set(10, 2, 3);
scene.add(dirLight);

//Geometría: Define la forma de los objetos
const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({color: 0x7a9e9f}));
box.position.set(0, 0.5, 0);
scene.add(box);

//Animación: Actualiza la escena y la cámara en cada frame
function animate(){
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

// Ajustar al cambiar el tamaño de la ventana
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});