// Smart store link: sends an iPhone or iPad to the App Store, an Android
// phone to Google Play, and leaves both buttons on screen for everyone else.
// The source ("instagram", "youtube", ...) comes from the page that loads
// this script (data-src) or from ?src=, and travels on as the campaign tag.
(function () {
  var script = document.currentScript;
  var asked = (script && script.getAttribute('data-src')) || new URLSearchParams(location.search).get('src') || 'web';
  var src = asked.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 20) || 'web';
  var ios = 'https://apps.apple.com/app/apple-store/id6758623377?pt=126949354&ct=' + src + '&mt=8';
  var android = 'https://play.google.com/store/apps/details?id=com.taraskochubey.bitratepro&referrer=' +
    encodeURIComponent('utm_source=' + src + '&utm_medium=profile&utm_campaign=mk04-shorts');
  document.getElementById('ios').href = ios;
  document.getElementById('android').href = android;

  // One anonymous event per redirect, sent straight to PostHog (EU) because the page is left before
  // any library could load. A fresh random id each time, no person profile, nothing stored in the
  // browser; "Do Not Track" is respected. See https://bitratepro.com/privacy.
  var redirected = function (store) {
    try {
      if (location.hostname !== 'bitratepro.com' || navigator.doNotTrack === '1' || !navigator.sendBeacon) return;
      var id = window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'redirect-' + Date.now() + '-' + Math.random().toString(36).slice(2);
      navigator.sendBeacon('https://eu.i.posthog.com/i/v0/e/', new Blob([JSON.stringify({
        api_key: 'phc_CYvmP9LmKJaE8rjqkqNur5y9jG7hP5Rndgzvd9L6fN4w',
        event: 'site_store_redirect',
        distinct_id: id,
        properties: {
          store: store,
          src: src,
          $process_person_profile: false,
          $current_url: location.href,
          $host: location.host,
          $pathname: location.pathname,
          $referrer: document.referrer || '$direct',
          $referring_domain: document.referrer ? new URL(document.referrer).hostname : '$direct',
          $lib: 'bitratepro-go'
        }
      })], { type: 'text/plain' }));
    } catch (error) { /* the redirect matters more than the count */ }
  };

  var ua = navigator.userAgent || '';
  var appleTouch = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (appleTouch) { redirected('app_store'); location.replace(ios); }
  else if (/Android/.test(ua)) { redirected('google_play'); location.replace(android); }
  else {
    // Everyone else stays on the page, so the regular site analytics can load.
    var analytics = document.createElement('script');
    analytics.src = new URL('assets/analytics.js', script ? script.src : location.href).href;
    analytics.defer = true;
    document.head.appendChild(analytics);
  }
})();
