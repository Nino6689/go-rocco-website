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
// The campaign is "web-direct", or "web-<utm_source>[-<utm_campaign>]" when the
// visitor arrived with UTM parameters. Nothing is stored on the device.
(function () {
  // App Store Connect provider token (App Analytics > Campaigns > Generate Campaign Link).
  var PROVIDER_TOKEN = '';

  var APP_STORE = 'https://apps.apple.com/gb/app/go-rocco/id6753819069';
  var PLAY_STORE = 'https://play.google.com/store/apps/details?id=com.gorocco.v6';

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

  function rewrite() {
    // The full path with the app's id: "go-rocco" alone also matches the Go Rocco Business app's links.
    document.querySelectorAll('a[href*="apps.apple.com/gb/app/go-rocco/id6753819069"]').forEach(function (link) {
      link.href = appStoreUrl;
    });
    document.querySelectorAll('a[href*="play.google.com/store/apps/details?id=com.gorocco.v6"]').forEach(function (link) {
      link.href = playUrl;
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', rewrite);
  else rewrite();
})();
