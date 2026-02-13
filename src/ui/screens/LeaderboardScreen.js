/**
 * Leaderboard — top 50 from Supabase, weekly toggle, highlight current user.
 */

import { STATES, setState, getState } from '../../game/GameState.js';
import { fetchLeaderboard } from '../../lib/runs.js';
import { getUser } from '../../lib/auth.js';
import { isSupabaseConfigured } from '../../lib/supabaseClient.js';
import { CARS } from '../../constants.js';

function carName(id) {
  return CARS.find((c) => c.id === id)?.name || id;
}

export async function render(container) {
  const state = getState();
  const score = state.finalScore || 0;
  const currentUser = await getUser();
  const currentUserId = currentUser?.id ?? null;

  container.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'glass-panel';
  wrap.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:2rem;overflow:auto;';
  wrap.innerHTML = `
    <h2 class="ui-heading section-spacing">Leaderboard</h2>
    <p style="color:rgba(255,255,255,0.8);margin-bottom:0.5rem;">Your last score: ${score.toLocaleString()}</p>
    <label style="display:flex;align-items:center;gap:0.5rem;margin-bottom:1rem;color:rgba(255,255,255,0.9);cursor:pointer;">
      <input type="checkbox" id="leaderboard-weekly" />
      <span>Weekly</span>
    </label>
    <div id="leaderboard-list" style="width:100%;max-width:420px;min-height:120px;"></div>
    <button class="cta-button" id="btn-back" style="margin-top:1rem;">Back</button>
  `;
  container.appendChild(wrap);

  const listEl = wrap.querySelector('#leaderboard-list');
  const weeklyCheck = wrap.querySelector('#leaderboard-weekly');

  async function load(weekly) {
    listEl.innerHTML = '<p style="color:rgba(255,255,255,0.7);">Loading…</p>';
    if (!isSupabaseConfigured()) {
      listEl.innerHTML = '<p style="color:rgba(255,255,255,0.7);">Connect Supabase to see the leaderboard.</p>';
      return;
    }
    const { data, error } = await fetchLeaderboard(weekly);
    if (error) {
      listEl.innerHTML = `<p style="color:#f88;">${error}</p>`;
      return;
    }
    if (!data.length) {
      listEl.innerHTML = '<p style="color:rgba(255,255,255,0.7);">No runs yet. Be the first!</p>';
      return;
    }
    listEl.innerHTML = '';
    const table = document.createElement('div');
    table.style.cssText = 'display:grid;grid-template-columns:auto 1fr auto auto;gap:0.5rem 1rem;align-items:center;font-size:0.9rem;';
    const header = document.createElement('div');
    header.style.cssText = 'display:contents;color:rgba(255,255,255,0.6);font-size:0.8rem;';
    header.innerHTML = '<span>#</span><span>Player</span><span>Score</span><span>Car</span>';
    table.appendChild(header);
    data.forEach((row) => {
      const isYou = currentUserId && row.user_id === currentUserId;
      const rowWrap = document.createElement('div');
      rowWrap.style.cssText = 'display:contents;' + (isYou ? 'color:#ffcc00;font-weight:600;' : '');
      rowWrap.innerHTML = `
        <span>#${row.rank}</span>
        <span>${escapeHtml(row.username)}</span>
        <span>${row.score.toLocaleString()}</span>
        <span>${escapeHtml(carName(row.car_used))}</span>
      `;
      table.appendChild(rowWrap);
    });
    listEl.appendChild(table);
  }

  weeklyCheck.addEventListener('change', () => load(weeklyCheck.checked));
  wrap.querySelector('#btn-back').onclick = () => setState(STATES.CarSelect);

  await load(false);
}

function escapeHtml(s) {
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
}
