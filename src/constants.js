/**
 * TUNING CONSTANTS — adjust gameplay and feel here.
 */

export const BASE_SPEED = 14;
export const SPEED_RAMP_PER_SEC = 0.4;
export const MAX_SPEED = 28;

export const TRACK_HALF_WIDTH = 2.8;
export const TRACK_CURVE_FREQ_BASE = 0.08;
export const TRACK_CURVE_AMP_BASE = 1.2;
export const TRACK_CURVE_RAMP = 0.002;
export const SEGMENT_LENGTH = 12;

export const MAX_CHARGE_TIME = 0.6;
export const BASE_SHIFT_FORCE = 2.0;
export const LATERAL_FRICTION = 0.92;
export const ALIGNMENT_FORCE = 0.02;
export const CAR_LEAN_FACTOR = 0.05;

export const FALL_GRAVITY = 20;
export const FALL_GAME_OVER_Y = -12;

export const BUBBLE_BASE_VALUE = 25;
export const MULTIPLIER_PER_BUBBLE = 0.1;
export const MAX_MULTIPLIER = 10;

export const HOT_STREAK_COUNT = 5;
export const HOT_STREAK_SPEED_BONUS = 1.2;
export const HOT_STREAK_MULTIPLIER = 2;

export const FLOW_CENTER_THRESHOLD = 0.6;
export const FLOW_FILL_RATE = 0.15;
export const FLOW_DRAIN_RATE = 0.05;
export const FLOW_FULL_BONUS_SCORE = 1.2;

export const POWERUP_MAGNETIC_DURATION = 8;
export const POWERUP_CROWN_DURATION = 10;
export const POWERUP_JEWEL_INSTANT_POINTS = 100;
export const MAGNETIC_ATTRACTION_RADIUS = 2.5;

export const RANKS = [
  { name: 'Rookie', min: 0, max: 500 },
  { name: 'Explorer', min: 500, max: 1500 },
  { name: 'Drifter', min: 1500, max: 3000 },
  { name: 'Cosmic Rider', min: 3000, max: Infinity },
];

export const BLOOM_STRENGTH = 0.8;
export const BLOOM_RADIUS = 0.6;
export const BLOOM_THRESHOLD = 0.3;
export const BACKGROUND_SPHERE_COUNT = 12;
export const TRAIL_PARTICLE_LIFETIME = 0.4;

export const CARS = [
  { id: 'neon', name: 'Neon Pulse', speed: 3, grip: 4, boost: 3, locked: false },
  { id: 'phantom', name: 'Phantom', speed: 4, grip: 3, boost: 4, locked: false },
  { id: 'cosmic', name: 'Cosmic', speed: 5, grip: 5, boost: 5, locked: true },
];

// Anti-cheat: max score per run and min duration (seconds)
export const RUN_MAX_SCORE = 100000;
export const RUN_MIN_DURATION_SECONDS = 5;
export const RUN_MAX_AVG_SPEED = 50;
