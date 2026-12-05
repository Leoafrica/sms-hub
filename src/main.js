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
        <strong>MRLEO DIGITAL</strong>
        <small>Public SMS Gateway</small>
      </div>
    </div>
    <div class="topbar-actions"><div class="status"><span></span> System online</div><button id="menu-toggle" class="menu-toggle" aria-label="Open menu" aria-expanded="false"><i></i><i></i><i></i></button></div>
  </header>

  <nav id="side-menu" class="side-menu" aria-hidden="true"><div class="menu-heading"><strong>MRLEO DIGITAL Menu</strong><button id="menu-close" aria-label="Close menu">×</button></div><button class="menu-link active" data-go="home">Main Menu</button><button class="menu-link" data-go="numbers">Get Number</button><button class="menu-link" data-go="radar">Radar Feed</button><button class="menu-link" data-go="top-users">Top Users</button><button class="menu-link menu-signout" id="menu-signout">Sign Out</button></nav><div id="menu-backdrop" class="menu-backdrop"></div>
  <main>
    <div class="screen active" id="screen-home" data-screen="home">
    <section class="welcome">
      <p class="eyebrow">WELCOME TO MRLEO DIGITAL</p>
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

    </div>
    <div class="screen" id="screen-numbers" data-screen="numbers">
    <section class="panel">
      <div class="section-heading">
        <div>
          <p class="eyebrow">NUMBER DIRECTORY</p>
          <h2>Available numbers</h2>
        </div>
        <button class="refresh" id="refresh-ranges">Refresh</button>
      </div>
      <div id="service-picker" class="service-grid">
        <div class="loading">Loading available apps...</div>
      </div>
      <div id="range-browser" hidden>
        <button id="back-to-services" class="back-services">← All apps</button>
        <div id="selected-service-title" class="selected-service-title"></div>
        <div id="ranges" class="range-list">
          <div class="loading">Loading available numbers...</div>
        </div>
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

    </div>
    <div class="screen" id="screen-radar" data-screen="radar">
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

    </div>
    <div class="screen" id="screen-top-users" data-screen="top-users"><section class="panel"><div class="section-heading"><div><p class="eyebrow">COMMUNITY</p><h2>Top Users</h2></div><span class="live-label">OTP RANKING</span></div><div id="top-users-list" class="feed-list"><div class="loading">Loading rankings...</div></div></section></div>
    <div class="screen" id="screen-profile" data-screen="profile"><section class="panel"><div class="section-heading"><div><p class="eyebrow">ACCOUNT</p><h2>My Profile</h2></div></div><div id="profile-details" class="profile-details"></div></section></div>
    <footer>
      <strong>MRLEO DIGITAL</strong>
      <p>Public SMS gateway · Use responsibly</p>
    </footer>
  </main>
`;

const dashboardMarkup = document.querySelector('#app').innerHTML;

let selectedNumber = '';
let allRanges = [];
let selectedService = '';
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

function getServiceKey(item) {
  return String(item.service || item.app || item.service_name || item.tag || item.name || 'Other').trim();
}

function getServiceLabel(key) {
  const value = String(key || '').trim();
  const normalized = value.toLowerCase().replace(/[\s_-]+/g, '');
  const aliases = {
    fb: 'Facebook', facebook: 'Facebook',
    wa: 'WhatsApp', whatsapp: 'WhatsApp',
    tt: 'TikTok', tiktok: 'TikTok',
    tg: 'Telegram', telegram: 'Telegram',
    ig: 'Instagram', insta: 'Instagram', instagram: 'Instagram',
    wechat: 'WeChat', wx: 'WeChat',
    imo: 'imo'
  };
  if (aliases[normalized]) return aliases[normalized];
  if (normalized.includes('instagram')) return 'Instagram';
  return value.replace(/[_-]+/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
}
function getServiceIcon(label) {
  const name = label.toLowerCase();
  const icons = {
    facebook: 'https://cdn.simpleicons.org/facebook/0866FF',
    whatsapp: 'https://cdn.simpleicons.org/whatsapp/25D366',
    tiktok: 'https://cdn.simpleicons.org/tiktok/000000',
    instagram: 'https://cdn.simpleicons.org/instagram/E4405F',
    telegram: 'https://cdn.simpleicons.org/telegram/26A5E4',
    wechat: 'https://cdn.simpleicons.org/wechat/07C160',
    imo: 'https://api.iconify.design/token/imo.svg?color=%2333A9FF'
  };
  const key = Object.keys(icons).find(app => name.includes(app));
  return key ? icons[key] : '';
}

function renderServicePicker() {
  const picker = document.querySelector('#service-picker');
  const allowedServices = new Set(['Facebook', 'WhatsApp', 'TikTok', 'Instagram', 'Telegram', 'WeChat', 'imo']);
  const services = ['Facebook', 'WhatsApp', 'TikTok', 'Instagram', 'Telegram', 'WeChat', 'imo'].filter(label => allowedServices.has(label));
  if (!services.length) {
    picker.innerHTML = '<div class="empty-state">No supported apps have available numbers right now.</div>';
    return;
  }
  picker.innerHTML = services.map(label => {
    const count = allRanges.filter(item => getServiceLabel(getServiceKey(item)) === label).length;
    return `
      <button class="service-card" type="button" data-service="${escapeHTML(label)}">
        <span class="service-icon">${getServiceIcon(label) ? `<img src="${getServiceIcon(label)}" alt="${escapeHTML(label)} logo" loading="lazy">` : escapeHTML(getServiceIcon(label) || '▦')}</span>
        <span class="service-card-copy"><strong>${escapeHTML(label)}</strong><small>${count} available range${count === 1 ? '' : 's'}</small></span>
        <span class="service-arrow">›</span>
      </button>
    `;
  }).join('');
}

function showServiceRanges(serviceKey) {
  selectedService = serviceKey;
  const label = getServiceLabel(serviceKey);
  const matches = allRanges.filter(item => getServiceLabel(getServiceKey(item)) === serviceKey);
  document.querySelector('#service-picker').hidden = true;
  document.querySelector('#range-browser').hidden = false;
  document.querySelector('#selected-service-title').textContent = label + ' numbers';
  const container = document.querySelector('#ranges');
  if (!matches.length) {
    container.innerHTML = '<div class="empty-state">No ranges are available for this app right now.</div>';
    return;
  }
  container.innerHTML = matches.map(item => `
    <article class="range-item">
      <div class="range-info"><strong>${escapeHTML(item.range || item.country || label)}</strong><small>${Number(item.hits || 0)} uses</small></div>
      <button class="select-number" data-range="${escapeHTML(item.range)}">Get number</button>
    </article>
  `).join('');
  container.querySelectorAll('.select-number').forEach(button => {
    button.addEventListener('click', () => provisionNumber(button.dataset.range, button));
  });
}

function showAllServices() {
  selectedService = '';
  document.querySelector('#range-browser').hidden = true;
  document.querySelector('#service-picker').hidden = false;
}

async function loadRanges() {
  const picker = document.querySelector('#service-picker');
  try {
    const ranges = await callEndpoint('getRanges');
    allRanges = Array.isArray(ranges) ? ranges : [];
    document.querySelector('#range-count').textContent = allRanges.length;
    renderServicePicker();
    if (selectedService && allRanges.some(item => getServiceLabel(getServiceKey(item)) === selectedService)) showServiceRanges(selectedService);
    else showAllServices();
  } catch (error) {
    picker.innerHTML = `<div class="error">${escapeHTML(error.message || 'Unable to load available apps.')}</div>`;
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


function showScreen(name) {
  document.querySelectorAll('[data-screen]').forEach(screen => screen.classList.toggle('active', screen.dataset.screen === name));
  document.querySelectorAll('.menu-link[data-go]').forEach(link => link.classList.toggle('active', link.dataset.go === name));
  closeMenu();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (name === 'radar') loadFeed();
  if (name === 'top-users') loadTopUsers();
  if (name === 'numbers') loadRanges();
}
function openMenu() {
  document.querySelector('#side-menu').classList.add('open');
  document.querySelector('#menu-backdrop').classList.add('show');
  document.querySelector('#side-menu').setAttribute('aria-hidden', 'false');
  document.querySelector('#menu-toggle').setAttribute('aria-expanded', 'true');
}
function closeMenu() {
  document.querySelector('#side-menu').classList.remove('open');
  document.querySelector('#menu-backdrop').classList.remove('show');
  document.querySelector('#side-menu').setAttribute('aria-hidden', 'true');
  document.querySelector('#menu-toggle').setAttribute('aria-expanded', 'false');
}
async function signOutUser() {
  const { error } = await supabase.auth.signOut();
  if (error) alert('Unable to sign out. Please try again.');
  else window.location.reload();
}
async function loadTopUsers() {
  const container = document.querySelector('#top-users-list');
  try {
    const users = await callEndpoint('getTopUsers');
    if (!Array.isArray(users) || !users.length) {
      container.innerHTML = '<div class="empty-state">No OTP rankings yet. Rankings will appear after users receive OTPs.</div>';
      return;
    }
    container.innerHTML = users.map((item, index) => `
      <article class="feed-item rank-item"><div class="rank-left"><span class="rank-number">${index + 1}</span><div><strong>${escapeHTML(item.full_name || 'MRLEO DIGITAL User')}</strong><small>Rank #${index + 1}</small></div></div><strong class="feed-otp">${Number(item.otp_count || 0).toLocaleString()} OTPs</strong></article>
    `).join('');
  } catch {
    container.innerHTML = '<div class="empty-state">Rankings temporarily unavailable. Please try again.</div>';
  }
}

async function initializeDashboard(user = null) {
  document.querySelector('#menu-toggle').addEventListener('click', openMenu);
  document.querySelector('#menu-close').addEventListener('click', closeMenu);
  document.querySelector('#menu-backdrop').addEventListener('click', closeMenu);
  document.querySelectorAll('.menu-link[data-go]').forEach(link => link.addEventListener('click', () => showScreen(link.dataset.go)));
  document.querySelector('#menu-signout').addEventListener('click', signOutUser);
  document.querySelector('#refresh-wallet').addEventListener('click', loadWallet);
  document.querySelector('#refresh-ranges').addEventListener('click', loadRanges);
  document.querySelector('#service-picker').addEventListener('click', event => {
    const card = event.target.closest('[data-service]');
    if (card) showServiceRanges(card.dataset.service);
  });
  document.querySelector('#back-to-services').addEventListener('click', showAllServices);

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
      <button id="profile-open" class="profile-open">
        <span class="profile-avatar">${initial}</span>
        <span class="profile-top-details"><strong>${escapeHTML(displayName)}</strong><small>${escapeHTML(user.email || '')}</small></span>
      </button>
    `;

    document.querySelector('#profile-open').addEventListener('click', () => showScreen('profile'));
    document.querySelector('#profile-details').innerHTML = `
      <div class="profile-detail-row"><small>FULL NAME</small><strong>${escapeHTML(displayName)}</strong></div>
      <div class="profile-detail-row"><small>EMAIL ADDRESS</small><strong>${escapeHTML(user.email || '')}</strong></div>
      <div class="profile-detail-row"><small>ACCOUNT STATUS</small><strong>Verified account</strong></div>
    `;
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
