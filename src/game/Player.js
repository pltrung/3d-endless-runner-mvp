/**
 * Car with underglow, steering (charge/release), alignment, lean, fall.
 */

import * as THREE from 'three';
import { getState, STATES, easeOutQuad, setGameOverFinalScore } from './GameState.js';
import {
  BASE_SPEED,
  SPEED_RAMP_PER_SEC,
  MAX_SPEED,
  MAX_CHARGE_TIME,
  BASE_SHIFT_FORCE,
  LATERAL_FRICTION,
  ALIGNMENT_FORCE,
  CAR_LEAN_FACTOR,
  FALL_GRAVITY,
  FALL_GAME_OVER_Y,
  HOT_STREAK_SPEED_BONUS,
} from '../constants.js';
import { getTrackCenterX } from './Track.js';
import { getTrackHalfWidth } from './Track.js';

let carMesh, trailGroup;
const trailParticles = [];
const TRAIL_SIZE = 30;

export function initPlayer(scene) {
  if (carMesh) {
    scene.remove(carMesh);
    if (trailGroup) scene.remove(trailGroup);
  }

  const car = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.4, 0.7),
    new THREE.MeshStandardMaterial({
      color: 0xff66aa,
      emissive: 0xff2288,
      emissiveIntensity: 0.6,
    })
  );
  body.position.y = 0.2;
  car.add(body);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.35, 0.5),
    new THREE.MeshStandardMaterial({
      color: 0xcc44aa,
      emissive: 0xaa2080,
      emissiveIntensity: 0.4,
    })
  );
  cabin.position.set(0, 0.5, 0);
  car.add(cabin);

  const underglow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 0.8),
    new THREE.MeshBasicMaterial({
      color: 0xff44cc,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
    })
  );
  underglow.rotation.x = -Math.PI / 2;
  underglow.position.y = 0.02;
  car.add(underglow);

  car.position.set(0, 0.5, 0);
  scene.add(car);
  carMesh = car;

  trailGroup = new THREE.Group();
  for (let i = 0; i < TRAIL_SIZE; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff88cc, transparent: true, opacity: 0.5 })
    );
    p.visible = false;
    trailGroup.add(p);
    trailParticles.push({ mesh: p, life: 0, maxLife: 0.35 });
  }
  scene.add(trailGroup);
}

function spawnTrail() {
  if (!carMesh) return;
  const hotStreak = getState().hotStreak;
  for (const p of trailParticles) {
    if (p.life <= 0) {
      p.mesh.position.copy(carMesh.position);
      p.mesh.position.y -= 0.15;
      p.mesh.material.color.setHex(hotStreak ? 0xff4444 : 0xff88cc);
      p.mesh.visible = true;
      p.life = p.maxLife;
      break;
    }
  }
}

function updateTrail(dt) {
  trailParticles.forEach((p) => {
    if (p.life > 0) {
      p.life -= dt;
      p.mesh.material.opacity = (p.life / p.maxLife) * 0.5;
      if (p.life <= 0) p.mesh.visible = false;
    }
  });
}

export function getPlayerMesh() {
  return carMesh;
}

export function getPlayerPosition() {
  return carMesh ? carMesh.position.clone() : new THREE.Vector3(0, 0, 0);
}

export function updatePlayer(dt) {
  const state = getState();
  if (state.current !== STATES.Playing || !carMesh) return;

  if (state.falling) {
    state.fallVelocityY -= FALL_GRAVITY * dt;
    carMesh.position.y += state.fallVelocityY * dt;
    carMesh.rotation.x += dt * 2;
    if (carMesh.position.y < FALL_GAME_OVER_Y) {
      const score = Math.floor(state.distanceScore + state.bubbleScore * state.multiplier);
      setGameOverFinalScore(score);
      state.current = STATES.GameOver;
    }
    return;
  }

  state.timeElapsed += dt;
  const speedRamp = state.timeElapsed * SPEED_RAMP_PER_SEC;
  let forwardSpeed = BASE_SPEED + speedRamp;
  forwardSpeed = Math.min(forwardSpeed, MAX_SPEED);
  if (state.hotStreak) forwardSpeed *= HOT_STREAK_SPEED_BONUS;
  state.forwardSpeed = forwardSpeed;

  carMesh.position.z += forwardSpeed * dt;
  const flowBonus = state.flowMeter >= 1 ? 1.2 : 1;
  state.distanceScore += forwardSpeed * dt * flowBonus;

  const trackCenterX = getTrackCenterX(state.timeElapsed);
  state.trackCenterX = trackCenterX;
  const halfWidth = getTrackHalfWidth();

  state.lateralVelocity *= LATERAL_FRICTION;
  const alignmentForce = (trackCenterX - carMesh.position.x) * ALIGNMENT_FORCE;
  state.lateralVelocity += alignmentForce;
  carMesh.position.x += state.lateralVelocity * dt;

  carMesh.rotation.z = -state.lateralVelocity * CAR_LEAN_FACTOR;

  if (Math.abs(carMesh.position.x - trackCenterX) > halfWidth) {
    state.falling = true;
    state.fallVelocityY = 0;
  }

  if (Math.random() < 0.35) spawnTrail();
  updateTrail(dt);
}

export function onSpaceDown() {}
export function onSpaceUp() {
  const state = getState();
  if (state.current !== STATES.Playing) return;
  const chargeRatio = Math.min(Math.max(state.chargeTime / MAX_CHARGE_TIME, 0), 1);
  const impulse = BASE_SHIFT_FORCE * easeOutQuad(chargeRatio);
  state.lateralVelocity += -impulse;
  state.chargeTime = 0;
}

export function chargeShift(dt) {
  const state = getState();
  if (state.current !== STATES.Playing) return;
  state.chargeTime = Math.min(state.chargeTime + dt, MAX_CHARGE_TIME);
}

export function isSpaceHeld() {
  return getState().spaceHeld;
}

export function setSpaceHeld(v) {
  getState().spaceHeld = v;
}
