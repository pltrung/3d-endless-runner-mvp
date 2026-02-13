/**
 * Power-up pickups: Magnetic Force, Crown of Triumph, Jewel Jackpot.
 */

import * as THREE from 'three';
import { getState, STATES } from './GameState.js';
import {
  POWERUP_MAGNETIC_DURATION,
  POWERUP_CROWN_DURATION,
  POWERUP_JEWEL_INSTANT_POINTS,
} from '../constants.js';

const PICKUP_RADIUS = 0.4;
const POOL = 6;
const SPAWN_CHANCE = 0.08;

let sceneRef;
const pools = { magnetic: [], crown: [], jewel: [] };
const types = [
  { id: 'magnetic', color: 0x66ccff, duration: POWERUP_MAGNETIC_DURATION },
  { id: 'crown', color: 0xffcc00, duration: POWERUP_CROWN_DURATION },
  { id: 'jewel', color: 0xff66aa, instant: true },
];

function createPickup(typeId) {
  const t = types.find((x) => x.id === typeId);
  const geo = new THREE.SphereGeometry(PICKUP_RADIUS, 12, 12);
  const mat = new THREE.MeshStandardMaterial({
    color: t.color,
    emissive: t.color,
    emissiveIntensity: 0.5,
  });
  const m = new THREE.Mesh(geo, mat);
  m.visible = false;
  m.userData.type = typeId;
  return m;
}

function getPool(typeId) {
  if (!pools[typeId]) pools[typeId] = [];
  while (pools[typeId].length < POOL) {
    const p = createPickup(typeId);
    pools[typeId].push(p);
    if (sceneRef) sceneRef.add(p);
  }
  return pools[typeId];
}

export function initPowerUps(scene) {
  sceneRef = scene;
  types.forEach((t) => {
    getPool(t.id).forEach((m) => {
      m.visible = false;
      if (sceneRef && m.parent !== sceneRef) sceneRef.add(m);
    });
  });
}

export function trySpawnPowerUp(z, trackCenterX, halfWidth) {
  if (Math.random() > SPAWN_CHANCE) return;
  const type = types[Math.floor(Math.random() * types.length)];
  const pool = getPool(type.id);
  const p = pool.find((m) => !m.visible);
  if (!p) return;
  const x = trackCenterX + (Math.random() - 0.5) * halfWidth * 1.2;
  p.position.set(x, 0.5, z);
  p.visible = true;
  p.userData.type = type.id;
}

export function updatePowerUps(dt, playerPos) {
  const state = getState();
  if (state.current !== STATES.Playing) return;

  if (state.magneticActive > 0) state.magneticActive -= dt;
  if (state.crownActive > 0) state.crownActive -= dt;

  types.forEach((t) => {
    getPool(t.id).forEach((m) => {
      if (!m.visible) return;
      m.position.y = 0.5 + Math.sin(Date.now() * 0.002 + m.position.z) * 0.06;
      const dx = playerPos.x - m.position.x;
      const dz = playerPos.z - m.position.z;
      if (Math.abs(dx) < 0.8 && Math.abs(dz) < 1.2) {
        if (t.instant) {
          state.bubbleScore += POWERUP_JEWEL_INSTANT_POINTS;
        } else {
          if (t.id === 'magnetic') state.magneticActive = t.duration;
          if (t.id === 'crown') state.crownActive = t.duration;
        }
        m.visible = false;
      }
      if (m.position.z < playerPos.z - 8) m.visible = false;
    });
  });
}
