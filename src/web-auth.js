import { supabase } from './supabase.js';

const app = document.querySelector('#app');

function showMessage(message, type = 'info') {
  const node = document.querySelector('#auth-message');
  if (!node) return;
  node.textContent = message;
  node.className = `auth-message ${type}`;
  node.hidden = false;
}

function renderSignedIn(user) {
  app.innerHTML = `
    <main class="auth-shell">
      <section class="auth-card">
        <div class="auth-brand"><div class="brand-icon">S</div></div>
        <p class="eyebrow">SMS HUB ACCOUNT</p>
        <h1>You're signed in.</h1>
        <p class="auth-subtitle">Your account is ready.</p>
        <div class="account-summary">
          <span>Signed in as</span>
          <strong>${escapeHTML(user.email || '')}</strong>
        </div>
        <p class="auth-note">We're connecting the SMS services to web accounts. Your wallet and number features will appear here when that backend is ready.</p>
        <button id="auth-signout" class="auth-submit">Sign out</button>
      </section>
    </main>
  `;
  document.querySelector('#auth-signout').addEventListener('click', async () => {
    const { error } = await supabase.auth.signOut();
    if (error) showMessage(error.message, 'error');
    else renderAuth();
  });
}

function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function renderAuth(mode = 'login') {
  const signup = mode === 'signup';
  app.innerHTML = `
    <main class="auth-shell">
      <section class="auth-card">
        <div class="auth-brand"><div class="brand-icon">S</div></div>
        <p class="eyebrow">WELCOME TO SMS HUB</p>
        <h1>${signup ? 'Create your account.' : 'Welcome back.'}</h1>
        <p class="auth-subtitle">${signup ? 'Create an account to access SMS Hub on the web.' : 'Sign in to continue to SMS Hub.'}</p>
        <form id="auth-form" class="auth-form">
          ${signup ? '<label>Full name<input name="fullName" type="text" minlength="2" maxlength="80" autocomplete="name" placeholder="Your full name" required></label>' : ''}
          <label>Email address<input name="email" type="email" autocomplete="email" placeholder="you@example.com" required></label>
          <label>Password<input name="password" type="password" minlength="8" autocomplete="${signup ? 'new-password' : 'current-password'}" placeholder="At least 8 characters" required></label>
          <button class="auth-submit" type="submit">${signup ? 'Create account' : 'Sign in'}</button>
        </form>
        <button id="auth-forgot" class="auth-link" type="button" ${signup ? 'hidden' : ''}>Forgot password?</button>
        <div id="auth-message" class="auth-message" role="status" hidden></div>
        <p class="auth-switch">${signup ? 'Already have an account?' : "Don't have an account?"}
          <button id="auth-toggle" class="auth-link" type="button">${signup ? 'Sign in' : 'Create account'}</button>
        </p>
        <p class="auth-footnote">Your password is securely managed by Supabase. Never share it with anyone.</p>
      </section>
    </main>
  `;

  document.querySelector('#auth-toggle').addEventListener('click', () => renderAuth(signup ? 'login' : 'signup'));

  document.querySelector('#auth-form').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button[type="submit"]');
    const values = new FormData(form);
    const email = String(values.get('email') || '').trim();
    const password = String(values.get('password') || '');
    button.disabled = true;
    button.textContent = signup ? 'Creating account...' : 'Signing in...';

    try {
      if (signup) {
        const fullName = String(values.get('fullName') || '').trim();
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: window.location.origin
          }
        });
        if (error) throw error;
        if (data.session) {
          renderSignedIn(data.user);
        } else {
          showMessage('Account created. Check your email and confirm your address before signing in.', 'success');
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        renderSignedIn(data.user);
      }
    } catch (error) {
      showMessage(error.message || 'Unable to complete your request. Please try again.', 'error');
      button.disabled = false;
      button.textContent = signup ? 'Create account' : 'Sign in';
    }
  });

  const forgot = document.querySelector('#auth-forgot');
  if (forgot) {
    forgot.addEventListener('click', async () => {
      const email = String(document.querySelector('[name="email"]').value || '').trim();
      if (!email) {
        showMessage('Enter your email address first, then choose Forgot password.', 'error');
        return;
      }
      forgot.disabled = true;
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin
      });
      forgot.disabled = false;
      showMessage(error ? error.message : 'If an account exists for this email, a password reset link will be sent.', error ? 'error' : 'success');
    });
  }
}

export async function startWebAuth() {
  document.body.classList.add('web-auth-mode');
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    if (data.session?.user) {
      renderSignedIn(data.session.user);
      return;
    }
  } catch {
    // The login form remains available if session lookup temporarily fails.
  }
  renderAuth();
}
