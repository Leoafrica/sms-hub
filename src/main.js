import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { BackButton } from './components/BackButton.tsx';
import './style.css';
import './design-refresh.css';
import './polish.css';
import { startWebAuth } from './web-auth.js';
import { supabase } from './supabase.ts';

const tg = window.Telegram?.WebApp;
const isTelegramWebApp = Boolean(tg?.initData && tg?.Serverless?.call);

if (tg) {
  tg.ready();
  tg.expand();
  tg.setHeaderColor('#0B1F3A');
  tg.setBackgroundColor('#071a33');
}

document.querySelector('#app').innerHTML = `
  <header class="topbar">
    <button id="menu-toggle" class="menu-toggle menu-logo-toggle" aria-label="Open menu" aria-expanded="false"><img src="/mrleo-logo.svg" alt="MRLEO DIGITAL"></button>
    <div class="topbar-notification-wrap">
      <button id="topbar-notifications" class="topbar-notification-button" type="button" aria-label="Notifications" title="Notifications" aria-expanded="false" aria-controls="topbar-notification-panel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg><span id="topbar-notification-count" class="topbar-notification-count" hidden></span></button>
      <section id="topbar-notification-panel" class="topbar-notification-panel" hidden aria-label="Recent notifications">
        <div class="topbar-notification-heading"><strong>Notifications</strong><button id="topbar-notification-close" type="button" aria-label="Close notifications">×</button></div>
        <div id="topbar-notification-items" class="topbar-notification-items"><div class="loading">Loading notifications…</div></div>
        <button id="topbar-notification-view-all" class="topbar-notification-view-all" type="button">View all notifications</button>
      </section>
    </div>
    <div class="topbar-actions" id="topbar-actions"></div>
  </header>

  <nav id="side-menu" class="side-menu" aria-hidden="true">
    <div class="menu-brand"><img src="/mrleo-logo.svg" alt="MRLEO DIGITAL"><div><strong>MRLEO DIGITAL</strong><small>Connect · Access · Grow</small></div></div>
    <div class="menu-heading"><strong>MAIN</strong><button id="menu-close" aria-label="Close menu">×</button></div>
    <div class="menu-heading"><strong>ACCOUNT</strong></div>
    <button class="menu-link" data-go="store" data-icon="shopping-bag">Store</button>\n    <button class="menu-link" data-go="profile" data-icon="user">My Account</button>
    <button class="menu-link" data-go="developer-api" data-icon="code">Developer API</button>
    <button class="menu-link" data-go="notifications" data-icon="bell">Notifications<span id="notification-dot" class="notification-dot" hidden aria-label="Unread notifications"></span></button>
    <div class="menu-heading"><strong>MORE</strong></div>
    <button class="menu-link" data-go="top-users" data-icon="trophy">Leaderboard</button>
    <a class="menu-link" href="https://t.me/LEOOTPNUMBER" target="_blank" rel="noopener noreferrer" data-icon="support">Support</a>
    <button class="menu-link" data-go="settings" data-icon="settings">Settings</button>
    <div class="menu-divider"></div>
    <button class="menu-link menu-signout" id="menu-signout" data-icon="signout">Sign Out</button>
    <div class="menu-footer" aria-label="MRLEO DIGITAL footer">
      <div class="menu-footer-brand"><img src="/mrleo-logo.svg" alt=""><strong>MRLEO DIGITAL</strong></div>
      <div class="menu-footer-links">
        <a href="/legal/terms.html">Terms</a><a href="/legal/privacy.html">Privacy</a>
        <a href="/legal/acceptable-use.html">Acceptable Use</a><a href="/legal/copyright.html">Copyright</a>
      </div>
      <a class="menu-footer-support" href="https://t.me/LEOOTPNUMBER" target="_blank" rel="noopener noreferrer">Customer Support ↗</a>
      <small>© 2026 MRLEO DIGITAL. All rights reserved.</small>
    </div>
  </nav><div id="menu-backdrop" class="menu-backdrop"></div>
  <nav class="mobile-bottom-nav" aria-label="Primary navigation">
    <button type="button" data-mobile-go="store" class="is-active"><span class="mobile-nav-icon">▣</span><small>Store</small></button>
    <button type="button" data-mobile-go="radar"><span class="mobile-nav-icon">⌁</span><small>Radar</small></button>
    <button type="button" data-mobile-go="wallet" aria-label="Withdraw"><span class="mobile-nav-icon mobile-nav-wallet-icon"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="15" rx="2.5"/><path d="M3 9h18M16 14h.01M7 6V4.8A1.8 1.8 0 0 1 8.8 3H19"/></svg></span><small>Withdraw</small></button>
    <button type="button" data-mobile-go="more"><span class="mobile-nav-icon">☰</span><small>More</small></button>
  </nav>
  <main>
    <div class="screen active" id="screen-home" data-screen="home">
    <section class="get-number-hero home-number-hero">
      <p class="eyebrow">YOUR NUMBER DASHBOARD</p><h1>Your dashboard</h1>
      <p>Manage your number requests, track OTP activity and choose a live range.</p>
    </section>
    <section class="panel get-number-entry-panel home-number-entry get-number-active-panel">
      <div class="section-heading"><div><p class="eyebrow">GET NUMBER</p><h2>Choose your verification number</h2><small>Follow the steps below. Your available options update from the live provider catalogue.</small></div></div>
      <div class="get-number-flow-step">
        <div class="get-number-step-heading"><span>01</span><div><strong>Choose a service</strong><small>Select the app you want to verify.</small></div></div>
        <label class="available-search get-number-search"><span>⌕</span><input id="available-search" type="search" placeholder="Search services..." aria-label="Search services"></label>
        <div class="available-filter-row" role="group" aria-label="Filter services"><button type="button" class="available-filter active" data-service-filter="all">All services</button><button type="button" class="available-filter" data-service-filter="available">In stock</button><button id="refresh-ranges" class="available-filter" type="button">↻ Refresh</button></div>
        <div id="service-picker" class="service-grid"><div class="loading">Loading available services...</div></div>
      </div>
      <div id="range-browser" class="get-number-flow-step" hidden>
        <div class="get-number-step-heading"><span>02</span><div><strong id="selected-service-title">Choose a country</strong><small>Select a country with available numbers.</small></div></div>
        <button id="back-to-services" class="available-back-button" type="button">← All services</button>
        <label class="available-search available-country-search"><span>⌕</span><input id="country-search" type="search" placeholder="Search countries..." aria-label="Search countries"></label>
        <div id="ranges" class="available-country-ranges"></div>
      </div>
      <div class="get-number-flow-step get-number-confirm-step">
        <div class="selected-range-preview selected-range-code-preview" id="selected-range-preview" hidden><div><strong id="selected-range-code"></strong><small id="selected-range-details"></small></div><span class="selected-range-check">✓</span></div>
        <input id="get-number-range" type="hidden" autocomplete="off">
        
        <small id="get-number-status" aria-live="polite"></small>
      </div>
    </section>
    <section class="panel get-number-inbox-panel"><div class="section-heading"><div><p class="eyebrow">NUMBER & OTP</p><h2>Your number</h2><small>Your assigned number and verification code will appear here.</small></div></div><div id="inbox" class="empty-state">Choose a range to request your number.</div></section>

    </div>
    <div class="screen" id="screen-numbers" data-screen="numbers" hidden>
      <section class="panel"><p class="eyebrow">NUMBER CATALOGUE</p><h2>Choose a number from Get Number</h2><p>Your service, country and range selection now lives together on the Get Number page.</p><button type="button" class="primary-action" data-mobile-go="home">Open Get Number →</button></section>
    </div>
    <div class="screen" id="screen-radar" data-screen="radar" hidden>
    <section class="radar-page">
      <div class="radar-hero">
        <div class="radar-hero-top"><span class="radar-kicker">MRLEO NETWORK</span><span class="radar-live-pill"><i></i> LIVE EVERY 10 SEC</span></div>
        <h2>SMS Radar</h2>
        <p>Watch public SMS activity from supported apps and countries in real time.</p>
        <div class="radar-hero-bottom"><span><b class="radar-live-dot"></b> Auto-checking every 10 seconds</span><span id="feed-updated">Connecting…</span></div>
      </div>
      <section class="radar-metrics" aria-label="Network activity summary">
        <article><small>EVENTS IN FEED</small><strong id="radar-metric-events">—</strong><span>Latest activity</span></article>
        <article><small>ACTIVE APPS</small><strong id="radar-metric-apps">—</strong><span>Services detected</span></article>
        <article><small>COUNTRIES</small><strong id="radar-metric-countries">—</strong><span>Locations detected</span></article>
      </section>
      <section class="radar-analytics-grid" aria-label="Live network analytics">
        <article class="radar-analytics-card radar-apps-card">
          <div class="radar-analytics-heading"><div><small>NETWORK ACTIVITY</small><h3>Top Apps</h3></div><span class="radar-live-mini">● LIVE</span></div>
          <div id="radar-top-apps-chart" class="radar-app-chart"><span class="radar-ranking-empty">Waiting for activity…</span></div>
        </article>
        <article class="radar-analytics-card radar-carrier-card">
          <div class="radar-analytics-heading"><div><small>NETWORK BREAKDOWN</small><h3>Carrier Distribution</h3></div><span class="radar-period-pill">LIVE</span></div>
          <div id="radar-carrier-chart" class="radar-carrier-chart"><div class="radar-donut-empty">Waiting for carrier data</div></div>
          <div id="radar-carrier-legend" class="radar-carrier-legend"></div>
        </article>
        <article class="radar-analytics-card radar-ranges-card">
          <div class="radar-analytics-heading"><div><small>BUSIEST PREFIXES</small><h3>Top Hit Ranges</h3></div><span class="radar-period-pill">LAST 30M</span></div>
          <div id="radar-top-ranges" class="radar-hit-ranges"><span class="radar-ranking-empty">Waiting for activity…</span></div>
        </article>
      </section>
      <section class="panel radar-panel">
        <div class="radar-toolbar">
          <div><p class="eyebrow">ACTIVITY STREAM</p><h3>Latest messages</h3></div>
        </div>
        <div id="feed" class="feed-list radar-feed">
          <div class="loading">Connecting to live activity…</div>
        </div>
        <p class="radar-footnote">Only public network activity is displayed. Your private inbox remains private.</p>
      </section>
    </section>

    </div>
    <div class="screen" id="screen-top-users" data-screen="top-users" hidden><section class="panel"><div class="section-heading"><div><p class="eyebrow">COMMUNITY</p><h2>Top Users</h2></div><span class="live-label">OTP RANKING</span></div><div id="top-users-list" class="feed-list"><div class="loading">Loading rankings...</div></div></section></div>
    <div class="screen" id="screen-announcements" data-screen="announcements" hidden><section class="panel"><div class="section-heading"><div><p class="eyebrow">UPDATES</p><h2>Announcements</h2></div><button class="refresh" id="refresh-announcements">Refresh</button></div><div id="announcement-admin" hidden class="announcement-compose"><input id="announcement-title" maxlength="100" placeholder="Announcement title"><textarea id="announcement-message" maxlength="2000" rows="3" placeholder="Write an update for users"></textarea><button id="publish-announcement" class="primary-action">Publish announcement</button><small id="announcement-status"></small></div><div id="announcements-list" class="feed-list"><div class="loading">Loading announcements...</div></div></section></div><div class="screen" id="screen-notifications" data-screen="notifications" hidden><section class="panel"><div class="section-heading"><div><p class="eyebrow">YOUR ACCOUNT</p><h2>Notifications</h2></div><button class="refresh" id="mark-notifications-read" type="button">Mark all read</button></div><div id="notifications-list" class="notification-list"><div class="loading">Loading notifications…</div></div></section></div>
    <div class="screen developer-screen" id="screen-developer-api" data-screen="developer-api" hidden>
      <section class="developer-hero">
        <div class="developer-hero-copy">
          <span class="developer-kicker"><span class="developer-kicker-dot"></span> DEVELOPER PLATFORM</span>
          <h2>Build on<br><span>MRLEO DIGITAL.</span></h2>
          <p>Integrate number discovery, number provisioning and SMS inbox access into your own application with one secure API.</p>
          <div class="developer-pills"><span><b>01</b> REST-style API</span><span><b>02</b> JSON responses</span><span><b>03</b> Private API keys</span></div>
          <a class="developer-download-guide" href="/docs/MRLEO-Developer-API-Guide.md" download="MRLEO-Developer-API-Guide.md"><span>↓</span> Download API documentation</a>
        </div>
        <div class="developer-terminal" aria-label="API request example">
          <div class="developer-terminal-top"><span></span><span></span><span></span><small>MRLEO · API</small></div>
          <div class="developer-terminal-body"><small>REQUEST</small><code><i>POST</i> /functions/v1/smshub-api</code><small>AUTHORIZATION</small><code>x-api-key: mleo_live_••••••••</code><small>PAYLOAD</small><code>{ "action": "getRanges" }</code><div class="developer-terminal-response"><span>●</span> 200 · JSON response</div></div>
        </div>
      </section>

      <nav class="developer-subnav" aria-label="Developer API sections">
        <a href="#developer-overview">Overview</a><a href="#developer-reference">API reference</a><a href="#developer-access">Access</a><a href="#developer-credentials">API keys</a>
      </nav>

      <section class="developer-feature-grid" id="developer-overview">
        <article class="developer-feature"><span class="developer-feature-icon">⌕</span><div><strong>Discover ranges</strong><p>Retrieve the live catalogue of supported apps, countries and number ranges.</p></div></article>
        <article class="developer-feature"><span class="developer-feature-icon">＋</span><div><strong>Provision numbers</strong><p>Request a number and associate it with your developer account.</p></div></article>
        <article class="developer-feature"><span class="developer-feature-icon">▤</span><div><strong>Read SMS inboxes</strong><p>Check incoming messages for numbers assigned to your account.</p></div></article>
        <article class="developer-feature"><span class="developer-feature-icon">◉</span><div><strong>Monitor public feed</strong><p>Connect to the public Radar activity feed from your application.</p></div></article>
      </section>

      <section class="panel developer-docs" id="developer-reference">
        <div class="developer-section-top"><div><p class="eyebrow">INTEGRATION GUIDE</p><h2>Start building</h2><p class="developer-section-intro">Every action is sent to the same HTTPS endpoint using a POST request with a JSON body.</p></div><span class="developer-version">API · V1</span></div>
        <div class="developer-callout"><span>i</span><p><strong>Keep your API key private.</strong> Make API calls from your backend server. Never expose your key in browser JavaScript, public repositories or mobile application bundles.</p></div>
        <div class="developer-doc-grid">
          <div class="developer-doc-main">
            <div class="developer-code-heading">Base endpoint <button type="button" class="developer-copy" data-copy-value="https://boroytbohktoelzsaefh.supabase.co/functions/v1/smshub-api">Copy URL</button></div>
            <pre class="developer-code"><code>https://boroytbohktoelzsaefh.supabase.co/functions/v1/smshub-api</code></pre>
            <div class="developer-code-heading">Required headers</div>
            <pre class="developer-code"><code>Content-Type: application/json
x-api-key: YOUR_MRLEO_API_KEY</code></pre>
            <div class="developer-code-heading">Example · Get available ranges</div>
            <pre class="developer-code"><code>curl -X POST "https://boroytbohktoelzsaefh.supabase.co/functions/v1/smshub-api" \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_MRLEO_API_KEY" \
  -d '{"action":"getRanges"}'</code></pre>
          </div>
          <aside class="developer-doc-aside"><strong>Request format</strong><div><small>METHOD</small><b>POST</b></div><div><small>CONTENT TYPE</small><b>application/json</b></div><div><small>AUTH HEADER</small><b>x-api-key</b></div><div><small>API VERSION</small><b>v1</b></div></aside>
        </div>

        <div class="developer-reference-heading"><div><p class="eyebrow">AVAILABLE ACTIONS</p><h3>API reference</h3></div><span>4 actions</span></div>
        <div class="developer-endpoints">
          <article><div class="developer-endpoint-top"><strong>getRanges</strong><span>READ</span></div><p>Returns currently available number ranges from the provider catalogue.</p><pre><code>{ "action": "getRanges" }</code></pre></article>
          <article><div class="developer-endpoint-top"><strong>getFeed</strong><span>READ</span></div><p>Returns public activity from the MRLEO SMS Radar feed.</p><pre><code>{ "action": "getFeed" }</code></pre></article>
          <article><div class="developer-endpoint-top"><strong>provisionNumber</strong><span>CREATE</span></div><p>Requests a number from a range. The returned number is assigned to your developer account.</p><pre><code>{ "action": "provisionNumber", "range": "RANGE_ID" }</code></pre></article>
          <article><div class="developer-endpoint-top"><strong>getInbox</strong><span>READ</span></div><p>Checks messages for a number already assigned to your account. Unassigned numbers are rejected.</p><pre><code>{ "action": "getInbox", "number": "+123456789" }</code></pre></article>
        </div>
        <div class="developer-guidance"><strong>Rate limits</strong><ul><li>Maximum 60 API requests per key per minute.</li><li>Number provisioning is limited to 5 requests per key per minute.</li><li>Exceeding a limit returns HTTP 429. Wait before retrying.</li></ul></div><div class="developer-guidance"><strong>Important integration notes</strong><ul><li>Use the exact range identifier returned by <code>getRanges</code> when provisioning.</li><li>Store the provisioned number and use that exact number when calling <code>getInbox</code>.</li><li>Provider availability can change; handle unavailable-number responses and retry only when appropriate.</li><li>Never send your API key to end users or include it in client-side code.</li></ul></div>
      </section>

      <section class="panel developer-request-panel" id="developer-access">
        <div class="developer-section-top"><div><p class="eyebrow">INSTANT DEVELOPER ACCESS</p><h2>Start building now</h2><p class="developer-section-intro">No application or manual approval required. Every signed-in user can create an API key and start integrating immediately.</p></div><span class="developer-version">OPEN ACCESS</span></div>
        <div class="developer-callout"><span>✓</span><p><strong>Your API access is ready.</strong> Create a private API key below. Keep it on your backend server and never expose it in browser or mobile app code.</p></div>
      </section>

      <section class="panel developer-keys-panel" id="developer-credentials" hidden>
        <div class="developer-section-top"><div><p class="eyebrow">CREDENTIAL MANAGEMENT</p><h2>Your API keys</h2><p class="developer-section-intro">Create separate keys for your environments and revoke any key you no longer use.</p></div><span class="developer-version">UP TO 5 ACTIVE</span></div>
        <div class="developer-key-create"><input id="developer-key-name" maxlength="60" placeholder="Key name (e.g. Production)"><button class="primary-action" id="create-developer-key" type="button">Generate API key <span>＋</span></button></div>
        <div id="developer-new-key" class="developer-new-key" hidden></div><div id="developer-keys-list" class="developer-keys-list"></div>
      </section>

      <section class="panel developer-analytics-panel" id="developer-analytics-panel">
<div class="developer-section-top"><div><p class="eyebrow">API PERFORMANCE</p><h2>API analytics</h2><p class="developer-section-intro">Usage from your developer API keys over the last 30 days.</p></div><button class="refresh" id="refresh-developer-analytics" type="button">Refresh</button></div>
<div class="developer-analytics-metrics"><article><small>TOTAL REQUESTS</small><strong id="developer-analytics-total">0</strong></article><article><small>SUCCESSFUL</small><strong id="developer-analytics-success">0</strong></article><article><small>FAILED</small><strong id="developer-analytics-failed">0</strong></article><article><small>AVG. RESPONSE</small><strong id="developer-analytics-duration">0 ms</strong></article></div>
<div class="developer-analytics-chart-wrap"><div class="developer-analytics-chart-title"><strong>Daily API requests</strong><small>Last 30 days</small></div><div id="developer-analytics-chart" class="developer-analytics-chart"><div class="empty-state">No API requests recorded yet.</div></div></div>
<div class="developer-analytics-actions"><strong>Most used actions</strong><div id="developer-analytics-actions" class="developer-analytics-action-list"><div class="loading">Loading…</div></div></div><p class="security-note" id="developer-analytics-sample-note"></p>
</section><section class="panel admin-developer-panel" id="admin-developer-requests" hidden>
        <div class="developer-section-top"><div><p class="eyebrow">ADMIN WORKSPACE</p><h2>Developer applications</h2><p class="developer-section-intro">Review access applications and approve or decline requests.</p></div><button class="refresh" id="refresh-developer-requests" type="button">Refresh</button></div>
        <div id="admin-developer-request-list" class="developer-admin-list"><div class="loading">Loading requests...</div></div>
      </section>
    </div>
<div class="screen" id="screen-help" data-screen="help" hidden><section class="panel"><div class="section-heading"><div><p class="eyebrow">SUPPORT</p><h2>Help Centre</h2></div></div><div class="help-list"><details><summary>How do I get a number?</summary><p>Open Get Number, choose an app, select a country and range, then tap Get number.</p></details><details><summary>Where can I see incoming SMS?</summary><p>After selecting a number, incoming messages appear in Your Inbox. Keep the page open while waiting.</p></details><details><summary>How do withdrawals work?</summary><p>Open Withdrawals. The minimum request is $2.00. Requests are reviewed manually; rejected requests are refunded.</p></details><details><summary>Why is an app unavailable?</summary><p>Availability depends on the live provider catalogue. Refresh the number list and check again later.</p></details><details><summary>How do I contact support?</summary><p>Use the official MRLEO DIGITAL support channel. Contact owner <a href="https://t.me/MRLEODIGITAL" target="_blank" rel="noopener noreferrer">@MRLEODIGITAL</a>.</p></details></div></section></div>
    <div class="screen" id="screen-profile" data-screen="profile" hidden><section class="panel"><div class="section-heading"><div><p class="eyebrow">ACCOUNT</p><h2>My Profile</h2></div></div><div id="profile-details" class="profile-details"></div></section></div><div class="screen" id="screen-settings" data-screen="settings" hidden><section class="panel settings-panel"><div class="section-heading"><div><p class="eyebrow">PREFERENCES</p><h2>Settings</h2></div></div><p class="settings-intro">Personalise how MRLEO DIGITAL looks and feels on this device.</p><div class="settings-option"><div><strong>Appearance</strong><small>Choose light or dark mode.</small></div><button type="button" class="primary-action" id="settings-theme-toggle">Switch to dark mode</button></div><div class="settings-option"><div><strong>App language</strong><small>Choose your preferred language.</small></div><select id="settings-language"><option value="en">English</option><option value="pidgin">Nigerian Pidgin</option><option value="bn">বাংলা (Bangla)</option><option value="id">Bahasa Indonesia</option><option value="hi">हिन्दी (Hindi)</option><option value="ur">اردو (Urdu)</option></select></div><div class="settings-option"><div><strong>Account details</strong><small>Manage your name, email and country.</small></div><button type="button" class="secondary-action" id="settings-account-link">Open My Account</button></div></section></div>
    <div class="screen" id="screen-security" data-screen="security" hidden>
<section class="panel security-hero"><div class="section-heading"><div><p class="eyebrow">ACCOUNT PROTECTION</p><h2>Security Centre</h2></div><span class="security-status">PROTECTED</span></div><p class="settings-intro">Review your sign-in sessions, protect your password and secure your account.</p></section>
<section class="panel"><div class="section-heading"><div><p class="eyebrow">DEVICES</p><h2>Active sessions</h2></div><button class="refresh" id="refresh-security" type="button">Refresh</button></div><div id="security-sessions" class="security-list"><div class="loading">Loading sessions…</div></div><button class="security-danger" id="security-signout-others" type="button">Log out other devices</button><p class="security-note">Other devices may remain signed in until their current access token expires.</p></section>
<section class="panel"><div class="section-heading"><div><p class="eyebrow">PASSWORD</p><h2>Change password</h2></div></div><form id="security-password-form" class="security-password-form"><label>Current password<input id="security-current-password" type="password" autocomplete="current-password" required minlength="8"></label><label>New password<input id="security-new-password" type="password" autocomplete="new-password" required minlength="10"></label><label>Confirm new password<input id="security-confirm-password" type="password" autocomplete="new-password" required minlength="10"></label><button class="primary-action" id="security-password-submit" type="submit">Update password</button><p class="form-message" id="security-password-message" role="status"></p></form></section>
<section class="panel"><div class="section-heading"><div><p class="eyebrow">RECENT ACTIVITY</p><h2>Security events</h2></div></div><div id="security-events" class="security-list"><div class="loading">Loading security history…</div></div></section>
</div><div class="screen" id="screen-store" data-screen="store" hidden>
<section class="store-hero"><p class="eyebrow">MRLEO DIGITAL MARKETPLACE</p><h1>Digital Store</h1><p>Browse products and services from our available categories.</p></section>
<section class="panel store-category-panel"><div class="section-heading"><div><p class="eyebrow">SHOP BY CATEGORY</p><h2>Explore the store</h2></div><button type="button" class="refresh" id="store-refresh">Refresh</button></div><div id="store-category-list" class="store-category-list"><div class="loading">Loading categories…</div></div></section>
<section class="panel"><div class="section-heading"><div><p class="eyebrow">AVAILABLE PRODUCTS</p><h2 id="store-category-title">All products</h2></div></div><div id="store-product-list" class="store-product-grid"><div class="loading">Loading products…</div></div></section>
</div>
<div class="screen" id="screen-admin" data-screen="admin" hidden><section class="admin-hero"><span class="admin-kicker">MRLEO DIGITAL · CONTROL CENTER</span><h2>Admin Panel</h2><p id="admin-access-status">Checking secure admin access…</p><div class="admin-metrics"><article><small>PENDING WITHDRAWALS</small><strong id="admin-pending-count">—</strong></article><article><small>OPEN REVIEW QUEUE</small><strong id="admin-review-count">—</strong></article></div></section><section class="panel admin-store-panel" id="admin-store-panel">
<div class="section-heading"><div><p class="eyebrow">MARKETPLACE MANAGEMENT</p><h2>Products & stock</h2><small>Create listings and manage each stock unit separately.</small></div><button type="button" class="primary-action" id="admin-store-add">+ Add product</button></div>
<div class="admin-store-layout">
<form id="admin-store-product-form" class="admin-store-form">
<h3 id="admin-store-product-title">Add product</h3><small id="admin-store-product-id">New product</small>
<label>Product name<input name="name" required minlength="2" maxlength="120" placeholder="Enter product name"></label>
<label>Category<select id="admin-store-category" name="category_id" required></select></label>
<label>Description<textarea name="description" rows="3" maxlength="3000" placeholder="Describe what the customer receives"></textarea></label>
<label>Price (NGN)<input name="price_ngn" type="number" min="0" step="0.01" required placeholder="0.00"></label>
<label>Product image URL (optional)<input name="image_url" type="url" placeholder="https://..."></label>
<label>Fulfilment<select name="fulfillment_type"><option value="manual">Manual fulfilment</option><option value="inventory">Individual stock units</option><option value="provider">Approved provider</option></select></label>
<label class="admin-store-check"><input name="active" type="checkbox" checked> Publish product in Store</label>
<button class="primary-action" type="submit">Save product</button>
</form>
<div class="admin-store-management">
<div class="admin-store-products"><h3>Existing products</h3><div id="admin-store-products"><div class="loading">Loading products…</div></div></div>
<div class="admin-store-stock-panel" id="admin-store-stock-panel" hidden>
<h3>Individual stock units</h3><p>Add one unique label per line. You can remove or restore one exact unit below.</p>
<form id="admin-store-stock-form"><textarea name="units" rows="3" placeholder="UNIT-001&#10;UNIT-002"></textarea><button type="submit">Add stock units</button></form>
<button type="button" id="admin-store-out" class="admin-store-out">Mark product out of stock</button>
<div id="admin-store-stock-list"><div class="empty-state">Select a product to manage its stock.</div></div>
</div>
</div></div>
</section><section class="admin-actions"><button type="button" data-admin-go="withdrawals"><span>₦</span><strong>Withdrawal management</strong><small>Review, approve, reject and mark payments as paid.</small></button><button type="button" data-admin-go="announcements"><span>✦</span><strong>Announcements</strong><small>Publish updates that appear to all users.</small></button><button type="button" data-admin-go="developer-api"><span>API</span><strong>Developer API approvals</strong><small>Review developer access applications and manage approvals.</small></button><button type="button" data-admin-go="users"><span>◎</span><strong>User management</strong><small>Search accounts and review wallet, OTP and number activity.</small></button></section><section class="panel admin-analytics-panel" id="admin-analytics-panel" hidden><div class="section-heading"><div><p class="eyebrow">LIVE OVERVIEW</p><h2>Admin Analytics</h2></div><button class="refresh" id="refresh-admin-analytics" type="button">Refresh</button></div><div class="analytics-grid"><article><small>REGISTERED USERS</small><strong id="analytics-users">—</strong></article><article><small>NUMBERS ASSIGNED</small><strong id="analytics-numbers">—</strong></article><article><small>OTP REWARDS</small><strong id="analytics-otps">—</strong></article><article><small>PENDING WITHDRAWALS</small><strong id="analytics-pending">—</strong></article><article><small>APPROVED WITHDRAWALS</small><strong id="analytics-approved">—</strong></article><article><small>PAID WITHDRAWALS</small><strong id="analytics-paid">—</strong></article><article><small>ACTIVE ANNOUNCEMENTS</small><strong id="analytics-announcements">—</strong></article></div>
      <div class="analytics-advanced-grid">
        <article><small>ACTIVE TELEGRAM USERS · 24H</small><strong id="analytics-active-users">—</strong></article>
        <article><small>NEW USERS TODAY</small><strong id="analytics-new-users">—</strong></article>
        <article><small>OTP REWARDS EARNED TODAY</small><strong id="analytics-rewards-today">—</strong></article>
        <article><small>NUMBER ORDERS TODAY</small><strong id="analytics-orders-today">—</strong></article>
        <article><small>SUCCESSFUL ORDERS TODAY</small><strong id="analytics-orders-success">—</strong></article>
        <article><small>FAILED ORDERS TODAY</small><strong id="analytics-orders-failed">—</strong></article>
        <article><small>PENDING ORDERS TODAY</small><strong id="analytics-orders-pending">—</strong></article>
      </div>
      <div class="analytics-range-panel"><div><p class="eyebrow">SERVICE PERFORMANCE</p><h3>Most requested number ranges</h3></div><div id="analytics-range-performance" class="analytics-range-list"><div class="loading">Loading performance…</div></div></div>
      <small class="analytics-updated" id="analytics-updated">Analytics not loaded yet.</small><small class="analytics-note">OTP reward totals are based on recorded reward transactions. Order outcomes are estimated from OTP rewards and the 20-minute order expiry.</small></section><section class="panel" id="withdrawal-admin-panel" hidden><div class="section-heading"><div><p class="eyebrow">ADMIN</p><h2>Withdrawal requests</h2></div><button class="refresh" id="refresh-admin-withdrawals">Refresh</button></div><div id="admin-withdrawal-list" class="withdrawal-list"></div></section><section class="panel admin-users-panel" id="admin-users-panel" hidden><div class="section-heading"><div><p class="eyebrow">ACCOUNT DIRECTORY</p><h2>User management</h2></div><button class="refresh" id="refresh-admin-users" type="button">Refresh</button></div><input id="admin-user-search" class="feature-search" type="search" placeholder="Search by name or email…"><div id="admin-users-list" class="admin-users-list"><div class="loading">Load users to begin.</div></div><div id="admin-user-details" class="admin-user-details" hidden></div></section></div>
    <div class="screen" id="screen-withdrawals" data-screen="withdrawals" hidden>
    <section class="wallet-hero-panel">
      <div class="wallet-page-heading">
        <div><p class="eyebrow">MRLEO DIGITAL · PAYOUTS</p><h1>Withdrawals</h1><p>Your balance, payout method and withdrawal requests — every request is reviewed before payment.</p></div>
        <button class="refresh" id="refresh-wallet" type="button" aria-label="Refresh wallet">↻</button>
      </div>
      <div class="wallet-capital-card">
        <div class="wallet-capital-top"><span><i></i> AVAILABLE CAPITAL</span><b>USD</b></div>
        <strong id="wallet-balance">$0.00</strong>
        <p id="wallet-available-caption">Ready for withdrawal · Subject to the minimum payout</p>
        <div class="wallet-summary-grid">
          <article><small>WAITING</small><strong id="wallet-waiting">$0.00</strong></article>
          <article><small>PAID OUT</small><strong id="wallet-paid-out">$0.00</strong></article>
          <article><small>MIN. PAYOUT</small><strong id="wallet-minimum-payout">Loading…</strong></article>
        </div>
      </div>
      <div class="wallet-payout-card">
        <span class="wallet-payout-icon">▣</span>
        <div><small>PAYOUT METHOD</small><strong>Binance ID</strong><p id="wallet-payout-address">Save your Binance ID in withdrawal settings.</p></div>
      </div>
      <div class="wallet-security-note"><span>◈</span><div><strong>Secure withdrawals</strong><small>Your Binance ID and withdrawal PIN are protected. Requests are reviewed before payment.</small></div></div>
    </section>
    <section class="panel wallet-request-panel">
      <div class="section-heading"><div><p class="eyebrow">PAYOUT REQUEST</p><h2>Request withdrawal</h2></div><button class="refresh" id="refresh-withdrawals" type="button">Refresh</button></div>
      <p class="withdrawal-help">Withdrawals are sent using your saved Binance ID. Minimum withdrawal is $2.00 USD. Your wallet balance is reserved when you submit; rejected requests are refunded.</p>
      <section class="withdrawal-settings-card">
        <div class="section-heading"><div><p class="eyebrow">PAYOUT SECURITY</p><h3>Binance withdrawal details</h3></div><span id="withdrawal-settings-status">Not set</span></div>
        <form id="withdrawal-settings-form" class="withdrawal-form">
          <label>Binance ID<input id="binance-id" type="text" minlength="3" maxlength="80" placeholder="Enter your Binance ID" autocomplete="off" required></label>
          <label>Create 4-digit withdrawal PIN<input id="withdrawal-pin-setup" type="password" inputmode="numeric" pattern="[0-9]{4}" minlength="4" maxlength="4" placeholder="••••" autocomplete="new-password" required></label>
          <button class="secondary-action" type="submit" id="save-withdrawal-settings">Save Binance ID and PIN</button>
          <p id="withdrawal-settings-message" class="form-message" role="status"></p>
        </form>
      </section>
      <form id="withdrawal-form" class="withdrawal-form">
        <label>Amount (USD)<input id="withdrawal-amount" type="number" min="2.00" step="0.01" placeholder="2.00" required></label>
        <label>4-digit withdrawal PIN<input id="withdrawal-pin" type="password" inputmode="numeric" pattern="[0-9]{4}" minlength="4" maxlength="4" placeholder="Enter your PIN" autocomplete="current-password" required></label>
        <button class="primary-action" type="submit" id="withdrawal-submit">Submit withdrawal request <span>→</span></button>
        <p id="withdrawal-message" class="form-message" role="status"></p>
      </form>
    </section>
    <section class="panel"><div class="section-heading"><div><p class="eyebrow">PAYOUT ACTIVITY</p><h2>Withdrawal history</h2></div></div><div id="withdrawal-history" class="withdrawal-list"><div class="loading">Loading withdrawal history...</div></div></section>
    </div>

  </main>


`;

const dashboardMarkup = document.querySelector('#app').innerHTML;

let selectedNumber = '';
let lastAutoCopiedOtp = '';
const RANGES_CACHE_KEY = 'mrleo-ranges-cache-v1';
let allRanges = (() => {
  try {
    const cached = JSON.parse(localStorage.getItem(RANGES_CACHE_KEY) || 'null');
    return Array.isArray(cached?.ranges) ? cached.ranges : [];
  } catch { return []; }
})();
let rangesRequest = null;
let lastRangesFetchAt = 0;
let selectedService = '';
let selectedCountryKey = '';
let rangesTimer;
let feedTimer;
let inboxTimer;
let ordersTimer;
let announcementTimer;
let announcementUserKey = 'mrleo-announcements-guest';
let lastInboxSignature = null;
let inboxLoading = false;
let feedLoading = false;
let ordersLoading = false;

async function callEndpoint(name, input = {}) {
  if (!isTelegramWebApp) {
    const { data, error } = await supabase.functions.invoke('smshub-api', {
      body: { action: name, ...input }
    });
    if (error) {
      let message = error.message || 'Request failed. Please try again.';
      try {
        const payload = await error.context?.clone?.().json();
        if (payload?.error) message = payload.error;
      } catch { /* Keep the SDK error when no JSON response is available. */ }
      throw new Error(message);
    }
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
  if (!balanceElement) return;
  try {
    const wallet = await callEndpoint('getWallet');
    currentNgnPerUsd = Number(wallet.exchange_rate) > 0 ? Number(wallet.exchange_rate) : currentNgnPerUsd;
    balanceElement.textContent = formatUsdFromNgn(wallet.balance);
    const minimumNode = document.querySelector('#wallet-minimum-payout');
    if (minimumNode) minimumNode.textContent = "$2.00";
    const captionNode = document.querySelector('#wallet-available-caption');
    if (captionNode) captionNode.textContent = 'Available for withdrawal · Minimum payout $2.00';
  } catch {
    balanceElement.textContent = 'Unavailable';
  }
}


async function loadHomeDashboard() {
  const activityNode = document.querySelector('#home-recent-activity');
  if (!activityNode) return;

  const withdrawalsResult = await Promise.allSettled([callEndpoint('getWithdrawals')]);
  const withdrawals = withdrawalsResult[0].status === 'fulfilled' && Array.isArray(withdrawalsResult[0].value)
    ? withdrawalsResult[0].value : [];
  const recent = withdrawals.map(item => ({
    kind: 'withdrawal',
    amount: Number(item.amount || 0),
    label: 'Withdrawal · ' + String(item.status || 'pending').replace(/_/g, ' '),
    created_at: item.created_at
  }))
    .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
    .slice(0, 4);

  if (!recent.length) {
    activityNode.innerHTML = '<div class="empty-state">No withdrawal activity yet.</div>';
    return;
  }
  activityNode.innerHTML = recent.map(item => {
    const date = item.created_at ? new Date(item.created_at).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    return '<article class="home-activity-row"><span class="home-activity-symbol debit">↗</span><div><strong>' + escapeHTML(item.label) + '</strong><small>' + escapeHTML(date) + '</small></div><b class="wallet-debit">' + formatUsdFromNgn(item.amount) + '</b></article>';
  }).join('');
}

let currentNgnPerUsd = 1200;
function formatUsdFromNgn(value) {
  const rate = Number(currentNgnPerUsd) > 0 ? Number(currentNgnPerUsd) : 1200;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(Number(value || 0) / rate);
}
function formatNaira(value) { return '₦' + Number(value || 0).toLocaleString('en-NG'); }
function setWithdrawalMessage(message, isError = false) {
  const node = document.querySelector('#withdrawal-message');
  if (node) { node.textContent = message; node.classList.toggle('error-text', isError); }
}
function withdrawalProgress(status) {
  const steps = status === 'rejected'
    ? ['Submitted', 'Rejected']
    : ['Submitted', 'Approved', 'Paid'];
  const current = status === 'paid' ? 3 : status === 'approved' ? 2 : 1;
  if (status === 'rejected') {
    return '<div class="withdrawal-progress is-rejected"><span class="progress-step done">Submitted</span><i></i><span class="progress-step rejected">Rejected</span></div>';
  }
  return '<div class="withdrawal-progress">' + steps.map((label, index) =>
    '<span class="progress-step ' + (index + 1 <= current ? 'done' : '') + '">' + label + '</span>' +
    (index < steps.length - 1 ? '<i class="' + (index + 1 < current ? 'done' : '') + '"></i>' : '')
  ).join('') + '</div>';
}
async function loadWithdrawals() {
  const list = document.querySelector('#withdrawal-history');
  if (!list) return;
  try {
    const rows = await callEndpoint('getWithdrawals');
    const withdrawalRows = Array.isArray(rows) ? rows : [];
    const amountUsd = row => Number(row.payout_details?.amount_usd || (Number(row.amount || 0) / (Number(row.payout_details?.exchange_rate) || currentNgnPerUsd)));
    const waitingUsd = withdrawalRows.filter(row => ['pending','approved'].includes(row.status)).reduce((sum,row) => sum + amountUsd(row),0);
    const paidUsd = withdrawalRows.filter(row => row.status === 'paid').reduce((sum,row) => sum + amountUsd(row),0);
    const waitingNode = document.querySelector('#wallet-waiting');
    const paidNode = document.querySelector('#wallet-paid-out');
    if (waitingNode) waitingNode.textContent = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:4}).format(waitingUsd);
    if (paidNode) paidNode.textContent = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:4}).format(paidUsd);
    const payoutNode = document.querySelector('#wallet-payout-address');
    if (payoutNode) payoutNode.textContent = 'Your saved Binance ID is used for withdrawal requests.';
    if (!withdrawalRows.length) list.innerHTML = '<div class="empty-state">You have not made any withdrawal requests.</div>';
    else list.innerHTML = withdrawalRows.map(row => {
      const method = row.method === 'binance_id' ? 'Binance ID · USDT' : row.method === 'binance_bep20' ? 'Legacy USDT · BEP20' : 'Legacy bank withdrawal';
      const usdAmount = Number(row.payout_details?.amount_usd || (Number(row.amount || 0) / (Number(row.payout_details?.exchange_rate) || currentNgnPerUsd)));
      const details = row.method === 'binance_id' ? 'Binance ID: ' + String(row.payout_details?.binance_id || '') : row.method === 'binance_bep20' ? 'Legacy wallet: ' + String(row.payout_details?.wallet_address || '') : String(row.payout_details?.bank_name || '') + ' · ' + String(row.payout_details?.account_number || '');
      return '<article class="withdrawal-item"><div class="withdrawal-item-top"><strong>' + new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}).format(usdAmount) + '</strong><span class="withdrawal-status status-' + escapeHTML(row.status) + '">' + escapeHTML(row.status.toUpperCase()) + '</span></div>' + withdrawalProgress(row.status) + '<small>' + escapeHTML(method) + '</small><small class="withdrawal-detail">' + escapeHTML(details) + '</small><small>' + escapeHTML(new Date(row.created_at).toLocaleString()) + '</small>' + (row.admin_note ? '<small>Admin note: ' + escapeHTML(row.admin_note) + '</small>' : '') + '</article>';
    }).join('');
    const adminPanel = document.querySelector('#withdrawal-admin-panel');
    try {
      const adminRows = await callEndpoint('getAdminWithdrawals');
      adminPanel.hidden = false;
      renderAdminWithdrawals(adminRows);
    } catch { adminPanel.hidden = true; }
  } catch { list.innerHTML = '<div class="empty-state">Unable to load withdrawals. Please refresh.</div>'; }
}
function renderAdminWithdrawals(rows) {
  const list = document.querySelector('#admin-withdrawal-list');
  if (!list) return;
  if (!Array.isArray(rows) || !rows.length) { list.innerHTML = '<div class="empty-state">No requests waiting for review.</div>'; return; }
  list.innerHTML = rows.map(row => {
    const details = row.method === 'binance_id' ? 'Binance ID: ' + String(row.payout_details?.binance_id || '') : row.method === 'binance_bep20' ? 'Legacy USDT BEP20: ' + String(row.payout_details?.wallet_address || row.payout_details?.address || '') : [row.payout_details?.bank_name, row.payout_details?.account_number, row.payout_details?.account_name].filter(Boolean).join(' · ');
    return '<article class="withdrawal-item"><div class="withdrawal-item-top"><strong>' + formatNaira(row.amount) + '</strong><span class="withdrawal-status status-' + escapeHTML(row.status) + '">' + escapeHTML(row.status.toUpperCase()) + '</span></div><small>User: ' + escapeHTML(row.user_id) + '</small><small>' + escapeHTML(details) + '</small><small>' + escapeHTML(new Date(row.created_at).toLocaleString()) + '</small><div class="withdrawal-actions">' + (row.status === 'pending' ? '<button data-review="approve" data-id="' + escapeHTML(row.id) + '">Approve</button>' : '') + '<button data-review="reject" data-id="' + escapeHTML(row.id) + '">Reject & refund</button>' + (row.status === 'approved' ? '<button data-review="paid" data-id="' + escapeHTML(row.id) + '">Mark paid</button>' : '') + '</div></article>';
  }).join('');
  list.querySelectorAll('[data-review]').forEach(button => button.addEventListener('click', async () => {
    const action = button.dataset.review;
    const note = action === 'reject' ? (prompt('Reason for rejection (optional):') || '') : '';
    if (action === 'reject' && !confirm('Reject this request and refund the user?')) return;
    if (action === 'paid' && !confirm('Confirm that you have sent the withdrawal payment?')) return;
    button.disabled = true;
    try { await callEndpoint('reviewWithdrawal', { request_id: button.dataset.id, review_action: action, admin_note: note }); await loadWithdrawals(); }
    catch (error) { alert(error.message || 'Unable to update withdrawal.'); button.disabled = false; }
  }));
}
async function loadWithdrawalSettings() {
  const status = document.querySelector('#withdrawal-settings-status');
  if (!status) return;
  try {
    const settings = await callEndpoint('getWithdrawalSettings');
    status.textContent = settings.configured ? 'Saved · ' + settings.masked_binance_id : 'Not set';
    const idInput = document.querySelector('#binance-id');
    if (idInput && settings.configured) idInput.placeholder = 'Saved Binance ID: ' + settings.masked_binance_id;
  } catch { status.textContent = 'Unable to load'; }
}
async function saveWithdrawalSettings(event) {
  event.preventDefault();
  const binanceId = document.querySelector('#binance-id').value.trim();
  const pin = document.querySelector('#withdrawal-pin-setup').value;
  const button = document.querySelector('#save-withdrawal-settings');
  const message = document.querySelector('#withdrawal-settings-message');
  if (!/^[0-9]{4}$/.test(pin)) { message.textContent = 'PIN must contain exactly 4 digits.'; message.classList.add('error-text'); return; }
  button.disabled = true; message.textContent = 'Saving securely...'; message.classList.remove('error-text');
  try {
    const result = await callEndpoint('saveWithdrawalSettings', { binance_id: binanceId, pin });
    message.textContent = 'Binance ID and 4-digit PIN saved securely.';
    document.querySelector('#withdrawal-settings-form').reset();
    document.querySelector('#withdrawal-settings-status').textContent = 'Saved · ' + result.masked_binance_id;
  } catch (error) { message.textContent = error.message || 'Unable to save settings.'; message.classList.add('error-text'); }
  finally { button.disabled = false; }
}
async function submitWithdrawal(event) {
  event.preventDefault();
  const amountUsd = Number(document.querySelector('#withdrawal-amount').value);
  const pin = document.querySelector('#withdrawal-pin').value;
  if (!Number.isFinite(amountUsd) || amountUsd <= 0 || amountUsd < 2) {
    setWithdrawalMessage('Minimum withdrawal is $2.00 USD.', true); return;
  }
  if (!/^[0-9]{4}$/.test(pin)) { setWithdrawalMessage('Enter your 4-digit withdrawal PIN.', true); return; }
  const button = document.querySelector('#withdrawal-submit');
  button.disabled = true; setWithdrawalMessage('Verifying PIN and submitting your withdrawal...');
  try {
    await callEndpoint('createWithdrawal', { amount_usd: Number(amountUsd.toFixed(2)), pin });
    document.querySelector('#withdrawal-form').reset();
    setWithdrawalMessage('Withdrawal request submitted. Your balance has been reserved.');
    await Promise.all([loadWallet(), loadWithdrawals()]);
  } catch (error) { setWithdrawalMessage(error.message || 'Unable to submit request.', true); }
  finally { button.disabled = false; }
}

function getServiceKey(item) {
  const candidates = [
    item?.service, item?.app, item?.application, item?.platform,
    item?.service_name, item?.app_name, item?.application_name,
    item?.tag, item?.product, item?.name,
    ...(Array.isArray(item?.supported_platforms) ? item.supported_platforms : [])
  ];
  for (const candidate of candidates) {
    const value = candidate && typeof candidate === 'object'
      ? (candidate.name || candidate.label || candidate.title || candidate.key || candidate.code || '')
      : candidate;
    const label = String(value || '').trim();
    if (label && !/^(sms|message|unknown|other|null|undefined)$/i.test(label)) return label;
  }
  return 'Other';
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
    imo: 'imo',
    x: 'X', twitter: 'X', tw: 'X', xcom: 'X'
  };
  if (aliases[normalized]) return aliases[normalized];
  if (normalized.includes('instagram')) return 'Instagram';
  return value.replace(/[_-]+/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
}
function getServiceIcon(label) {
  const name = String(label || '').toLowerCase().replace(/[\s_-]+/g, '');
  const aliases = {
    twitter: 'x', xcom: 'x', fb: 'facebook', wa: 'whatsapp',
    tg: 'telegram', ig: 'instagram', tt: 'tiktok', wx: 'wechat',
    kakaotalk: 'kakao', ding: 'dingtalk', dingtalkapp: 'dingtalk',
    teams: 'microsoft-teams', msteams: 'microsoft-teams',
    playstationnetwork: 'playstation', epic: 'epic-games', riot: 'riot-games',
    truecallerap: 'truecaller', linkedinapp: 'linkedin-icon',
    united: 'united-airlines', unitedstates: 'united-airlines',
    telkomsel: 'telkom', telkomkenya: 'telkom', telkomke: 'telkom'
  };
  if (name.includes('unitel')) return '/service-icons/unitel.svg';
  if (name.includes('ucellgaming') || name.includes('ucellgame')) return '/service-icons/ucell-gaming.svg';
  if (name.includes('telkom')) return '/service-icons/telkom-kenya.svg';
  if (name === 'imo' || name === 'imohd') return 'https://api.iconify.design/arcticons/imo-hd.svg';
  const logos = {
    facebook: 'facebook', whatsapp: 'whatsapp-icon', tiktok: 'tiktok-icon',
    instagram: 'instagram-icon', telegram: 'telegram', wechat: 'wechat',
    x: 'x', snapchat: 'snapchat', discord: 'discord-icon',
    linkedin: 'linkedin-icon', reddit: 'reddit-icon', pinterest: 'pinterest',
    yahoo: 'yahoo', spotify: 'spotify-icon', netflix: 'netflix-icon',
    amazon: 'amazon', paypal: 'paypal', uber: 'uber', airbnb: 'airbnb',
    steam: 'steam', signal: 'signal', viber: 'viber', line: 'line',
    kakao: 'kakao', binance: 'binance', google: 'google-icon',
    microsoft: 'microsoft', apple: 'apple', gmail: 'gmail',
    outlook: 'microsoft-outlook', alipay: 'alipay', weibo: 'weibo',
    tencent: 'tencent-qq', dingtalk: 'dingtalk', skype: 'skype',
    twitch: 'twitch', tumblr: 'tumblr', dropbox: 'dropbox',
    notion: 'notion', slack: 'slack-icon', zoom: 'zoom',
    shopee: 'shopee', lazada: 'lazada', grab: 'grab', gojek: 'gojek',
    payoneer: 'payoneer', wise: 'wise', revolut: 'revolut',
    'microsoft-teams': 'microsoft-teams', playstation: 'playstation',
    'epic-games': 'epic-games', 'riot-games': 'riot-games',
    tinder: 'tinder', jazz: 'jazz', unitedairlines: 'united-airlines',
    lumitel: 'lumitel', ucell: 'ucell', telkom: 'telkom',
    truecaller: 'truecaller', imo: 'imo'
  };
  const key = aliases[name] || Object.keys(logos).find(app => name === app || name.includes(app));
  if (key && logos[key]) return 'https://api.iconify.design/logos/' + logos[key] + '.svg';
  return '';
}
function getServiceIconFallback(label) {
  const name = String(label || '').toLowerCase().replace(/[\s_-]+/g, '');
  const aliases = { whatsappbusiness: 'whatsapp', truecallerap: 'truecaller', discordapp: 'discord' };
  const slugs = {
    whatsapp: 'whatsapp', alipay: 'alipay', tinder: 'tinder', discord: 'discord',
    shopee: 'shopee', truecaller: 'truecaller', viber: 'viber'
  };
  const key = aliases[name] || Object.keys(slugs).find(app => name === app || name.includes(app));
  return key ? 'https://cdn.simpleicons.org/' + slugs[key] : '';
}

function getFeedServiceLabel(item) {
  const candidates = [
    item?.service, item?.app, item?.application, item?.platform,
    item?.service_name, item?.app_name, item?.application_name,
    item?.product, item?.sender
  ];
  for (const candidate of candidates) {
    const value = candidate && typeof candidate === 'object'
      ? (candidate.name || candidate.label || candidate.title || candidate.key || candidate.code || '')
      : candidate;
    const label = String(value || '').trim();
    if (label && !/^(sms|message|unknown|other|null|undefined)$/i.test(label)) return getServiceLabel(label);
  }
  const message = [item?.message, item?.sms, item?.body, item?.text, item?.content]
    .filter(value => typeof value === 'string').join(' ');
  const knownApps = [
    ['WhatsApp', /whats\s?app/i], ['Facebook', /facebook/i], ['TikTok', /tiktok/i],
    ['Instagram', /instagram/i], ['Telegram', /telegram/i], ['WeChat', /wechat/i],
    ['imo', /\bimo\b/i], ['X', /(?:\btwitter\b|\bx\.com\b)/i],
    ['AuthMSG', /auth\s?msg/i], ['Alipay', /alipay/i], ['Didi', /\bdidi\b/i]
  ];
  const match = knownApps.find(([, pattern]) => pattern.test(message));
  return match ? match[0] : 'Other';
}

function getFavouriteApps(){try{return JSON.parse(localStorage.getItem('mrleo-favourite-apps')||'[]')}catch{return []}}
function renderServicePicker() {
  const picker = document.querySelector('#service-picker');
  const serviceCounts = new Map();
  allRanges.forEach(item => {
    const raw = getServiceKey(item);
    const label = getServiceLabel(raw);
    if (!label || /^(other|unknown|null|undefined)$/i.test(label)) return;
    serviceCounts.set(label, (serviceCounts.get(label) || 0) + 1);
  });
  const popularServiceOrder = ['WhatsApp', 'Telegram', 'Facebook', 'Instagram', 'TikTok', 'Google', 'X', 'WeChat', 'imo'];
  const services = [...serviceCounts.keys()].sort((a, b) => {
    const aIndex = popularServiceOrder.findIndex(name => name.toLowerCase() === a.toLowerCase());
    const bIndex = popularServiceOrder.findIndex(name => name.toLowerCase() === b.toLowerCase());
    if (aIndex !== -1 || bIndex !== -1) {
      if (aIndex === -1) return 1;
      if (bIndex === -1) return -1;
      return aIndex - bIndex;
    }
    return a.localeCompare(b);
  });
  if (!services.length) {
    picker.innerHTML = '<div class="empty-state">No services have available number ranges right now.</div>';
    return;
  }
  picker.innerHTML = services.map(label => {
    const count = serviceCounts.get(label);
    return `
      <div class="service-card" data-service="${escapeHTML(label)}" data-count="${count}">
        <span class="service-icon">${getServiceIcon(label) ? `<img src="${getServiceIcon(label)}" data-fallback="${getServiceIconFallback(label)}" alt="${escapeHTML(label)} logo" loading="lazy" onerror="this.onerror=null;this.src=this.dataset.fallback">` : escapeHTML(getServiceIcon(label) || '▦')}</span>
        <span class="service-card-copy"><strong>${escapeHTML(label)}</strong><small>${count} available range${count === 1 ? '' : 's'}</small></span>
        <button class="favorite-toggle" type="button" data-favorite="${escapeHTML(label)}" aria-label="Toggle favourite">${getFavouriteApps().includes(label)?'★':'☆'}</button>
        <span class="service-arrow">›</span>
      </div>
    `;
  }).join('');
  const totalNode = document.querySelector('#available-total-ranges');
  if (totalNode) totalNode.textContent = allRanges.length + ' ranges';
  applyAvailableServiceFilters();
}

function applyAvailableServiceFilters() {
  const query = (document.querySelector('#available-search')?.value || '').trim().toLowerCase();
  const filter = document.querySelector('.available-filter.active')?.dataset.serviceFilter || 'all';
  document.querySelectorAll('#service-picker .service-card').forEach(card => {
    const service = card.dataset.service || '';
    const countryMatch = !query || allRanges.some(item => getServiceLabel(getServiceKey(item)) === service && getCountryFromRange(item).name.toLowerCase().includes(query));
    const matchesQuery = !query || card.textContent.toLowerCase().includes(query) || countryMatch;
    const matchesStock = filter !== 'available' || Number(card.dataset.count) > 0;
    card.hidden = !matchesQuery || !matchesStock;
  });
  if (!document.querySelector('#range-browser')?.hidden) applyCountrySearch();
}

// Country calling codes are used to identify the country from provider ranges
// such as 261368XXX. The original range string is always kept for purchases.
const countryDialCodes = {
  '1939':'PR','1876':'JM','1869':'KN','1868':'TT','1849':'DO','1829':'DO','1809':'DO','1787':'PR','1784':'VC','1767':'DM','1758':'LC','1721':'SX','1684':'AS','1671':'GU','1670':'MP','1664':'MS','1649':'TC','1473':'GD','1441':'BM','1345':'KY','1340':'VI','1284':'VG','1268':'AG','1264':'AI','1246':'BB','1242':'BS',
  '76':'KZ','77':'KZ','1':'US','7':'RU','20':'EG','27':'ZA','30':'GR','31':'NL','32':'BE','33':'FR','34':'ES','36':'HU','39':'IT',
  '40':'RO','41':'CH','43':'AT','44':'GB','45':'DK','46':'SE','47':'NO','48':'PL','49':'DE','51':'PE',
  '52':'MX','53':'CU','54':'AR','55':'BR','56':'CL','57':'CO','58':'VE','60':'MY','61':'AU','62':'ID',
  '63':'PH','64':'NZ','65':'SG','66':'TH','81':'JP','82':'KR','84':'VN','86':'CN','90':'TR','91':'IN',
  '92':'PK','93':'AF','94':'LK','95':'MM','98':'IR','211':'SS','212':'MA','213':'DZ','216':'TN',
  '218':'LY','220':'GM','221':'SN','222':'MR','223':'ML','224':'GN','225':'CI','226':'BF','227':'NE',
  '228':'TG','229':'BJ','230':'MU','231':'LR','232':'SL','233':'GH','234':'NG','235':'TD','236':'CF',
  '237':'CM','238':'CV','239':'ST','240':'GQ','241':'GA','242':'CG','243':'CD','244':'AO','245':'GW',
  '246':'IO','248':'SC','249':'SD','250':'RW','251':'ET','252':'SO','253':'DJ','254':'KE','255':'TZ',
  '256':'UG','257':'BI','258':'MZ','260':'ZM','261':'MG','262':'RE','263':'ZW','264':'NA','265':'MW',
  '266':'LS','267':'BW','268':'SZ','269':'KM','290':'SH','291':'ER','297':'AW','298':'FO','299':'GL',
  '350':'GI','351':'PT','352':'LU','353':'IE','354':'IS','355':'AL','356':'MT','357':'CY','358':'FI',
  '359':'BG','370':'LT','371':'LV','372':'EE','373':'MD','374':'AM','375':'BY','376':'AD','377':'MC',
  '378':'SM','380':'UA','381':'RS','382':'ME','383':'XK','385':'HR','386':'SI','387':'BA','389':'MK',
  '420':'CZ','421':'SK','423':'LI','500':'FK','501':'BZ','502':'GT','503':'SV','504':'HN','505':'NI',
  '506':'CR','507':'PA','508':'PM','509':'HT','590':'GP','591':'BO','592':'GY','593':'EC','594':'GF',
  '595':'PY','596':'MQ','597':'SR','598':'UY','599':'CW','670':'TL','672':'NF','673':'BN','674':'NR',
  '675':'PG','676':'TO','677':'SB','678':'VU','679':'FJ','680':'PW','681':'WF','682':'CK','683':'NU',
  '685':'WS','686':'KI','687':'NC','688':'TV','689':'PF','690':'TK','691':'FM','692':'MH','850':'KP',
  '852':'HK','853':'MO','855':'KH','856':'LA','880':'BD','886':'TW','960':'MV','961':'LB','962':'JO',
  '963':'SY','964':'IQ','965':'KW','966':'SA','967':'YE','968':'OM','970':'PS','971':'AE','972':'IL',
  '973':'BH','974':'QA','975':'BT','976':'MN','977':'NP','992':'TJ','993':'TM','994':'AZ','995':'GE',
  '996':'KG','998':'UZ'
};

function flagFromCountryCode(code) {
  if (!/^[A-Z]{2}$/.test(code || '')) return '🌐';
  return String.fromCodePoint(...[...code].map(char => 127397 + char.charCodeAt(0)));
}

// Resolve every ISO-3166 country name supported by the browser, not only a short hand-picked list.
const countryRegionNames = (() => {
  const names = new Map();
  const codes = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ');
  try {
    const display = new Intl.DisplayNames(['en'], { type: 'region' });
    for (const code of codes) {
      const name = display.of(code);
      if (name && name !== code) names.set(name.toLowerCase(), code);
    }
  } catch {}
  return names;
})();

function getCountryFromRange(item) {
  const suppliedCountry = String(
    item?.country_code || item?.iso2 || item?.countryCode ||
    item?.country_iso || item?.countryIso || item?.country || ''
  ).trim();
  if (suppliedCountry && !/^\+?\d/.test(suppliedCountry)) {
    const normalized = suppliedCountry.toLowerCase().replace(/[._-]+/g, ' ').replace(/\s+/g, ' ').trim();
    const aliases = {
      'usa':'US','u s a':'US','united states of america':'US','uk':'GB',
      'u k':'GB','great britain':'GB','russia':'RU','south korea':'KR',
      'north korea':'KP','ivory coast':'CI','cote d ivoire':'CI',
      'czech republic':'CZ','swaziland':'SZ','cape verde':'CV',
      'republic of the congo':'CG','congo brazzaville':'CG',
      'democratic republic of the congo':'CD','dr congo':'CD',
      'kosovo':'XK','taiwan':'TW','palestine':'PS','vatican city':'VA',
      'turkiye':'TR','myanmar':'MM','myanmar burma':'MM','burma':'MM','moldova':'MD','bolivia':'BO','venezuela':'VE',
      'tanzania':'TZ','syria':'SY','iran':'IR','laos':'LA','brunei':'BN',
      'macau':'MO','hong kong':'HK','macao':'MO'
    };
    const code = /^[A-Za-z]{2}$/.test(suppliedCountry)
      ? suppliedCountry.toUpperCase()
      : (aliases[normalized] || countryRegionNames.get(normalized) || '');
    if (code) {
      let name = suppliedCountry;
      try { name = new Intl.DisplayNames(['en'], { type: 'region' }).of(code) || suppliedCountry; } catch {}
      return { code, name, flag: flagFromCountryCode(code) };
    }
    return { code: '', name: suppliedCountry, flag: '🌐' };
  }

  const range = String(item?.range || '').replace(/[^0-9]/g, '');
  const dialCode = Object.keys(countryDialCodes).sort((a, b) => b.length - a.length)
    .find(code => range.startsWith(code));
  if (dialCode) {
    const code = countryDialCodes[dialCode];
    let name = code;
    try { name = new Intl.DisplayNames(['en'], { type: 'region' }).of(code) || code; } catch {}
    return { code, name, flag: flagFromCountryCode(code) };
  }
  return { code: '', name: 'Other countries', flag: '🌐' };
}

function getProviderVersionLabel(item) {
  return String(item?.provider || 'zenex').toLowerCase() === 'mknetwork' ? 'V3' : 'V1';
}

function getProviderRangeLabel(item) {
  const candidates = [item.tag, item.label, item.range_name, item.rangeName, item.product_name, item.productName, item.product, item.title, item.description, item.type];
  const range = String(item.range || '').trim().toLowerCase();
  const service = String(getServiceKey(item) || '').trim().toLowerCase();
  const label = candidates.find(value => { const text = String(value || '').trim(); return text && text.toLowerCase() !== range && text.toLowerCase() !== service; });
  return label ? String(label).trim() : '';
}

function renderCountryDirectory() {
  const container = document.querySelector('#country-directory-list');
  if (!container) return;
  const groups = new Map();
  allRanges.forEach(item => {
    const country = getCountryFromRange(item);
    const key = country.code || country.name;
    if (!groups.has(key)) groups.set(key, { country, ranges: [], services: new Set() });
    const group = groups.get(key);
    group.ranges.push(item);
    group.services.add(getServiceLabel(getServiceKey(item)));
  });
  const countries = [...groups.values()].sort((a,b) => a.country.name.localeCompare(b.country.name));
  if (!countries.length) {
    container.innerHTML = '<div class="empty-state">No countries are currently available.</div>';
    return;
  }
  container.innerHTML = countries.map(group => `
    <button type="button" class="country-directory-card" data-country-key="${escapeHTML(group.country.code || group.country.name)}" data-ranges="${group.ranges.length}" data-apps="${group.services.size}">
      <span class="country-directory-flag">${group.country.flag}</span>
      <span class="country-directory-copy"><strong>${escapeHTML(group.country.name)}</strong><small>${group.services.size} app${group.services.size === 1 ? '' : 's'} available</small></span>
      <span class="country-directory-count">${group.ranges.length} range${group.ranges.length === 1 ? '' : 's'}</span><span class="country-directory-arrow">›</span>
    </button>`).join('');
  applyAvailableCountrySearch();
}
function applyAvailableCountrySearch() {
  const query = (document.querySelector('#available-country-search')?.value || '').trim().toLowerCase();
  const sort = document.querySelector('#available-sort')?.value || 'name';
  const container = document.querySelector('#country-directory-list');
  const cards = [...document.querySelectorAll('.country-directory-card')];
  cards.sort((a,b) => sort === 'ranges' ? Number(b.dataset.ranges)-Number(a.dataset.ranges) : sort === 'apps' ? Number(b.dataset.apps)-Number(a.dataset.apps) : a.textContent.localeCompare(b.textContent));
  cards.forEach(card => { container?.appendChild(card); card.hidden = !!query && !card.textContent.toLowerCase().includes(query); });
}
async function selectRangeForOrdering(item, serviceName = '') {
  const range = String(item?.range || '').trim();
  if (!range) return;
  const service = getServiceLabel(serviceName || getServiceKey(item));
  const country = getCountryFromRange(item);
  const input = document.querySelector('#get-number-range');
  const preview = document.querySelector('#selected-range-preview');
  if (input) { input.value = range; input.dataset.selectedRange = range; input.dataset.provider = String(item?.provider || 'zenex'); }
  const requestButton = document.querySelector('#assign-number');
  if (requestButton) requestButton.disabled = false;
  const appNode = document.querySelector('#selected-range-app');
  const countryNode = document.querySelector('#selected-range-country');
  const rangeIcon = document.querySelector('#selected-range-icon');
  if (appNode) appNode.textContent = service;
  if (countryNode) countryNode.textContent = (country.flag || '🌐') + ' ' + (country.name || 'Available country') + ' · ' + range;
  const detailsNode = document.querySelector('#selected-range-details');
  if (detailsNode) detailsNode.textContent = service + ' · ' + (country.flag || '🌐') + ' ' + country.name + ' · ' + getProviderVersionLabel(item);
  if (rangeIcon) rangeIcon.innerHTML = getServiceIcon(service) ? '<img src="' + escapeHTML(getServiceIcon(service)) + '" alt="">' : '▦';
  if (preview) preview.hidden = false;
  const status = document.querySelector('#get-number-status');
  let copied = false;
  try { await navigator.clipboard.writeText(range); copied = true; } catch { /* Clipboard permissions vary by browser. */ }
  if (status) status.textContent = copied ? 'Range selected and copied. Your number is ready to request.' : 'Range selected. Your number is ready to request.';
  showScreen('get-number');
  document.querySelector('.get-number-confirm-step')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

async function requestRangeDirectly(item, serviceName = '', triggerButton) {
  const range = String(item?.range || '').trim();
  if (!range || !triggerButton || triggerButton.disabled) return;
  const status = document.querySelector('#get-number-status');
  const provider = String(item?.provider || triggerButton.dataset.provider || 'zenex');
  await selectRangeForOrdering(item, serviceName);
  if (status) status.textContent = 'Requesting your number…';
  triggerButton.disabled = true;
  triggerButton.textContent = 'Requesting…';
  try {
    await provisionNumber(range, triggerButton, provider);
    if (status) status.textContent = 'Number request processed. Check your number and OTP inbox below.';
  } catch (error) {
    if (status) status.textContent = error.message || 'Unable to assign this number. Please try again.';
    triggerButton.disabled = false;
    triggerButton.textContent = 'Get Number →';
  }
}

function showCountryRanges(countryKey) {
  const groups = new Map();
  allRanges.forEach(item => {
    const country = getCountryFromRange(item);
    if ((country.code || country.name) !== countryKey) return;
    const service = getServiceLabel(getServiceKey(item));
    if (!groups.has(service)) groups.set(service, []);
    groups.get(service).push(item);
  });
  const country = allRanges.map(getCountryFromRange).find(item => (item.code || item.name) === countryKey);
  document.querySelector('#country-directory-list').hidden = true;
  document.querySelector('#available-country-search').hidden = true;
  document.querySelector('#country-range-results').hidden = false;
  document.querySelector('#country-range-title').textContent = (country?.flag || '🌐') + ' ' + (country?.name || countryKey) + ' — Available ranges';
  const container = document.querySelector('#country-range-list');
  container.innerHTML = [...groups.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(([service,items]) => `
    <section class="country-range-group"><div class="country-range-heading"><strong>${escapeHTML(service)}</strong><small>${items.length} range${items.length === 1 ? '' : 's'}</small></div>
    ${items.map(item => `<article class="range-item"><div class="range-info"><strong>${escapeHTML(item.range || '')}</strong><small class="provider-range-source">${getProviderVersionLabel(item)}</small>${getProviderRangeLabel(item) ? `<small class="provider-range-label">${escapeHTML(getProviderRangeLabel(item))}</small>` : ''}<small>${Number(item.hits || 0)} uses</small></div><button class="select-number copy-range" data-range="${escapeHTML(item.range || '')}" data-provider="${escapeHTML(item.provider || 'zenex')}" data-service="${escapeHTML(service)}">Get Number →</button></article>`).join('')}</section>`).join('') || '<div class="empty-state">No ranges are available for this country.</div>';
  container.querySelectorAll('.select-number').forEach(button => button.addEventListener('click', async () => {
    const item = allRanges.find(entry => String(entry.range || '') === button.dataset.range && getServiceLabel(getServiceKey(entry)) === button.dataset.service);
    await requestRangeDirectly(item || { range: button.dataset.range, provider: button.dataset.provider || 'zenex', service: button.dataset.service }, button.dataset.service, button);
  }));
}
function backToCountryDirectory() {
  document.querySelector('#country-directory-list').hidden = false;
  document.querySelector('#available-country-search').hidden = false;
  document.querySelector('#country-range-results').hidden = true;
}

function showServiceRanges(serviceKey) {
  selectedService = serviceKey;
  selectedCountryKey = '';
  const rangeInput = document.querySelector('#get-number-range');
  if (rangeInput) { rangeInput.value = ''; rangeInput.dataset.selectedRange = ''; rangeInput.dataset.provider = ''; }
  const rangePreview = document.querySelector('#selected-range-preview');
  if (rangePreview) rangePreview.hidden = true;
  const requestButton = document.querySelector('#assign-number');
  if (requestButton) requestButton.disabled = true;
  const label = getServiceLabel(serviceKey);
  const matches = allRanges.filter(item => getServiceLabel(getServiceKey(item)) === serviceKey);
  document.querySelector('#service-picker').hidden = true;
  document.querySelector('#range-browser').hidden = false;
  document.querySelector('#selected-service-title').textContent = label + ' · Choose a country';
  const container = document.querySelector('#ranges');
  const groups = new Map();
  matches.forEach(item => {
    const country = getCountryFromRange(item);
    const key = country.code || country.name;
    if (!groups.has(key)) groups.set(key, { country, ranges: [] });
    groups.get(key).ranges.push(item);
  });
  container.innerHTML = [...groups.entries()]
    .sort((a,b) => a[1].country.name.localeCompare(b[1].country.name))
    .map(([key, group]) => group.ranges.map((item, index) => `<button type="button" class="service-country-card select-number service-country-range-card" data-range="${escapeHTML(item.range || '')}" data-provider="${escapeHTML(item.provider || 'zenex')}" data-service="${escapeHTML(label)}">
      <span class="service-country-flag">${group.country.flag}</span>
      <span class="service-country-copy"><strong>${escapeHTML(group.country.name)} ${index + 1}</strong><small>${escapeHTML(item.range || 'Range unavailable')} · ${getProviderVersionLabel(item)}</small></span>
      <span class="service-arrow">›</span>
    </button>`).join('')).join('') || '<div class="empty-state">No countries have numbers for this service right now.</div>';
  const search = document.querySelector('#country-search');
  if (search) { search.value = ''; search.placeholder = 'Search available countries...'; }
}
function showCountryRangesForService(countryKey) {
  selectedCountryKey = countryKey;
  const rangeInput = document.querySelector('#get-number-range');
  if (rangeInput) { rangeInput.value = ''; rangeInput.dataset.selectedRange = ''; rangeInput.dataset.provider = ''; }
  const rangePreview = document.querySelector('#selected-range-preview');
  if (rangePreview) rangePreview.hidden = true;
  const requestButton = document.querySelector('#assign-number');
  if (requestButton) requestButton.disabled = true;
  const container = document.querySelector('#ranges');
  const matches = allRanges.filter(item => getServiceLabel(getServiceKey(item)) === selectedService &&
    (getCountryFromRange(item).code || getCountryFromRange(item).name) === countryKey);
  const country = matches.length ? getCountryFromRange(matches[0]) : { name: countryKey, flag: '🌐' };
  document.querySelector('#selected-service-title').textContent = getServiceLabel(selectedService) + ' · ' + country.name;
  const search = document.querySelector('#country-search');
  if (search) { search.value = ''; search.placeholder = 'Search number ranges...'; }
  container.innerHTML = `
    <button type="button" class="available-back-button country-back-button" data-back-countries>← All countries</button>
    ${matches.map(item => `
      <article class="range-item">
        <div class="range-info">
          <strong>${escapeHTML(item.range || '')}</strong>
          <small class="provider-range-source">${getProviderVersionLabel(item)}</small>
          ${getProviderRangeLabel(item) ? `<small class="provider-range-label">${escapeHTML(getProviderRangeLabel(item))}</small>` : ''}
          <small>${Number(item.hits || 0)} uses</small>
        </div>
        <button class="select-number copy-range" type="button" data-range="${escapeHTML(item.range || '')}" data-provider="${escapeHTML(item.provider || 'zenex')}" data-service="${escapeHTML(getServiceLabel(selectedService))}">Select range</button>
      </article>`).join('') || '<div class="empty-state">No number ranges are currently available for this country.</div>'}`;
}

function applyCountrySearch() {
  const query = (document.querySelector('#country-search')?.value || '').trim().toLowerCase();
  const container = document.querySelector('#ranges');
  if (!container) return;
  const countryCards = [...container.querySelectorAll('.service-country-card')];
  if (countryCards.length) {
    countryCards.sort((a,b) => a.textContent.localeCompare(b.textContent));
    countryCards.forEach(card => {
      container.appendChild(card);
      card.hidden = !!query && !card.textContent.toLowerCase().includes(query);
    });
    return;
  }
  container.querySelectorAll('.range-item').forEach(item => {
    item.hidden = !!query && !item.textContent.toLowerCase().includes(query);
  });
}

function showAllServices() {
  selectedService = '';
  selectedCountryKey = '';
  document.querySelector('#range-browser').hidden = true;
  document.querySelector('#service-picker').hidden = false;
}

function renderHomeRangeOptions() {
  const containers = [...document.querySelectorAll('#home-range-options')];
  if (!containers.length) return;
  if (!allRanges.length) { containers.forEach(container => { container.innerHTML = '<span class="radar-ranking-empty">No live ranges are available right now.</span>'; }); return; }
  const markup = allRanges.slice(0, 5).map(item => {
    const range = String(item.range || '').trim();
    return '<button type="button" class="home-range-chip home-range-code-chip" data-home-range="' + escapeHTML(range) + '" data-provider="' + escapeHTML(item.provider || 'zenex') + '"><strong>' + escapeHTML(range || 'Range unavailable') + '</strong><small class="provider-range-source">' + getProviderVersionLabel(item) + '</small><span class="home-range-chip-arrow">›</span></button>';
  }).join('');
  containers.forEach(container => { container.innerHTML = markup; });
}
function renderRangesCatalogue() {
  const updated = document.querySelector('#available-last-updated');
  if (updated) updated.textContent = lastRangesFetchAt
    ? 'Updated ' + new Date(lastRangesFetchAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Showing saved catalogue';
  const rangeCountNode = document.querySelector('#range-count');
  if (rangeCountNode) rangeCountNode.textContent = allRanges.length;
  renderServicePicker();
  renderCountryDirectory();
  renderHomeRangeOptions();
  if (selectedService && allRanges.some(item => getServiceLabel(getServiceKey(item)) === selectedService)) showServiceRanges(selectedService);
  else showAllServices();
}

async function loadRanges() {
  const picker = document.querySelector('#service-picker');
  // Paint the last saved catalogue immediately; refresh live availability in the background.
  if (allRanges.length) renderRangesCatalogue();
  if (rangesRequest) return rangesRequest;
  // Avoid repeating the same catalogue request while navigating between pages.
  if (lastRangesFetchAt && Date.now() - lastRangesFetchAt < 5000) return;
  rangesRequest = (async () => {
    try {
      // Bound the loading state so a slow provider cannot leave the catalogue spinning forever.
      let rangeTimeout;
      let ranges;
      try {
        ranges = await Promise.race([
          callEndpoint('getRanges'),
          new Promise((_, reject) => {
            rangeTimeout = setTimeout(() => reject(new Error('Live ranges are taking too long to respond. Please tap Refresh to try again.')), 12000);
          })
        ]);
      } finally {
        clearTimeout(rangeTimeout);
      }
      allRanges = Array.isArray(ranges) ? ranges : [];
      lastRangesFetchAt = Date.now();
      try { localStorage.setItem(RANGES_CACHE_KEY, JSON.stringify({ savedAt: lastRangesFetchAt, ranges: allRanges })); } catch { /* Storage may be full or unavailable. */ }
      renderRangesCatalogue();
    } catch (error) {
      // Keep the saved catalogue visible when the provider is temporarily slow or offline.
      if (!allRanges.length) {
        const message = escapeHTML(error.message || 'Unable to load available ranges. Please try again.');
        if (picker) picker.innerHTML = `<div class="error">${message}</div>`;
        document.querySelectorAll('#home-range-options, #get-number-range-options').forEach(homePicker => { homePicker.innerHTML = `<div class="error home-range-error">Unable to load live ranges. ${message}</div>`; });
      }
    } finally {
      rangesRequest = null;
    }
  })();
  return rangesRequest;
}

let activeNumberOrders = [];
const numberInboxLocks = new Set();
const numberOtpReceived = new Set();

function renderNumberOrderCards(orders) {
  const inbox = document.querySelector('#inbox');
  if (!inbox) return;
  if (!orders.length) {
    inbox.innerHTML = '<div class="empty-state">Choose a range to request your number. Your active numbers will appear here.</div>';
    return;
  }
  inbox.innerHTML = orders.map(order => {
    const id = String(order.id || order.number);
    const expiry = order.expires_at || new Date(new Date(order.created_at).getTime() + (String(order.provider).toLowerCase() === 'mknetwork' ? 15 : 20) * 60000).toISOString();
    const providerLabel = String(order.provider || 'zenex').toLowerCase() === 'mknetwork' ? 'MK Network' : 'Zenex';
    const otpReceived = order.status === 'success';
    return `
      <article class="assigned-number-card" data-number-card="${escapeHTML(id)}" data-number="${escapeHTML(order.number)}" data-otp-received="false">
        <div class="assigned-number-card-top">
          <div><small>YOUR ASSIGNED NUMBER</small><strong>${escapeHTML(order.number)}</strong><span>${escapeHTML(providerLabel)}</span></div>
          <button type="button" class="copy-button" data-copy-number="${escapeHTML(order.number)}">Copy</button>
        </div>
        <div class="assigned-number-expiry-row"><span>Time remaining</span><strong data-order-expiry="${escapeHTML(expiry)}">${formatOrderCountdown(expiry)} remaining</strong></div>
        <div class="number-card-inbox" id="messages-${escapeHTML(id)}">${otpReceived ? '<div class="loading">Loading received OTP…</div>' : '<div class="loading">Waiting for OTP…</div>'}</div>
      </article>`;
  }).join('');
  inbox.querySelectorAll('[data-copy-number]').forEach(button => button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copyNumber || '');
      button.textContent = 'Copied!';
      tg?.HapticFeedback?.notificationOccurred('success');
    } catch { button.textContent = 'Copy unavailable'; }
  }));
}

async function provisionNumber(range, button, provider = 'zenex') {
  button.disabled = true;
  button.textContent = 'Please wait...';
  try {
    const result = await callEndpoint('provisionNumber', { range, provider });
    const number = String(result?.full_number || result?.number || '').trim();
    if (!number) throw new Error('The provider did not return a valid number. Please refresh the range list and try again.');
    selectedNumber = number;
    try { await navigator.clipboard.writeText(number); } catch { /* Clipboard may require a fresh user gesture. */ }
    numberOtpReceived.delete(number);
    await loadNumberOrders();
    tg?.HapticFeedback?.notificationOccurred('success');
  } catch (error) {
    throw error instanceof Error ? error : new Error('Number unavailable. Please try again.');
  } finally {
    button.disabled = false;
    button.textContent = 'Get number';
  }
}

async function loadInboxForOrder(order) {
  const orderId = String(order.id || order.number);
  const card = document.querySelector('[data-number-card="' + CSS.escape(orderId) + '"]');
  if (!card || card.dataset.otpReceived === 'true' || numberInboxLocks.has(orderId)) return;
  numberInboxLocks.add(orderId);
  try {
    const response = await callEndpoint('getInbox', { number: order.number });
    const messages = Array.isArray(response) ? response : Array.isArray(response?.data) ? response.data : Array.isArray(response?.messages) ? response.messages : [];
    const message = messages.find(item => getSmsOtp(item)) || messages[0];
    const container = document.querySelector('#messages-' + CSS.escape(orderId));
    if (!container || !message) return;
    const otp = getSmsOtp(message);
    const body = getSmsBody(message);
    const receivedAt = message.created_at || message.timestamp || message.date || '';
    container.innerHTML = `
      <article class="message-item">
        <div class="message-top"><strong>SMS received</strong><small>${escapeHTML(receivedAt ? formatFeedTime(receivedAt) : '')}</small></div>
        ${otp ? '<div class="otp">' + escapeHTML(otp) + '</div>' : ''}
        ${body ? '<p class="sms-message-body">' + escapeHTML(body) + '</p>' : '<p class="sms-message-body">SMS received. Waiting for the verification code…</p>'}
      </article>`;
    if (otp) {
      card.dataset.otpReceived = 'true';
      numberOtpReceived.add(order.number);
      try { await navigator.clipboard.writeText(otp); tg?.HapticFeedback?.notificationOccurred('success'); } catch { /* OTP remains visible. */ }
    }
  } catch {
    const container = document.querySelector('#messages-' + CSS.escape(orderId));
    if (container && !container.querySelector('.message-item')) container.innerHTML = '<small class="form-message">Checking for messages…</small>';
  } finally {
    numberInboxLocks.delete(orderId);
  }
}

async function loadAllNumberInboxes() {
  const pending = activeNumberOrders.filter(order => ['pending','success'].includes(order.status) && !numberOtpReceived.has(order.number));
  await Promise.allSettled(pending.map(loadInboxForOrder));
}
function formatOrderCountdown(expiresAt) {
  const remaining = Math.max(0, new Date(expiresAt).getTime() - Date.now());
  const minutes = Math.floor(remaining / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  return minutes + ':' + String(seconds).padStart(2, '0');
}

function updateOrderCountdowns() {
  document.querySelectorAll('[data-order-expiry]').forEach(node => {
    const remaining = new Date(node.dataset.orderExpiry).getTime() - Date.now();
    node.textContent = remaining > 0 ? formatOrderCountdown(node.dataset.orderExpiry) + ' remaining' : 'Checking final status…';
  });
}

async function clearNumberOrders() {
  const button = document.querySelector('#clear-orders');
  if (!button || button.disabled) return;
  if (!window.confirm('Clear all numbers from your Number Order Tracker? This will not delete your OTP history, wallet records, or number ownership.')) return;
  button.disabled = true;
  button.textContent = 'Clearing...';
  try {
    await callEndpoint('clearNumberOrders');
    const container = document.querySelector('#number-orders');
    if (container) container.innerHTML = '<div class="empty-state">Your number tracker is clear. New orders will appear here.</div>';
    ['total','success','failed','pending'].forEach(key => {
      const node = document.querySelector('#number-stat-' + key);
      if (node) node.textContent = '0';
    });
  } catch (error) {
    window.alert(error.message || 'Unable to clear the number tracker. Please try again.');
  } finally {
    button.disabled = false;
    button.textContent = 'Clear numbers';
  }
}

let activeOrderFilter = 'all';

async function loadNumberOrders() {
  if (ordersLoading) return;
  ordersLoading = true;
  try {
    const orders = await callEndpoint('getNumberOrders');
    const now = Date.now();
    activeNumberOrders = (Array.isArray(orders) ? orders : [])
      .filter(order => order && order.number && ['pending','success'].includes(order.status) && (!order.expires_at || new Date(order.expires_at).getTime() > now))
      .sort((a,b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
      .slice(0,10);
    if (activeNumberOrders[0]) selectedNumber = String(activeNumberOrders[0].number);
    renderNumberOrderCards(activeNumberOrders);
    await loadAllNumberInboxes();
  } catch {
    const inbox = document.querySelector('#inbox');
    if (inbox && !activeNumberOrders.length) inbox.innerHTML = '<div class="empty-state">Unable to check your assigned numbers. Please refresh.</div>';
  } finally {
    ordersLoading = false;
  }
}

function maskInboxNumber(value = '') {
  const digits = String(value).replace(/\D/g, '');
  if (digits.length <= 10) return digits.length > 7 ? digits.slice(0, 4) + 'XXX' + digits.slice(-3) : 'XXX';
  return digits.slice(0, 7) + 'XXX' + digits.slice(-3);
}

function getSmsBody(message = {}) {
  const fields = ['sms', 'message', 'text', 'body', 'content', 'sms_text', 'message_text', 'full_message', 'sms_content', 'message_body'];
  for (const field of fields) {
    const value = message[field];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  for (const field of ['data', 'result', 'sms_data', 'message_data']) {
    const nested = message[field];
    if (nested && typeof nested === 'object') {
      const body = getSmsBody(nested);
      if (body) return body;
    }
  }
  return '';
}

function getSmsOtp(message = {}) {
  const fields = ['otp', 'code', 'otp_code', 'otpCode', 'verification_code', 'verificationCode', 'sms_code', 'smsCode', 'pin', 'pin_code', 'passcode', 'code_value'];
  for (const field of fields) {
    const value = message[field];
    if (value !== undefined && value !== null && String(value).trim()) {
      const match = String(value).match(/\d{4,8}/);
      if (match) return match[0];
    }
  }
  for (const field of ['data', 'result', 'sms_data', 'message_data']) {
    const nested = message[field];
    if (nested && typeof nested === 'object') {
      const otp = getSmsOtp(nested);
      if (otp) return otp;
    }
  }
  const body = getSmsBody(message);
  const labelled = body.match(/(?:otp|verification|security|login)\s*(?:code|pin)?\s*(?:is|:|-)?\s*(\d[\d\s-]{2,10}\d)/i);
  if (labelled) {
    const digitsOnly = labelled[1].replace(/\D/g, '');
    if (digitsOnly.length >= 4 && digitsOnly.length <= 8) return digitsOnly;
  }
  const match = body.match(/(?:^|\D)(\d{4,8})(?:\D|$)/);
  return match ? match[1] : '';
}


async function loadFeed() {
  const container = document.querySelector('#feed');
  const updated = document.querySelector('#feed-updated');
  if (!container || feedLoading) return;
  feedLoading = true;
  try {
    const response = await callEndpoint('getFeed');
    const rawFeed = Array.isArray(response) ? response
      : Array.isArray(response?.data) ? response.data
      : Array.isArray(response?.data?.data) ? response.data.data
      : Array.isArray(response?.messages) ? response.messages
      : Array.isArray(response?.otps) ? response.otps
      : [];
    const normalizeFeedTime = value => {
      if (value === null || value === undefined || value === '') return '';
      if (typeof value === 'number' || /^\d{10,13}$/.test(String(value).trim())) {
        const numeric = Number(value);
        return new Date(numeric < 1e12 ? numeric * 1000 : numeric).toISOString();
      }
      const parsed = new Date(value);
      return Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString();
    };
    const feed = rawFeed.filter(item => item && typeof item === 'object').map(item => ({
      ...item,
      number: item.number || item.phone || item.msisdn || item.mobile || '',
      otp: item.otp || item.code || item.otp_code || item.otpCode || item.verification_code || item.verificationCode || item.pin || '',
      service: item.service || item.app || item.application || item.platform || item.service_name || item.app_name || 'Other',
      country: item.country || item.country_name || '',
      operator: item.operator || item.carrier || item.network || '',
      created_at: normalizeFeedTime(item.created_at || item.received_at || item.timestamp || item.date || item.time)
    }));
    if (!feed.length) {
      container.innerHTML = '<div class="empty-state"><strong>Radar is connected</strong><p>No public activity has been received yet. New events will appear automatically.</p></div>';
      ['radar-metric-events','radar-metric-apps','radar-metric-countries'].forEach(id => { const el=document.getElementById(id); if(el) el.textContent='0'; });
      if (updated) updated.textContent = 'Waiting for activity';
      return;
    }
    const countryCounts = new Map();
    const appCounts = new Map();
    const carrierCounts = new Map();
    const rangeCounts = new Map();
    const services = new Set();
    const countries = new Set();
    const thirtyMinutesAgo = Date.now() - 30 * 60 * 1000;
    const recentFeed = feed.filter(item => {
      const value = item.created_at || item.received_at || item.timestamp || item.date || item.time || '';
      if (!value) return false;
      const date = new Date(typeof value === 'number' && value < 1e12 ? value * 1000 : value);
      return !Number.isNaN(date.getTime()) && date.getTime() >= thirtyMinutesAgo;
    });
    feed.forEach(item => {
      const serviceName = getFeedServiceLabel(item);
      const countryInfo = getCountryFromRange({ country: item.country || '', range: item.number || '' });
      const countryName = countryInfo.name || item.country || 'Unknown country';
      services.add(serviceName);
      countries.add(countryName);
      const countryEntry = countryCounts.get(countryName) || { count: 0, flag: countryInfo.flag || '🌍' };
      countryEntry.count += 1;
      countryCounts.set(countryName, countryEntry);
      const appEntry = appCounts.get(serviceName) || { count: 0, icon: getServiceIcon(serviceName) };
      appEntry.count += 1;
      appCounts.set(serviceName, appEntry);
      const carrier = String(item.carrier || item.network || item.operator || item.mobile_network || '').trim();
      if (carrier) carrierCounts.set(carrier, (carrierCounts.get(carrier) || 0) + 1);
    });
    recentFeed.forEach(item => {
      const digits = String(item.number || '').replace(/\\D/g, '');
      if (digits.length >= 7) {
        const prefix = digits.slice(0, 7);
        rangeCounts.set(prefix, (rangeCounts.get(prefix) || 0) + 1);
      }
    });
    const metricEvents = document.querySelector('#radar-metric-events');
    const metricApps = document.querySelector('#radar-metric-apps');
    const metricCountries = document.querySelector('#radar-metric-countries');
    if (metricEvents) metricEvents.textContent = feed.length.toLocaleString();
    if (metricApps) metricApps.textContent = services.size.toLocaleString();
    if (metricCountries) metricCountries.textContent = countries.size.toLocaleString();
    const topApps = [...appCounts.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 10);
    const appChart = document.querySelector('#radar-top-apps-chart');
    const carrierChart = document.querySelector('#radar-carrier-chart');
    const carrierLegend = document.querySelector('#radar-carrier-legend');
    const rangesList = document.querySelector('#radar-top-ranges');
    const renderAppChart = entries => {
      if (!entries.length) return '<span class="radar-ranking-empty">Waiting for app activity…</span>';
      const maxCount = Math.max(1, ...entries.map(([, data]) => data.count));
      return '<div class="radar-leaderboard">' + entries.map(([name, data], index) => {
        const width = Math.max(2, Math.round(data.count / maxCount * 100));
        const symbol = data.icon ? '<img src="' + escapeHTML(data.icon) + '" alt="" loading="lazy">' : escapeHTML(name.charAt(0).toUpperCase());
        return '<div class="radar-leader-row"><span class="radar-leader-rank">' + (index + 1) + '</span><span class="radar-leader-symbol">' + symbol + '</span><div class="radar-leader-info"><div class="radar-leader-heading"><strong>' + escapeHTML(name) + '</strong><span>' + data.count.toLocaleString() + '</span></div><div class="radar-leader-track"><i class="radar-leader-fill radar-leader-fill-app" style="width:' + width + '%"></i></div><small>OTP EVENTS</small></div></div>';
      }).join('') + '</div>';
    };
    if (appChart) appChart.innerHTML = renderAppChart(topApps);
    const carrierEntries = [...carrierCounts.entries()].sort((a,b) => b[1]-a[1]).slice(0,6);
    if (carrierChart) {
      if (!carrierEntries.length) carrierChart.innerHTML = '<div class="radar-donut-empty">Carrier data not supplied by feed</div>';
      else {
        const total = carrierEntries.reduce((sum, entry) => sum + entry[1], 0);
        const palette = ['#397fe8','#11b5df','#20b9a7','#29a879','#7c72e8','#e0a33a'];
        let offset = 0;
        const segments = carrierEntries.map((entry,index) => {
          const start = offset; offset += entry[1] / total * 100;
          return palette[index] + ' ' + start.toFixed(2) + '% ' + offset.toFixed(2) + '%';
        });
        carrierChart.innerHTML = '<div class="radar-donut" style="background:conic-gradient(' + segments.join(',') + ')"><div><strong>' + total.toLocaleString() + '</strong><small>EVENTS</small></div></div>';
        if (carrierLegend) carrierLegend.innerHTML = carrierEntries.map(([name,count],index) => '<span><i style="background:' + palette[index] + '"></i>' + escapeHTML(name) + ' <b>' + count.toLocaleString() + '</b></span>').join('');
      }
    }
    if (rangesList) {
      const entries = [...rangeCounts.entries()].sort((a,b) => b[1]-a[1]).slice(0,10);
      rangesList.innerHTML = entries.length ? entries.map(([prefix,count]) => '<div class="radar-hit-range"><span class="radar-range-bullet"></span><strong>' + escapeHTML(prefix) + 'XXX</strong><b>' + count.toLocaleString() + ' Hits</b></div>').join('') : '<span class="radar-ranking-empty">No hits in the last 30 minutes</span>';
    }
    container.innerHTML = feed.slice(0, 50).map(item => {
      const service = getFeedServiceLabel(item);
      const icon = getServiceIcon(service);
      const country = getCountryFromRange({ country: item.country || '', range: item.number || '' });
      const countryName = country.name || item.country || 'Unknown country';
      const number = item.number || 'Number hidden';
      const receivedAt = item.created_at || item.received_at || item.timestamp || item.date || item.time || '';
      const eventTime = receivedAt ? new Date(typeof receivedAt === 'number' && receivedAt < 1e12 ? receivedAt * 1000 : receivedAt) : null;
      const timeLabel = eventTime && !Number.isNaN(eventTime.getTime())
        ? (Date.now() - eventTime.getTime() < 60000 ? 'Just now' : new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }).format(-Math.max(1, Math.floor((Date.now() - eventTime.getTime()) / 60000)), 'minute'))
        : 'Time unavailable';
      const otpFields = [item.otp, item.code, item.otp_code, item.otpCode, item.verification_code, item.verificationCode, item.pin];
      const cleanOtp = value => {
        const digits = String(value ?? '').replace(/\D/g, '');
        return digits.length >= 4 && digits.length <= 8 ? digits : '';
      };
      let otp = '';
      for (const value of otpFields) { otp = cleanOtp(value); if (otp) break; }
      const messageText = [item.message, item.sms, item.body, item.text, item.content].filter(Boolean).join(' ');
      if (!otp) {
        const labelled = messageText.match(/(?:whatsapp\s+)?(?:otp|verification|security|login)\s*(?:code|pin)?\s*(?:is|:|-)?\s*([0-9][0-9\s-]{2,10}[0-9])/i);
        if (labelled) otp = cleanOtp(labelled[1]);
      }
      if (!otp) {
        const separated = messageText.match(/(?:^|\D)(\d{3}[ -]?\d{3})(?:\D|$)/);
        if (separated) otp = cleanOtp(separated[1]);
      }
      return `<article class="radar-event" data-service="${escapeHTML(service.toLowerCase())}" data-country="${escapeHTML(countryName.toLowerCase())}">
        <div class="radar-event-topline"><div class="radar-event-app"><span class="radar-event-icon">${icon ? '<img src="' + escapeHTML(icon) + '" alt="" loading="lazy">' : '<b>' + escapeHTML(service.charAt(0).toUpperCase()) + '</b>'}</span><span><strong>${escapeHTML(service)}</strong><small>Verification activity</small></span></div><time class="radar-event-time">${escapeHTML(timeLabel)}</time></div>
        <div class="radar-event-bottom"><div class="radar-event-destination"><span class="radar-event-country">${country.flag} ${escapeHTML(countryName)}</span><strong class="radar-event-number">${escapeHTML(number)}</strong></div><div class="radar-event-code"><small>OTP CODE</small><strong>${escapeHTML(otp || '—')}</strong></div></div>
      </article>`;
    }).join('');
    if (updated) updated.textContent = 'Updated ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (error) {
    console.error('MRLEO Live Radar update failed:', error);
    container.innerHTML = '<div class="empty-state"><strong>Reconnecting to the network</strong><p>The radar will retry automatically on its next update.</p></div>';
    if (updated) updated.textContent = 'Connection unavailable';
  } finally {
    feedLoading = false;
  }
}


let notificationTimer;
let adminSearchTimer;
let notificationLoading = false;

async function loadNotifications() {
  if (notificationLoading) return;
  notificationLoading = true;
  const list = document.querySelector('#notifications-list');
  try {
    const rows = await callEndpoint('getNotifications');
    const items = Array.isArray(rows) ? rows : [];
    const unread = items.filter(item => !item.read_at).length;
    const dot = document.querySelector('#notification-dot');
    if (dot) dot.hidden = unread === 0;
    const topButton = document.querySelector('#topbar-notifications');
    const topCount = document.querySelector('#topbar-notification-count');
    if (topButton) {
      topButton.setAttribute('aria-label', unread ? 'Notifications, ' + unread + ' unread' : 'Notifications');
      topButton.classList.toggle('has-unread', unread > 0);
    }
    if (topCount) {
      topCount.hidden = unread === 0;
      topCount.textContent = unread > 9 ? '9+' : String(unread);
    }
    const notificationMarkup = items.length ? items.slice(0, 8).map(item =>
      '<article class="notification-card ' + (item.read_at ? 'is-read' : 'is-unread') + '"><div class="notification-card-top"><strong>' + escapeHTML(item.title || 'Notification') + '</strong><span>' + (item.read_at ? 'READ' : 'NEW') + '</span></div><p>' + escapeHTML(item.message || '') + '</p><small>' + escapeHTML(new Date(item.created_at).toLocaleString()) + '</small></article>'
    ).join('') : '<div class="empty-state">You have no notifications yet.</div>';
    if (list) list.innerHTML = items.length ? items.map(item =>
      '<article class="notification-card ' + (item.read_at ? 'is-read' : 'is-unread') + '"><div class="notification-card-top"><strong>' + escapeHTML(item.title || 'Notification') + '</strong><span>' + (item.read_at ? 'READ' : 'NEW') + '</span></div><p>' + escapeHTML(item.message || '') + '</p><small>' + escapeHTML(new Date(item.created_at).toLocaleString()) + '</small></article>'
    ).join('') : '<div class="empty-state">You have no notifications yet.</div>';
    const popupItems = document.querySelector('#topbar-notification-items');
    if (popupItems) popupItems.innerHTML = notificationMarkup;
  } catch {
    if (list) list.innerHTML = '<div class="empty-state">Notifications are temporarily unavailable. Please refresh.</div>';
    const popupItems = document.querySelector('#topbar-notification-items');
    if (popupItems) popupItems.innerHTML = '<div class="empty-state">Notifications are temporarily unavailable.</div>';
  } finally {
    notificationLoading = false;
  }
}
async function markAllNotificationsRead() {
  const button = document.querySelector('#mark-notifications-read');
  if (button) button.disabled = true;
  try {
    await callEndpoint('markNotificationsRead');
    await loadNotifications();
  } catch {
    const list = document.querySelector('#notifications-list');
    if (list) list.insertAdjacentHTML('afterbegin', '<p class="form-message error-text">Could not update notifications. Try again.</p>');
  } finally {
    if (button) button.disabled = false;
  }
}
async function loadAdminUsers() {
  const list = document.querySelector('#admin-users-list');
  if (!list) return;
  try {
    const query = document.querySelector('#admin-user-search')?.value.trim() || '';
    const users = await callEndpoint('getAdminUsers', { query });
    if (!Array.isArray(users) || !users.length) {
      list.innerHTML = '<div class="empty-state">No matching accounts found.</div>';
      return;
    }
    list.innerHTML = users.map(item =>
      '<button type="button" class="admin-user-row" data-admin-user-id="' + escapeHTML(item.id) + '"><span class="admin-user-avatar">' + escapeHTML((item.full_name || item.email || 'U').charAt(0).toUpperCase()) + '</span><span><strong>' + escapeHTML(item.full_name || 'MRLEO DIGITAL User') + '</strong><small>' + escapeHTML(item.email || 'No email') + '</small></span><i>›</i></button>'
    ).join('');
    list.querySelectorAll('[data-admin-user-id]').forEach(button => button.addEventListener('click', () => loadAdminUserDetails(button.dataset.adminUserId)));
  } catch {
    list.innerHTML = '<div class="empty-state">User directory temporarily unavailable.</div>';
  }
}
async function loadAdminUserDetails(userId) {
  const panel = document.querySelector('#admin-user-details');
  if (!panel) return;
  panel.hidden = false;
  panel.innerHTML = '<div class="loading">Loading account activity…</div>';
  try {
    const data = await callEndpoint('getAdminUserDetails', { user_id: userId });
    const profile = data.profile || {};
    const transactions = data.transactions || [];
    const numbers = data.assigned_numbers || [];
    const withdrawals = data.withdrawals || [];
    const suspended = Boolean(data.auth_status?.banned_until && new Date(data.auth_status.banned_until).getTime() > Date.now());
    panel.innerHTML = '<div class="admin-user-detail-heading"><div><p class="eyebrow">ACCOUNT OVERVIEW</p><h3>' + escapeHTML(profile.full_name || 'MRLEO DIGITAL User') + '</h3><small>' + escapeHTML(profile.email || '') + '</small></div><button type="button" id="close-admin-user-details">Close</button></div><div class="admin-user-stats"><article><small>WALLET BALANCE</small><strong>' + formatNaira(data.balance) + '</strong></article><article><small>OTP REWARDS</small><strong>' + Number(data.otp_count || 0).toLocaleString() + '</strong></article><article><small>NUMBERS ASSIGNED</small><strong>' + numbers.length.toLocaleString() + '</strong></article></div><section class="admin-account-controls"><div><p class="eyebrow">ACCOUNT SECURITY</p><h4>Admin controls</h4><p>Passwords are never readable. Set a new password or suspend/reactivate this account.</p></div><form id="admin-reset-password-form" class="admin-password-form"><label>New password<input id="admin-new-password" type="password" minlength="10" maxlength="72" autocomplete="new-password" placeholder="At least 10 characters" required></label><label>Confirm password<input id="admin-confirm-password" type="password" minlength="10" maxlength="72" autocomplete="new-password" placeholder="Confirm new password" required></label><button class="primary-action" type="submit">Set new password</button><small id="admin-password-result" role="status"></small></form><button type="button" class="admin-ban-button" id="admin-toggle-suspension" data-suspended="' + String(suspended) + '">' + (suspended ? 'Reactivate account' : 'Suspend account') + '</button><small id="admin-account-action-result" role="status"></small></section><h4>Recent wallet activity</h4>' + (transactions.length ? transactions.map(row => '<div class="admin-user-line"><span>' + escapeHTML(row.reason || 'Wallet activity') + '<small>' + escapeHTML(row.number || new Date(row.created_at).toLocaleString()) + '</small></span><strong>' + (Number(row.amount) >= 0 ? '+' : '−') + formatNaira(Math.abs(Number(row.amount))) + '</strong></div>').join('') : '<p class="empty-state">No wallet activity.</p>') + '<h4>Assigned numbers</h4>' + (numbers.length ? numbers.map(row => '<div class="admin-user-line"><span>' + escapeHTML(row.number) + '<small>' + escapeHTML(row.range || '') + '</small></span><small>' + escapeHTML(new Date(row.created_at).toLocaleString()) + '</small></div>').join('') : '<p class="empty-state">No assigned numbers.</p>') + '<h4>Withdrawal history</h4>' + (withdrawals.length ? withdrawals.map(row => '<div class="admin-user-line"><span>' + escapeHTML(formatNaira(row.amount)) + '<small>' + escapeHTML(new Date(row.created_at).toLocaleString()) + '</small></span><b class="withdrawal-status status-' + escapeHTML(row.status) + '">' + escapeHTML(row.status.toUpperCase()) + '</b></div>').join('') : '<p class="empty-state">No withdrawals.</p>');
    document.querySelector('#close-admin-user-details')?.addEventListener('click', () => { panel.hidden = true; panel.innerHTML = ''; });
    document.querySelector('#admin-reset-password-form')?.addEventListener('submit', async event => {
      event.preventDefault();
      const password = document.querySelector('#admin-new-password').value;
      const confirm = document.querySelector('#admin-confirm-password').value;
      const status = document.querySelector('#admin-password-result');
      if (password.length < 10 || password !== confirm) { status.textContent = 'Use at least 10 characters and make both passwords match.'; return; }
      const submit = event.currentTarget.querySelector('button[type="submit"]');
      submit.disabled = true; status.textContent = 'Updating password…';
      try {
        await callEndpoint('adminResetUserPassword', { user_id: userId, new_password: password });
        event.currentTarget.reset();
        status.textContent = 'Password updated successfully.';
      } catch (error) { status.textContent = error?.message || 'Could not update password.'; }
      finally { submit.disabled = false; }
    });
    document.querySelector('#admin-toggle-suspension')?.addEventListener('click', async event => {
      const button = event.currentTarget;
      const result = document.querySelector('#admin-account-action-result');
      const suspend = button.dataset.suspended !== 'true';
      if (!confirm(suspend ? 'Suspend this account? The user will not be able to sign in.' : 'Reactivate this account?')) return;
      button.disabled = true; result.textContent = 'Updating account status…';
      try {
        const response = await callEndpoint('adminSetUserSuspension', { user_id: userId, suspended: suspend });
        button.dataset.suspended = String(Boolean(response.suspended));
        button.textContent = response.suspended ? 'Reactivate account' : 'Suspend account';
        result.textContent = response.suspended ? 'Account suspended.' : 'Account reactivated.';
      } catch (error) { result.textContent = error?.message || 'Could not update account status.'; }
      finally { button.disabled = false; }
    });
  } catch {
    panel.innerHTML = '<div class="empty-state">Unable to load this account. Please try again.</div>';
  }
}
async function ensureProfileContent() {
  const details = document.querySelector('#profile-details');
  if (!details || details.children.length) return;
  details.innerHTML = '<p class="settings-intro">Loading your account details…</p>';
  try {
    const { data, error } = await supabase.auth.getUser();
    const user = data?.user;
    if (error || !user) {
      details.innerHTML = '<p class="empty-state">Your account details could not be loaded. Please sign out and sign in again.</p>';
      return;
    }
    let profile = {};
    try {
      const result = await supabase.from('profiles')
        .select('full_name,email,country_code,phone_number,username')
        .eq('id', user.id).maybeSingle();
      if (!result.error && result.data) profile = result.data;
    } catch { /* Auth metadata remains available as a fallback. */ }
    const metadata = user.user_metadata || {};
    const fullName = profile.full_name || metadata.full_name || metadata.name || 'Your profile';
    const username = profile.username || metadata.username || '';
    const phone = profile.phone_number || metadata.phone_number || user.phone || 'Not added';
    const country = profile.country_code || metadata.country_code || 'Not added';
    details.innerHTML = `
      <section class="profile-identity-card">
        <div class="profile-identity-avatar">${escapeHTML((username || fullName).charAt(0).toUpperCase() || 'U')}</div>
        <div class="profile-identity-copy"><span class="profile-member-label"><i></i> MEMBER ACCOUNT</span><h3>${escapeHTML(fullName)}</h3><p>${username ? '@' + escapeHTML(username) : 'Username not claimed yet'}</p></div>
        <span class="profile-account-badge">ACTIVE</span>
      </section>
      <section class="profile-section"><div class="profile-section-heading"><span class="profile-section-icon">▤</span><div><strong>Personal information</strong><small>Your registered account details</small></div></div>
        <div class="profile-info-grid">
          <div class="profile-detail-row"><small>FULL NAME</small><strong>${escapeHTML(fullName)}</strong></div>
          <div class="profile-detail-row"><small>USERNAME</small><strong>${username ? '@' + escapeHTML(username) : 'Not claimed'}</strong></div>
          <div class="profile-detail-row"><small>EMAIL ADDRESS</small><strong>${escapeHTML(user.email || 'Not available')}</strong></div>
          <div class="profile-detail-row"><small>PHONE NUMBER</small><strong>${escapeHTML(phone)}</strong></div>
          <div class="profile-detail-row"><small>COUNTRY</small><strong>${escapeHTML(country)}</strong></div>
          <div class="profile-detail-row"><small>ACCOUNT STATUS</small><strong><span class="profile-verified-dot"></span> Signed in</strong></div>
        </div>
      </section>`;
  } catch {
    details.innerHTML = '<p class="empty-state">We could not load your profile right now. Please refresh the page and sign in again.</p>';
  }
}

const screenNavigationStack = [];
const screenRoutes = {
  home: '/', store: '/store', numbers: '/numbers', country: '/country',
  radar: '/radar', 'top-users': '/top-users', announcements: '/announcements',
  notifications: '/notifications', 'developer-api': '/developer-api', help: '/help',
  profile: '/account', settings: '/settings', security: '/security',
  admin: '/admin', withdrawals: '/withdraw'
};
const screenFromPath = pathname => {
  const path = pathname.replace(/\/+$/, '') || '/';
  const matched = Object.keys(screenRoutes).find(screen => screenRoutes[screen] === path);\n  return !matched || matched === 'home' ? 'store' : matched;
};
function showScreen(name, { updateUrl = true } = {}) {
  if (name === 'get-number') name = 'store';
  const currentScreen = document.querySelector('[data-screen].active')?.dataset.screen || screenFromPath(window.location.pathname);
  if (updateUrl) {
    const nextPath = screenRoutes[name] || '/';
    if (window.location.pathname !== nextPath) {
      if (currentScreen !== name) screenNavigationStack.push(currentScreen);
      window.history.pushState({ mrleoScreen: name }, '', nextPath);
    } else {
      window.history.replaceState({ mrleoScreen: name }, '', nextPath);
    }
  }
  // Give every secondary screen a consistent, accessible way back to the previous screen.
  document.querySelectorAll('[data-screen]').forEach(screen => {
    if (screen.dataset.screen === 'home' || screen.querySelector('[data-screen-back]')) return;
    const backRow = document.createElement('div');
    backRow.className = 'screen-back-row';
    createRoot(backRow).render(createElement(BackButton));
    screen.insertBefore(backRow, screen.firstChild);
  });
  if (name === 'profile') ensureProfileContent();
  const requestedScreen = name;
  localStorage.setItem('mrleo-last-screen', name);
  document.querySelectorAll('[data-screen]').forEach(screen => { const isActive = screen.dataset.screen === name; screen.hidden = !isActive; screen.style.display = isActive ? 'block' : 'none'; screen.classList.toggle('active', isActive); });
  document.querySelectorAll('.menu-link[data-go]').forEach(link => link.classList.toggle('active', link.dataset.go === name));
  const mobileActiveName = name === 'withdrawals' ? 'wallet' : name;
  document.querySelectorAll('[data-mobile-go]').forEach(link => link.classList.toggle('is-active', link.dataset.mobileGo === mobileActiveName));
  closeMenu();
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (rangesTimer) { clearInterval(rangesTimer); rangesTimer = null; }
  if (feedTimer) { clearInterval(feedTimer); feedTimer = null; }
  if (ordersTimer) { clearInterval(ordersTimer); ordersTimer = null; }
  if (!['numbers', 'get-number'].includes(name) && inboxTimer) { clearInterval(inboxTimer); inboxTimer = null; }

  if (name === 'radar') {
    loadFeed();
    feedTimer = setInterval(() => { if (!document.hidden) loadFeed(); }, 10000);
  }
  if (name === 'top-users') loadTopUsers();
  if (name === 'notifications') loadNotifications();
  if (name === 'numbers' || name === 'country' || name === 'get-number' || name === 'home') {
    loadRanges();
    // Keep the catalogue fresh while users browse available services.
    rangesTimer = setInterval(() => { if (!document.hidden) loadRanges(); }, name === 'get-number' || name === 'home' ? 5000 : 300000);
    if (name === 'country') backToCountryDirectory();
  }
  if (name === 'withdrawals') { loadWallet(); loadWithdrawals(); }
  if (name === 'home') { loadHomeDashboard(); loadNumberOrders(); ordersTimer = setInterval(() => { if (!document.hidden) loadNumberOrders(); }, 30000); if (!inboxTimer) inboxTimer = setInterval(() => { if (!document.hidden) loadAllNumberInboxes(); }, 6000); }
  if (name === 'admin') loadAdminDashboard();\n  if (name === 'store') loadStorefront();
  if (name === 'announcements') loadAnnouncements();
  if (name === 'developer-api') { loadDeveloperAccess(); loadDeveloperAnalytics(); }
  if (name === 'security') loadSecurityCentre();
  if (name === 'settings') syncSettingsScreen();
}

async function loadDeveloperAccess(){
 const panel=document.querySelector('#developer-credentials');if(!panel)return;panel.hidden=false;
 try{const data=await callEndpoint('getDeveloperAccess');
 const keys=data.keys||[],list=document.querySelector('#developer-keys-list');list.innerHTML=keys.length?keys.map(key=>'<article class="developer-key-row"><div><strong>'+escapeHTML(key.name)+'</strong><code>'+escapeHTML(key.key_prefix)+'</code><small>Created '+escapeHTML(new Date(key.created_at).toLocaleDateString())+(key.last_used_at?' · Last used '+escapeHTML(new Date(key.last_used_at).toLocaleString()):'')+'</small></div>'+(key.revoked_at?'<span class="developer-state state-rejected">Revoked</span>':'<button type="button" data-revoke-key="'+escapeHTML(key.id)+'">Revoke</button>')+'</article>').join(''):'<div class="empty-state">No API keys generated yet. Create your first key above.</div>';
 list.querySelectorAll('[data-revoke-key]').forEach(button=>button.addEventListener('click',async()=>{if(!confirm('Revoke this API key? Any application using it will stop working.'))return;button.disabled=true;try{await callEndpoint('revokeDeveloperApiKey',{key_id:button.dataset.revokeKey});await loadDeveloperAccess();}catch(error){alert(error.message||'Unable to revoke API key.');button.disabled=false;}}));
 }catch{document.querySelector('#developer-keys-list').innerHTML='<div class="empty-state">Unable to load API keys. Please sign in and try again.</div>';}
}
async function loadDeveloperAnalytics(){
 try{
  const data=await callEndpoint('getDeveloperApiAnalytics');
  const set=(id,value)=>{const node=document.getElementById(id);if(node)node.textContent=Number(value||0).toLocaleString();};
  set('developer-analytics-total',data.total_requests);set('developer-analytics-success',data.successful_requests);set('developer-analytics-failed',data.failed_requests);
  const duration=document.querySelector('#developer-analytics-duration');if(duration)duration.textContent=Number(data.average_duration_ms||0).toLocaleString()+' ms';
  const chart=document.querySelector('#developer-analytics-chart'),daily=Array.isArray(data.daily)?data.daily:[];
  if(chart){if(!daily.length)chart.innerHTML='<div class="empty-state">No API requests recorded yet. Your usage will appear here after your first API call.</div>';else{const max=Math.max(1,...daily.map(x=>Number(x.requests||0)));chart.innerHTML=daily.slice(-30).map(x=>'<div class="developer-chart-day" title="'+escapeHTML(x.date)+': '+Number(x.requests)+' requests"><div class="developer-chart-bar" style="height:'+Math.max(4,Number(x.requests)/max*100)+'%"></div><small>'+escapeHTML(x.date.slice(5))+'</small></div>').join('');}}
  const actions=document.querySelector('#developer-analytics-actions'),rows=Array.isArray(data.actions)?data.actions:[];
  if(actions)actions.innerHTML=rows.length?rows.map(x=>'<div class="developer-analytics-action"><span>'+escapeHTML(x.name)+'</span><strong>'+Number(x.total).toLocaleString()+'</strong></div>').join(''):'<div class="empty-state">No API activity yet.</div>';
  const note=document.querySelector('#developer-analytics-sample-note');if(note)note.textContent='Showing '+Number(data.sample_size||0).toLocaleString()+' recent records. API keys are never displayed in analytics.';
 }catch{const chart=document.querySelector('#developer-analytics-chart');if(chart)chart.innerHTML='<div class="empty-state">Analytics are temporarily unavailable. Please refresh.</div>';}
}
function decodeSessionId(token){try{const part=token.split('.')[1],base=part.replace(/-/g,'+').replace(/_/g,'/');return JSON.parse(atob(base)).session_id||'';}catch{return '';}}
async function loadSecurityCentre(){
 const sessionsNode=document.querySelector('#security-sessions'),eventsNode=document.querySelector('#security-events');if(!sessionsNode||!eventsNode)return;
 try{
  const [{data:sessionData},{data:events,error:eventError}]=await Promise.all([supabase.rpc('get_my_auth_sessions'),supabase.from('security_events').select('event_type,details,created_at').order('created_at',{ascending:false}).limit(20)]);
  if(eventError)throw eventError;
  const {data:auth}=await supabase.auth.getSession(),currentId=decodeSessionId(auth.session?.access_token||''),rows=Array.isArray(sessionData)?sessionData:[];
  sessionsNode.innerHTML=rows.length?rows.map(row=>{const current=row.session_id===currentId;return '<article class="security-session"><div><strong>'+(current?'This device':'Signed-in device')+'</strong><small>'+escapeHTML(String(row.user_agent||'Unknown device').slice(0,180))+'</small><small>Last active '+escapeHTML(new Date(row.updated_at||row.created_at).toLocaleString())+(row.ip_address?' · '+escapeHTML(row.ip_address):'')+'</small></div><span class="'+(current?'security-current':'security-other')+'">'+(current?'CURRENT':'ACTIVE')+'</span></article>';}).join(''):'<div class="empty-state">No session details are available.</div>';
  const labels={sign_in:'Successful sign-in',password_changed:'Password changed',global_signout:'Signed out other devices'};
  eventsNode.innerHTML=events?.length?events.map(row=>'<article class="security-event"><div><strong>'+escapeHTML(labels[row.event_type]||'Security activity')+'</strong><small>'+escapeHTML(new Date(row.created_at).toLocaleString())+'</small></div></article>').join(''):'<div class="empty-state">No security events recorded yet.</div>';
 }catch{sessionsNode.innerHTML='<div class="empty-state">Unable to load sessions. Please refresh.</div>';eventsNode.innerHTML='<div class="empty-state">Security history is temporarily unavailable.</div>';}
}
async function logSecurityEvent(eventType,details={}){try{const {data}=await supabase.auth.getUser();if(data?.user)await supabase.from('security_events').insert({user_id:data.user.id,event_type:eventType,details});}catch{/* Do not block authentication actions. */}}
async function changeAccountPassword(event){
 event.preventDefault();const current=document.querySelector('#security-current-password').value,newPassword=document.querySelector('#security-new-password').value,confirmPassword=document.querySelector('#security-confirm-password').value,message=document.querySelector('#security-password-message'),button=document.querySelector('#security-password-submit');
 if(newPassword.length<10){message.textContent='Use at least 10 characters for your new password.';message.classList.add('error-text');return;}if(newPassword!==confirmPassword){message.textContent='The new passwords do not match.';message.classList.add('error-text');return;}
 button.disabled=true;message.classList.remove('error-text');message.textContent='Verifying your current password…';
 try{const {data:{user},error:userError}=await supabase.auth.getUser();if(userError||!user?.email)throw new Error('Please sign in again.');const {error:verifyError}=await supabase.auth.signInWithPassword({email:user.email,password:current});if(verifyError)throw new Error('Your current password is incorrect.');const {error:updateError}=await supabase.auth.updateUser({password:newPassword});if(updateError)throw updateError;await logSecurityEvent('password_changed');document.querySelector('#security-password-form').reset();message.textContent='Password updated successfully.';await loadSecurityCentre();}
 catch(error){message.textContent=error.message||'Unable to update password.';message.classList.add('error-text');}finally{button.disabled=false;}
}
async function signOutOtherDevices(){if(!confirm('Sign out all other devices? This device will remain signed in.'))return;const button=document.querySelector('#security-signout-others');button.disabled=true;try{const {error}=await supabase.auth.signOut({scope:'others'});if(error)throw error;await logSecurityEvent('global_signout',{scope:'others'});await loadSecurityCentre();alert('Other sessions have been signed out. Their current access tokens may remain valid until they expire.');}catch(error){alert(error.message||'Unable to sign out other devices.');}finally{button.disabled=false;}}
async function submitDeveloperRequest(event){event.preventDefault();const button=document.querySelector('#developer-request-submit'),message=document.querySelector('#developer-request-message'),project_name=document.querySelector('#developer-project').value.trim(),website=document.querySelector('#developer-website').value.trim(),use_case=document.querySelector('#developer-use-case').value.trim();if(project_name.length<2||use_case.length<20){message.textContent='Enter a project name and describe your use case in at least 20 characters.';return;}button.disabled=true;message.textContent='Submitting request...';try{await callEndpoint('createDeveloperRequest',{project_name,website,use_case});document.querySelector('#developer-request-form').reset();message.textContent='Request submitted. Check its status below.';await loadDeveloperAccess();}catch(error){message.textContent=error.message||'Unable to submit request.';}finally{button.disabled=false;}}
async function createDeveloperKey(){const button=document.querySelector('#create-developer-key'),name=document.querySelector('#developer-key-name').value.trim()||'My API key';button.disabled=true;try{const result=await callEndpoint('createDeveloperApiKey',{name}),output=document.querySelector('#developer-new-key');output.hidden=false;output.innerHTML='<strong>Copy this key now. It will only be shown once.</strong><code>'+escapeHTML(result.key)+'</code><button type="button" id="copy-developer-key">Copy API key</button>';document.querySelector('#copy-developer-key').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(result.key);document.querySelector('#copy-developer-key').textContent='Copied';}catch{document.querySelector('#copy-developer-key').textContent='Copy unavailable';}});document.querySelector('#developer-key-name').value='';await loadDeveloperAccess();}catch(error){alert(error.message||'Unable to generate API key.');}finally{button.disabled=false;}}
function renderAdminDeveloperRequests(rows){const list=document.querySelector('#admin-developer-request-list');if(!list)return;if(!rows.length){list.innerHTML='<div class="empty-state">No developer requests are waiting for review.</div>';return;}list.innerHTML=rows.map(row=>'<article class="developer-admin-card"><div class="developer-status-top"><strong>'+escapeHTML(row.project_name)+'</strong><span class="developer-state state-pending">Pending</span></div><small>'+escapeHTML(row.profile?.full_name||'User')+' · '+escapeHTML(row.profile?.email||row.user_id)+'</small>'+(row.website?'<small>'+escapeHTML(row.website)+'</small>':'')+'<p>'+escapeHTML(row.use_case)+'</p><div class="developer-admin-actions"><button type="button" data-developer-review="approved" data-id="'+escapeHTML(row.id)+'">Approve</button><button type="button" data-developer-review="rejected" data-id="'+escapeHTML(row.id)+'">Reject</button></div></article>').join('');list.querySelectorAll('[data-developer-review]').forEach(button=>button.addEventListener('click',async()=>{const decision=button.dataset.developerReview,note=prompt(decision==='approved'?'Optional approval note:':'Reason for rejection (optional):')||'';if(!confirm(decision==='approved'?'Approve this developer and allow API key generation?':'Reject this developer access request?'))return;button.disabled=true;try{await callEndpoint('reviewDeveloperRequest',{request_id:button.dataset.id,decision,admin_note:note});renderAdminDeveloperRequests(await callEndpoint('getAdminDeveloperRequests'));}catch(error){alert(error.message||'Unable to review developer request.');button.disabled=false;}}));}

function renderAdminAnalytics(data) {
  const fields = {
    users: 'analytics-users', assigned_numbers: 'analytics-numbers',
    otp_events: 'analytics-otps', pending_withdrawals: 'analytics-pending',
    approved_withdrawals: 'analytics-approved', paid_withdrawals: 'analytics-paid',
    active_announcements: 'analytics-announcements',
    active_telegram_users: 'analytics-active-users', new_users_today: 'analytics-new-users',
    otp_rewards_today: 'analytics-rewards-today',
    orders_today: 'analytics-orders-today', orders_success_today: 'analytics-orders-success',
    orders_failed_today: 'analytics-orders-failed', orders_pending_today: 'analytics-orders-pending'
  };
  Object.entries(fields).forEach(([key, id]) => {
    const node = document.getElementById(id);
    if (!node) return;
    const value = Number(data[key] || 0);
    node.textContent = key === 'otp_rewards_today' ? formatNaira(value) : value.toLocaleString();
  });
  const ranges = document.querySelector('#analytics-range-performance');
  if (ranges) {
    const rows = Array.isArray(data.range_performance) ? data.range_performance : [];
    ranges.innerHTML = rows.length ? rows.map((row, index) =>
      '<article class="analytics-range-row"><span>' + (index + 1) + '</span><div><strong>' + escapeHTML(row.range || 'Unknown range') + '</strong><small>' + Number(row.orders || 0).toLocaleString() + ' orders · ' + Number(row.successful || 0).toLocaleString() + ' successful</small></div><b>' + (row.orders ? Math.round(Number(row.successful || 0) / Number(row.orders) * 100) : 0) + '%</b></article>'
    ).join('') : '<div class="empty-state">No number range activity recorded yet.</div>';
  }
  const updated = document.querySelector('#analytics-updated');
  if (updated) updated.textContent = 'Updated ' + new Date().toLocaleTimeString();
}
async function loadAdminAnalytics() {
  try {
    const data = await callEndpoint('getAdminAnalytics');
    if (!data || typeof data !== 'object') throw new Error('Analytics unavailable');
    renderAdminAnalytics(data);
  } catch {
    const updated = document.querySelector('#analytics-updated');
    if (updated) updated.textContent = 'Analytics temporarily unavailable. Try refreshing.';
  }
}
async function storeRequest(action, payload = {}) {
  const {data,error} = await supabase.functions.invoke('store-api',{body:{action,...payload}});
  if (error) {
    let message = error.message || 'Store request failed.';
    try { const body = await error.context?.clone?.().json(); if (body?.error) message = body.error; } catch {}
    throw new Error(message);
  }
  if (data?.error) throw new Error(data.error);
  return data;
}
let storeCatalogCache = {categories:[],products:[]};
let selectedStoreCategory = '';
let selectedAdminProduct = '';
async function loadStorefront() {
  const list = document.querySelector('#store-product-list');
  if (!list) return;
  list.innerHTML = '<div class="loading">Loading products…</div>';
  try {
    storeCatalogCache = await storeRequest('catalog');
    renderStoreCategories();
    renderStoreProducts();
  } catch (error) {
    list.innerHTML = '<div class="empty-state">'+escapeHTML(error.message || 'Unable to load the store.')+'</div>';
  }
}
function renderStoreCategories() {
  const node = document.querySelector('#store-category-list');
  if (!node) return;
  const roots = storeCatalogCache.categories.filter(c=>!c.parent_id);
  const children = storeCatalogCache.categories.filter(c=>c.parent_id);
  const categories = roots.flatMap(root=>[root,...children.filter(child=>child.parent_id===root.id)]);
  node.innerHTML = '<button type="button" class="store-category-chip '+(!selectedStoreCategory?'active':'')+'" data-store-category="">All</button>' +
    categories.map(c=>'<button type="button" class="store-category-chip '+(selectedStoreCategory===c.id?'active':'')+'" data-store-category="'+escapeHTML(c.id)+'">'+escapeHTML(c.name)+'</button>').join('');
  node.querySelectorAll('[data-store-category]').forEach(button=>button.addEventListener('click',()=>{selectedStoreCategory=button.dataset.storeCategory;renderStoreCategories();renderStoreProducts();}));
}
function renderStoreProducts() {
  const node=document.querySelector('#store-product-list'); if(!node)return;
  const products=storeCatalogCache.products.filter(p=>!selectedStoreCategory||p.category_id===selectedStoreCategory);
  const category=storeCatalogCache.categories.find(c=>c.id===selectedStoreCategory);
  const title=document.querySelector('#store-category-title'); if(title)title.textContent=category?.name||'All products';
  node.innerHTML=products.length?products.map(p=>{
    const available=Number(p.available_stock||0)>0 && p.stock_state!=='out_of_stock';
    return '<article class="store-product-card">'+(p.image_url?'<img src="'+escapeHTML(p.image_url)+'" alt="" loading="lazy">':'<div class="store-product-placeholder">MR</div>')+
    '<div class="store-product-copy"><small>'+escapeHTML(storeCatalogCache.categories.find(c=>c.id===p.category_id)?.name||'Digital service')+'</small><h3>'+escapeHTML(p.name)+'</h3><p>'+escapeHTML(p.description||'')+'</p><strong>₦'+Number(p.price_ngn||0).toLocaleString('en-NG',{minimumFractionDigits:2,maximumFractionDigits:2})+'</strong><span class="store-stock '+(available?'in-stock':'out-stock')+'">'+(available?'Available':'Out of stock')+'</span></div></article>';
  }).join(''):'<div class="empty-state">No products in this category yet. Please check back soon.</div>';
}
async function loadAdminStoreProducts() {
  const list=document.querySelector('#admin-store-products'); if(!list)return;
  list.innerHTML='<div class="loading">Loading store products…</div>';
  try {
    const rows=await storeRequest('adminListProducts');
    list.innerHTML=rows.length?rows.map(p=>'<article class="admin-store-product"><div><strong>'+escapeHTML(p.name)+'</strong><small>'+escapeHTML(p.store_categories?.name||'Category')+' · ₦'+Number(p.price_ngn||0).toLocaleString('en-NG')+' · '+(p.active?'Published':'Hidden')+'</small></div><button type="button" data-edit-store-product="'+escapeHTML(p.id)+'">Edit / Stock</button></article>').join(''):'<div class="empty-state">No products yet. Add your first product above.</div>';
    list.querySelectorAll('[data-edit-store-product]').forEach(button=>button.addEventListener('click',()=>openAdminStoreProduct(rows.find(p=>p.id===button.dataset.editStoreProduct))));
  } catch(error) { list.innerHTML='<div class="empty-state">'+escapeHTML(error.message)+'</div>'; }
}
async function loadStoreCategoriesForAdmin() {
  const data=await storeRequest('catalog');
  const select=document.querySelector('#admin-store-category');
  if(select)select.innerHTML=data.categories.map(c=>'<option value="'+escapeHTML(c.id)+'">'+escapeHTML(c.parent_id?'Social / '+c.name:c.name)+'</option>').join('');
}
function openAdminStoreProduct(product=null) {
  const form=document.querySelector('#admin-store-product-form'); if(!form)return;
  selectedAdminProduct=product?.id||'';
  form.querySelector('[name="name"]').value=product?.name||'';
  form.querySelector('[name="description"]').value=product?.description||'';
  form.querySelector('[name="price_ngn"]').value=product?.price_ngn??'';
  form.querySelector('[name="image_url"]').value=product?.image_url||'';
  form.querySelector('[name="fulfillment_type"]').value=product?.fulfillment_type||'manual';
  form.querySelector('[name="active"]').checked=product?.active??true;
  const category=form.querySelector('[name="category_id"]'); if(category&&product?.category_id)category.value=product.category_id;
  document.querySelector('#admin-store-product-title').textContent=product?'Edit product':'Add product';
  document.querySelector('#admin-store-product-id').textContent=product?.id||'New product';
  document.querySelector('#admin-store-stock-panel').hidden=!product;
  if(product)loadAdminStock(product.id);
}
async function loadAdminStock(productId) {
  const list=document.querySelector('#admin-store-stock-list'); if(!list)return;
  list.innerHTML='<div class="loading">Loading individual stock units…</div>';
  try {
    const rows=await storeRequest('adminListStock',{product_id:productId});
    list.innerHTML=rows.length?rows.map(item=>'<article class="admin-stock-row"><div><strong>'+escapeHTML(item.unit_label)+'</strong><small>'+escapeHTML(item.id)+' · '+escapeHTML(item.status)+'</small></div>'+(item.status==='available'?'<button type="button" data-remove-stock="'+escapeHTML(item.id)+'">Remove this unit</button>':item.status==='removed'?'<button type="button" data-restore-stock="'+escapeHTML(item.id)+'">Restore</button>':'<span>Not removable</span>')+'</article>').join(''):'<div class="empty-state">No stock units recorded for this product.</div>';
    list.querySelectorAll('[data-remove-stock]').forEach(button=>button.addEventListener('click',async()=>{const item=rows.find(x=>x.id===button.dataset.removeStock);if(!confirm('Remove only stock unit “'+item.unit_label+'”? The product and old orders will remain.'))return;button.disabled=true;try{await storeRequest('removeStock',{product_id:productId,inventory_item_id:item.id});await loadAdminStock(productId);}catch(e){alert(e.message);button.disabled=false;}}));
    list.querySelectorAll('[data-restore-stock]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{await storeRequest('restoreStock',{product_id:productId,inventory_item_id:button.dataset.restoreStock});await loadAdminStock(productId);}catch(e){alert(e.message);button.disabled=false;}}));
  } catch(error) { list.innerHTML='<div class="empty-state">'+escapeHTML(error.message)+'</div>'; }
}
async function loadAdminStore() {
  await loadStoreCategoriesForAdmin();
  await loadAdminStoreProducts();
}
async function loadAdminDashboard() {
  try {
    const rows = await callEndpoint('getAdminWithdrawals');
    if (!Array.isArray(rows)) throw new Error('Admin access unavailable');
    document.querySelector('#admin-menu-link').hidden = false;
    document.querySelector('#announcement-admin').hidden = false;
    document.querySelector('#withdrawal-admin-panel').hidden = false;
    document.querySelector('#admin-access-status').textContent = 'Secure admin access verified';
    document.querySelector('#admin-pending-count').textContent = rows.filter(row => row.status === 'pending').length;
    document.querySelector('#admin-review-count').textContent = rows.length;
    renderAdminWithdrawals(rows);
    document.querySelector('#admin-analytics-panel').hidden = false;
    document.querySelector('#admin-users-panel').hidden = false;
    await loadAdminAnalytics();\n    await loadAdminStore();
  } catch {
    document.querySelector('#admin-menu-link').hidden = true;
    document.querySelector('#announcement-admin').hidden = true;
    document.querySelector('#withdrawal-admin-panel').hidden = true;
    document.querySelector('#admin-analytics-panel').hidden = true;
    document.querySelector('#admin-users-panel').hidden = true;
    document.querySelector('#admin-access-status').textContent = 'Admin access could not be verified.';
  }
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
  await logSecurityEvent('global_signout',{scope:'global'});
  const { error } = await supabase.auth.signOut({scope:'global'});
  if (error) alert('Unable to sign out. Please try again.');
  else window.location.reload();
}
function setAnnouncementDot(show) {
 const dot = document.querySelector('#announcement-dot');
 if (dot) dot.hidden = !show;
}
async function refreshAnnouncementDot() {
 try {
  const {data,error}=await supabase.from('announcements').select('created_at').eq('active',true).order('created_at',{ascending:false}).limit(1);
  if(error)throw error;
  const latest = data?.[0]?.created_at ? new Date(data[0].created_at).getTime() : 0;
  const seen = Number(localStorage.getItem(announcementUserKey) || 0);
  setAnnouncementDot(latest > seen);
 } catch { /* Keep the current dot state if the connection is temporarily unavailable. */ }
}
async function loadAnnouncements() {
 const list=document.querySelector('#announcements-list'); if(!list)return;
 try {
  let data;
  if (isTelegramWebApp) {
   const { data: rows, error } = await supabase.functions.invoke('smshub-api', {
    body: { action: 'getTelegramAnnouncements', init_data: tg.initData }
   });
   if (error) throw error;
   data = rows;
  } else {
   const result = await supabase.from('announcements').select('id,title,message,created_at').eq('active',true).order('created_at',{ascending:false}).limit(30);
   if (result.error) throw result.error;
   data = result.data;
  }
  if(!data?.length){list.innerHTML='<div class="empty-state">No announcements yet.</div>';setAnnouncementDot(false);return;}
  list.innerHTML=data.map(x=>'<article class="announcement-card"><strong>'+escapeHTML(x.title)+'</strong><p>'+escapeHTML(x.message)+'</p><small>'+escapeHTML(new Date(x.created_at).toLocaleString())+'</small></article>').join('');
  const latest = new Date(data[0].created_at).getTime();
  if(Number.isFinite(latest)) localStorage.setItem(announcementUserKey || ('mrleo-announcements-telegram-' + String(tg?.initDataUnsafe?.user?.id || 'user')),String(latest));
  setAnnouncementDot(false);
 } catch {list.innerHTML='<div class="empty-state">Announcements temporarily unavailable. Reopen the Mini App and try again.</div>';}
}

async function publishAnnouncement(){const title=document.querySelector('#announcement-title').value.trim(),message=document.querySelector('#announcement-message').value.trim(),status=document.querySelector('#announcement-status'),button=document.querySelector('#publish-announcement');if(title.length<3||message.length<3){status.textContent='Enter a title and message.';return;}button.disabled=true;status.textContent='Publishing and notifying users...';try{const result=await callEndpoint('publishAnnouncement',{title,message});document.querySelector('#announcement-title').value='';document.querySelector('#announcement-message').value='';status.textContent='Published. In-app notifications sent to '+Number(result?.notified||0).toLocaleString()+' users.';await loadAnnouncements();await loadNotifications();}catch(error){status.textContent=error.message||'Could not publish. Try again.';}finally{button.disabled=false;}}
const UI_TRANSLATIONS = {
  bn: {'Home':'হোম','My Account':'আমার অ্যাকাউন্ট','Developer API':'ডেভেলপার API','Live Radar':'লাইভ রাডার','Withdraw':'উত্তোলন','Withdrawals':'উত্তোলন','Support':'সহায়তা','Settings':'সেটিংস','Get Number':'নম্বর নিন','Your Inbox':'আপনার ইনবক্স','My Profile':'আমার প্রোফাইল','Help Centre':'সহায়তা কেন্দ্র','Preferences':'পছন্দসমূহ','Appearance':'চেহারা','Choose light or dark mode.':'লাইট বা ডার্ক মোড বেছে নিন।','Switch to dark mode':'ডার্ক মোড চালু করুন','Switch to light mode':'লাইট মোড চালু করুন','App language':'অ্যাপের ভাষা','Choose your preferred language.':'আপনার পছন্দের ভাষা বেছে নিন।','Account details':'অ্যাকাউন্টের তথ্য','Manage your name, email and country.':'নাম, ইমেইল ও দেশ পরিচালনা করুন।','Open My Account':'আমার অ্যাকাউন্ট খুলুন','Select country':'দেশ নির্বাচন করুন','Save country':'দেশ সংরক্ষণ করুন','Save profile':'প্রোফাইল সংরক্ষণ করুন','Refresh':'রিফ্রেশ','Search':'খুঁজুন','Loading...':'লোড হচ্ছে...','No data available.':'কোনো তথ্য নেই।','Contact support':'সহায়তার সাথে যোগাযোগ করুন'},
  id: {'Home':'Beranda','My Account':'Akun Saya','Developer API':'API Developer','Live Radar':'Radar Langsung','Withdraw':'Penarikan','Withdrawals':'Penarikan','Support':'Dukungan','Settings':'Pengaturan','Get Number':'Dapatkan Nomor','Your Inbox':'Kotak Masuk Anda','My Profile':'Profil Saya','Help Centre':'Pusat Bantuan','Preferences':'Preferensi','Appearance':'Tampilan','Choose light or dark mode.':'Pilih mode terang atau gelap.','Switch to dark mode':'Aktifkan mode gelap','Switch to light mode':'Aktifkan mode terang','App language':'Bahasa aplikasi','Choose your preferred language.':'Pilih bahasa yang Anda inginkan.','Account details':'Detail akun','Manage your name, email and country.':'Kelola nama, email, dan negara Anda.','Open My Account':'Buka Akun Saya','Select country':'Pilih negara','Save country':'Simpan negara','Save profile':'Simpan profil','Refresh':'Muat ulang','Search':'Cari','Loading...':'Memuat...','No data available.':'Tidak ada data.','Contact support':'Hubungi dukungan'},
  hi: {'Home':'होम','My Account':'मेरा खाता','Developer API':'डेवलपर API','Live Radar':'लाइव रडार','Withdraw':'निकासी','Withdrawals':'निकासी','Support':'सहायता','Settings':'सेटिंग्स','Get Number':'नंबर प्राप्त करें','Your Inbox':'आपका इनबॉक्स','My Profile':'मेरी प्रोफ़ाइल','Help Centre':'सहायता केंद्र','Preferences':'प्राथमिकताएँ','Appearance':'दिखावट','Choose light or dark mode.':'लाइट या डार्क मोड चुनें।','Switch to dark mode':'डार्क मोड चालू करें','Switch to light mode':'लाइट मोड चालू करें','App language':'ऐप की भाषा','Choose your preferred language.':'अपनी पसंदीदा भाषा चुनें।','Account details':'खाते का विवरण','Manage your name, email and country.':'अपना नाम, ईमेल और देश प्रबंधित करें।','Open My Account':'मेरा खाता खोलें','Select country':'देश चुनें','Save country':'देश सेव करें','Save profile':'प्रोफ़ाइल सेव करें','Refresh':'रीफ़्रेश','Search':'खोजें','Loading...':'लोड हो रहा है...','No data available.':'कोई डेटा उपलब्ध नहीं है।','Contact support':'सहायता से संपर्क करें'},
  ur: {'Home':'ہوم','My Account':'میرا اکاؤنٹ','Developer API':'ڈیولپر API','Live Radar':'لائیو ریڈار','Withdraw':'رقم نکالیں','Withdrawals':'رقم نکالنا','Support':'مدد','Settings':'ترتیبات','Get Number':'نمبر حاصل کریں','Your Inbox':'آپ کا ان باکس','My Profile':'میری پروفائل','Help Centre':'مدد مرکز','Preferences':'ترجیحات','Appearance':'ظاہری شکل','Choose light or dark mode.':'لائٹ یا ڈارک موڈ منتخب کریں۔','Switch to dark mode':'ڈارک موڈ فعال کریں','Switch to light mode':'لائٹ موڈ فعال کریں','App language':'ایپ کی زبان','Choose your preferred language.':'اپنی پسندیدہ زبان منتخب کریں۔','Account details':'اکاؤنٹ کی تفصیلات','Manage your name, email and country.':'اپنا نام، ای میل اور ملک منظم کریں۔','Open My Account':'میرا اکاؤنٹ کھولیں','Select country':'ملک منتخب کریں','Save country':'ملک محفوظ کریں','Save profile':'پروفائل محفوظ کریں','Refresh':'تازہ کریں','Search':'تلاش کریں','Loading...':'لوڈ ہو رہا ہے...','No data available.':'کوئی ڈیٹا دستیاب نہیں۔','Contact support':'سپورٹ سے رابطہ کریں'}
};
function applyLanguage(){
  const lang=localStorage.getItem('mrleo-language')||'en';
  const intro=document.querySelector('.welcome .intro');
  if(intro) intro.textContent=lang==='pidgin'?'Choose number wey dey available and check messages for one place.':'Choose an available number and view incoming messages in one place.';
  const settingsLanguage=document.querySelector('#settings-language');
  if(settingsLanguage) settingsLanguage.value=lang;
  const profileLanguage=document.querySelector('#profile-language');
  if(profileLanguage) profileLanguage.value=lang;
  const map=UI_TRANSLATIONS[lang];
  if(map){
    const walker=document.createTreeWalker(document.querySelector('#app'),NodeFilter.SHOW_TEXT);
    const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    nodes.forEach(node=>{const key=node.nodeValue.trim();if(map[key])node.nodeValue=node.nodeValue.replace(key,map[key]);});
    document.querySelectorAll('#app input[placeholder],#app textarea[placeholder]').forEach(el=>{if(map[el.placeholder])el.placeholder=map[el.placeholder];});
  }
}
function syncSettingsScreen(){const dark=document.body.classList.contains('dark-theme'),button=document.querySelector('#settings-theme-toggle'),language=document.querySelector('#settings-language');if(button)button.textContent=dark?'Switch to light mode':'Switch to dark mode';if(language)language.value=localStorage.getItem('mrleo-language')||'en';}
function toggleTheme(){const dark=document.body.classList.toggle('dark-theme');localStorage.setItem('mrleo-theme',dark?'dark':'light');const button=document.querySelector('#settings-theme-toggle');if(button)button.textContent=dark?'Switch to light mode':'Switch to dark mode';}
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
  // Recover the authenticated Supabase user if the caller did not pass it through.
  if (!user && !isTelegramWebApp) {
    try {
      const { data } = await supabase.auth.getUser();
      user = data?.user || null;
    } catch {
      user = null;
    }
  }

  const topNotificationButton = document.querySelector('#topbar-notifications');
  const topNotificationPanel = document.querySelector('#topbar-notification-panel');
  const closeTopNotificationPanel = () => {
    if (topNotificationPanel) topNotificationPanel.hidden = true;
    topNotificationButton?.setAttribute('aria-expanded', 'false');
  };
  topNotificationButton?.addEventListener('click', () => {
    const willOpen = topNotificationPanel?.hidden;
    if (topNotificationPanel) topNotificationPanel.hidden = !willOpen;
    topNotificationButton.setAttribute('aria-expanded', String(Boolean(willOpen)));
    if (willOpen) loadNotifications();
  });
  document.querySelector('#topbar-notification-close')?.addEventListener('click', closeTopNotificationPanel);
  document.querySelector('#topbar-notification-view-all')?.addEventListener('click', () => {
    closeTopNotificationPanel();
    showScreen('notifications');
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.topbar-notification-wrap')) closeTopNotificationPanel();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeTopNotificationPanel();
  });
  loadNotifications();
  if (notificationTimer) clearInterval(notificationTimer);
  notificationTimer = setInterval(() => {
    if (!document.hidden) loadNotifications();
  }, 30000);

  window.addEventListener('popstate', event => {
    if (screenNavigationStack.length) screenNavigationStack.pop();
    const routeScreen = event.state?.mrleoScreen || screenFromPath(window.location.pathname);
    showScreen(routeScreen, { updateUrl: false });
  });
  document.addEventListener('click', event => {
    const backButton = event.target.closest('[data-screen-back]');
    if (!backButton) return;
    if (screenNavigationStack.length) window.history.back();
    else showScreen('store');
  });
  document.querySelector('#menu-toggle').addEventListener('click', openMenu);
  document.querySelector('#menu-close').addEventListener('click', closeMenu);
  document.querySelector('#menu-backdrop').addEventListener('click', closeMenu);
  document.querySelectorAll('.menu-link[data-go]').forEach(link => link.addEventListener('click', () => showScreen(link.dataset.go)));
  document.querySelectorAll('[data-mobile-go]').forEach(link => link.addEventListener('click', () => {
    if (link.dataset.mobileGo === 'more') openMenu();
    else showScreen(link.dataset.mobileGo === 'wallet' ? 'withdrawals' : link.dataset.mobileGo);
  }));
  document.querySelectorAll('[data-admin-go]').forEach(button => button.addEventListener('click', () => { if (button.dataset.adminGo === 'users') { document.querySelector('#admin-users-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); loadAdminUsers(); } else showScreen(button.dataset.adminGo); }));
  document.querySelector('#menu-signout').addEventListener('click', signOutUser);
  document.querySelector('#refresh-developer-analytics').addEventListener('click',loadDeveloperAnalytics);
  document.querySelector('#refresh-security').addEventListener('click',loadSecurityCentre);
  document.querySelector('#security-signout-others').addEventListener('click',signOutOtherDevices);
  document.querySelector('#security-password-form').addEventListener('submit',changeAccountPassword);
  document.querySelector('#settings-theme-toggle').addEventListener('click',()=>{toggleTheme();syncSettingsScreen();});
  document.querySelector('#settings-language').addEventListener('change',event=>{localStorage.setItem('mrleo-language',event.target.value);applyLanguage();});
  document.querySelector('#settings-account-link').addEventListener('click',()=>showScreen('profile'));
  document.querySelector('#refresh-wallet').addEventListener('click', loadWallet);
  document.querySelector('#refresh-ranges').addEventListener('click', loadRanges);
  document.querySelector('#available-search')?.addEventListener('input', () => { const query = document.querySelector('#available-search').value; const countrySearch = document.querySelector('#country-search'); if (countrySearch) countrySearch.value = query; applyAvailableServiceFilters(); });
  document.querySelector('#available-sort')?.addEventListener('change', () => { applyAvailableCountrySearch(); applyCountrySearch(); });
  document.querySelectorAll('[data-service-filter]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('[data-service-filter]').forEach(item => item.classList.toggle('active', item === button));
    applyAvailableServiceFilters();
  }));
  document.querySelector('#refresh-orders')?.addEventListener('click', loadNumberOrders);
  document.querySelector('#reset-order-filter')?.addEventListener('click', () => {
     activeOrderFilter = 'all';
     document.querySelectorAll('[data-order-filter]').forEach(item => item.classList.toggle('active', item.dataset.orderFilter === 'all'));
     loadNumberOrders();
   });
   document.querySelector('#get-number-range').addEventListener('input', event => {
    const input = event.currentTarget;
    if (input.dataset.selectedRange && input.value.trim() !== input.dataset.selectedRange) {
      input.dataset.selectedRange = '';
      const preview = document.querySelector('#selected-range-preview');
      if (preview) preview.hidden = true;
    }
  });
  document.querySelector('.home-history-filters')?.addEventListener('click', event => {
    const button = event.target.closest('[data-order-filter]');
    if (!button) return;
    activeOrderFilter = button.dataset.orderFilter;
    document.querySelectorAll('[data-order-filter]').forEach(item => item.classList.toggle('active', item === button));
    loadNumberOrders();
  });
  document.querySelectorAll('#home-range-options, #get-number-range-options').forEach(rangeContainer => rangeContainer.addEventListener('click', async event => {
    const chip = event.target.closest('[data-home-range]');
    if (!chip) return;
    const exactRange = String(chip.dataset.homeRange || '').trim();
    const selectedProvider = String(chip.dataset.provider || 'zenex').toLowerCase();
    if (!exactRange) return;
    const item = allRanges.find(entry =>
      String(entry.range || '').trim() === exactRange &&
      String(entry.provider || 'zenex').toLowerCase() === selectedProvider
    );
    if (!item) {
      document.querySelector('#get-number-status').textContent = 'That range is no longer available. Refresh the list and choose another.';
      return;
    }
    document.querySelectorAll('.home-range-chip').forEach(node => node.classList.toggle('active', node === chip));
    await selectRangeForOrdering(item, getServiceLabel(getServiceKey(item)));
  }));
  document.querySelector('#service-picker').addEventListener('click', event => {
    const favourite = event.target.closest('[data-favorite]');
    if (favourite) { const label=favourite.dataset.favorite,items=getFavouriteApps(),next=items.includes(label)?items.filter(x=>x!==label):[...items,label];localStorage.setItem('mrleo-favourite-apps',JSON.stringify(next));renderServicePicker();event.stopPropagation();return; }
    const card = event.target.closest('[data-service]');
    if (card) showServiceRanges(card.dataset.service);
  });
  document.querySelector('#ranges').addEventListener('click', event => {
    const back = event.target.closest('[data-back-countries]');
    if (back) { showServiceRanges(selectedService); return; }
    const country = event.target.closest('[data-country-key]');
    if (country) { showCountryRangesForService(country.dataset.countryKey); return; }
    const button = event.target.closest('.select-number');
    if (button) {
      const item = allRanges.find(entry => String(entry.range || '') === button.dataset.range &&
        String(entry.provider || 'zenex') === String(button.dataset.provider || 'zenex') &&
        getServiceLabel(getServiceKey(entry)) === button.dataset.service);
      requestRangeDirectly(item || { range: button.dataset.range, provider: button.dataset.provider, service: button.dataset.service }, button.dataset.service, button);
    }
  });
  document.querySelector('#back-to-services')?.addEventListener('click', showAllServices);
  document.querySelector('#refresh-withdrawals').addEventListener('click', loadWithdrawals);
  document.querySelector('#refresh-admin-withdrawals').addEventListener('click', loadWithdrawals);
  document.querySelector('#refresh-announcements').addEventListener('click',loadAnnouncements);
  document.querySelector('#refresh-admin-analytics').addEventListener('click',loadAdminAnalytics);
  document.querySelector('#refresh-admin-users').addEventListener('click',loadAdminUsers);
  document.querySelector('#admin-user-search').addEventListener('input',() => { clearTimeout(adminSearchTimer); adminSearchTimer = setTimeout(loadAdminUsers, 250); });
  document.querySelector('#wallet-history-filter')?.addEventListener('change',loadWallet);
  document.querySelector('#mark-notifications-read').addEventListener('click',markAllNotificationsRead);
  document.querySelectorAll('[data-copy-value]').forEach(button=>button.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(button.dataset.copyValue);button.textContent='Copied';setTimeout(()=>button.textContent='Copy URL',1600);}catch{button.textContent='Select URL to copy';}}));
  document.querySelector('#create-developer-key').addEventListener('click',createDeveloperKey);
  document.querySelector('#publish-announcement').addEventListener('click',publishAnnouncement);
  document.querySelector('#country-search')?.addEventListener('input', applyCountrySearch);
  document.querySelector('#available-country-search')?.addEventListener('input',applyAvailableCountrySearch);
  
  if(localStorage.getItem('mrleo-theme')==='dark'){document.body.classList.add('dark-theme');}
  document.querySelector('#withdrawal-form').addEventListener('submit', submitWithdrawal);
  document.querySelector('#withdrawal-settings-form')?.addEventListener('submit', saveWithdrawalSettings);
  loadWithdrawalSettings();
  // Delegate Home quick-access clicks so the full card area remains responsive.
  document.addEventListener('click', event => {
    const quickAccess = event.target.closest('.home-quick-actions button');
    if (!quickAccess) return;
    const destinations = {
      'home-open-get-number': 'get-number',
      'home-open-numbers': 'numbers',
      'home-open-radar': 'radar'
    };
    const destination = destinations[quickAccess.id];
    if (destination) {
      event.preventDefault();
      showScreen(destination);
    }
  });
  document.querySelector('#home-view-activity')?.addEventListener('click', () => showScreen('withdrawals'));
  // Restore the most recently selected screen first. This survives hosts that
  // rewrite deep links to the site root when the browser reloads.
  // Save the visible page both during navigation and immediately before a reload.
  const getVisibleScreen = () => {
    const active = document.querySelector('[data-screen].active:not([hidden])');
    return active?.dataset.screen || localStorage.getItem('mrleo-last-screen') || 'home';
  };
  const persistVisibleScreen = () => {
    const current = getVisibleScreen();
    if (current !== 'admin' && screenRoutes[current]) {
      localStorage.setItem('mrleo-last-screen', current);
      sessionStorage.setItem('mrleo-last-screen', current);
    }
  };
  window.addEventListener('pagehide', persistVisibleScreen);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') persistVisibleScreen();
  });

  const savedScreen = sessionStorage.getItem('mrleo-last-screen')
    || localStorage.getItem('mrleo-last-screen');
  const hasSavedScreen = savedScreen && savedScreen !== 'admin' && document.querySelector(`[data-screen="${savedScreen}"]`);
  const routeScreen = screenFromPath(window.location.pathname);
  const restoredScreen = hasSavedScreen ? savedScreen : routeScreen;\n  const initialScreen = restoredScreen === 'home' ? 'store' : restoredScreen;
  showScreen(initialScreen, { updateUrl: false });
  window.history.replaceState({ mrleoScreen: initialScreen }, '', screenRoutes[initialScreen] || '/');
  // Preload available services on every fresh dashboard entry, even when the
  // user initially lands on Live Radar or another screen. This prevents the
  // Get Number catalogue from waiting for a later navigation to start loading.
  loadRanges();
  loadNotifications();
  if (notificationTimer) clearInterval(notificationTimer);
  notificationTimer = setInterval(() => { if (!document.hidden) loadNotifications(); }, 30000);

  if (user) {
    announcementUserKey = 'mrleo-announcements-seen-' + user.id;
    document.querySelector('#admin-menu-link').hidden = true;
    document.querySelector('#announcement-admin').hidden = true;
    const topbarActions = document.querySelector('#topbar-actions');
    let fullName = user.user_metadata?.full_name || '';
    let savedFullName = '';
    let countryCode = '';
    let phoneNumber = user.user_metadata?.phone_number || '';
    let username = '';

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, email, country_code, phone_number, username')
        .eq('id', user.id)
        .maybeSingle();

      savedFullName = profile?.full_name || '';
      fullName = savedFullName || fullName;
      countryCode = profile?.country_code || user.user_metadata?.country_code || '';
      phoneNumber = profile?.phone_number || phoneNumber;
      username = profile?.username || username;
      if (!localStorage.getItem('mrleo-language')) {
        const countryLanguage = { BD: 'bn', ID: 'id', IN: 'hi', PK: 'ur' };
        const detectedLanguage = countryLanguage[countryCode];
        if (detectedLanguage) localStorage.setItem('mrleo-language', detectedLanguage);
      }
    } catch {
      // Use the name stored in the authenticated user if profile lookup is unavailable.
    }

    const displayName = fullName.trim() || 'Your profile';
    const accountUsername = username ? '@' + username : 'Username not claimed';
    const initial = escapeHTML((username || displayName).charAt(0).toUpperCase() || 'U');
    topbarActions.innerHTML = `
      <button id="profile-open" class="profile-open" type="button">
        <span class="profile-avatar">${initial}</span>
        <span class="profile-top-details"><strong>${escapeHTML(accountUsername)}</strong><small>MRLEO DIGITAL account</small></span>
      </button>
      <button id="topbar-signout" class="topbar-signout" type="button">Log out</button>
    `;

    document.querySelector('#profile-open').addEventListener('click', () => showScreen('profile'));
    document.querySelector('#topbar-signout').addEventListener('click', signOutUser);
    document.querySelector('#profile-details').innerHTML = `
      <section class="profile-identity-card">
        <div class="profile-identity-avatar">${initial}</div>
        <div class="profile-identity-copy">
          <span class="profile-member-label"><i></i> MEMBER ACCOUNT</span>
          <h3 id="profile-name-display">${escapeHTML(displayName)}</h3>
          <p>${username ? '@' + escapeHTML(username) : 'Username not claimed yet'}</p>
        </div>
        <span class="profile-account-badge">ACTIVE</span>
      </section>
      <section class="profile-section">
        <div class="profile-section-heading"><span class="profile-section-icon">▤</span><div><strong>Personal information</strong><small>Your registered account details</small></div></div>
        <div class="profile-info-grid">
          <div class="profile-detail-row"><small>FULL NAME</small><strong>${escapeHTML(displayName)}</strong></div>
          <div class="profile-detail-row"><small>USERNAME</small><strong>${username ? '@' + escapeHTML(username) : 'Not claimed'}</strong><small>${username ? 'Permanent username · cannot be changed' : 'Claim a unique username below'}</small></div>
          <div class="profile-detail-row"><small>EMAIL ADDRESS</small><strong>${escapeHTML(user.email || '')}</strong></div>
          <div class="profile-detail-row"><small>PHONE NUMBER</small><strong>${escapeHTML(phoneNumber || 'Not added')}</strong></div>
          <div class="profile-detail-row"><small>ACCOUNT STATUS</small><strong><span class="profile-verified-dot"></span> ${user.email_confirmed_at ? "Email verified" : "Email not verified"}</strong></div>
        </div>
      </section>
      <section class="profile-section profile-edit-section">
        <div class="profile-section-heading"><span class="profile-section-icon">✎</span><div><strong>Profile settings</strong><small>Manage your public profile and preferences</small></div></div>
        ${username ? '' : `<div class="profile-customize" id="username-claim-box"><label for="profile-username-claim">Claim your username</label><input id="profile-username-claim" type="text" minlength="3" maxlength="20" pattern="[A-Za-z0-9_]{3,20}" autocapitalize="none" autocomplete="username" placeholder="e.g. mrleo123"><small>3–20 characters. Letters, numbers and underscores only. Once claimed, it cannot be changed.</small><button id="claim-profile-username" class="primary-action" type="button">Claim username</button><small id="username-claim-status"></small></div>`}
        ${savedFullName ? `<div class="profile-customize"><label>Display name</label><strong>${escapeHTML(savedFullName)}</strong><small>This display name is permanent and cannot be changed.</small></div>` : `<div class="profile-customize" id="profile-name-claim-box"><label for="profile-name-edit">Choose your display name</label><input id="profile-name-edit" maxlength="80" minlength="2" value="${escapeHTML(displayName === "Your profile" ? "" : displayName)}"><button id="save-profile-name" class="primary-action" type="button">Save display name</button><small id="profile-name-status">You can save your display name once. It cannot be edited later.</small></div>`}
        <div class="profile-customize"><label for="profile-language">App language</label><select id="profile-language"><option value="en">English</option><option value="pidgin">Nigerian Pidgin</option><option value="bn">বাংলা (Bangla)</option><option value="id">Bahasa Indonesia</option><option value="hi">हिन्दी (Hindi)</option><option value="ur">اردو (Urdu)</option></select><small id="language-status">Language preference is saved on this device.</small></div>
        ${countryCode ? `<div class="profile-country"><label>Country</label><strong>${escapeHTML(({NG:"Nigeria",US:"United States",GB:"United Kingdom",GH:"Ghana",ZA:"South Africa",BD:"Bangladesh",ID:"Indonesia",IN:"India",PK:"Pakistan",XX:"Other"})[countryCode] || countryCode)}</strong><small>This country selection is permanent and cannot be changed.</small></div>` : `<div class="profile-country"><label for="profile-country">Choose your country</label><select id="profile-country"><option value="">Select country</option><option value="NG">Nigeria</option><option value="US">United States</option><option value="GB">United Kingdom</option><option value="GH">Ghana</option><option value="ZA">South Africa</option><option value="BD">Bangladesh</option><option value="ID">Indonesia</option><option value="IN">India</option><option value="PK">Pakistan</option><option value="OTHER">Other</option></select><button id="save-country" class="primary-action" type="button">Save country</button><small id="country-save-message">You can save your country once. It cannot be changed later.</small></div>`}
      </section>
    `;

    const languageSelect=document.querySelector('#profile-language');languageSelect.value=localStorage.getItem('mrleo-language')||'en';languageSelect.addEventListener('change',()=>{localStorage.setItem('mrleo-language',languageSelect.value);applyLanguage();});applyLanguage();
    if (!savedFullName) { document.querySelector('#save-profile-name').addEventListener('click',async()=>{const input=document.querySelector('#profile-name-edit'),button=document.querySelector('#save-profile-name'),msg=document.querySelector('#profile-name-status'),value=input.value.trim();if(value.length<2){msg.textContent='Name must be at least 2 characters.';return;}button.disabled=true;button.textContent='Saving...';const {data,error}=await supabase.from('profiles').update({full_name:value}).eq('id',user.id).select('full_name').maybeSingle();if(error||!data?.full_name){msg.textContent=error?.code==='23514'?'Display name is already permanent.':'Unable to save name. Refresh your profile and try again.';button.disabled=false;button.textContent='Save display name';return;}savedFullName=data.full_name;document.querySelector('#profile-name-display').textContent=savedFullName;document.querySelector('.profile-top-details strong').textContent=savedFullName;document.querySelector('.profile-avatar').textContent=savedFullName.charAt(0).toUpperCase();document.querySelector('#profile-name-claim-box').outerHTML='<div class="profile-customize"><label>Display name</label><strong>'+escapeHTML(savedFullName)+'</strong><small>This display name is permanent and cannot be changed.</small></div>';});}
    if (!username) {
      document.querySelector('#claim-profile-username').addEventListener('click', async () => {
        const input = document.querySelector('#profile-username-claim');
        const button = document.querySelector('#claim-profile-username');
        const msg = document.querySelector('#username-claim-status');
        const value = input.value.trim().toLowerCase();
        if (!/^[a-z0-9_]{3,20}$/.test(value)) {
          msg.textContent = 'Use 3–20 letters, numbers or underscores.';
          return;
        }
        button.disabled = true;
        button.textContent = 'Claiming...';
        const { data, error } = await supabase
          .from('profiles')
          .update({ username: value })
          .eq('id', user.id)
          .is('username', null)
          .select('username')
          .maybeSingle();
        if (error) {
          msg.textContent = error.code === '23505'
            ? 'That username is already taken. Try another one.'
            : (error.message?.includes('cannot be changed') ? error.message : 'Unable to claim username. Please try again.');
          button.disabled = false;
          button.textContent = 'Claim username';
          return;
        }
        if (!data?.username) {
          msg.textContent = 'Username was not saved. Refresh your profile and try again.';
          button.disabled = false;
          button.textContent = 'Claim username';
          return;
        }
        username = data.username;
        document.querySelector('#username-claim-box').outerHTML = '<div class="profile-detail-row"><small>USERNAME</small><strong>@' + escapeHTML(username) + '</strong><small>This username is permanent and cannot be changed.</small></div>';
      });
    }
    if (!countryCode) { document.querySelector('#save-country').addEventListener('click', async () => {
      const selected = document.querySelector('#profile-country').value;
      const button = document.querySelector('#save-country');
      const msg = document.querySelector('#country-save-message');
      if (!selected) { msg.textContent = 'Please select your country.'; return; }
      const code = selected === 'OTHER' ? 'XX' : selected;
      button.disabled = true; button.textContent = 'Saving...';
      const { data, error } = await supabase.from('profiles').update({ country_code: code }).eq('id', user.id).select('country_code').maybeSingle();
      if (error || !data?.country_code) { msg.textContent = error?.code === '23514' ? 'Country is already permanent.' : 'Unable to save country. Refresh and try again.'; button.disabled = false; button.textContent = 'Save country'; return; }
      countryCode = data.country_code;
      const countryName = ({NG:'Nigeria',US:'United States',GB:'United Kingdom',GH:'Ghana',ZA:'South Africa',BD:'Bangladesh',ID:'Indonesia',IN:'India',PK:'Pakistan',XX:'Other'})[countryCode] || countryCode;
      document.querySelector('.profile-country').outerHTML = '<div class="profile-country"><label>Country</label><strong>'+escapeHTML(countryName)+'</strong><small>This country selection is permanent and cannot be changed.</small></div>';
    }); }
    await loadAdminDashboard();
    await refreshAnnouncementDot();
    if (announcementTimer) clearInterval(announcementTimer);
    announcementTimer = setInterval(refreshAnnouncementDot, 30000);
  } else if (isTelegramWebApp) {
    try {
      const { error } = await supabase.functions.invoke('smshub-api', {
        body: { action: 'registerTelegramUser', init_data: tg.initData }
      });
      if (error) console.warn('Telegram registration could not be completed.');
    } catch {
      console.warn('Telegram registration could not be completed.');
    }
    const telegramUser = tg?.initDataUnsafe?.user || {};
    const fullName = [telegramUser.first_name, telegramUser.last_name].filter(Boolean).join(' ').trim() || 'Telegram user';
    const username = telegramUser.username ? '@' + telegramUser.username : 'Not provided';
    const telegramId = telegramUser.id ? String(telegramUser.id) : 'Unavailable';
    const details = document.querySelector('#profile-details');
    if (details) {
      details.innerHTML = `
        <div class="profile-detail-row"><small>FULL NAME</small><strong>${escapeHTML(fullName)}</strong></div>
        <div class="profile-detail-row"><small>TELEGRAM USERNAME</small><strong>${escapeHTML(username)}</strong></div>
        <div class="profile-detail-row"><small>TELEGRAM ID</small><strong>${escapeHTML(telegramId)}</strong></div>
        <div class="profile-detail-row"><small>ACCOUNT TYPE</small><strong>Telegram Mini App</strong></div>
        <div class="profile-detail-row"><small>ACCOUNT STATUS</small><strong>Connected through Telegram</strong></div>
        <p class="settings-intro">Your identity details are supplied securely by Telegram.</p>
      `;
    }
    const status = document.querySelector('.status');
    if (status) {
      status.innerHTML = `<span></span> Connected as ${escapeHTML(fullName)}`;
    }
  }

  // The current page was already restored during dashboard initialization.

  // Load data only when its screen is opened, instead of hitting every service at startup.
  setInterval(updateOrderCountdowns, 1000);
}

if (isTelegramWebApp) {
  initializeDashboard();
} else {
  startWebAuth({
    onAuthenticated(user, notice = {}) {
      document.querySelector('#app').innerHTML = dashboardMarkup;
      initializeDashboard(user);
      if(user?.id){supabase.auth.getSession().then(({data})=>{const sid=decodeSessionId(data.session?.access_token||''),marker='mrleo-signin-recorded-'+sid;if(sid&&!sessionStorage.getItem(marker)){sessionStorage.setItem(marker,'1');logSecurityEvent('sign_in',{session_id:sid});}});}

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
\n
// MRLEO DIGITAL store controls use delegation because the dashboard is rendered after login.
document.addEventListener('click',async event=>{
  const refresh=event.target.closest('#store-refresh');
  if(refresh){loadStorefront();return;}
  const add=event.target.closest('#admin-store-add');
  if(add){openAdminStoreProduct();return;}
  const out=event.target.closest('#admin-store-out');
  if(out){
    if(!selectedAdminProduct)return;
    if(!confirm('Mark this product out of stock? The listing will stay visible.'))return;
    try{await storeRequest('setStockState',{product_id:selectedAdminProduct,stock_state:'out_of_stock'});await loadAdminStock(selectedAdminProduct);alert('Product marked out of stock.');}catch(e){alert(e.message);}
  }
});
document.addEventListener('submit',async event=>{
  if(event.target.matches('#admin-store-product-form')){
    event.preventDefault();const form=event.target;const button=form.querySelector('[type="submit"]');button.disabled=true;
    const data=new FormData(form);
    try{await storeRequest('saveProduct',{id:selectedAdminProduct||undefined,name:data.get('name'),category_id:data.get('category_id'),description:data.get('description'),price_ngn:Number(data.get('price_ngn')),image_url:data.get('image_url'),fulfillment_type:data.get('fulfillment_type'),active:form.querySelector('[name="active"]').checked});alert('Product saved.');await loadAdminStoreProducts();}
    catch(error){alert(error.message||'Unable to save product.');}finally{button.disabled=false;}
  }
  if(event.target.matches('#admin-store-stock-form')){
    event.preventDefault();const productId=selectedAdminProduct;if(!productId)return;
    const input=event.target.querySelector('[name="units"]');
    const units=input.value.split(/\r?\n/).map(v=>v.trim()).filter(Boolean);
    if(!units.length){alert('Enter one unique stock label per line.');return;}
    try{const result=await storeRequest('addStock',{product_id:productId,units});alert(result.added+' stock unit(s) added.');input.value='';await loadAdminStock(productId);await loadAdminStoreProducts();}
    catch(error){alert(error.message||'Unable to add stock.');}
  }
});
