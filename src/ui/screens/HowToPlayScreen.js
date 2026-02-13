/**
 * How To Play — two cards (Steer, Bubbles) + Boost panel (3 power-ups).
 */

import { STATES, setState } from '../../game/GameState.js';

export function render(container) {
  container.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:absolute;inset:0;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:1.5rem;padding:1.5rem;overflow:auto;';
  wrap.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:1rem;max-width:320px;">
      <div class="glass-panel" style="padding:1.5rem;border-radius:20px;">
        <h2 class="ui-heading" style="font-size:1.1rem;margin-bottom:0.5rem;">Steer With The Spacebar</h2>
        <p style="color:rgba(255,255,255,0.9);line-height:1.5;">Hold space to charge. Release to shift. Avoid falling off the track.</p>
      </div>
      <div class="glass-panel" style="padding:1.5rem;border-radius:20px;">
        <h2 class="ui-heading" style="font-size:1.1rem;margin-bottom:0.5rem;">Collect Bubbles To Score</h2>
        <p style="color:rgba(255,255,255,0.9);line-height:1.5;">Distance + Bubble points determine final score.</p>
      </div>
    </div>
    <div class="glass-panel" style="padding:1.5rem;max-width:280px;border-radius:20px;">
      <h2 class="ui-heading" style="font-size:1rem;margin-bottom:1rem;">Boost</h2>
      <div style="display:flex;flex-direction:column;gap:0.75rem;">
        <div style="display:flex;align-items:center;gap:0.75rem;">
          <div style="width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#66ccff,#2288ff);box-shadow:0 0 12px rgba(102,204,255,0.6);"></div>
          <div>
            <strong style="color:#fff;">Magnetic Force</strong>
            <p style="font-size:0.85rem;color:rgba(255,255,255,0.8);">Increases bubble attraction radius.</p>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:0.75rem;">
          <div style="width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#ffcc00,#ff8800);box-shadow:0 0 12px rgba(255,204,0,0.6);"></div>
          <div>
            <strong style="color:#fff;">Crown Of Triumph</strong>
            <p style="font-size:0.85rem;color:rgba(255,255,255,0.8);">Double bubble count per pickup.</p>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:0.75rem;">
          <div style="width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#ff66aa,#ff2288);box-shadow:0 0 12px rgba(255,102,170,0.6);"></div>
          <div>
            <strong style="color:#fff;">Jewel Jackpot</strong>
            <p style="font-size:0.85rem;color:rgba(255,255,255,0.8);">Instant +100 bubble points.</p>
          </div>
        </div>
      </div>
    </div>
    <button class="cta-button" id="btn-play" style="position:absolute;bottom:2rem;left:50%;transform:translateX(-50%);">Play</button>
  `;
  container.appendChild(wrap);
  wrap.querySelector('#btn-play').onclick = () => setState(STATES.Playing);
}
