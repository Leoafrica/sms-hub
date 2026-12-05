import './style.css';
import { startWebAuth } from './web-auth.js';
import { supabase } from './supabase.js';

const tg = window.Telegram?.WebApp;
const isTelegramWebApp = Boolean(tg?.initData && tg?.Serverless?.call);

if (tg) {
  tg.ready();
  tg.expand();
  tg.setHeaderColor('#ffffff');
  tg.setBackgroundColor('#f5f7fb');
}

document.querySelector('#app').innerHTML = `
  <header class="topbar">
    <div class="brand">
      <div class="brand-icon">S</div>
      <div>
        <strong>SMS Hub</strong>
        <small>Public SMS Gateway</small>
      </div>
    </div>
    <div class="status"><span></span> System online</div>
  </header>

  <main>
    <section class="welcome">
      <p class="eyebrow">WELCOME TO SMS HUB</p>
      <h1>Receive SMS.<br><span>Simply and securely.</span></h1>
      <p class="intro">Choose an available number and view incoming messages in one place.</p>
    </section>

    <section class="stats">
      <article class="stat-card">
        <span>Available ranges</span>
        <strong id="range-count">—</strong>
      </article>
      <article class="stat-card">
        <span>Live messages</span>
        <strong id="message-count">—</strong>
      </article>
    </section>

    <section class="panel wallet-panel">
      <div class="section-heading">
        <div>
          <p class="eyebrow">MY WALLET</p>
          <h2>Wallet balance</h2>
        </div>
        <button class="refresh" id="refresh-wallet">Refresh</button>
      </div>
      <div class="wallet-balance">
        <small>AVAILABLE BALANCE</small>
        <strong id="wallet-balance">₦0.00</strong>
        <span>Earn ₦5 for each eligible OTP received on your number.</span>
      </div>
      <div class="wallet-history-heading">Recent transactions</div>
      <div id="wallet-history" class="wallet-history">
        <div class="loading">Loading wallet...</div>
      </div>
    </section>

    <section class="panel">
      <div class="section-heading">
        <div>
          <p class="eyebrow">NUMBER DIRECTORY</p>
          <h2>Available numbers</h2>
        </div>
        <button class="refresh" id="refresh-ranges">Refresh</button>
      </div>
      <div id="ranges" class="range-list">
        <div class="loading">Loading available numbers...</div>
      </div>
    </section>

    <section class="panel inbox-panel">
      <div class="section-heading">
        <div>
          <p class="eyebrow">YOUR INBOX</p>
          <h2>Received messages</h2>
        </div>
        <span class="live-label">LIVE</span>
      </div>
      <div id="inbox" class="empty-state">
        <div class="empty-icon">✉</div>
        <strong>No number selected</strong>
        <p>Select an available number to view its incoming messages.</p>
      </div>
    </section>

    <section class="panel">
      <div class="section-heading">
        <div>
          <p class="eyebrow">NETWORK ACTIVITY</p>
          <h2>Global SMS feed</h2>
        </div>
        <span class="live-label">LIVE</span>
      </div>
      <div id="feed" class="feed-list">
        <div class="loading">Loading live activity...</div>
      </div>
    </section>

    <footer>
      <strong>SMS Hub</strong>
      <p>Public SMS gateway · Use responsibly</p>
    </footer>
  </main>
`;

const dashboardMarkup = document.querySelector('#app').innerHTML;

let selectedNumber = '';
let rangesTimer;
let feedTimer;
let inboxTimer;

async function callEndpoint(name, input = {}) {
  if (!isTelegramWebApp) {
    const { data, error } = await supabase.functions.invoke('smshub-api', {
      body: { action: name, ...input }
    });
    if (error) throw error;
    if (name === 'getWalletHistory' && Array.isArray(data)) {
      return data.map(item => ({
        ...item,
        createdAt: item.created_at
          ? Math.floor(new Date(item.created_at).getTime() / 1000)
          : null
      }));
    }
    return data;
  }

  return new Promise((resolve, reject) => {
    tg.Serverless.call(name, input, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
}

function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

async function loadWallet() {
  const balanceElement = document.querySelector('#wallet-balance');
  const historyElement = document.querySelector('#wallet-history');

  try {
    const [wallet, history] = await Promise.all([
      callEndpoint('getWallet'),
      callEndpoint('getWalletHistory')
    ]);

    balanceElement.textContent = Number(wallet.balance || 0).toLocaleString(
      'en-NG',
      { style: 'currency', currency: 'NGN' }
    );

    if (!Array.isArray(history) || !history.length) {
      historyElement.innerHTML = '<div class="empty-state">No wallet transactions yet.</div>';
      return;
    }

    historyElement.innerHTML = history.slice(0, 10).map(item => {
      const amount = Number(item.amount || 0);
      const date = item.createdAt
        ? new Date(Number(item.createdAt) * 1000).toLocaleString()
        : '';

      return `
        <article class="wallet-transaction">
          <div>
            <strong>${escapeHTML(item.reason || 'Wallet transaction')}</strong>
            <small>${escapeHTML(date)}</small>
          </div>
          <strong class="${amount >= 0 ? 'wallet-credit' : 'wallet-debit'}">
            ${amount >= 0 ? '+' : '−'}₦${Math.abs(amount).toLocaleString('en-NG')}
          </strong>
        </article>
      `;
    }).join('');
  } catch {
    historyElement.innerHTML = '<div class="empty-state">Wallet temporarily unavailable. Try refreshing.</div>';
  }
}

async function loadRanges() {
  const container = document.querySelector('#ranges');

  try {
    const ranges = await callEndpoint('getRanges');
    document.querySelector('#range-count').textContent = ranges.length;

    if (!ranges.length) {
      container.innerHTML = '<div class="empty-state">No available number ranges right now.</div>';
      return;
    }

    container.innerHTML = ranges.map(item => `
      <article class="range-item">
        <div class="range-info">
          <strong>${escapeHTML(item.tag || item.service || item.range)}</strong>
          <small>${escapeHTML(item.range)} · ${Number(item.hits || 0)} uses</small>
        </div>
        <button class="select-number" data-range="${escapeHTML(item.range)}">Get number</button>
      </article>
    `).join('');

    container.querySelectorAll('.select-number').forEach(button => {
      button.addEventListener('click', () => provisionNumber(button.dataset.range, button));
    });
  } catch (error) {
    container.innerHTML = `<div class="error">${escapeHTML(error.message || 'Unable to load number ranges.')}</div>`;
  }
}

async function provisionNumber(range, button) {
  button.disabled = true;
  button.textContent = 'Please wait...';

  try {
    const result = await callEndpoint('provisionNumber', { range });
    selectedNumber = result.full_number || result.number || '';

    document.querySelector('#inbox').innerHTML = `
      <div class="selected-number">
        <small>YOUR SELECTED NUMBER</small>
        <strong>${escapeHTML(selectedNumber)}</strong>
        <button id="copy-number" class="copy-button">Copy number</button>
      </div>
      <div id="messages" class="message-list">
        <div class="loading">Waiting for incoming messages...</div>
      </div>
    `;

    document.querySelector('#copy-number').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(selectedNumber);
        tg?.HapticFeedback?.notificationOccurred('success');
        document.querySelector('#copy-number').textContent = 'Copied!';
      } catch {
        document.querySelector('#copy-number').textContent = 'Copy unavailable';
      }
    });

    tg?.HapticFeedback?.notificationOccurred('success');
    await loadInbox();
    clearInterval(inboxTimer);
    inboxTimer = setInterval(loadInbox, 4000);
  } catch (error) {
    alert(error.message || 'Number unavailable. Please try again.');
  } finally {
    button.disabled = false;
    button.textContent = 'Get number';
  }
}

async function loadInbox() {
  if (!selectedNumber) return;

  try {
    const messages = await callEndpoint('getInbox', { number: selectedNumber });
    await loadWallet();
    const container = document.querySelector('#messages');
    if (!container) return;

    document.querySelector('#message-count').textContent = messages.length;

    if (!messages.length) {
      container.innerHTML = '<div class="empty-state">No messages received yet. Keep this page open.</div>';
      return;
    }

    container.innerHTML = messages.map(message => `
      <article class="message-item">
        <div class="message-top">
          <strong>${escapeHTML(message.country || 'Unknown country')}</strong>
          <small>${escapeHTML(message.created_at || '')}</small>
        </div>
        <div class="otp">${escapeHTML(message.otp || '')}</div>
        <small>${escapeHTML(message.operator || '')}</small>
      </article>
    `).join('');
  } catch {
    // A temporary inbox error should not interrupt the app.
  }
}

async function loadFeed() {
  const container = document.querySelector('#feed');

  try {
    const feed = await callEndpoint('getFeed');
    if (!Array.isArray(feed) || !feed.length) {
      container.innerHTML = '<div class="empty-state">No public activity available.</div>';
      return;
    }

    container.innerHTML = feed.slice(0, 15).map(item => `
      <article class="feed-item">
        <div>
          <strong>${escapeHTML(item.country || 'Unknown')}</strong>
          <small>${escapeHTML(item.number || 'Hidden number')} · ${escapeHTML(item.service || 'SMS')}</small>
        </div>
        <strong class="feed-otp">${escapeHTML(item.otp || '—')}</strong>
      </article>
    `).join('');
  } catch {
    container.innerHTML = '<div class="empty-state">Live feed temporarily unavailable.</div>';
  }
}

async function initializeDashboard(user = null) {
  document.querySelector('#refresh-wallet').addEventListener('click', loadWallet);
  document.querySelector('#refresh-ranges').addEventListener('click', loadRanges);

  if (user) {
    const status = document.querySelector('.status');
    let fullName = user.user_metadata?.full_name || '';

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, email')
        .eq('id', user.id)
        .maybeSingle();

      fullName = profile?.full_name || fullName;
    } catch {
      // Use the name stored in the authenticated user if profile lookup is unavailable.
    }

    const displayName = fullName.trim() || 'Your profile';
    const initial = escapeHTML(displayName.charAt(0).toUpperCase() || 'U');
    status.innerHTML = `
      <div class="profile-top">
        <span class="profile-avatar">${initial}</span>
        <span class="profile-top-details">
          <strong>${escapeHTML(displayName)}</strong>
          <small>${escapeHTML(user.email || '')}</small>
        </span>
      </div>
      <button id="web-signout" class="auth-signout-small">Sign out</button>
    `;

    document.querySelector('#web-signout').addEventListener('click', async () => {
      const { error } = await supabase.auth.signOut();
      if (error) alert('Unable to sign out. Please try again.');
      else window.location.reload();
    });
  }

  loadRanges();
  loadFeed();
  loadWallet();

  rangesTimer = setInterval(loadRanges, 180000);
  feedTimer = setInterval(loadFeed, 7000);
}

if (isTelegramWebApp) {
  initializeDashboard();
} else {
  startWebAuth({
    onAuthenticated(user, notice = {}) {
      document.querySelector('#app').innerHTML = dashboardMarkup;
      initializeDashboard(user);

      if (notice.emailConfirmed) {
        const message = document.createElement('div');
        message.className = 'auth-message success callback-message';
        message.setAttribute('role', 'status');
        message.textContent = 'Your email address has been confirmed successfully.';
        document.querySelector('.welcome')?.before(message);
      }
    }
  });
}
