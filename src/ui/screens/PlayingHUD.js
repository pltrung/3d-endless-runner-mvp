/**
 * In-game HUD: score, multiplier, rank, flow meter, hot streak, power-up indicators.
 */

import { getState } from '../../game/GameState.js';
import { RANKS } from '../../constants.js';

export function render(container) {
  container.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.id = 'playing-hud';
  wrap.style.cssText = 'position:absolute;top:0;left:0;right:0;padding:1rem 1.5rem;display:flex;flex-wrap:wrap;align-items:center;gap:1rem;';
  wrap.innerHTML = `
    <div style="margin-left:auto;display:flex;align-items:center;gap:0.5rem;">
      <span id="hud-score" style="font-size:1.5rem;font-weight:700;color:#fff;text-shadow:0 0 12px rgba(255,100,255,0.6);">0</span>
      <span id="hud-mult" class="glass-panel" style="padding:0.2rem 0.5rem;font-size:0.9rem;color:#ffccff;">1.0x</span>
    </div>
    <div id="hud-rank" style="font-size:0.95rem;color:#c8a0ff;">Rookie</div>
    <div id="hud-percentile" style="font-size:0.8rem;color:rgba(255,255,255,0.7);">Top 100%</div>
    <div id="hud-streak" style="padding:0.25rem 0.6rem;border-radius:20px;font-size:0.85rem;font-weight:600;display:none;">HOT STREAK</div>
    <div id="hud-flow-wrap" style="width:80px;height:8px;background:rgba(255,255,255,0.1);border-radius:20px;overflow:hidden;">
      <div id="hud-flow-fill" style="height:100%;width:0%;background:linear-gradient(90deg,#06b6d4,#ec4899);transition:width 0.1s;"></div>
    </div>
    <div id="hud-powerups" style="display:flex;gap:0.5rem;"></div>
  `;
  container.appendChild(wrap);
}

function getRank(score) {
  for (const r of RANKS) {
    if (score >= r.min && score < r.max) return r.name;
  }
  return RANKS[RANKS.length - 1].name;
}

function getPercentile(score) {
  if (score >= 3000) return 'Top 1%';
  if (score >= 1500) return 'Top 5%';
  if (score >= 500) return 'Top 15%';
  return 'Top 100%';
}

export function update() {
  const state = getState();
  const scoreEl = document.getElementById('hud-score');
  const multEl = document.getElementById('hud-mult');
  const rankEl = document.getElementById('hud-rank');
  const percentEl = document.getElementById('hud-percentile');
  const streakEl = document.getElementById('hud-streak');
  const flowFill = document.getElementById('hud-flow-fill');
  const powerEl = document.getElementById('hud-powerups');
  if (!scoreEl) return;

  const score = Math.floor(state.distanceScore + state.bubbleScore * state.multiplier);
  let mult = state.multiplier;
  if (state.hotStreak) mult *= 2;
  scoreEl.textContent = score.toLocaleString();
  if (multEl) multEl.textContent = mult.toFixed(1) + 'x';
  if (rankEl) rankEl.textContent = getRank(score);
  if (percentEl) percentEl.textContent = getPercentile(score);
  if (streakEl) {
    streakEl.style.display = state.hotStreak ? 'block' : 'none';
    streakEl.style.background = state.hotStreak ? 'linear-gradient(135deg,#ff6b9d,#c44dff)' : 'transparent';
    streakEl.style.color = state.hotStreak ? '#fff' : 'transparent';
  }
  if (flowFill) flowFill.style.width = (state.flowMeter * 100) + '%';
  if (powerEl) {
    powerEl.innerHTML = '';
    if (state.magneticActive > 0) {
      const m = document.createElement('span');
      m.className = 'glass-panel';
      m.style.cssText = 'padding:0.25rem 0.5rem;font-size:0.75rem;';
      m.textContent = 'Magnet ' + state.magneticActive.toFixed(1);
      powerEl.appendChild(m);
    }
    if (state.crownActive > 0) {
      const c = document.createElement('span');
      c.className = 'glass-panel';
      c.style.cssText = 'padding:0.25rem 0.5rem;font-size:0.75rem;';
      c.textContent = 'Crown ' + state.crownActive.toFixed(1);
      powerEl.appendChild(c);
    }
  }
}
