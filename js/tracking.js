/* Sinay Real Estate: cookie notice, Meta Pixel and Google tag.
   Loaded on every page with <script src="/js/tracking.js" defer></script>. */
/* ---------------------------------------------------------------
   Ad tracking. Paste Nick's IDs here; leave blank to switch off.
   Meta Pixel ID:  Events Manager > Data sources > your pixel (a number)
   Google tag ID:  Google Ads or Analytics > Google tag (starts with G- or AW-)
   Google Ads conversion label (optional): Goals > Conversions > the lead
   conversion's "send_to" value, e.g. AW-123456789/AbCdEf
   Nothing loads until a visitor accepts the cookie notice.
   --------------------------------------------------------------- */
window.SINAY_TRACKING = {
  metaPixelId: "",
  googleTagId: "",
  googleAdsLeadSendTo: ""
};
(function () {
  var KEY = "sinay-consent", T = window.SINAY_TRACKING, loaded = false, queue = [];
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function load() {
    if (loaded) return; loaded = true;
    if (T.metaPixelId) {
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
      n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
      document,'script','https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', T.metaPixelId); fbq('track', 'PageView');
    }
    if (T.googleTagId) {
      var g = document.createElement('script'); g.async = true;
      g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(T.googleTagId);
      document.head.appendChild(g);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { dataLayer.push(arguments); };
      gtag('js', new Date()); gtag('config', T.googleTagId);
    }
    queue.splice(0).forEach(function (a) { send(a[0], a[1]); });
  }
  // Meta standard events: Lead, Subscribe, ViewContent, Contact.
  var GOOGLE = { Lead: 'generate_lead', Subscribe: 'sign_up', ViewContent: 'view_item', Contact: 'contact' };
  function send(name, params) {
    params = params || {};
    if (window.fbq) fbq('track', name, params);
    if (window.gtag) {
      gtag('event', GOOGLE[name] || name, params);
      if (name === 'Lead' && T.googleAdsLeadSendTo) gtag('event', 'conversion', { send_to: T.googleAdsLeadSendTo });
    }
  }
  window.sinayTrack = function (name, params) {
    if (get() !== 'yes') return;
    if (!loaded) { queue.push([name, params]); load(); } else send(name, params);
  };
  window.sinayConsent = {
    get: get,
    accept: function () { set('yes'); load(); },
    decline: function () { var was = get() === 'yes'; set('no'); if (was) location.reload(); }
  };
  if (get() === 'yes') load();
})();

(function(){
  var css=".sinay-ck{position:fixed;left:var(--pad,20px);bottom:calc(var(--pad,20px) + env(safe-area-inset-bottom));z-index:2147483000;max-width:380px;\n  background:var(--ink,#0A0A0A);color:var(--paper,#F7F7F4);padding:18px 20px;border-radius:14px;font:400 14px/1.45 'Inter',system-ui,sans-serif;\n  box-shadow:0 12px 40px rgba(0,0,0,.25)}\n.sinay-ck[hidden]{display:none}\n.sinay-ck p{margin:0 0 14px}\n.sinay-ck a{color:inherit;text-decoration:underline;text-underline-offset:2px}\n.sinay-ck-b{display:flex;gap:8px;justify-content:flex-end}\n.sinay-ck button{font:500 13px/1 'Inter',system-ui,sans-serif;padding:11px 18px;border-radius:999px;cursor:pointer;border:1px solid rgba(247,247,244,.35);background:transparent;color:inherit}\n.sinay-ck .sinay-ck-yes{background:var(--paper,#F7F7F4);color:var(--ink,#0A0A0A);border-color:var(--paper,#F7F7F4)}\n.sinay-ck button:focus-visible{outline:2px solid var(--orange,#FF5B14);outline-offset:2px}\n@media (max-width:640px){.sinay-ck{left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));max-width:none}}\n";
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var w=document.createElement('div');w.innerHTML='<div class="sinay-ck" role="dialog" aria-live="polite" aria-label="Cookie notice" hidden>\n  <p>This site uses cookies to measure visits and show relevant ads. <a href="/privacy">Privacy policy</a></p>\n  <div class="sinay-ck-b"><button type="button" class="sinay-ck-no">Decline</button><button type="button" class="sinay-ck-yes">Accept</button></div>\n</div>';
  document.body.appendChild(w.firstChild);
})();
(function () {
  var ck = document.querySelector('.sinay-ck'), C = window.sinayConsent, T = window.SINAY_TRACKING || {};
  if (!ck || !C) return;
  var on = T.metaPixelId || T.googleTagId;
  function show(v) { ck.hidden = !v; }
  if (on && !C.get()) show(true);
  ck.querySelector('.sinay-ck-yes').addEventListener('click', function () { C.accept(); show(false); });
  ck.querySelector('.sinay-ck-no').addEventListener('click', function () { C.decline(); show(false); });
  document.querySelectorAll('[data-cookie-settings]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); show(true); });
  });
  // Ad events: opening a home or an experience, and tapping call / text / email.
  var seen = {};
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || !window.sinayTrack) return;
    var h = a.getAttribute('href');
    if (/^#(home-|xray$|lakes$|library$)/.test(h)) {
      if (seen[h]) return; seen[h] = 1;
      var label = (a.getAttribute('aria-label') || a.textContent || h).trim().slice(0, 120);
      window.sinayTrack('ViewContent', { content_name: label, content_category: h.indexOf('#home-') === 0 ? 'home' : 'experience' });
    } else if (/^(tel|sms|mailto):/.test(h)) {
      window.sinayTrack('Contact', { method: h.split(':')[0] });
    }
  }, true);
})();
