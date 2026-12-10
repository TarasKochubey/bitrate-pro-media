// The web calculator on /calculator/. The option lists and data rates come from the page's data block
// (written by make_pages.py from the app's code); the formulas are in storage-math.js.
// A setup can be passed in the address: ?codec=h264&res=4k&fps=60&min=50&buffer=20&media=64
// Nothing is stored in the browser. Each finished change is announced as a "bitratepro:calc" event on
// the document, which analytics.js turns into site_calc_changed.
(function () {
  var block = document.getElementById('calc-data');
  var math = window.BitrateMath;
  if (!block || !math) return;
  var data = JSON.parse(block.textContent);
  var byId = function (id) { return document.getElementById(id); };
  var find = function (list, slug) {
    for (var i = 0; i < list.length; i++) if (list[i].slug === slug) return list[i];
    return null;
  };
  var whole = function (text) { return /^\d{1,4}$/.test(text || '') ? parseInt(text, 10) : NaN; };
  var clampMinutes = function (n) { return Math.min(data.maxMinutes, Math.max(data.minMinutes, Math.round(n))); };

  var state = {
    codec: data.defaults.codec,
    res: data.defaults.res,
    fps: data.defaults.fps,
    minutes: data.defaults.minutes,
    buffer: data.defaults.buffer,
    media: data.defaults.media
  };

  // Only values the calculator offers are accepted from the address; anything else keeps the default.
  var params = new URLSearchParams(location.search);
  if (find(data.codecs, params.get('codec'))) state.codec = params.get('codec');
  if (find(data.resolutions, params.get('res'))) state.res = params.get('res');
  if (data.fps.indexOf(whole(params.get('fps'))) !== -1) state.fps = whole(params.get('fps'));
  if (!isNaN(whole(params.get('min')))) state.minutes = clampMinutes(whole(params.get('min')));
  if (data.buffers.indexOf(whole(params.get('buffer'))) !== -1) state.buffer = whole(params.get('buffer'));
  if (data.media.indexOf(whole(params.get('media'))) !== -1) state.media = whole(params.get('media'));

  var range = byId('calc-range');
  var minutesField = byId('calc-minutes');
  var copy = byId('calc-copy');

  var rates = function () { return find(data.codecs, state.codec).mbps; };
  var names = data.resolutions.map(function (r) { return r.name; });

  // A codec that does not exist at the chosen resolution moves to the nearest one that does.
  var fixResolution = function () {
    var wanted = find(data.resolutions, state.res).name;
    var name = math.nearestSupportedResolution(rates(), names, wanted);
    for (var i = 0; i < data.resolutions.length; i++) if (data.resolutions[i].name === name) state.res = data.resolutions[i].slug;
  };

  var query = function () {
    return 'codec=' + state.codec + '&res=' + state.res + '&fps=' + state.fps + '&min=' + state.minutes +
      '&buffer=' + state.buffer + '&media=' + state.media;
  };

  var trim = function (n, places) { return String(parseFloat(n.toFixed(places))); };

  var result = function () {
    var resolution = find(data.resolutions, state.res);
    return math.answer(rates()[resolution.name], state.fps, state.minutes, state.buffer, state.media);
  };

  var render = function () {
    fixResolution();
    var codec = find(data.codecs, state.codec);
    var resolution = find(data.resolutions, state.res);
    var answer = result();

    [['codec', state.codec], ['res', state.res], ['fps', state.fps], ['buffer', state.buffer], ['media', state.media]].forEach(function (pair) {
      var inputs = document.querySelectorAll('input[name="' + pair[0] + '"]');
      for (var i = 0; i < inputs.length; i++) {
        inputs[i].checked = inputs[i].value === String(pair[1]);
        if (pair[0] === 'res') inputs[i].disabled = !(rates()[find(data.resolutions, inputs[i].value).name] > 0);
      }
    });
    range.value = state.minutes;
    if (document.activeElement !== minutesField) minutesField.value = state.minutes;
    byId('calc-duration').textContent = math.durationLabel(state.minutes);

    byId('calc-gb').textContent = answer.gb.toFixed(2);
    var buffer = byId('calc-buffer');
    buffer.hidden = state.buffer === 0;
    byId('calc-raw').textContent = answer.gbNoBuffer.toFixed(2) + ' GB';
    byId('calc-plus').textContent = '+' + state.buffer + '% buffer';
    byId('calc-fits').textContent = answer.countLabel;
    byId('calc-setup').textContent = [codec.name, resolution.short, state.fps + ' fps', math.durationLabel(state.minutes)].join(' · ');
    byId('calc-rate').textContent = trim(answer.mbps, 1) + ' Mbps';
  };

  var announce = function (field) {
    var answer = result();
    document.dispatchEvent(new CustomEvent('bitratepro:calc', { detail: {
      field: field,
      codec: find(data.codecs, state.codec).name,
      resolution: find(data.resolutions, state.res).name,
      fps: state.fps,
      minutes: state.minutes,
      buffer: state.buffer,
      media_gb: state.media,
      storage_gb: parseFloat(answer.gb.toFixed(2)),
      media_units: answer.units
    } }));
  };

  document.addEventListener('change', function (event) {
    var input = event.target;
    if (!input || !input.name || !input.closest('#calc')) return;
    if (input.name === 'codec' || input.name === 'res') state[input.name] = input.value;
    else if (input.name === 'fps' || input.name === 'buffer' || input.name === 'media') state[input.name] = parseInt(input.value, 10);
    else return;
    render();
    announce(input.name);
  });

  // The slider and the number field show the result while they move; the change counts when they stop.
  range.addEventListener('input', function () { state.minutes = clampMinutes(Number(range.value)); render(); });
  range.addEventListener('change', function () { announce('minutes'); });
  minutesField.addEventListener('input', function () {
    var typed = whole(minutesField.value);
    if (isNaN(typed) || typed < data.minMinutes) return;
    state.minutes = clampMinutes(typed);
    render();
  });
  minutesField.addEventListener('change', function () {
    var typed = whole(minutesField.value);
    if (!isNaN(typed)) state.minutes = clampMinutes(typed);
    minutesField.value = state.minutes;
    render();
    announce('minutes');
  });

  if (copy && navigator.clipboard && navigator.clipboard.writeText) {
    var label = copy.textContent;
    copy.hidden = false;
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText(location.origin + location.pathname + '?' + query()).then(function () {
        copy.textContent = 'Link copied';
        setTimeout(function () { copy.textContent = label; }, 2000);
        document.dispatchEvent(new CustomEvent('bitratepro:calc-link'));
      }, function () { /* the browser refused; the button simply does nothing */ });
    });
  }

  render();
})();
