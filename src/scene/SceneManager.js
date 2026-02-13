/**
 * Three.js scene, camera, renderer, bloom (UnrealBloomPass), neon background.
 */

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BLOOM_STRENGTH, BLOOM_RADIUS, BLOOM_THRESHOLD, BACKGROUND_SPHERE_COUNT } from '../constants.js';

let scene, camera, renderer, composer, bloomPass;
let backgroundSpheres = [];

export function initScene(canvas) {
  const w = window.innerWidth;
  const h = window.innerHeight;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0614);
  scene.fog = new THREE.FogExp2(0x1a0a24, 0.02);

  camera = new THREE.PerspectiveCamera(55, w / h, 0.1, 1000);
  camera.position.set(0, 4, -10);
  camera.lookAt(0, 2, 8);

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(
    new THREE.Vector2(w, h),
    BLOOM_STRENGTH,
    BLOOM_RADIUS,
    BLOOM_THRESHOLD
  );
  composer.addPass(bloomPass);

  scene.add(new THREE.AmbientLight(0x442266, 0.5));
  const dir = new THREE.DirectionalLight(0xffaaff, 0.7);
  dir.position.set(5, 12, 5);
  scene.add(dir);

  const sphereGeo = new THREE.SphereGeometry(2, 24, 24);
  for (let i = 0; i < BACKGROUND_SPHERE_COUNT; i++) {
    const hue = 0.78 + Math.random() * 0.15;
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setHSL(hue, 0.7, 0.35),
    });
    const mesh = new THREE.Mesh(sphereGeo, mat);
    mesh.position.set(
      (Math.random() - 0.5) * 50,
      (Math.random() - 0.5) * 25,
      (Math.random() - 0.5) * 60 - 20
    );
    scene.add(mesh);
    backgroundSpheres.push(mesh);
  }

  window.addEventListener('resize', onResize);
  return { scene, camera, renderer, composer };
}

function onResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  bloomPass.resolution.set(w, h);
  composer.setSize(w, h);
  composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}

export function getScene() {
  return scene;
}

export function getCamera() {
  return camera;
}

export function getRenderer() {
  return renderer;
}

export function getComposer() {
  return composer;
}

export function render() {
  if (composer) composer.render();
  else if (renderer && scene && camera) renderer.render(scene, camera);
}
