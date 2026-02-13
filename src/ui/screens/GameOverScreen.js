/**
 * Game Over — final score, rank, submit run (if logged in), Restart + Leaderboard.
 */

import { STATES, getState, setState } from '../../game/GameState.js';
import { RANKS } from '../../constants.js';
import { isSupabaseConfigured } from '../../lib/supabaseClient.js';
import { getUser } from '../../lib/auth.js';
import { submitRun } from '../../lib/runs.js';

export async function render(container) {
  const state = getState();
  const score = state.finalScore || 0;
  let rank = 'Rookie';
  for (const r of RANKS) {
    if (score >= r.min && score < r.max) {
      rank = r.name;
      break;
    }
  }

  container.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'glass-panel';
  wrap.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem;';
  wrap.innerHTML = `
    <h2 class="ui-heading section-spacing">Game Over</h2>
    <p id="go-score" style="font-size:1.5rem;color:#fff;margin-bottom:0.5rem;">Score: ${score.toLocaleString()}</p>
    <p id="go-rank" style="color:rgba(255,255,255,0.85);margin-bottom:1rem;">Rank: ${rank}</p>
    <p id="go-submit-msg" style="font-size:0.9rem;color:rgba(255,255,255,0.7);margin-bottom:1rem;"></p>
    <div style="display:flex;gap:1rem;">
      <button class="cta-button" id="btn-restart">Restart</button>
      <button class="cta-button" id="btn-leaderboard">Leaderboard</button>
    </div>
  `;
  container.appendChild(wrap);
  wrap.querySelector('#btn-restart').onclick = () => setState(STATES.CarSelect);
  wrap.querySelector('#btn-leaderboard').onclick = () => setState(STATES.Leaderboard);

  if (isSupabaseConfigured()) {
    const user = await getUser();
    const msgEl = wrap.querySelector('#go-submit-msg');
    if (user) {
      const result = await submitRun(user.id);
      if (result.ok) msgEl.textContent = 'Score saved to leaderboard.';
      else if (result.error) msgEl.textContent = result.error;
    } else {
      msgEl.textContent = 'Sign in to save your score to the leaderboard.';
    }
  }
}
