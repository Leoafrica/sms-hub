const $ = (s) => document.querySelector(s);
const drawer = $('#drawer'), backdrop = $('#backdrop');
function openDrawer(title, content) {
  $('#drawerTitle').textContent = title;
  $('#drawerContent').innerHTML = content;
  drawer.classList.add('open'); backdrop.classList.add('open'); drawer.setAttribute('aria-hidden','false');
}
function closeDrawer() {
  drawer.classList.remove('open'); backdrop.classList.remove('open'); drawer.setAttribute('aria-hidden','true');
}
$('#cartBtn').addEventListener('click', () => openDrawer('Your bag', '<div class="bag-empty">Your bag is empty for now.<p class="drawer-note">Our first collection is being prepared. Products will appear here when the store opens.</p><a class="drawer-link" href="#catalog" id="browseLink">Explore the store →</a></div>'));
$('#accountBtn').addEventListener('click', () => openDrawer('Customer account', '<div class="bag-empty"><strong>Welcome to MRLEO STORE</strong><p class="drawer-note">Customer registration and secure sign-in will be enabled when the account service is connected.</p><span class="coming-pill"><span></span> ACCOUNT SETUP IN PROGRESS</span></div>'));
$('#closeDrawer').addEventListener('click', closeDrawer);
backdrop.addEventListener('click', closeDrawer);
$('#menuBtn').addEventListener('click', () => openDrawer('Explore MRLEO STORE', '<nav style="display:grid;gap:18px;padding:10px 4px"><a class="drawer-link" href="#home">Home</a><a class="drawer-link" href="#categories">Categories</a><a class="drawer-link" href="#catalog">Shop</a><a class="drawer-link" href="#about">About</a></nav>'));
$('#drawerContent').addEventListener('click', e => { if(e.target.closest('a')) closeDrawer(); });
$('#searchInput').addEventListener('input', e => {
  const query = e.target.value.trim();
  const panel = $('.catalog-panel');
  if (query) {
    panel.querySelector('h3').textContent = 'No products found yet';
    panel.querySelector('p').textContent = 'The MRLEO STORE collection is still being prepared. Try searching again when products are available.';
  } else {
    panel.querySelector('h3').textContent = 'Your next favourite is on its way.';
    panel.querySelector('p').textContent = 'We’re preparing the first collection for MRLEO STORE. Check back soon for products and services.';
  }
});
$('#year').textContent = new Date().getFullYear();
