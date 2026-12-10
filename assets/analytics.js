// Website analytics for bitratepro.com: PostHog (EU cloud) in cookieless mode.
// Nothing is stored in the browser: no cookies, no local or session storage. Visitors who send
// "Do Not Track" are not counted. What is collected is described at https://bitratepro.com/privacy.
// Events, besides PostHog's own $pageview, $pageleave, $autocapture and $web_vitals:
//   site_store_click     {store, placement}        a click on an App Store or Google Play link
//   site_section_viewed  {section, position}       a home page section reached the middle of the screen (once per page view)
//   site_faq_opened      {question}                a question in "Questions before you download" was opened
//   site_outbound_click  {target, placement}       a click on the email, Instagram or YouTube link
//   site_calc_changed    {field, codec, resolution, fps, minutes, buffer, media_gb, storage_gb, media_units}
//                                                  a setting of the web calculator was changed; the properties are the setup after it
//   site_calc_link_copied                          "Copy a link to this setup" was pressed in the web calculator
// "placement" is the section's id on the home page, and elsewhere the page's kind (calculator, answer, answers).
// The store-link pages (/ig, /yt, /get) also send site_store_redirect from go.js.
(function () {
  // Only the real site is measured, so local previews and copies of the files send nothing.
  if (location.hostname !== 'bitratepro.com') return;

  // PostHog's loader, unchanged: it queues calls until the library arrives from eu-assets.i.posthog.com.
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog && window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}p||((p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",p.onerror=function(){p=null},(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r));var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);

  // The project token is public by design: it can only send events. Same project as the app.
  posthog.init('phc_CYvmP9LmKJaE8rjqkqNur5y9jG7hP5Rndgzvd9L6fN4w', {
    api_host: 'https://eu.i.posthog.com',
    defaults: '2026-08-30',
    cookieless_mode: 'always',
    respect_dnt: true,
    disable_session_recording: true,
    disable_surveys: true,
    capture_performance: { web_vitals: true }
  });

  var send = function (name, properties) {
    try { posthog.capture(name, properties, { send_instantly: true, transport: 'sendBeacon' }); } catch (error) { /* analytics must never break the page */ }
  };
  // Where on the page something happened: the section's id on the home page, the page's kind elsewhere.
  var placement = function (element) {
    var section = element.closest('[data-8b-section]');
    if (section) return section.id;
    var marked = element.closest('[data-placement]');
    if (marked) return marked.getAttribute('data-placement');
    return document.body.classList.contains('get') ? 'store_link_page' : 'page';
  };

  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('a[href]');
    if (!link) return;
    var href = link.getAttribute('href');
    if (href.indexOf('apps.apple.com') !== -1) send('site_store_click', { store: 'app_store', placement: placement(link) });
    else if (href.indexOf('play.google.com') !== -1) send('site_store_click', { store: 'google_play', placement: placement(link) });
    else if (href.indexOf('mailto:') === 0) send('site_outbound_click', { target: 'email', placement: placement(link) });
    else if (href.indexOf('instagram.com') !== -1) send('site_outbound_click', { target: 'instagram', placement: placement(link) });
    else if (href.indexOf('youtube.com') !== -1) send('site_outbound_click', { target: 'youtube', placement: placement(link) });
  }, true);

  // "toggle" does not bubble, so it is caught on the way down.
  document.addEventListener('toggle', function (event) {
    var item = event.target;
    if (!item.open || !item.classList || !item.classList.contains('faq__item')) return;
    var summary = item.querySelector('summary');
    send('site_faq_opened', { question: summary ? summary.textContent.trim() : '' });
  }, true);

  // The web calculator (assets/calculator.js) reports each finished change and each copied link.
  document.addEventListener('bitratepro:calc', function (event) { send('site_calc_changed', event.detail); });
  document.addEventListener('bitratepro:calc-link', function () { send('site_calc_link_copied', {}); });

  // A section counts as viewed when it crosses the middle of the screen.
  var sections = [].slice.call(document.querySelectorAll('main [data-8b-section], footer[data-8b-section]'));
  if (sections.length && 'IntersectionObserver' in window) {
    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        watcher.unobserve(entry.target);
        send('site_section_viewed', { section: entry.target.id, position: sections.indexOf(entry.target) + 1 });
      });
    }, { rootMargin: '-50% 0px -50% 0px' });
    sections.forEach(function (section) { watcher.observe(section); });
  }
})();
