/**
 * Entry: Vite + Three.js, game loop, state machine, screens.
 * Supabase auth + leaderboard integrated.
 */

import { initScene, getScene, getCamera, render } from './scene/SceneManager.js';
import { getState, STATES, resetForPlay } from './game/GameState.js';
import { initTrack, updateTrack, getTrackCenterX, getTrackHalfWidth } from './game/Track.js';
import { initPlayer, updatePlayer, getPlayerPosition, onSpaceDown, onSpaceUp, chargeShift, setSpaceHeld } from './game/Player.js';
import { initBubbles, updateBubbles } from './game/Bubbles.js';
import { initPowerUps, updatePowerUps, trySpawnPowerUp } from './game/PowerUps.js';
import { render as renderStart } from './ui/screens/StartScreen.js';
import { render as renderCarSelect, updateCarRotation, cleanup as cleanupCarSelect } from './ui/screens/CarSelectScreen.js';
import { render as renderHowToPlay } from './ui/screens/HowToPlayScreen.js';
import { render as renderPlayingHUD, update as updatePlayingHUD } from './ui/screens/PlayingHUD.js';
import { render as renderGameOver } from './ui/screens/GameOverScreen.js';
import { render as renderLeaderboard } from './ui/screens/LeaderboardScreen.js';

const canvas = document.getElementById('game-canvas');
const uiRoot = document.getElementById('ui-root');
if (!canvas || !uiRoot) throw new Error('Missing #game-canvas or #ui-root');

initScene(canvas);
const scene = getScene();
const camera = getCamera();

initTrack(scene);
initPlayer(scene);
initBubbles(scene);
initPowerUps(scene);

function showScreen() {
  const state = getState().current;
  if (state === STATES.Start) renderStart(uiRoot);
  else if (state === STATES.CarSelect) renderCarSelect(uiRoot);
  else if (state === STATES.HowToPlay) renderHowToPlay(uiRoot);
  else if (state === STATES.Playing) {
    renderPlayingHUD(uiRoot);
  } else if (state === STATES.GameOver) renderGameOver(uiRoot);
  else if (state === STATES.Leaderboard) renderLeaderboard(uiRoot);
}

showScreen();

document.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    setSpaceHeld(true);
    onSpaceDown();
  }
});
document.addEventListener('keyup', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    setSpaceHeld(false);
    onSpaceUp();
  }
});

let lastTime = performance.now();

function updateCamera(dt) {
  const state = getState();
  if (state.current !== STATES.Playing) return;
  const pos = getPlayerPosition();
  if (!pos) return;
  const speed = state.forwardSpeed || 14;
  const targetZ = pos.z - 10 - speed * 0.12;
  const targetY = pos.y + 3.5 + speed * 0.04;
  const targetX = pos.x * 0.25;
  camera.position.x += (targetX - camera.position.x) * 0.1;
  camera.position.y += (targetY - camera.position.y) * 0.1;
  camera.position.z += (targetZ - camera.position.z) * 0.1;
  const lookZ = pos.z + 16;
  const lookY = pos.y + 1.5;
  camera.lookAt(pos.x * 0.4, lookY, lookZ);
  camera.fov += (55 + Math.min((speed - 14) * 0.6, 10) - camera.fov) * 0.05;
  camera.updateProjectionMatrix();
}

function gameLoop(time) {
  requestAnimationFrame(gameLoop);
  const dt = Math.min((time - lastTime) / 1000, 0.1);
  lastTime = time;

  const state = getState().current;

  if (state === STATES.CarSelect) {
    updateCarRotation(dt);
    showScreen();
  }

  if (state === STATES.Playing) {
    if (getState().spaceHeld) chargeShift(dt);
    updatePlayer(dt);
    const pos = getPlayerPosition();
    updateTrack(pos.z);
    updateBubbles(dt, pos, pos.z);
    if (Math.random() < 0.015) trySpawnPowerUp(pos.z + 12, getTrackCenterX(getState().timeElapsed), getTrackHalfWidth());
    updatePowerUps(dt, pos);
    updateCamera(dt);
    updatePlayingHUD();
    if (getState().current === STATES.GameOver) showScreen();
  }

  render();
}

let lastState = getState().current;

requestAnimationFrame(gameLoop);

function tick() {
  const now = getState().current;
  if (lastState !== now) {
    if (now === STATES.Playing) {
      resetForPlay();
      initTrack(scene);
      initPlayer(scene);
      initBubbles(scene);
      initPowerUps(scene);
    }
    if (now !== STATES.CarSelect) cleanupCarSelect();
    lastState = now;
    showScreen();
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
