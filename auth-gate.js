// auth-gate.js — shared site-wide login for personal MacroPulse
const SUPABASE_URL = 'https://ymudypmriksfsbugiewn.supabase.co';
const SUPABASE_KEY = 'sb_publishable_0CQjnKtCzGwbaTrhUZiFKg_I33svoZr';

window.sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

(function initAuthGate() {
  const gate = document.createElement('div');
  gate.id = 'authGate';
  gate.style.cssText = 'position:fixed; inset:0; z-index:99999; background:#0b0e14; display:none; align-items:center; justify-content:center; padding:16px; font-family:system-ui,sans-serif;';
  gate.innerHTML = `
    <div style="background:#151a24; border:1px solid #262e3d; border-radius:16px; padding:24px; width:100%; max-width:360px; color:#f1f5f9;">
      <h2 style="margin:0 0 6px; font-size:20px;">⚡ MacroPulse Login</h2>
      <p style="margin:0 0 16px; font-size:13px; color:#94a3b8;">Sign in once to unlock both Tracker &amp; Meal Studio.</p>
      <input id="mpEmail" type="email" placeholder="Email" autocomplete="email" style="width:100%; box-sizing:border-box; padding:10px 12px; margin-bottom:10px; border-radius:10px; border:1px solid #334155; background:#0f172a; color:#fff;">
      <input id="mpPass" type="password" placeholder="Password" autocomplete="current-password" style="width:100%; box-sizing:border-box; padding:10px 12px; margin-bottom:12px; border-radius:10px; border:1px solid #334155; background:#0f172a; color:#fff;">
      <button id="mpSignIn" style="width:100%; padding:10px; border-radius:10px; border:none; background:#10b981; color:#06281e; font-weight:800; cursor:pointer;">Sign In</button>
      <div id="mpAuthMsg" style="margin-top:10px; font-size:12px; color:#f87171;"></div>
    </div>
  `;
  document.body.appendChild(gate);

  const msg = gate.querySelector('#mpAuthMsg');
  const emailEl = gate.querySelector('#mpEmail');
  const passEl = gate.querySelector('#mpPass');
  const btn = gate.querySelector('#mpSignIn');

  async function applySession() {
    const { data: { session } } = await window.sb.auth.getSession();
    if (session?.user) {
      window.currentUser = session.user;
      gate.style.display = 'none';
      window.dispatchEvent(new CustomEvent('mp:auth-ready', { detail: session.user }));
    } else {
      window.currentUser = null;
      gate.style.display = 'flex';
    }
  }

  btn.addEventListener('click', async () => {
    msg.textContent = 'Signing in...';
    msg.style.color = '#10b981';
    const { error } = await window.sb.auth.signInWithPassword({
      email: emailEl.value.trim(),
      password: passEl.value
    });
    if (error) {
      msg.style.color = '#f87171';
      msg.textContent = error.message;
      return;
    }
    location.reload();
  });

  [emailEl, passEl].forEach(el => {
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter') btn.click(); });
  });

  window.mpSignOut = async () => {
    await window.sb.auth.signOut();
    location.reload();
  };

  applySession();
})();
