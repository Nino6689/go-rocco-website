// Go Rocco - store link attribution.
//
// Rewrites every App Store and Google Play link on the page so the stores can
// tell which channel sent the download:
//
//  - App Store: an App Store Connect campaign link, ?pt=<provider token>&ct=<campaign>&mt=8.
//    Apple counts impressions, downloads and sessions per campaign in App Store
//    Connect > App Analytics > Acquisition > Campaigns. Without pt= Apple ignores ct=.
//    These are totals only: no app can read ct= for a single install.
//  - Google Play: &referrer=utm_source=web&utm_medium=...&utm_campaign=<campaign>.
//    The app reads this once on first launch (Play Install Referrer) and sends
//    it with sign-up.
//
//  - Go Rocco Business sign-up (provider.go-rocco.com/signup): the visitor's own
//    UTM tags are handed on, and the sign-up form sends them with the new account.
//    The Founding Walkers email gets them as a "Ref:" line. Links between our own
//    pages carry them too, so reading Pricing first doesn't lose the advert.
//  - A visitor from a Go Rocco Business advert (utm_campaign starting biz-, business-,
//    walkers- or providers-) is never sent to the owners' app: "Download" and the
//    owners' store badges take them to the Business apps on the providers page instead.
//
// The campaign is "web-direct", or "web-<utm_source>[-<utm_campaign>]" when the
// visitor arrived with UTM parameters. Nothing is stored on the device.
(function () {
  // App Store Connect provider token (App Analytics > Campaigns > Generate Campaign Link).
  var PROVIDER_TOKEN = '';

  var APP_STORE = 'https://apps.apple.com/gb/app/go-rocco/id6753819069';
  var PLAY_STORE = 'https://play.google.com/store/apps/details?id=com.gorocco.v6';

  var BUSINESS_PLAY_ID = 'com.gorocco.business';
  var BUSINESS_SIGNUP = 'https://provider.go-rocco.com/signup';
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];

  var params = new URLSearchParams(window.location.search);
  var clean = function (v) {
    return (v || '').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  };
  var source = clean(params.get('utm_source'));
  var campaign = clean(params.get('utm_campaign'));
  var medium = clean(params.get('utm_medium')) || 'website';

  var ct = 'web-direct';
  if (source) ct = 'web-' + source + (campaign ? '-' + campaign : '');
  ct = ct.substring(0, 40); // App Store Connect campaign tokens are at most 40 characters

  var appStoreUrl = APP_STORE + '?' + (PROVIDER_TOKEN ? 'pt=' + PROVIDER_TOKEN + '&' : '') + 'ct=' + encodeURIComponent(ct) + '&mt=8';
  var referrer = 'utm_source=web&utm_medium=' + medium + '&utm_campaign=' + ct;
  var playUrl = PLAY_STORE + '&referrer=' + encodeURIComponent(referrer);

  // The visitor's own tags, tidied. Empty unless they came from a tagged link.
  var tags = {};
  if (source) {
    UTM_KEYS.forEach(function (key) {
      var value = clean(params.get(key)).substring(0, 100);
      if (value) tags[key] = value;
    });
  }

  function withTags(href) {
    var url = new URL(href, window.location.href);
    Object.keys(tags).forEach(function (key) {
      url.searchParams.set(key, tags[key]);
    });
    return url.href;
  }

  // Adverts for Go Rocco Business name their campaign biz-..., business-..., walkers-... or providers-...
  var forBusiness = /^(biz|business|walkers?|providers?)(-|$)/.test(campaign);
  var OWNERS_APP_LINKS = 'a[href$="#download"], a[href*="id6753819069"], a[href*="id=com.gorocco.v6"]';

  function keepOnBusiness() {
    var onProviders = /\/providers(\.html)?$/.test(window.location.pathname);
    var start = onProviders ? '#start' : withTags(new URL('/providers.html#start', window.location.href).href);
    document.querySelectorAll(OWNERS_APP_LINKS).forEach(function (link) {
      link.href = start;
      link.removeAttribute('target');
    });
  }

  function carryTags() {
    document.querySelectorAll('a[href^="' + BUSINESS_SIGNUP + '"]').forEach(function (link) {
      link.href = withTags(link.href);
    });
    document.querySelectorAll('a[href^="mailto:"][href*="Founding%20Walker"][href*="body="]').forEach(function (link) {
      link.href += '%0A%0ARef%3A%20' + encodeURIComponent(ct.replace(/^web-/, ''));
    });
    document.querySelectorAll('a[href]').forEach(function (link) {
      // Our own other pages only: a link within this page must stay a scroll, not a reload.
      if (link.origin !== window.location.origin || link.pathname === window.location.pathname) return;
      if (/(\/|\.html)$/.test(link.pathname)) link.href = withTags(link.href);
    });
  }

  function rewrite() {
    // The full path with the app's id: "go-rocco" alone also matches the Go Rocco Business app's links.
    document.querySelectorAll('a[href*="apps.apple.com/gb/app/go-rocco/id6753819069"]').forEach(function (link) {
      link.href = appStoreUrl;
    });
    document.querySelectorAll('a[href*="play.google.com/store/apps/details?id=com.gorocco.v6"]').forEach(function (link) {
      link.href = playUrl;
    });
    document.querySelectorAll('a[href*="play.google.com/store/apps/details?id=' + BUSINESS_PLAY_ID + '"]').forEach(function (link) {
      link.href = 'https://play.google.com/store/apps/details?id=' + BUSINESS_PLAY_ID + '&referrer=' + encodeURIComponent(referrer);
    });
    if (source) carryTags();
    if (source && forBusiness) keepOnBusiness();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', rewrite);
  else rewrite();
})();
