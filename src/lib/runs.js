/**
 * Submit run and validate (anti-cheat). Leaderboard fetch.
 */

import { supabase, isSupabaseConfigured } from './supabaseClient.js';
import { getState } from '../game/GameState.js';
import { RANKS, RUN_MAX_SCORE, RUN_MIN_DURATION_SECONDS, RUN_MAX_AVG_SPEED } from '../constants.js';

function getRankName(score) {
  for (const r of RANKS) {
    if (score >= r.min && score < r.max) return r.name;
  }
  return RANKS[RANKS.length - 1].name;
}

function validateRun(payload) {
  const { score, duration_seconds, distance_score } = payload;
  if (duration_seconds < RUN_MIN_DURATION_SECONDS) return { ok: false, reason: 'Run too short' };
  if (score > RUN_MAX_SCORE) return { ok: false, reason: 'Score over limit' };
  if (duration_seconds <= 0) return { ok: false, reason: 'Invalid duration' };
  const avgSpeed = distance_score / duration_seconds;
  if (avgSpeed > RUN_MAX_AVG_SPEED) return { ok: false, reason: 'Unrealistic speed' };
  return { ok: true };
}

export async function submitRun(userId) {
  if (!isSupabaseConfigured() || !userId) return { ok: false, error: 'Not configured or not logged in' };
  const state = getState();
  const score = state.finalScore ?? 0;
  const duration_seconds = state.durationSeconds ?? Math.round(state.timeElapsed || 0);
  const distance_score = Math.floor(state.distanceScore ?? 0);
  const bubble_score = Math.floor(state.bubbleScore ?? 0);
  const rank = getRankName(score);
  const car_used = state.selectedCarId ?? 'neon';

  const payload = {
    user_id: userId,
    score,
    distance_score,
    bubble_score,
    rank,
    duration_seconds,
    car_used,
  };

  const validation = validateRun(payload);
  if (!validation.ok) return { ok: false, error: validation.reason };

  const { error } = await supabase.from('runs').insert(payload);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function fetchLeaderboard(weekly = false) {
  if (!isSupabaseConfigured()) return { data: [], error: 'Supabase not configured' };
  let q = supabase
    .from('leaderboard_entries')
    .select('id, user_id, score, distance_score, bubble_score, rank, duration_seconds, car_used, created_at, username')
    .order('score', { ascending: false })
    .limit(50);
  if (weekly) {
    q = q.gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());
  }
  const { data, error } = await q;
  if (error) return { data: [], error: error.message };
  const rows = (data || []).map((r, i) => ({
    rank: i + 1,
    user_id: r.user_id,
    username: r.username || (r.user_id ? r.user_id.slice(0, 8) : 'Anonymous'),
    score: r.score,
    car_used: r.car_used || 'neon',
  }));
  return { data: rows, error: null };
}
