/**
 * Central game state — single source of truth for all screens and gameplay.
 */

export const STATES = {
  Start: 'Start',
  CarSelect: 'CarSelect',
  HowToPlay: 'HowToPlay',
  Playing: 'Playing',
  GameOver: 'GameOver',
  Leaderboard: 'Leaderboard',
};

const state = {
  current: STATES.Start,
  selectedCarId: 'neon',
  forwardSpeed: 14,
  timeElapsed: 0,
  chargeTime: 0,
  lateralVelocity: 0,
  trackCenterX: 0,
  falling: false,
  fallVelocityY: 0,
  distanceScore: 0,
  bubbleScore: 0,
  multiplier: 1,
  finalScore: 0,
  durationSeconds: 0,
  bubblesCollected: 0,
  consecutiveBubbles: 0,
  bubblesMissed: 0,
  hotStreak: false,
  flowMeter: 0,
  magneticActive: 0,
  crownActive: 0,
  spaceHeld: false,
};

export function getState() {
  return state;
}

export function setState(s) {
  state.current = s;
}

export function getSelectedCarId() {
  return state.selectedCarId;
}

export function setSelectedCarId(id) {
  state.selectedCarId = id;
}

export function resetForPlay() {
  state.current = STATES.Playing;
  state.timeElapsed = 0;
  state.chargeTime = 0;
  state.lateralVelocity = 0;
  state.trackCenterX = 0;
  state.falling = false;
  state.fallVelocityY = 0;
  state.distanceScore = 0;
  state.bubbleScore = 0;
  state.multiplier = 1;
  state.bubblesCollected = 0;
  state.consecutiveBubbles = 0;
  state.bubblesMissed = 0;
  state.hotStreak = false;
  state.flowMeter = 0;
  state.magneticActive = 0;
  state.crownActive = 0;
  state.finalScore = 0;
  state.durationSeconds = 0;
}

export function setGameOverFinalScore(score) {
  state.finalScore = score;
  state.durationSeconds = Math.round(state.timeElapsed);
}

export function easeOutQuad(t) {
  return t * (2 - t);
}
