// The living tapestry (home page). A WebGL2 shader weaves the painting (img/theme/painting-*.webp) into threads on
// every frame, so all motion happens in the weave: leaves in a breeze (stronger under the pointer), the brook, mist,
// twinkling stars and the odd shooting star, fireflies, a glint running along the golden thread, the owl blinking,
// the fox breathing. The <img> below it is the same weave at rest: it shows first, and stays for reduced motion,
// data saver, no WebGL2 or no JS. Maps (made with the painting, scripts/tapestry/):
//   map1: r = how much foliage sways, g = brook, b = open sky and distance   map2: r = distance along the brook, g = along the thread
// "tapestry: moving / still" in the home footer is remembered in localStorage "garden-tapestry".
(function () {
  var frame = document.querySelector("[data-tapestry]"), btn = document.getElementById("tapestry-toggle");
  if (!frame) return;
  var KEY = "garden-tapestry", root = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)");
  var saver = navigator.connection && navigator.connection.saveData, saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  var moving = saved ? saved === "moving" : !(calm.matches || saver);

  var VERT = "#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var FRAG = `#version 300 es
precision highp float;
uniform sampler2D paint, map1, map2;
uniform vec2 res, span;          // canvas pixels; the part of the picture shown (object-fit: cover)
uniform float t, pick, lod;      // seconds; pixels per weft thread; blur level for one thread
uniform vec3 hand;               // pointer in picture units, and how present it is
out vec4 o;
const vec2 P = vec2(2400., 1170.);
float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float h2(vec2 v){ return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 v){ vec2 i = floor(v), f = fract(v); f = f*f*(3.-2.*f);
  return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
float star(vec2 d, float r){ d = abs(d); float a = max(0., 1. - (d.x + d.y*7.)/r), b = max(0., 1. - (d.y + d.x*7.)/r);
  vec2 e = abs(vec2(d.x+d.y, d.x-d.y))*.7071; float c = max(0., 1. - (min(e.x,e.y)*7. + max(e.x,e.y))/(r*.6)); return min(1., (a+b+c)*1.7); }
void main(){
  // one pixel here is one stitch; each thread starts a little to one side, like hand weaving (WEAVE undoes it)
  float row = floor(gl_FragCoord.y), wob = (h1(row) - .5) * pick * 1.6;
  vec2 cell = vec2((floor(gl_FragCoord.x) - .5) * pick - wob, (row + .5) * pick);
  vec2 q = (.5 + (cell / res - .5) * span) * P;            // where this stitch looks in the picture

  float sway = textureLod(map1, q/P, 0.).r;
  // breeze: slow gusts crossing the wood, plus a quick rustle leaf by leaf
  float gust = .45 + .55 * sin(q.x*.0026 - t*.55 + sin(t*.21)*1.7) ;
  float near = hand.z * exp(-dot(q-hand.xy, q-hand.xy) / 26000.);
  float w = sway * (.55 + .45*gust + 1.5*near);
  vec2 d = vec2(sin(t*.95 + q.y*.009 + q.x*.004)*5.2*gust, cos(t*.8 + q.x*.011)*1.8);
  d += vec2(sin(t*2.7 + q.x*.071 + q.y*.043), cos(t*2.3 + q.x*.058 - q.y*.066)) * 1.9;
  vec2 s = q + d * w;
  // the fox breathes: its back rises about its resting line
  vec2 f = (q - vec2(968., 885.)) / vec2(165., 108.);
  float breath = .5 + .5*sin(t*1.25 - .6*sin(t*1.25));
  s.y += breath * 6.5 * exp(-dot(f, f)*1.1) * smoothstep(985., 840., q.y);
  // and an ear flicks now and then
  float et = mod(t, 9.3), ear = exp(-pow((et-6.)*7., 2.)) + .8*exp(-pow((et-6.45)*8., 2.));
  vec2 er = (q - vec2(876., 842.)) / vec2(32., 46.); s.x += ear * 9. * exp(-dot(er, er)) * clamp((890.-q.y)/60., 0., 1.);

  vec3 m = textureLod(map1, s/P, 0.).rgb, m2 = textureLod(map2, q/P, 0.).rgb;
  float brook = smoothstep(.35, .8, textureLod(map1, q/P, 0.).g);
  s += brook * vec2(sin(q.y*.12 - t*2.6)*2.6, sin(q.x*.05 + t*1.7)*1.6);
  vec3 c = textureLod(paint, s/P, lod).rgb;

  // brook: bright picks sliding downstream
  float run = m2.r*62. - t*2.1, r0 = floor(run), lane = floor((q.x + h1(r0)*60.) / (9. + 26.*m2.r)) + r0*7.;
  float glim = step(.76, h1(lane)) * smoothstep(0., .4, fract(run)) * smoothstep(1., .6, fract(run));
  c += brook * glim * vec3(.30, .32, .26) * (.5 + .5*m2.r);
  // moonlight on the water
  c += brook * vec3(.09,.08,.05) * (.5 + .5*sin(q.y*.21 + t*1.9 + q.x*.03)) ;

  // sky and distance: stars, drifting mist, a shooting star
  float open = m.b;
  float skyOnly = open * smoothstep(545., 470., q.y);
  float st = 0.;
  const vec3 S[13] = vec3[13](vec3(905,205,16), vec3(840,330,10), vec3(1160,190,13), vec3(1255,255,21), vec3(1345,180,12), vec3(1400,330,11), vec3(1480,235,18),
    vec3(1190,410,9), vec3(890,440,10), vec3(1545,380,12), vec3(1330,430,8), vec3(780,250,9), vec3(1570,190,10));
  for (int i = 0; i < 13; i++) { float k = float(i);
    float tw = .62 + .38*sin(t*(.9 + h1(k)*1.5) + k*2.4); st += star(q - S[i].xy, S[i].z*(.8 + .35*tw)) * (.45 + .55*tw); }
  c = mix(c, vec3(.95,.80,.47), clamp(st, 0., 1.) * skyOnly);
  float ct = mod(t + 9., 19.), go = clamp(ct/1.1, 0., 1.);
  vec2 a0 = mix(vec2(1500., 150.), vec2(1180., 330.), go), dir = normalize(vec2(-320., 180.));
  vec2 v = q - a0; float al = dot(v, -dir), ac = abs(dot(v, vec2(-dir.y, dir.x)));
  c += vec3(.95,.85,.6) * skyOnly * step(ct, 1.1) * sin(go*3.1416) * smoothstep(130., 0., al) * step(-3., al) * smoothstep(4.5, 0., ac);
  float mist = n2(vec2(q.x*.0042 - t*.045, q.y*.017 + t*.01)) * .65 + n2(vec2(q.x*.010 + t*.03, q.y*.034)) * .35;
  mist *= smoothstep(500., 610., q.y) * smoothstep(745., 645., q.y);
  c = mix(c, vec3(.70,.74,.62), open * smoothstep(.30, .85, mist) * .55);
  // the moon's halo breathes; the tower's windows flicker
  float md = length(q - vec2(1040., 318.));
  c += vec3(.22,.19,.11) * skyOnly * smoothstep(300., 60., md) * smoothstep(58., 72., md) * (.35 + .35*sin(t*.5));
  float win = exp(-dot((q-vec2(1283.,506.))/9., (q-vec2(1283.,506.))/9.)) + exp(-dot((q-vec2(1336.,536.))/vec2(17.,9.), (q-vec2(1336.,536.))/vec2(17.,9.)));
  c += vec3(.55,.34,.10) * win * (.45 + .4*n2(vec2(t*2.2, 3.)));

  // the owl blinks
  float bt = mod(t, 7.1), lid = max(exp(-pow((bt-3.)*9., 2.)), exp(-pow((bt-3.42)*9., 2.)));
  vec2 e1 = (q - vec2(449.7, 375.6)) / 10.2, e2 = (q - vec2(474.3, 375.6)) / 10.2;
  float eye = min(dot(e1,e1), dot(e2,e2)), cover = step(eye, 1.) * step(min(q.y - 365.4, 20.4), lid * 21.);
  c = mix(c, vec3(.55,.39,.22), cover * step(.05, lid));

  // a glint travels up the golden thread
  float gl = m2.g; float pos = mod(t*.085, 1.5) - .1;
  c += step(.05, gl) * vec3(1.,.85,.5) * exp(-pow((gl - pos)*17., 2.)) * .75;

  // fireflies, and the light they throw on the leaves
  float inside = smoothstep(121., 135., q.x) * smoothstep(2279., 2265., q.x) * smoothstep(121., 135., q.y) * smoothstep(1049., 1035., q.y);
  float glow = 0., core = 0.;
  for (int i = 0; i < 17; i++) { float k = float(i), a = h1(k+3.), b = h1(k+31.), z = h1(k+57.);
    vec2 at = vec2(230. + 1940.*fract(a + k*.618), 640. + 370.*b);
    at += vec2(sin(t*(.13+.12*z) + k*4.)*120. + sin(t*.41 + k)*28., cos(t*(.17+.1*a) + k*2.)*62. + sin(t*.63 + k*3.)*14.);
    at = mix(at, hand.xy + vec2(cos(k*2.4 + t*.5), sin(k*2.4 + t*.6))*(46. + 60.*z), hand.z * .5 * exp(-dot(at-hand.xy, at-hand.xy)/90000.));
    float on = smoothstep(.15, .8, .5 + .5*sin(t*(.6 + .5*z) + k*1.9)); vec2 r = q - at; float dd = dot(r, r);
    glow += on * exp(-dd/1500.); core += on * exp(-dd/20.); }
  glow = min(glow, 1.);
  c += (c * vec3(.80,.72,.22) + vec3(.10,.085,.02)) * glow * inside;
  c = mix(c, vec3(1.,.93,.58), clamp(core, 0., 1.) * inside);
  c += c * near * vec3(.62,.46,.18) * inside;              // the pointer carries a little lamp

  o = vec4(c * (1. + (n2(q*.0045) - .5)*.12), 1.);          // slow age stains
}`;
  // second step: the cloth itself, at full size: rounded weft, warp ribs, uneven dye
  var WEAVE = `#version 300 es
precision highp float;
uniform sampler2D stitches; uniform vec2 res; uniform float pick;
out vec4 o;
float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
void main(){
  vec2 px = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  float row = floor(px.y / pick), wob = (h1(row) - .5) * pick * 1.6;
  vec3 c = texelFetch(stitches, ivec2(int(floor((px.x + wob) / pick)) + 1, int(row)), 0).rgb;
  float weft = .84 + .24*sin(fract(px.y/pick)*3.1416), rib = .88 + .17*abs(sin(px.x/(pick*2.)*3.1416 + row*1.5708));
  float u = px.x/(pick*9.), a = h1(floor(u) + row*57.), b = h1(floor(u) + 1. + row*57.);
  c *= weft * rib * (1. + (mix(a, b, smoothstep(0., 1., fract(u))) - .5)*.17) * 1.045;
  o = vec4(c*vec3(1.02,1.,.95) + vec3(.028,.024,.018), 1.);
}`;

  var gl, scene, weave, U = {}, V = {}, buf, tex, canvas, ready = false, loading = false, raf = 0, last = 0, clock = 0, prev = 0, seen = true;
  var hand = { x: 1200, y: 900, z: 0, on: 0, tx: 1200, ty: 900 }, span = [1, 1], grid = [1, 1];

  function compile(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function program(frag, names, into) {
    var p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    names.forEach(function (n) { into[n] = gl.getUniformLocation(p, n); });
    return p;
  }
  function load(src) {
    return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; });
  }
  function texture(unit, img, mips) {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  }
  function size() {
    var b = frame.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(2, Math.round(b.width * dpr)), h = Math.max(2, Math.round(b.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    var box = w / h, pic = 2400 / 1170;
    span = box < pic ? [box / pic, 1] : [1, pic / box];
    var pick = dpr < 1.5 ? 2 : 3;
    grid = [Math.ceil(w / pick) + 3, Math.ceil(h / pick)];
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, grid[0], grid[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.useProgram(weave); gl.uniform2f(V.res, w, h); gl.uniform1f(V.pick, pick);
    gl.useProgram(scene);
    gl.uniform2f(U.res, w, h); gl.uniform2f(U.span, span[0], span[1]); gl.uniform1f(U.pick, pick);
    gl.uniform1f(U.lod, Math.max(0, Math.log2(frame.paintWidth * span[0] / w * pick * 0.8)));
  }
  function draw(t) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, buf); gl.viewport(0, 0, grid[0], grid[1]);
    gl.useProgram(scene); gl.uniform1f(U.t, t); gl.uniform3f(U.hand, hand.x, hand.y, hand.z);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(weave); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function running() { return ready && moving && seen && !document.hidden && !root.classList.contains("retro"); }
  function tick(now) {
    raf = 0;
    if (!running()) return;
    raf = requestAnimationFrame(tick);
    if (now - last < 38) return;                 // about 24 frames a second is plenty for wool
    clock += Math.min(0.1, (now - prev) / 1000); prev = last = now;
    hand.z += (hand.on - hand.z) * 0.07; hand.x += (hand.tx - hand.x) * 0.16; hand.y += (hand.ty - hand.y) * 0.16;
    draw(clock);
  }
  function update() {
    label();
    if (moving && !ready) start();
    if (ready) canvas.classList.toggle("on", moving);
    if (running() && !raf) { prev = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function start() {
    if (loading) return;
    loading = true;
    canvas = document.createElement("canvas"); canvas.setAttribute("aria-hidden", "true");
    gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl) { if (btn) btn.hidden = true; return; }
    var big = frame.clientWidth * Math.min(window.devicePixelRatio || 1, 2) > 1300, d = frame.dataset;
    frame.paintWidth = big ? 2400 : 1200;
    Promise.all([load(big ? d.paint : d.paintSmall), load(d.map1), load(d.map2)]).then(function (im) {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      scene = program(FRAG, ["paint", "map1", "map2", "res", "span", "t", "pick", "lod", "hand"], U);
      weave = program(WEAVE, ["stitches", "res", "pick"], V); gl.uniform1i(V.stitches, 3);
      tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      buf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, buf);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.useProgram(scene);
      texture(0, im[0], true); texture(1, im[1]); texture(2, im[2]);
      gl.uniform1i(U.paint, 0); gl.uniform1i(U.map1, 1); gl.uniform1i(U.map2, 2);
      frame.appendChild(canvas); size(); draw(0);
      new ResizeObserver(function () { size(); draw(clock); }).observe(frame);
      new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; update(); }).observe(frame);
      canvas.addEventListener("webglcontextlost", function () { ready = false; canvas.remove(); });   // back to the still picture
      frame.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        var b = frame.getBoundingClientRect();
        hand.tx = (0.5 + ((e.clientX - b.left) / b.width - 0.5) * span[0]) * 2400;
        hand.ty = (0.5 + ((e.clientY - b.top) / b.height - 0.5) * span[1]) * 1170;
        if (hand.z < 0.03) { hand.x = hand.tx; hand.y = hand.ty; }
        hand.on = 1;
      });
      frame.addEventListener("pointerleave", function () { hand.on = 0; });
      ready = true; frame.classList.add("woven"); update();
    }).catch(function (e) { if (btn) btn.hidden = true; if (window.console) console.warn("tapestry stays still:", e && e.message || e); });
  }
  function label() { if (btn) btn.textContent = "tapestry: " + (moving ? "moving" : "still"); }
  if (btn) btn.addEventListener("click", function () {
    moving = !moving;
    try { localStorage.setItem(KEY, moving ? "moving" : "still"); } catch (e) {}
    update();
  });
  calm.addEventListener("change", function () { if (!saved) { moving = !calm.matches; update(); } });
  document.addEventListener("visibilitychange", update);
  document.addEventListener("garden:retro", update);
  label();
  function idle() { (window.requestIdleCallback || setTimeout)(update, { timeout: 1500 }); }
  if (document.readyState === "complete") idle(); else window.addEventListener("load", idle);
  window.gardenTapestry = { at: function (t, hx, hy) { hand.z = hx ? 1 : 0; hand.x = hx || 0; hand.y = hy || 0; size(); draw(t); return canvas; }, get ready() { return ready; }, get clock() { return clock; } };   // test hook
})();
