import { supabase } from './supabase.js';
import './auth-google.css';

const app = document.querySelector('#app');

function showMessage(message, type = 'info') {
  const node = document.querySelector('#auth-message');
  if (!node) return;
  node.textContent = message;
  node.className = `auth-message ${type}`;
  node.hidden = false;
}

function renderSignedIn(user, onAuthenticated) {
  onAuthenticated(user);

}

function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function renderAuth(mode = 'login', onAuthenticated) {
  const signup = mode === 'signup';
  app.innerHTML = `
    <main class="auth-shell">
      <section class="auth-card">
        <div class="auth-brand"><img src="/mrleo-logo.svg" alt="MRLEO DIGITAL" class="auth-brand-logo"><div><strong>MRLEO DIGITAL</strong><small>Secure customer access</small></div></div>
        <p class="eyebrow">${signup ? 'NEW CUSTOMER REGISTRATION' : 'CUSTOMER PORTAL'}</p>
        <h1>${signup ? 'Create your account' : 'Welcome back'}</h1>
        <p class="auth-subtitle">${signup ? 'Register your details below to access MRLEO DIGITAL services.' : 'Sign in securely to continue to MRLEO DIGITAL.'}</p>
        <button id="auth-google" class="auth-google-button" type="button" ${signup ? "hidden" : ""}><span class="auth-google-mark" aria-hidden="true">G</span><span>Continue with Google</span></button>
        <div class="auth-divider" ${signup ? "hidden" : ""}><span>OR CONTINUE WITH EMAIL</span></div>
        <form id="auth-form" class="auth-form">
          ${signup ? '<label>Full name<input name="fullName" type="text" minlength="2" maxlength="80" autocomplete="name" placeholder="Your full name" required></label>\\n          <label>Username<input name="username" type="text" minlength="3" maxlength="20" pattern="[A-Za-z0-9_]{3,20}" autocapitalize="none" autocomplete="username" placeholder="e.g. mrleo123" required></label>\\n          <small class="auth-hint">3–20 characters. Use letters, numbers or underscores. Usernames are unique.</small>\\n          <label>Country<select name="countryCode" required><option value="">Select your country</option><option value="NG">Nigeria</option><option value="BD">Bangladesh</option><option value="ID">Indonesia</option><option value="IN">India</option><option value="PK">Pakistan</option><option value="GH">Ghana</option><option value="ZA">South Africa</option><option value="US">United States</option><option value="GB">United Kingdom</option><option value="OTHER">Other</option></select></label>\\n          <label>Phone number<input name="phoneNumber" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" placeholder="+234 800 000 0000" required></label>\\n          <label>Agent email address<input name="agentEmail" type="email" autocomplete="off" placeholder="Enter your registered agent email" required></label>\\n          <small class="auth-hint">Enter the email address provided by your MRLEO DIGITAL agent. Your account will be assigned to this agent.</small>' : ''}
          <label>Email address<input name="email" type="email" autocomplete="email" placeholder="you@example.com" required></label>
          <label>Password<input name="password" type="password" minlength="8" autocomplete="${signup ? 'new-password' : 'current-password'}" placeholder="At least 8 characters" required></label>
          <button class="auth-submit" type="submit">${signup ? 'Create account' : 'Sign in'}</button>
        </form>
        <button id="auth-forgot" class="auth-link" type="button" ${signup ? 'hidden' : ''}>Forgot password?</button>
        <button id="auth-resend" class="auth-link" type="button" ${signup ? 'hidden' : ''}>Resend confirmation email</button>
        <div id="auth-message" class="auth-message" role="status" hidden></div>
        <p class="auth-switch">${signup ? 'Already have an account?' : "Don't have an account?"}
          <button id="auth-toggle" class="auth-link" type="button">${signup ? 'Sign in' : 'Create account'}</button>
        </p>
        <p class="auth-footnote">Your password is securely managed by Supabase. Never share it with anyone.</p>
      </section>
    </main>
  `;

  document.querySelector('#auth-toggle').addEventListener('click', () => renderAuth(signup ? 'login' : 'signup', onAuthenticated));

  document.querySelector('#auth-google').addEventListener('click', async event => {
    const button = event.currentTarget;
    button.disabled = true;
    button.classList.add('is-loading');
    button.querySelector('span:last-child').textContent = 'Connecting to Google...';
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin }
      });
      if (error) throw error;
    } catch (error) {
      showMessage(error.message || 'Google sign-in is temporarily unavailable. Please try again.', 'error');
      button.disabled = false;
      button.classList.remove('is-loading');
      button.querySelector('span:last-child').textContent = 'Continue with Google';
    }
  });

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
        const username = String(values.get('username') || '').trim().toLowerCase();
        if (!/^[a-z0-9_]{3,20}$/.test(username)) throw new Error('Username must be 3–20 characters using letters, numbers or underscores.');
        const countryCode = String(values.get('countryCode') || '').trim();
        const phoneNumber = String(values.get('phoneNumber') || '').trim();
        const agentEmail = String(values.get('agentEmail') || '').trim().toLowerCase();
        if (!countryCode) throw new Error('Please select your country.');
        if (!phoneNumber) throw new Error('Please enter your phone number.');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(agentEmail)) throw new Error('Enter a valid agent email address.');
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, username, country_code: countryCode, phone_number: phoneNumber, agent_email: agentEmail },
            emailRedirectTo: window.location.origin
          }
        });
        if (error) throw error;
        if (data.session) {
          renderSignedIn(data.user, onAuthenticated);
        } else {
          showMessage('Account created. Check your email and confirm your address before signing in.', 'success');
          button.disabled = false;
          button.textContent = 'Create account';
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        renderSignedIn(data.user, onAuthenticated);
      }
    } catch (error) {
      showMessage(error.message || 'Unable to complete your request. Please try again.', 'error');
      button.disabled = false;
      button.textContent = signup ? 'Create account' : 'Sign in';
    }
  });

  const resend = document.querySelector('#auth-resend');
  if (resend) {
    resend.addEventListener('click', async () => {
      const email = String(document.querySelector('[name="email"]').value || '').trim();
      if (!email) {
        showMessage('Enter your email address first, then choose Resend confirmation email.', 'error');
        return;
      }
      resend.disabled = true;
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: window.location.origin }
      });
      resend.disabled = false;
      showMessage(error ? error.message : 'A fresh confirmation email has been requested. Check your inbox and spam folder.', error ? 'error' : 'success');
    });
  }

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

export async function startWebAuth({ onAuthenticated } = {}) {
  document.body.classList.add('web-auth-mode');

  // Supabase returns confirmation errors in the URL fragment. Read them before
  // the auth client processes and cleans up the callback URL.
  const callbackParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const callbackError = callbackParams.get('error_description') || callbackParams.get('error');
  const callbackType = callbackParams.get('type');
  const emailConfirmed = Boolean(
    callbackParams.has('access_token') &&
    (callbackType === 'signup' || callbackType === 'email')
  );

  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    if (data.session?.user) {
      onAuthenticated(data.session.user, { emailConfirmed });
      return;
    }
  } catch {
    // The login form remains available if session lookup temporarily fails.
  }

  renderAuth('login', onAuthenticated);
  if (callbackError) {
    showMessage(decodeURIComponent(callbackError.replace(/\+/g, ' ')), 'error');
  }
}
