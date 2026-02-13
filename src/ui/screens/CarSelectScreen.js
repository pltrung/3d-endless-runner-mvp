/**
 * Car Select — 3D car, carousel, stats, LET'S RIDE button.
 */

import * as THREE from 'three';
import { STATES, setState, getState, setSelectedCarId } from '../../game/GameState.js';
import { CARS } from '../../constants.js';
import { getScene } from '../../scene/SceneManager.js';

let carPreviewMesh;
const carGeometries = {};

function buildCarMesh(carId) {
  if (carGeometries[carId]) return carGeometries[carId].clone();
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.4, 0.7),
    new THREE.MeshStandardMaterial({ color: 0xff66aa, emissive: 0xff2288, emissiveIntensity: 0.5 })
  );
  body.position.y = 0.2;
  g.add(body);
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.35, 0.5),
    new THREE.MeshStandardMaterial({ color: 0xcc44aa, emissive: 0xaa2080, emissiveIntensity: 0.4 })
  );
  cabin.position.set(0, 0.5, 0);
  g.add(cabin);
  carGeometries[carId] = g;
  return g.clone();
}

export function render(container) {
  const scene = getScene();
  if (carPreviewMesh) scene.remove(carPreviewMesh);
  const id = getState().selectedCarId || 'neon';
  carPreviewMesh = buildCarMesh(id);
  carPreviewMesh.position.set(0, 0.5, 4);
  carPreviewMesh.scale.setScalar(1.5);
  scene.add(carPreviewMesh);

  container.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;padding:1.5rem;';
  wrap.innerHTML = `
    <div style="flex:1;display:flex;align-items:center;justify-content:center;position:relative;">
      <p id="car-name-bg" style="position:absolute;font-size:clamp(3rem,12vw,6rem);font-weight:800;text-transform:uppercase;color:rgba(255,100,255,0.12);white-space:nowrap;pointer-events:none;">${CARS.find(c => c.id === id)?.name || 'Neon Pulse'}</p>
    </div>
    <div class="glass-panel section-spacing" style="padding:1rem;display:flex;gap:1rem;align-items:center;justify-content:center;flex-wrap:wrap;" id="carousel"></div>
    <div class="glass-panel section-spacing" style="padding:1.25rem;max-width:280px;margin:0 auto 1rem auto;" id="stats-panel">
      <p class="ui-heading" style="font-size:1rem;margin-bottom:0.75rem;">Stats</p>
      <p id="stat-speed">Speed ★★★☆☆</p>
      <p id="stat-grip">Grip ★★★★☆</p>
      <p id="stat-boost">Boost ★★★☆☆</p>
    </div>
    <button class="cta-button" id="btn-lets-ride" style="align-self:center;">Let's Ride</button>
  `;
  container.appendChild(wrap);

  const carousel = wrap.querySelector('#carousel');
  CARS.forEach((car) => {
    const el = document.createElement('button');
    el.className = 'glass-panel';
    el.style.cssText = 'padding:0.75rem 1.25rem;border-radius:20px;border:2px solid transparent;cursor:pointer;transition:all 0.2s;background:rgba(30,15,45,0.7);color:#fff;';
    el.textContent = car.name;
    if (car.locked) {
      el.style.opacity = '0.5';
      el.style.cursor = 'not-allowed';
    } else {
      if (car.id === id) {
        el.style.borderColor = 'rgba(255,100,255,0.8)';
        el.style.transform = 'scale(1.05)';
        el.style.boxShadow = '0 0 24px rgba(255,100,255,0.4)';
      }
      el.onclick = () => {
        setSelectedCarId(car.id);
        if (carPreviewMesh) scene.remove(carPreviewMesh);
        carPreviewMesh = buildCarMesh(car.id);
        carPreviewMesh.position.set(0, 0.5, 4);
        carPreviewMesh.scale.setScalar(1.5);
        scene.add(carPreviewMesh);
        render(container);
      };
    }
    carousel.appendChild(el);
  });

  const cur = CARS.find((c) => c.id === id);
  if (cur) {
    wrap.querySelector('#car-name-bg').textContent = cur.name;
    wrap.querySelector('#stat-speed').textContent = 'Speed ' + '★'.repeat(cur.speed) + '☆'.repeat(5 - cur.speed);
    wrap.querySelector('#stat-grip').textContent = 'Grip ' + '★'.repeat(cur.grip) + '☆'.repeat(5 - cur.grip);
    wrap.querySelector('#stat-boost').textContent = 'Boost ' + '★'.repeat(cur.boost) + '☆'.repeat(5 - cur.boost);
  }

  wrap.querySelector('#btn-lets-ride').onclick = () => setState(STATES.HowToPlay);
}

export function updateCarRotation(dt) {
  if (carPreviewMesh) carPreviewMesh.rotation.y += dt * 0.6;
}

export function cleanup() {
  const scene = getScene();
  if (carPreviewMesh && scene) scene.remove(carPreviewMesh);
  carPreviewMesh = null;
}
