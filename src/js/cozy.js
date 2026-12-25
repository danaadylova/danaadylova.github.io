// Cozy hover sounds (site-wide): the main links play a soft pluck, books a soft glassy "pang", like a
// phone's interface sounds; opening a book plays a fuller two-note one. Notes are from one pentatonic scale, so
// running along a shelf plays a little tune. "cozy sounds: on/off" in
// every footer, remembered in localStorage "garden-cozy". Browsers stay silent until the visitor's first click.
// Separate from "typing sounds" (garden.js). On touch, only opening a book plays.
(function () {
  var KEY = "garden-cozy", LINKS = ".folders a, .ls-long a", BOOKS = ".spine, .facecover";
  var SCALE = [293.7, 329.6, 392, 440, 493.9, 587.3, 659.3];
  var GLASS = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7];   // books: an octave up, C5 to D6
  var on = true, ac = null, last = null;
  try { on = localStorage.getItem(KEY) !== "off"; } catch (e) {}

  function wake() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ac) ac = new AC();
    if (ac.state === "suspended") ac.resume().catch(function () {});
    return ac;
  }
  // the books' pang: a round sine with a soft edge, a faint glassy overtone that fades first, and one quiet echo
  function pang(f, level, len, delay) {
    var t = ac.currentTime + 0.005 + (delay || 0), soft = ac.createBiquadFilter(), echo = ac.createDelay(0.3), wet = ac.createGain();
    soft.type = "lowpass"; soft.frequency.value = 3200; soft.connect(ac.destination);
    echo.delayTime.value = 0.11; wet.gain.value = 0.16; soft.connect(echo); echo.connect(wet); wet.connect(ac.destination);
    [[1, 1, 1], [2, 0.14, 0.5], [3.01, 0.05, 0.22]].forEach(function (p) {   // [times the note, loudness, length]
      var o = ac.createOscillator(), a = ac.createGain(), end = t + len * p[2];
      o.frequency.value = f * p[0];
      a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(level * p[1], t + 0.012);
      a.gain.exponentialRampToValueAtTime(0.0001, end);
      o.connect(a); a.connect(soft); o.start(t); o.stop(end + 0.02);
    });
  }
  function play(n) {
    var t = ac.currentTime + 0.005, out = ac.createGain(), warm = ac.createBiquadFilter();
    warm.type = "lowpass"; warm.frequency.value = 2600; out.gain.value = 0.5;
    warm.connect(out); out.connect(ac.destination);
    function tone(f, g, len, to) {
      var o = ac.createOscillator(), a = ac.createGain();
      o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len * 0.6);
      a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t + 0.008); a.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(a); a.connect(warm); o.start(t); o.stop(t + len + 0.02);
    }
    function paper(g, len, freq) {
      var b = ac.createBuffer(1, Math.ceil(ac.sampleRate * len), ac.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * Math.pow(i / d.length, 0.45)), 2);
      var s = ac.createBufferSource(), q = ac.createBiquadFilter(), a = ac.createGain();
      s.buffer = b; q.type = "bandpass"; q.frequency.value = freq; q.Q.value = 0.8; a.gain.value = g;
      s.connect(q); q.connect(a); a.connect(warm); s.start(t);
    }
    var f = SCALE[n % SCALE.length] * (1 + (Math.random() - 0.5) * 0.006);
    tone(f, 0.26, 0.55); tone(f * 2, 0.06, 0.28); tone(f * 5.4, 0.03, 0.06); paper(0.1, 0.035, 2200);
  }
  function bookNote(el) { return GLASS[Math.max(0, 6 - Math.floor(Math.max(el.offsetHeight, el.offsetWidth) / 6) % 7)]; }   // each book keeps its own note
  function hear(target) {
    var el = target && target.closest ? target.closest(LINKS + ", " + BOOKS) : null;
    if (el === last) return;
    last = el;
    if (!el || !on || !wake() || ac.state !== "running") return;
    if (el.matches(BOOKS)) { pang(bookNote(el), 0.075, 0.42); return; }
    play(Array.prototype.indexOf.call(document.querySelectorAll(el.closest(".ls-long") ? ".ls-long a" : ".folders a"), el));
  }
  document.addEventListener("pointerover", function (e) { if (e.pointerType !== "touch") hear(e.target); });
  document.addEventListener("focusin", function (e) { if (e.target.matches && e.target.matches(":focus-visible")) hear(e.target); });
  document.addEventListener("pointerdown", function () { if (on) wake(); });
  document.addEventListener("click", function (e) {   // opening a book: its note, then the fifth above
    var el = e.target.closest ? e.target.closest(BOOKS) : null;
    if (!el || !on || !wake()) return;
    var f = bookNote(el);
    ac.resume().then(function () { pang(f, 0.1, 0.6); pang(f * 1.5, 0.075, 0.8, 0.09); }).catch(function () {});
  }, true);

  var btn = document.getElementById("cozy-toggle");
  if (!btn) return;
  function label() { btn.textContent = "cozy sounds: " + (on ? "on" : "off"); btn.setAttribute("aria-pressed", String(on)); }
  label();
  btn.addEventListener("click", function () {
    on = !on;
    try { localStorage.setItem(KEY, on ? "on" : "off"); } catch (e) {}
    label();
    if (on && wake()) ac.resume().then(function () { play(4); });
  });
})();
