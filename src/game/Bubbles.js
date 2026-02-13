/**
 * Bubbles: collectibles, attraction (Magnetic), scoring, hot streak, flow meter.
 */

import * as THREE from 'three';
import { getState, STATES } from './GameState.js';
import {
  BUBBLE_BASE_VALUE,
  MULTIPLIER_PER_BUBBLE,
  MAX_MULTIPLIER,
  HOT_STREAK_COUNT,
  FLOW_CENTER_THRESHOLD,
  FLOW_FILL_RATE,
  FLOW_DRAIN_RATE,
  MAGNETIC_ATTRACTION_RADIUS,
} from '../constants.js';
import { getTrackCenterX } from './Track.js';
import { getTrackHalfWidth } from './Track.js';

const POOL_SIZE = 40;
const SPAWN_INTERVAL = 3.5;
const BUBBLE_RADIUS = 0.35;

let sceneRef;
const pool = [];
let active = [];
let nextSpawnZ = 15;

function createBubble() {
  const geo = new THREE.SphereGeometry(BUBBLE_RADIUS, 16, 16);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x88ccff,
    transparent: true,
    opacity: 0.85,
    emissive: 0x2288ff,
    emissiveIntensity: 0.25,
  });
  const m = new THREE.Mesh(geo, mat);
  m.visible = false;
  m.userData.passed = false;
  return m;
}

export function initBubbles(scene) {
  sceneRef = scene;
  nextSpawnZ = 15;
  active = [];
  pool.forEach((b) => {
    b.visible = false;
    scene.remove(b);
  });
  pool.length = 0;
  for (let i = 0; i < POOL_SIZE; i++) {
    const b = createBubble();
    pool.push(b);
    scene.add(b);
  }
}

export function updateBubbles(dt, playerPos, playerZ) {
  const state = getState();
  if (state.current !== STATES.Playing || !sceneRef) return;

  const halfWidth = getTrackHalfWidth();
  const trackCenterX = getTrackCenterX(state.timeElapsed);
  const magnetic = state.magneticActive > 0;
  const attractionRadius = magnetic ? MAGNETIC_ATTRACTION_RADIUS : 0.9;
  const crown = state.crownActive > 0;

  if (playerZ + 20 > nextSpawnZ) {
    const curve = getTrackCenterX(nextSpawnZ * 0.1);
    const x = curve + (Math.random() - 0.5) * halfWidth * 1.4;
    let b = pool.find((o) => !o.visible);
    if (!b) {
      b = active.shift();
      if (b) b.visible = false;
    }
    if (b) {
      b.position.set(x, 0.5 + Math.random() * 0.2, nextSpawnZ);
      b.userData.passed = false;
      b.visible = true;
      active.push(b);
    }
    nextSpawnZ += SPAWN_INTERVAL + Math.random() * 2;
  }

  active.forEach((b) => {
    b.position.y = 0.5 + Math.sin(Date.now() * 0.003 + b.position.z) * 0.1;

    const dx = playerPos.x - b.position.x;
    const dz = playerPos.z - b.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);

    if (magnetic && dist < attractionRadius && dist > 0.01) {
      const pull = (1 - dist / attractionRadius) * 8 * dt;
      b.position.x += (dx / dist) * pull;
      b.position.z += (dz / dist) * pull;
    }

    if (b.position.z + 1 < playerZ && !b.userData.passed) {
      b.userData.passed = true;
      state.bubblesMissed++;
      state.consecutiveBubbles = 0;
      if (state.bubblesMissed >= 3) state.hotStreak = false;
      if (state.bubblesMissed >= 3) state.multiplier = 1;
    }

    if (Math.abs(dx) < 0.7 && Math.abs(dz) < 1) {
      const value = BUBBLE_BASE_VALUE;
      state.bubbleScore += crown ? value * 2 : value;
      state.multiplier = Math.min(state.multiplier + MULTIPLIER_PER_BUBBLE, MAX_MULTIPLIER);
      state.bubblesCollected++;
      state.consecutiveBubbles++;
      if (state.consecutiveBubbles >= HOT_STREAK_COUNT) state.hotStreak = true;
      state.flowMeter = Math.min(1, state.flowMeter + FLOW_FILL_RATE);
      b.visible = false;
      active.splice(active.indexOf(b), 1);
    }

    if (b.position.z < playerZ - 6) {
      b.visible = false;
      active.splice(active.indexOf(b), 1);
    }
  });

  if (Math.abs(playerPos.x - trackCenterX) < halfWidth * FLOW_CENTER_THRESHOLD) {
    state.flowMeter = Math.min(1, state.flowMeter + FLOW_FILL_RATE * dt);
  } else {
    state.flowMeter = Math.max(0, state.flowMeter - FLOW_DRAIN_RATE * dt);
  }
}

export function getBubbleScoreMultiplier() {
  const state = getState();
  let mult = state.multiplier;
  if (state.hotStreak) mult *= 2;
  return mult;
}
