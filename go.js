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
  var ua = navigator.userAgent || '';
  var appleTouch = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (appleTouch) location.replace(ios);
  else if (/Android/.test(ua)) location.replace(android);
})();
