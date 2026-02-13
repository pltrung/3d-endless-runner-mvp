/**
 * Start screen — gradient CTA, Login/Logout, username.
 */

import { STATES, setState } from '../../game/GameState.js';
import { isSupabaseConfigured } from '../../lib/supabaseClient.js';
import { getSession, getDisplayName, signOut, signInWithMagicLink, signInWithGoogle } from '../../lib/auth.js';

let currentUserDisplay = null;

export async function render(container) {
  container.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'glass-panel';
  wrap.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem;max-width:480px;margin:auto;';

  const hasSupabase = isSupabaseConfigured();
  let authHtml = '';
  if (hasSupabase) {
    const session = await getSession();
    currentUserDisplay = session ? await getDisplayName() : null;
    if (session) {
      authHtml = `
        <p style="color:rgba(255,255,255,0.9);margin-bottom:0.5rem;">Logged in as <strong>${escapeHtml(currentUserDisplay || 'Player')}</strong></p>
        <button class="cta-button secondary" id="btn-logout" style="margin-bottom:1rem;">Logout</button>
      `;
    } else {
      authHtml = `
        <div style="display:flex;flex-direction:column;gap:0.5rem;margin-bottom:1rem;width:100%;max-width:280px;">
          <input type="email" id="input-email" placeholder="Email for magic link" style="padding:0.6rem;border-radius:12px;border:1px solid rgba(255,120,255,0.3);background:rgba(20,10,35,0.8);color:#fff;" />
          <button class="cta-button secondary" id="btn-magic">Send magic link</button>
          <button class="cta-button secondary" id="btn-google">Sign in with Google</button>
        </div>
      `;
    }
  }

  wrap.innerHTML = `
    <h1 class="ui-heading glow-text section-spacing">Bubble Rider</h1>
    <p style="color:rgba(255,255,255,0.85);margin-bottom:1rem;text-align:center;">3D endless runner. Select your car and ride the neon track.</p>
    ${authHtml}
    <button class="cta-button" id="btn-start">Let's Ride</button>
  `;
  container.appendChild(wrap);

  wrap.querySelector('#btn-start').onclick = () => setState(STATES.CarSelect);

  if (hasSupabase) {
    if (currentUserDisplay !== null) {
      const logoutBtn = wrap.querySelector('#btn-logout');
      if (logoutBtn) logoutBtn.onclick = async () => { await signOut(); render(container); };
    } else {
      const magicBtn = wrap.querySelector('#btn-magic');
      const googleBtn = wrap.querySelector('#btn-google');
      const emailInput = wrap.querySelector('#input-email');
      if (magicBtn && emailInput) {
        magicBtn.onclick = async () => {
          const email = emailInput.value.trim();
          if (!email) return;
          const { error } = await signInWithMagicLink(email);
          if (error) alert(error.message || 'Failed to send magic link');
          else alert('Check your email for the login link.');
        };
      }
      if (googleBtn) googleBtn.onclick = async () => { await signInWithGoogle(); };
    }
  }
}

function escapeHtml(s) {
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
}
