// The storage formulas of the Bitrate Pro app, for the web calculator.
// A copy of lib/core/models/codecs.dart and lib/core/utils/storage_math.dart in the app repo: same
// operations in the same order, so the results are identical. make_pages.py runs data/check-math.js,
// which compares this file with sample results exported from the app, and stops the build on any difference.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BitrateMath = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  // Bitrate scaled linearly by fps / 24; `base` is the codec's rate at 24 fps for the resolution.
  function bitrateMbps(base, fps) { return (base || 0) * fps / 24.0; }

  // Decimal gigabytes (1 GB = 1000 MB) for the minutes, with the safety buffer on top.
  function storageGb(mbps, minutes, bufferPercent) {
    return mbps / 8 * 60 * minutes / 1000 * (1 + (bufferPercent || 0) / 100);
  }

  function footageBytes(mbps, minutes, bufferPercent) {
    return mbps * 1e6 / 8 * 60 * minutes * (1 + (bufferPercent || 0) / 100);
  }

  // Cards or drives of the marketed size that hold the bytes; at least one.
  function mediaUnits(bytes, mediaGb) {
    if (mediaGb <= 0 || !isFinite(bytes) || bytes <= 0) return 1;
    var units = Math.ceil(bytes / (mediaGb * 1e9));
    return units < 1 ? 1 : units;
  }

  // "256 GB", "1 TB"
  function mediaSizeLabel(mediaGb) {
    return mediaGb >= 1000 && mediaGb % 1000 === 0 ? (mediaGb / 1000) + ' TB' : mediaGb + ' GB';
  }

  // "Fits on one 64 GB card", "4 × 256 GB cards", "3 × 1 TB drives"
  function mediaCountLabel(units, mediaGb) {
    var noun = mediaGb >= 1000 ? 'drive' : 'card';
    var size = mediaSizeLabel(mediaGb);
    if (units <= 1) return 'Fits on one ' + size + ' ' + noun;
    return units + ' × ' + size + ' ' + noun + 's';
  }

  // "45 min", "8 h", "6 h 45 min"
  function durationLabel(minutes) {
    if (minutes < 60) return minutes + ' min';
    var h = Math.floor(minutes / 60);
    var m = minutes % 60;
    return m === 0 ? h + ' h' : h + ' h ' + m + ' min';
  }

  // The supported resolution closest to the wanted one (ties go to the lower one). `rates` maps each
  // resolution to the codec's rate; 0 means the codec does not exist at that resolution.
  function nearestSupportedResolution(rates, resolutions, wanted) {
    if ((rates[wanted] || 0) > 0) return wanted;
    var from = resolutions.indexOf(wanted);
    var best = null;
    var bestDistance = Infinity;
    for (var i = 0; i < resolutions.length; i++) {
      if ((rates[resolutions[i]] || 0) <= 0) continue;
      var distance = Math.abs(i - from);
      if (distance < bestDistance) { best = resolutions[i]; bestDistance = distance; }
    }
    return best || wanted;
  }

  // Everything the result card shows for one setup.
  function answer(base, fps, minutes, bufferPercent, mediaGb) {
    var mbps = bitrateMbps(base, fps);
    var units = mediaUnits(footageBytes(mbps, minutes, bufferPercent), mediaGb);
    return {
      mbps: mbps,
      gb: storageGb(mbps, minutes, bufferPercent),
      gbNoBuffer: storageGb(mbps, minutes, 0),
      units: units,
      countLabel: mediaCountLabel(units, mediaGb)
    };
  }

  return {
    bitrateMbps: bitrateMbps,
    storageGb: storageGb,
    footageBytes: footageBytes,
    mediaUnits: mediaUnits,
    mediaSizeLabel: mediaSizeLabel,
    mediaCountLabel: mediaCountLabel,
    durationLabel: durationLabel,
    nearestSupportedResolution: nearestSupportedResolution,
    answer: answer
  };
});
