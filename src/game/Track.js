/**
 * Emissive neon track with center curve. Pooled segments.
 */

import * as THREE from 'three';
import {
  TRACK_HALF_WIDTH,
  SEGMENT_LENGTH,
  TRACK_CURVE_FREQ_BASE,
  TRACK_CURVE_AMP_BASE,
  TRACK_CURVE_RAMP,
} from '../constants.js';
import { getState } from './GameState.js';

const SEGMENTS_AHEAD = 6;
const POOL_SIZE = 12;

let sceneRef;
const pool = [];
let used = [];
let nextZ = 0;

function getCurveAmp() {
  const t = getState().timeElapsed || 0;
  return TRACK_CURVE_AMP_BASE + t * TRACK_CURVE_RAMP;
}

function getCurveFreq() {
  const t = getState().timeElapsed || 0;
  return TRACK_CURVE_FREQ_BASE + t * TRACK_CURVE_RAMP * 0.5;
}

export function getTrackCenterX(time) {
  const amp = getCurveAmp();
  const freq = getCurveFreq();
  return Math.sin(time * freq) * amp;
}

function createSegment() {
  const g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(TRACK_HALF_WIDTH * 2, SEGMENT_LENGTH, 1, 1);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x2a0a3a,
    emissive: 0x8822cc,
    emissiveIntensity: 0.5,
    side: THREE.DoubleSide,
  });
  const road = new THREE.Mesh(geo, mat);
  road.rotation.x = -Math.PI / 2;
  g.add(road);
  const edgeMat = new THREE.MeshBasicMaterial({
    color: 0xff44cc,
    transparent: true,
    opacity: 0.9,
  });
  const edge = new THREE.Mesh(new THREE.BoxGeometry(TRACK_HALF_WIDTH * 2 + 0.2, 0.12, 0.25), edgeMat);
  edge.position.set(0, 0.06, 0);
  g.add(edge);
  g.visible = false;
  g.userData.baseZ = 0;
  return g;
}

function spawnSegment() {
  let seg = pool.find((s) => !s.visible);
  if (!seg) {
    seg = used.shift();
    if (!seg) return;
    seg.visible = false;
  }
  const curve = getTrackCenterX(nextZ * 0.1);
  seg.position.set(-curve, 0, nextZ);
  seg.rotation.z = 0;
  seg.userData.baseZ = nextZ;
  seg.visible = true;
  used.push(seg);
  nextZ += SEGMENT_LENGTH;
}

export function initTrack(scene) {
  sceneRef = scene;
  nextZ = 0;
  used = [];
  pool.forEach((s) => {
    s.visible = false;
    scene.remove(s);
  });
  pool.length = 0;
  for (let i = 0; i < POOL_SIZE; i++) {
    const seg = createSegment();
    pool.push(seg);
    scene.add(seg);
  }
  const playerZ = 0;
  nextZ = Math.floor(playerZ / SEGMENT_LENGTH) * SEGMENT_LENGTH;
  for (let i = 0; i < SEGMENTS_AHEAD; i++) spawnSegment();
}

export function updateTrack(playerZ) {
  if (!sceneRef) return;
  while (playerZ + SEGMENT_LENGTH * SEGMENTS_AHEAD > nextZ) spawnSegment();
  used.forEach((seg) => {
    if (seg.userData.baseZ + SEGMENT_LENGTH < playerZ - 4) {
      seg.visible = false;
      used.splice(used.indexOf(seg), 1);
    }
  });
}

export function getTrackHalfWidth() {
  return TRACK_HALF_WIDTH;
}
