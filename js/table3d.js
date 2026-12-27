/* =====================================================================================
 * The reading table in 3D: a real table, a cloth, the deck and the cards, lit by a candle,
 * the moon or a lamp, with soft shadows. Drag to look around, pinch to lean in, tap a card.
 *
 * Plain WebGL 1 (no library), so it runs offline on older phones too. Units are metres:
 * a tarot card is 7 × 12 cm. Everything past the table's edge falls into darkness, so there
 * is no room to build: the light ends where the table does.
 *
 * Textures are drawn in code for now. A painted or photographed texture replaces one by dropping
 *   art/table/<surface>.webp  (seamless, square, ~1024 px: one tile ≈ 70 cm of table)
 *   art/mat/<cloth>.webp      (the whole cloth, square, ~1024 px; it's stretched to fit)
 * into the app; the drawn one is used when the file isn't there.
 *
 * The cards' order is decided before any of this runs. Nothing here touches the draw.
 * ===================================================================================== */
(function () {
  'use strict';
  var CW = 0.07, CH = 0.12;           // card size
  var GAPX = 0.088, GAPZ = 0.152;     // one step of the spread's grid (card plus room for its label)

  /* ---------- tiny matrix kit (column-major) ---------- */
  var M4 = {
    id: function () { var m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; },
    mul: function (a, b) {
      var o = new Float32Array(16);
      for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      }
      return o;
    },
    tr: function (x, y, z) { var m = M4.id(); m[12] = x; m[13] = y; m[14] = z; return m; },
    ry: function (a) { var m = M4.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; },
    rz: function (a) { var m = M4.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; },
    rx: function (a) { var m = M4.id(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; },
    sc: function (x, y, z) { var m = M4.id(); m[0] = x; m[5] = y; m[10] = z; return m; },
    persp: function (fovy, asp, n, f) {
      var t = 1 / Math.tan(fovy / 2), m = new Float32Array(16);
      m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = 2 * f * n / (n - f); return m;
    },
    look: function (e, t, u) {
      var z = norm(sub(e, t)), x = norm(cross(u, z)), y = cross(z, x), m = M4.id();
      m[0] = x[0]; m[4] = x[1]; m[8] = x[2]; m[1] = y[0]; m[5] = y[1]; m[9] = y[2]; m[2] = z[0]; m[6] = z[1]; m[10] = z[2];
      m[12] = -dot(x, e); m[13] = -dot(y, e); m[14] = -dot(z, e); return m;
    }
  };
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function scl(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }

  /* ---------- shaders ---------- */
  var VS = [
    'attribute vec3 aPos; attribute vec3 aNor; attribute vec2 aUv;',
    'uniform mat4 uM, uVP, uLVP; uniform vec2 uUvScale;',
    'varying vec3 vW; varying vec3 vN; varying vec2 vUv; varying vec4 vL;',
    'void main(){ vec4 w = uM * vec4(aPos, 1.0); vW = w.xyz; vN = (uM * vec4(aNor, 0.0)).xyz; vUv = aUv * uUvScale; vL = uLVP * w; gl_Position = uVP * w; }'
  ].join('\n');
  var FS = [
    'precision highp float;',
    'uniform sampler2D uTex, uTex2, uNrm, uSM;',
    'uniform float uTwo, uHasNrm, uNrmStr, uShin, uSpec, uEmis, uCut, uShOn, uTexel, uLPow, uFall, uSpotCos, uFadeR, uExpo, uTrue;',
    'uniform vec3 uLPos, uLCol, uAmb, uCam, uTint, uSpotDir, uFill; uniform vec2 uFadeC;',
    'varying vec3 vW; varying vec3 vN; varying vec2 vUv; varying vec4 vL;',
    'float unpack(vec4 c){ return dot(c, vec4(1.0, 1.0/255.0, 1.0/65025.0, 1.0/16581375.0)); }',
    'float shadow(){',
    '  vec3 p = vL.xyz / vL.w * 0.5 + 0.5;',
    '  if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0 || p.z > 1.0) return 1.0;',
    '  float s = 0.0;',
    '  for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) {',
    '    float d = unpack(texture2D(uSM, p.xy + vec2(float(x), float(y)) * uTexel * 1.4));',
    '    s += (p.z - 0.0004 > d) ? 0.0 : 1.0;',
    '  }',
    '  return s / 25.0;',
    '}',
    'vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }',
    'void main(){',
    '  bool back = uTwo > 0.5 && !gl_FrontFacing;',
    '  vec4 c = back ? texture2D(uTex2, vec2(1.0 - vUv.x, vUv.y)) : texture2D(uTex, vUv);',
    '  float alpha = c.a;',
    '#ifdef SOFT',
    '  if (uCut > 0.3) { float fw = max(fwidth(c.a), 0.0001); alpha = smoothstep(uCut - fw, uCut + fw, c.a); if (alpha < 0.01) discard; } else if (c.a < uCut) discard;',
    '#else',
    '  if (c.a < uCut) discard; alpha = 1.0;',
    '#endif',
    '  vec3 base = pow(c.rgb, vec3(2.2)) * uTint;',
    '  vec3 N = normalize(vN); if (back) N = -N;',
    '  if (uHasNrm > 0.5) { vec3 n = texture2D(uNrm, vUv).xyz * 2.0 - 1.0; n.xy *= uNrmStr; N = normalize(vec3(n.x, n.z, n.y)); }',
    '  vec3 Lv = uLPos - vW; float d = length(Lv); vec3 L = Lv / d;',
    '  float att = uLPow / (1.0 + d * d * uFall);',
    '  if (uSpotCos > 0.0) att *= smoothstep(uSpotCos, uSpotCos + 0.18, dot(-L, uSpotDir));',
    '  float sh = uShOn > 0.5 ? shadow() : 1.0;',
    '  float dif = max(dot(N, L), 0.0);',
    '  vec3 V = normalize(uCam - vW); vec3 H = normalize(L + V);',
    '  float sp = pow(max(dot(N, H), 0.0), uShin) * uSpec * (0.04 + 0.96 * pow(1.0 - max(dot(V, N), 0.0), 5.0));',
    '  float sky = 0.5 + 0.5 * N.y;',
    '  vec3 col = base * (uAmb * sky + uFill * max(dot(N, normalize(vec3(0.3, 1.0, 0.8))), 0.0) + uLCol * dif * att * sh) + uLCol * sp * att * sh + base * uEmis;',
    '  float r = length(vW.xz - uFadeC);',
    '  col *= 1.0 - smoothstep(uFadeR * 0.85, uFadeR * 1.7, r) * 0.94;',
    '  col = aces(col * uExpo);',
    '  vec3 outc = pow(col, vec3(1.0 / 2.2));',
    '  if (uTrue > 0.0) { float lit = clamp(0.55 + 0.45 * dif * sh * min(att, 1.6), 0.55, 1.0); vec3 paper = c.rgb * lit * mix(vec3(1.0), normalize(uLCol + 0.001) * 1.73, 0.12); outc = mix(outc, paper, uTrue); }',
    '  float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);',
    '  outc += (g - 0.5) * 0.028;',
    '  gl_FragColor = vec4(outc, uCut > 0.3 ? alpha : c.a);',
    '}'
  ].join('\n');
  var SVS = 'attribute vec3 aPos; attribute vec2 aUv; uniform mat4 uM, uLVP; varying vec2 vUv; void main(){ vUv = aUv; gl_Position = uLVP * uM * vec4(aPos, 1.0); }';
  var SFS = [
    'precision highp float; uniform sampler2D uTex; uniform float uCut; varying vec2 vUv;',
    'void main(){ if (texture2D(uTex, vUv).a < uCut) discard;',
    '  vec4 e = fract(vec4(1.0, 255.0, 65025.0, 16581375.0) * gl_FragCoord.z); e -= e.yzww * vec4(1.0/255.0, 1.0/255.0, 1.0/255.0, 0.0); gl_FragColor = e; }'
  ].join('\n');
  // the flame and its halo: additive, unlit
  var GVS = 'attribute vec3 aPos; attribute vec2 aUv; uniform mat4 uM, uVP; varying vec2 vUv; void main(){ vUv = aUv; gl_Position = uVP * uM * vec4(aPos, 1.0); }';
  var GFS = 'precision mediump float; uniform sampler2D uTex; uniform vec3 uCol; uniform float uA; varying vec2 vUv; void main(){ vec4 c = texture2D(uTex, vUv); gl_FragColor = vec4(c.rgb * uCol * uA * c.a, 1.0); }';

  /* ---------- the renderer ---------- */
  var gl = null, canvas = null, P = null, PS = null, PG = null, ext = {};
  var scene = null;   // everything for the current reading
  var cam = { yaw: 0, pitch: 1.1, dist: 0.6, tx: 0, tz: 0, goal: null };
  var raf = 0, last = 0, idleAt = 0, quality = 'high', opts = null, shadowFB = null, shadowTex = null, SHADOW = 1024;
  var white = null, flat = null;

  // asked on every render, so check once and remember (each check would otherwise open a new WebGL context)
  var canGL = null;
  function supported() {
    if (canGL !== null) return canGL;
    try { var c = document.createElement('canvas'), g = c.getContext('webgl') || c.getContext('experimental-webgl'); canGL = !!g;
      var l = g && g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); } catch (e) { canGL = false; }
    return canGL;
  }
  function compile(vs, fs) {
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'aPos'); gl.bindAttribLocation(p, 1, 'aNor'); gl.bindAttribLocation(p, 2, 'aUv');
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var info = gl.getActiveUniform(p, i); u[info.name] = gl.getUniformLocation(p, info.name); }
    return { p: p, u: u };
  }
  function init() {
    if (gl) return true;
    canvas = document.createElement('canvas'); canvas.className = 't3d-canvas';
    gl = canvas.getContext('webgl', { antialias: true, alpha: false, premultipliedAlpha: false }) || canvas.getContext('experimental-webgl');
    if (!gl) return false;
    ext.aniso = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
    ext.deriv = gl.getExtension('OES_standard_derivatives');
    // with derivatives, cut-out edges (card corners) fade over one pixel instead of stair-stepping
    var fs = ext.deriv ? '#extension GL_OES_standard_derivatives : enable\n#define SOFT 1\n' + FS : FS;
    try { P = compile(VS, fs); } catch (e) { ext.deriv = null; P = compile(VS, FS); } PS = compile(SVS, SFS); PG = compile(GVS, GFS);
    white = texFromColor([255, 255, 255, 255]); flat = texFromColor([128, 128, 255, 255]);
    bindInput();
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); });
    return true;
  }
  function makeShadowTarget() {
    if (shadowFB) { gl.deleteFramebuffer(shadowFB); gl.deleteTexture(shadowTex); }
    shadowTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, shadowTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SHADOW, SHADOW, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    var rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, SHADOW, SHADOW);
    shadowFB = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFB);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, shadowTex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /* ---------- geometry ---------- */
  function mesh(pos, nor, uv, idx) {
    var b = { n: idx.length };
    b.p = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b.p); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.STATIC_DRAW);
    b.nr = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b.nr); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(nor), gl.STATIC_DRAW);
    b.uv = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b.uv); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);
    b.i = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    return b;
  }
  // a flat rectangle lying on the table (normal up); v runs toward the viewer
  function quadXZ(w, d) { var x = w / 2, z = d / 2; return mesh([-x, 0, -z, x, 0, -z, x, 0, z, -x, 0, z], [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], [0, 0, 1, 0, 1, 1, 0, 1], [0, 2, 1, 0, 3, 2]); }
  // an upright rectangle facing +z (for billboards)
  function quadXY(w, h) { var x = w / 2; return mesh([-x, 0, 0, x, 0, 0, x, h, 0, -x, h, 0], [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], [0, 1, 1, 1, 1, 0, 0, 0], [0, 1, 2, 0, 2, 3]); }
  // a box: top face plus four sides (the table top, the deck)
  function box(w, h, d, uvs) {
    var x = w / 2, z = d / 2, P = [], N = [], U = [], I = [];
    function face(a, b, c, e, n, uv) { var o = P.length / 3; P.push.apply(P, a.concat(b, c, e)); for (var k = 0; k < 4; k++) N.push.apply(N, n); U.push.apply(U, uv); I.push(o, o + 2, o + 1, o, o + 3, o + 2); }
    var s = uvs || 1;
    face([-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z], [0, 1, 0], [0, 0, w * s, 0, w * s, d * s, 0, d * s]);
    face([-x, -h, z], [x, -h, z], [x, 0, z], [-x, 0, z], [0, 0, 1], [0, h * s, w * s, h * s, w * s, 0, 0, 0].map(function (v, i) { return i % 2 ? v : v; }));
    face([x, -h, -z], [-x, -h, -z], [-x, 0, -z], [x, 0, -z], [0, 0, -1], [0, h * s, w * s, h * s, w * s, 0, 0, 0]);
    face([x, -h, z], [x, -h, -z], [x, 0, -z], [x, 0, z], [1, 0, 0], [0, h * s, d * s, h * s, d * s, 0, 0, 0]);
    face([-x, -h, -z], [-x, -h, z], [-x, 0, z], [-x, 0, -z], [-1, 0, 0], [0, h * s, d * s, h * s, d * s, 0, 0, 0]);
    // flip winding so the outside faces are front faces
    for (var i = 0; i < I.length; i += 3) { var t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; }
    return mesh(P, N, U, I);
  }
  function cylinder(r, h, seg) {
    var P = [], N = [], U = [], I = [];
    for (var i = 0; i <= seg; i++) {
      var a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      P.push(c * r, 0, s * r, c * r, h, s * r); N.push(c, 0, s, c, 0, s); U.push(i / seg, 1, i / seg, 0);
      if (i < seg) { var o = i * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    }
    var top = P.length / 3; P.push(0, h, 0); N.push(0, 1, 0); U.push(.5, .5);
    for (var j = 0; j < seg; j++) I.push(top, j * 2 + 3, j * 2 + 1);
    return mesh(P, N, U, I);
  }

  /* ---------- textures ---------- */
  function texFromColor(rgba) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(rgba)); return t;
  }
  function texFrom(src, repeat) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    var pot = (src.width & (src.width - 1)) === 0 && (src.height & (src.height - 1)) === 0;
    if (pot) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
    else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    var w = repeat && pot ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
    if (ext.aniso) gl.texParameterf(gl.TEXTURE_2D, ext.aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(ext.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    return t;
  }
  function cnv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function img(src) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }
  function svgImg(svg) { return img('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)); }
  function noiseSVG(w, h, freq, oct, seed, matrix, type, extra) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><filter id="f" x="0" y="0" width="100%" height="100%"><feTurbulence type="' + (type || 'fractalNoise') +
      '" baseFrequency="' + freq + '" numOctaves="' + oct + '" seed="' + seed + '" stitchTiles="stitch"/>' + (extra || '') + '<feColorMatrix type="matrix" values="' + matrix + '"/></filter><rect width="100%" height="100%" filter="url(#f)"/></svg>';
  }
  // a normal map from the picture's brightness: grain, seams and weave get real relief under the light
  function normalsFrom(c, strength) {
    var w = 512, h = 512, s = cnv(w, h), x = s.getContext('2d'); x.drawImage(c, 0, 0, w, h);
    var d = x.getImageData(0, 0, w, h), px = d.data, H = new Float32Array(w * h), out = x.createImageData(w, h), o = out.data;
    for (var i = 0; i < w * h; i++) H[i] = (px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11) / 255;
    for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) {
      var l = H[yy * w + (xx + w - 1) % w], r = H[yy * w + (xx + 1) % w], u = H[((yy + h - 1) % h) * w + xx], dn = H[((yy + 1) % h) * w + xx];
      var nx = (l - r) * strength, ny = (u - dn) * strength, nz = 1, L = Math.hypot(nx, ny, nz), k = (yy * w + xx) * 4;
      o[k] = (nx / L * .5 + .5) * 255; o[k + 1] = (ny / L * .5 + .5) * 255; o[k + 2] = (nz / L * .5 + .5) * 255; o[k + 3] = 255;
    }
    x.putImageData(out, 0, 0); return s;
  }

  var SURF = {
    walnut: { wood: [0.36, 0.2, 0.1], seed: 7, base: '#24160c', shin: 26, spec: .22, nrm: 5 },
    ebony: { wood: [0.15, 0.11, 0.1], seed: 3, base: '#0d0908', shin: 40, spec: .3, nrm: 5 },
    marble: { marble: true, shin: 90, spec: .9, nrm: 1.2 },
    slate: { stone: true, shin: 12, spec: .12, nrm: 7 },
    velvet: { velvet: true, shin: 3, spec: .03, nrm: 3 },
    none: { velvet: true, dark: true, shin: 3, spec: .02, nrm: 2 }
  };
  var texCache = {};
  function surfaceTexture(id) {
    if (texCache['s:' + id]) return Promise.resolve(texCache['s:' + id]);
    var S = SURF[id] || SURF.walnut, N = 1024, c = cnv(N, N), x = c.getContext('2d');
    var jobs;
    if (S.wood) {
      var r = S.wood[0], g = S.wood[1], b = S.wood[2], rings = '0 .35 .8 1 .7 .3 .1 .45 .9 .75 .35 .15 .55 1 .6 .2 0';
      x.fillStyle = S.base; x.fillRect(0, 0, N, N);
      jobs = [
        svgImg(noiseSVG(N, N, '0.011 0.0017', 3, S.seed, (r * .55) + ' 0 0 0 ' + (r * .45) + '  ' + (g * .55) + ' 0 0 0 ' + (g * .45) + '  ' + (b * .55) + ' 0 0 0 ' + (b * .45) + '  0 0 0 0 1', 'fractalNoise', '<feComponentTransfer><feFuncR type="table" tableValues="' + rings + '"/></feComponentTransfer>')),
        svgImg(noiseSVG(N, N, '0.45 0.007', 2, S.seed + 5, '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.4 0 0 0 .72')),
        svgImg(noiseSVG(N, N, '0.003 0.02', 2, S.seed + 9, '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.2 0 0 0 .6'))
      ];
      return Promise.all(jobs).then(function (im) {
        im.forEach(function (i, k) { if (i) { x.globalAlpha = k === 2 ? .35 : 1; x.drawImage(i, 0, 0); } }); x.globalAlpha = 1;
        // planks: five to a tile, each a slightly different shade, with dark seams
        for (var p = 0; p < 5; p++) {
          var px = p * N / 5; x.fillStyle = 'rgba(' + (p % 2 ? '0,0,0' : '255,220,180') + ',' + (0.03 + (p * 37 % 5) * .012) + ')'; x.fillRect(px, 0, N / 5, N);
          x.fillStyle = 'rgba(0,0,0,.75)'; x.fillRect(px, 0, 2, N); x.fillStyle = 'rgba(255,230,200,.06)'; x.fillRect(px + 2, 0, 1, N);
          var joint = (p * 397) % N; x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(px, joint, N / 5, 2);
        }
        return finish();
      });
    }
    if (S.marble) {
      x.fillStyle = '#0c0b0e'; x.fillRect(0, 0, N, N);
      jobs = [
        svgImg(noiseSVG(N, N, '0.0035', 3, 24, '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .16 0 0 0 -.04')),
        svgImg('<svg xmlns="http://www.w3.org/2000/svg" width="' + N + '" height="' + N + '"><filter id="v" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency="0.004" numOctaves="5" seed="21" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.4 0 0 0 1"/><feComponentTransfer><feFuncA type="table" tableValues="0 0 0 0 0 0 .1 .55 1"/></feComponentTransfer><feComposite in="SourceGraphic" operator="in"/></filter><rect width="100%" height="100%" fill="#d7c7a2" filter="url(#v)"/></svg>'),
        svgImg('<svg xmlns="http://www.w3.org/2000/svg" width="' + N + '" height="' + N + '"><filter id="v" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency="0.009" numOctaves="4" seed="5" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.6 0 0 0 1"/><feComponentTransfer><feFuncA type="table" tableValues="0 0 0 0 0 0 0 .3 .7"/></feComponentTransfer><feComposite in="SourceGraphic" operator="in"/></filter><rect width="100%" height="100%" fill="#8f8b84" filter="url(#v)"/></svg>')
      ];
      return Promise.all(jobs).then(function (im) { x.globalAlpha = 1; if (im[0]) x.drawImage(im[0], 0, 0); x.globalAlpha = .5; if (im[2]) x.drawImage(im[2], 0, 0); x.globalAlpha = .85; if (im[1]) x.drawImage(im[1], 0, 0); x.globalAlpha = 1; return finish(); });
    }
    if (S.stone) {
      x.fillStyle = '#15181c'; x.fillRect(0, 0, N, N);
      return Promise.all([svgImg(noiseSVG(N, N, '0.012', 5, 5, '0 0 0 0 .3  0 0 0 0 .33  0 0 0 0 .37  .75 0 0 0 -.1')), svgImg(noiseSVG(N, N, '0.6', 2, 8, '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .12 0 0 0 0'))])
        .then(function (im) { im.forEach(function (i) { if (i) x.drawImage(i, 0, 0); }); return finish(); });
    }
    // velvet: deep midnight blue with a soft nap
    x.fillStyle = S.dark ? '#07080b' : '#0c1424'; x.fillRect(0, 0, N, N);
    return Promise.all([svgImg(noiseSVG(N, N, '0.004', 3, 2, '0 0 0 0 .5  0 0 0 0 .6  0 0 0 0 .8  .12 0 0 0 0')), svgImg(noiseSVG(N, N, '0.7', 1, 9, '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .07 0 0 0 0'))])
      .then(function (im) { im.forEach(function (i) { if (i) x.drawImage(i, 0, 0); }); return finish(); });

    function finish() {
      return img('art/table/' + id + '.webp').then(function (art) {
        if (art) { x.drawImage(art, 0, 0, N, N); }
        var t = { tex: texFrom(c, true), nrm: texFrom(normalsFrom(c, S.nrm), true), shin: S.shin, spec: S.spec };
        texCache['s:' + id] = t; return t;
      });
    }
  }

  // the cloth, drawn at its real proportions, with the position names printed on it
  var CLOTH = {
    altar: { base: '#3b0c14', base2: '#1d050a', edge: '#d6b066', weave: true, corners: true, ink: 'rgba(230,200,140,.75)' },
    starchart: { base: '#17254a', base2: '#070c1c', edge: '#cbb58a', stars: true, ring: true, ink: 'rgba(220,205,170,.7)' },
    silk: { base: '#1c2b4a', base2: '#0a1120', edge: '#b9c6e0', sheen: true, ink: 'rgba(210,220,240,.7)' },
    runering: { paint: 'runering', base: '#111', base2: '#000', edge: '#cbb58a', ink: 'rgba(220,200,150,.7)' },
    hide: { paint: 'hide', base: '#111', base2: '#000', edge: '#c79a5e', ink: 'rgba(240,220,190,.75)' },
    birch: { paint: 'birch', base: '#111', base2: '#000', edge: '#5a4a36', ink: 'rgba(45,35,25,.75)' },
    moss: { paint: 'moss', base: '#111', base2: '#000', edge: '#a7b77a', ink: 'rgba(225,230,200,.7)' },
    baize: { base: '#1f5a3a', base2: '#0b2a1a', edge: '#c9a75a', weave: true, ink: 'rgba(230,215,170,.7)' },
    none: { clear: true, ink: 'rgba(235,220,190,.55)' }
  };
  function clothTexture(id, w, d, labels) {
    var C = CLOTH[id] || CLOTH.altar, N = 1024, c = cnv(N, N), x = c.getContext('2d'), P = N / Math.max(w, d);
    // draw in true proportions: 1 m = P px on both axes once mapped onto the cloth
    x.setTransform(N / w / P, 0, 0, N / d / P, 0, 0);
    var W = w * P, D = d * P;
    return img('art/mat/' + id + '.webp').then(function (art) {
      if (art) { x.drawImage(art, 0, 0, W, D); }
      else if (!C.clear) {
        var g = x.createRadialGradient(W / 2, D * .45, 0, W / 2, D * .45, Math.max(W, D) * .7); g.addColorStop(0, C.base); g.addColorStop(1, C.base2);
        x.fillStyle = g; x.fillRect(0, 0, W, D);
        if (C.paint && window.Room && Room.PAINT[C.paint]) Room.PAINT[C.paint](x, W, D);
        if (C.weave) { x.globalAlpha = .1; for (var i = 0; i < W; i += 3) { x.fillStyle = i % 6 ? '#000' : '#fff'; x.fillRect(i, 0, 1, D); } for (var j = 0; j < D; j += 3) { x.fillStyle = j % 6 ? '#fff' : '#000'; x.fillRect(0, j, W, 1); } x.globalAlpha = 1; }
        if (C.sheen) { var s = x.createLinearGradient(0, 0, W, D); s.addColorStop(.2, 'rgba(255,255,255,0)'); s.addColorStop(.35, 'rgba(255,255,255,.08)'); s.addColorStop(.5, 'rgba(255,255,255,0)'); s.addColorStop(.7, 'rgba(255,255,255,.05)'); s.addColorStop(.85, 'rgba(255,255,255,0)'); x.fillStyle = s; x.fillRect(0, 0, W, D); }
        if (C.stars) { var sd = 9; function rnd() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; } for (var k = 0; k < 260; k++) { x.fillStyle = 'rgba(255,250,235,' + (.25 + rnd() * .6) + ')'; x.beginPath(); x.arc(rnd() * W, rnd() * D, rnd() < .1 ? 1.6 : .7, 0, 7); x.fill(); } }
        if (C.ring) { x.strokeStyle = 'rgba(203,181,138,.28)'; x.lineWidth = 1.2; var R = Math.min(W, D) * .46; x.beginPath(); x.arc(W / 2, D / 2, R, 0, 7); x.stroke(); x.beginPath(); x.arc(W / 2, D / 2, R * .92, 0, 7); x.stroke(); for (var a = 0; a < 72; a++) { var an = a / 72 * Math.PI * 2, r1 = a % 6 ? R * .97 : R * .93; x.beginPath(); x.moveTo(W / 2 + Math.cos(an) * r1, D / 2 + Math.sin(an) * r1); x.lineTo(W / 2 + Math.cos(an) * R, D / 2 + Math.sin(an) * R); x.stroke(); } }
        // hem: a darker edge, then a stitched border
        var hem = x.createLinearGradient(0, 0, 0, 14); x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 10; x.strokeRect(5, 5, W - 10, D - 10);
        x.strokeStyle = C.edge; x.globalAlpha = .8; x.lineWidth = 1.6; x.strokeRect(16, 16, W - 32, D - 32); x.globalAlpha = .45; x.lineWidth = 1; x.strokeRect(22, 22, W - 44, D - 44); x.globalAlpha = 1;
        if (C.corners) [[0, 0, 1, 1], [W, 0, -1, 1], [0, D, 1, -1], [W, D, -1, -1]].forEach(function (k) {
          x.save(); x.translate(k[0], k[1]); x.scale(k[2], k[3]); x.strokeStyle = C.edge; x.lineWidth = 1.4;
          x.beginPath(); x.moveTo(28, 70); x.bezierCurveTo(34, 44, 44, 34, 70, 28); x.stroke(); x.beginPath(); x.arc(30, 30, 4, 0, 7); x.fillStyle = C.edge; x.fill();
          x.beginPath(); x.moveTo(38, 54); x.quadraticCurveTo(46, 46, 54, 38); x.stroke(); x.restore();
        });
      }
      // position names printed under each card
      x.textAlign = 'center'; x.textBaseline = 'top'; x.fillStyle = C.ink;
      labels.forEach(function (l) {
        var fs = Math.max(9, CW * P * .14); x.font = '500 ' + fs.toFixed(1) + 'px Georgia, serif';
        var t = l.text, max = (GAPX - .004) * P; while (x.measureText(t).width > max && t.length > 3) t = t.slice(0, -2) + '…';
        x.fillText(t, (l.x + w / 2) * P, (l.z + d / 2 + CH / 2 + .006) * P);
      });
      var t = texFrom(c, false); return t;
    });
  }
  // the side of a deck (or a book's pages): many thin stacked edges, cream with a hint of gilt
  function edgeTexture(gilt) {
    var k = gilt ? 'edgeG' : 'edgeP'; if (texCache[k]) return texCache[k];
    var c = cnv(64, 256), x = c.getContext('2d');
    x.fillStyle = gilt ? '#d8c59a' : '#e6dcc4'; x.fillRect(0, 0, 64, 256);
    for (var i = 0; i < 64; i++) {
      var y = i * 4, v = (i * 37) % 7;
      x.fillStyle = v < 2 ? 'rgba(90,70,40,.45)' : v < 4 ? 'rgba(255,248,230,.55)' : gilt ? 'rgba(201,165,92,.5)' : 'rgba(150,130,100,.3)';
      x.fillRect(0, y, 64, 1 + (v % 2));
    }
    return (texCache[k] = texFrom(c, true));
  }
  // wax: brighter toward the lit top, as if the flame shines through it
  function waxTexture() {
    if (texCache.wax) return texCache.wax;
    var c = cnv(64, 256), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#fff1d6'); g.addColorStop(.18, '#e9cfa4'); g.addColorStop(.6, '#a88d6c'); g.addColorStop(1, '#5c4936');
    x.fillStyle = g; x.fillRect(0, 0, 64, 256);
    x.globalAlpha = .25; for (var i = 0; i < 30; i++) { x.fillStyle = i % 2 ? '#fff' : '#7a6450'; x.fillRect(0, 20 + i * 7 + (i * 13) % 5, 64, 1); }
    return (texCache.wax = texFrom(c));
  }
  // a soft rounded shadow that sits under each card where it touches the cloth
  function blobTexture() {
    if (texCache.blob) return texCache.blob;
    var c = cnv(128, 256), x = c.getContext('2d');
    x.filter = 'blur(9px)'; x.fillStyle = '#fff';
    x.beginPath(); if (x.roundRect) x.roundRect(22, 22, 84, 212, 10); else x.rect(22, 22, 84, 212); x.fill();
    return (texCache.blob = texFrom(c));
  }
  // the little book of spreads: worn leather with a gilt border
  function bookTexture() {
    if (texCache.book) return texCache.book;
    var c = cnv(256, 512), x = c.getContext('2d'), g = x.createRadialGradient(128, 230, 20, 128, 256, 300);
    g.addColorStop(0, '#4a2418'); g.addColorStop(1, '#1c0b07'); x.fillStyle = g; x.fillRect(0, 0, 256, 512);
    x.globalAlpha = .12; for (var i = 0; i < 900; i++) { x.fillStyle = i % 2 ? '#000' : '#c79a6a'; x.fillRect(Math.random() * 256, Math.random() * 512, 2, 2); } x.globalAlpha = 1;
    x.strokeStyle = '#caa45f'; x.lineWidth = 3; x.strokeRect(16, 16, 224, 480); x.lineWidth = 1.2; x.strokeRect(26, 26, 204, 460);
    x.beginPath(); x.arc(128, 220, 34, 0, 7); x.stroke(); x.beginPath(); x.arc(128, 220, 22, 0, 7); x.stroke();
    for (var k = 0; k < 12; k++) { var a = k / 12 * Math.PI * 2; x.beginPath(); x.moveTo(128 + Math.cos(a) * 38, 220 + Math.sin(a) * 38); x.lineTo(128 + Math.cos(a) * 50, 220 + Math.sin(a) * 50); x.stroke(); }
    x.fillStyle = '#caa45f'; x.textAlign = 'center'; x.font = '600 30px Georgia, serif'; x.fillText('SPREADS', 128, 330);
    x.font = 'italic 20px Georgia, serif'; x.fillText('and how to read them', 128, 362);
    return (texCache.book = texFrom(c));
  }
  function glowTexture() {
    if (texCache.glow) return texCache.glow;
    var c = cnv(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return (texCache.glow = texFrom(c));
  }
  function flameTexture() {
    if (texCache.flame) return texCache.flame;
    var c = cnv(64, 128), x = c.getContext('2d');
    var g = x.createRadialGradient(32, 92, 2, 32, 80, 40); g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(.35, 'rgba(255,200,90,.95)'); g.addColorStop(.75, 'rgba(255,110,20,.5)'); g.addColorStop(1, 'rgba(255,80,0,0)');
    x.fillStyle = g; x.beginPath(); x.moveTo(32, 8); x.bezierCurveTo(52, 60, 50, 118, 32, 120); x.bezierCurveTo(14, 118, 12, 60, 32, 8); x.fill();
    return (texCache.flame = texFrom(c));
  }

  /* ---------- lights ---------- */
  var LIGHT = {
    candle: { col: [1.0, 0.7, 0.42], pow: 2.1, fall: 9, amb: [0.03, 0.022, 0.02], fill: [0.02, 0.017, 0.015], expo: 1.25, candle: true },
    moon: { col: [0.55, 0.68, 1.0], pow: 1.25, fall: 0.06, amb: [0.025, 0.03, 0.05], fill: [0.012, 0.016, 0.03], expo: 1.25, far: true },
    spot: { col: [1.0, 0.9, 0.74], pow: 3.4, fall: 2.2, amb: [0.012, 0.011, 0.01], fill: [0.008, 0.008, 0.008], expo: 1.2, spot: true },
    soft: { col: [1.0, 0.93, 0.84], pow: 1.6, fall: 0.6, amb: [0.07, 0.065, 0.06], fill: [0.06, 0.055, 0.05], expo: 1.1 }
  };

  /* ---------- building the table for a reading ----------
   * One scene lasts from the closed deck, through the shuffle and the fan you pick from, to the laid-out reading.
   * phase: 'deck' (deck closed on the cloth), 'fan' (spread out to choose from), 'reading' (cards in their positions). */
  var DECK_N = 78, DH = .016, STONES = false;
  function build(o) {
    var s = { o: o, cards: [], ready: false, t0: performance.now(), phase: 'deck', pack: [], pile: [], deckCount: DECK_N, shuffle: null, hover: -1 };
    var lay = o.layout, maxX = 0, maxY = 0; lay.forEach(function (c) { maxX = Math.max(maxX, c.x); maxY = Math.max(maxY, c.y); });
    var spreadW = maxX * GAPX + CW, spreadD = maxY * GAPZ + CH + .02;
    var TOP = .13; s.x0 = -spreadW / 2 + CW / 2; s.z0 = -spreadD / 2 + CH / 2 + TOP / 2;
    s.clothW = Math.max(.36, spreadW + .12); s.clothD = Math.max(.3, spreadD + .1) + TOP;
    s.tableW = Math.max(1.1, s.clothW + .5); s.tableD = Math.max(.8, s.clothD + .42);
    s.spreadW = spreadW; s.spreadD = spreadD + TOP;
    s.cardsMidZ = s.z0 + maxY * GAPZ / 2 + .008; // the middle of the laid-out cards (labels included)
    s.slots = lay.map(function (c, i) { return { x: s.x0 + c.x * GAPX, z: s.z0 + c.y * GAPZ, cross: !!c.cross, jitter: ((i * 73) % 7 - 3) * 0.004 }; });
    var labels = lay.filter(function (c) { return !c.cross; }).map(function (c) { return { x: s.x0 + c.x * GAPX, z: s.z0 + c.y * GAPZ, text: c.label }; });
    // the deck sits at the far right of the cloth, the candle at the far left; picked cards gather at the near edge
    s.deck = { x: s.clothW / 2 - .075, z: -s.clothD / 2 + .085 };
    s.candle = { x: -s.clothW / 2 + .06, z: -s.clothD / 2 + .065 };
    s.pileAt = { x: 0, z: s.clothD / 2 - .085 };
    s.book = { x: (s.candle.x + s.deck.x) / 2 - .005, z: -s.clothD / 2 + .072, yaw: -.12 };
    var halfW = Math.min(s.clothW / 2 - .05, .26), R = .42;
    s.arc = { R: R, amax: Math.asin(halfW / R), cz: -.035 + R };
    for (var i = 0; i < DECK_N; i++) s.pack.push({ i: i, vis: false, picked: false, x: s.deck.x, y: DH, z: s.deck.z, yaw: 0, anim: null });
    s.meshes = {
      table: box(s.tableW, .045, s.tableD, 1 / 0.7), floor: quadXZ(8, 8), cloth: quadXZ(s.clothW, s.clothD), card: quadXZ(CW, CH),
      deck: box(CW, DH, CH, 0), blob: quadXZ(CW + .016, CH + .016), candle: cylinder(.017, .085, 28), book: box(.07, .016, .094, 0), cover: quadXZ(.07, .094), wick: quadXY(.012, .03), glow: quadXY(.3, .3)
    };
    var room = o.room;
    return Promise.all([surfaceTexture(room.surface), clothTexture(room.mat, s.clothW, s.clothD, labels), o.back]).then(function (r) {
      s.surface = r[0]; s.cloth = r[1]; s.back = r[2] ? texFrom(r[2]) : white;
      s.ready = true; return s;
    });
  }
  // where card i of the fan lies (and where it lifts to when your finger is over it)
  function arcPos(s, i, lifted) {
    var a = -s.arc.amax + 2 * s.arc.amax * i / (DECK_N - 1), R = s.arc.R - (lifted ? .028 : 0);
    return { x: R * Math.sin(a), z: s.arc.cz - R * Math.cos(a), y: .0026 + i * .00006 + (lifted ? .006 : 0), yaw: -a };
  }
  function animate(it, to, dur, delay, arc, done) {
    it.anim = { f: { x: it.x, y: it.y, z: it.z, yaw: it.yaw }, t: to, t0: performance.now() + (delay || 0), dur: dur, arc: arc || 0, done: done };
  }
  function stepItem(it, now) {
    var A = it.anim; if (!A) return false;
    var t = (now - A.t0) / A.dur; if (t < 0) return true;
    if (A.start) { A.start(); A.start = null; }
    t = clamp(t, 0, 1); var e = ease(t);
    it.x = lerp(A.f.x, A.t.x, e); it.z = lerp(A.f.z, A.t.z, e); it.yaw = lerp(A.f.yaw, A.t.yaw, e);
    it.y = lerp(A.f.y, A.t.y, e) + Math.sin(t * Math.PI) * A.arc;
    if (t >= 1) { it.anim = null; if (A.done) A.done(); }
    return true;
  }
  function deckTop(s) { return DH * s.deckCount / DECK_N; }
  // spread the deck out into a fan across the cloth
  function toFan(s, instant) {
    s.phase = 'fan';
    s.pack.forEach(function (it, i) {
      if (it.picked) return;
      var to = arcPos(s, i, false);
      if (instant) { it.vis = true; it.x = to.x; it.y = to.y; it.z = to.z; it.yaw = to.yaw; return; }
      it.x = s.deck.x; it.z = s.deck.z; it.y = deckTop(s); it.yaw = 0;
      animate(it, to, 420, i * 9, .02);
      it.anim.start = function () { it.vis = true; s.deckCount = Math.max(0, s.deckCount - 1); };
    });
    if (instant) s.deckCount = 0;
  }
  function pileSpot(s, k) { return { x: s.pileAt.x + ((k * 37) % 5 - 2) * .0015, z: s.pileAt.z + ((k * 53) % 5 - 2) * .0012, y: .0026 + k * .0005, yaw: ((k * 29) % 9 - 4) * .02 }; }
  function toPile(s, i, instant, delay) {
    var it = s.pack[i]; if (!it || it.picked) return;
    it.picked = true; it.vis = true; var k = s.pile.length; s.pile.push(i);
    var to = pileSpot(s, k);
    if (instant) { it.x = to.x; it.y = to.y; it.z = to.z; it.yaw = to.yaw; it.anim = null; return; }
    animate(it, to, 520, delay || 0, .05);
  }
  // the cards nobody chose sweep back into the deck
  function gather(s, all, delayBase) {
    var n = 0;
    s.pack.forEach(function (it) {
      if (!it.vis || (it.picked && !all)) return;
      var d = (delayBase || 0) + (n++) * 6;
      animate(it, { x: s.deck.x, z: s.deck.z, y: deckTop(s) + .004, yaw: 0 }, 380, d, .015, function () { it.vis = false; s.deckCount = Math.min(DECK_N, s.deckCount + 1); });
      if (all) it.picked = false;
    });
    if (all) s.pile = [];
  }
  // the reading: each chosen card goes from the pile (or the deck) to its position
  function setReading(s, cards, deal, fromPile) {
    s.phase = 'reading';
    s.cards = cards.map(function (c, i) {
      var sl = s.slots[i] || { x: 0, z: 0, jitter: 0 };
      return { i: i, x: sl.x, z: sl.z, y: sl.cross ? .0045 : .0025, cross: sl.cross, yaw: (sl.cross ? Math.PI / 2 : 0) + (c.spin ? Math.PI : 0) + sl.jitter,
        up: !!c.up, flip: c.up ? 1 : 0, lift: 0, tex: null, dealT: deal ? -1 : 1, flipAnim: null, from: null };
    });
    s.dealFromPile = !!fromPile; s.dealT0 = performance.now() + (fromPile ? 650 : 250);
    if (!deal) s.pile.forEach(function (pi) { s.pack[pi].vis = false; });
    cards.forEach(function (c, i) { Promise.resolve(c.face).then(function (cv) { if (cv && !s.dead) { s.cards[i].tex = texFrom(cv); kick(); } }); });
  }

  /* ---------- the shuffle: three styles, all just for the eye ---------- */
  function shufflePieces(s, now) {
    var sh = s.shuffle, t = (now - sh.t0) / 1000, d = s.deck, out = [];
    function boxAt(x, z, h, yaw) { out.push({ box: true, x: x, z: z, h: Math.max(h, .0004), yaw: yaw || 0 }); }
    function card(x, y, z, yaw) { out.push({ box: false, x: x, y: y, z: z, yaw: yaw || 0 }); }
    if (sh.style === 'riffle') {
      var sp = .045 * ease(clamp(t / .3, 0, 1)) * (1 - ease(clamp((t - 1.15) / .3, 0, 1))), q = clamp((t - .3) / .85, 0, 1);
      if (t < 1.15) { boxAt(d.x - sp, d.z, DH / 2 * (1 - q), .06); boxAt(d.x + sp, d.z, DH / 2 * (1 - q), -.06); }
      if (q > 0) boxAt(d.x, d.z, DH * q, 0);
      if (t >= 1.15) { out.length = 0; boxAt(d.x, d.z, DH, 0); }
      for (var k = 0; k < 22; k++) {
        var ts = .3 + k * .036, f = (t - ts) / .11; if (f < 0 || f > 1) continue;
        var side = k % 2 ? 1 : -1, qq = clamp((ts - .3) / .85, 0, 1), e = ease(f);
        card(lerp(d.x + side * sp, d.x, e), lerp(DH / 2 * (1 - qq) + .002, DH * qq + .002, e) + Math.sin(f * Math.PI) * .012, d.z, lerp(-side * .06, 0, e));
      }
      return { pieces: out, done: t >= 1.5 };
    }
    if (sh.style === 'overhand') {
      var j = Math.floor(t / .38), f2 = (t % .38) / .38;
      if (j > 3) { boxAt(d.x, d.z, DH, 0); return { pieces: out, done: true }; }
      boxAt(d.x, d.z, DH * .75, 0);
      var e2 = ease(f2), up = Math.sin(f2 * Math.PI);
      out.push({ box: true, x: d.x + up * .012, z: d.z + up * .035, h: DH / 4, base: lerp(DH * .75, DH * .75, e2) + up * .05, yaw: up * .15 });
      return { pieces: out, done: false };
    }
    // wash: cards slide out across the cloth, swirl, and gather back
    var gone = clamp(t / .45, 0, 1), back = clamp((t - 1.55) / .45, 0, 1);
    boxAt(d.x, d.z, DH * (1 - gone * .85 + back * .85), 0);
    for (var w = 0; w < 30; w++) {
      var seed = (w * 9301 + 49297) % 233280 / 233280, th = w / 30 * Math.PI * 2 + seed, r = .05 + seed * .1, t0 = w * .012;
      var out1 = ease(clamp((t - t0) / .45, 0, 1)), ret = ease(clamp((t - 1.55 - t0) / .42, 0, 1));
      if (t < t0 || ret >= 1) continue;
      var swirl = clamp((t - .45) / 1.1, 0, 1), ang = th + (w % 2 ? 1 : -1) * 1.9 * ease(swirl), cx = 0, cz = .01;
      var sx = cx + Math.cos(ang) * r, sz = cz + Math.sin(ang) * r * .8, yaw = seed * 6 + ang * 1.3;
      var x = lerp(lerp(d.x, sx, out1), d.x, ret), z = lerp(lerp(d.z, sz, out1), d.z, ret);
      card(x, .0026 + w * .0003, z, lerp(lerp(0, yaw, out1), 0, ret));
    }
    return { pieces: out, done: t >= 2.05 };
  }

  /* ---------- camera ---------- */
  function fitDist() {
    var a = canvas.width / canvas.height, half = Math.max((scene.clothW + .03) / 2 / a, (scene.clothD + .03) / 2), f = 0.75;
    return half / Math.tan(f / 2) * 1.05 + .02;
  }
  // while choosing, the view leans in over the fan
  function fanHome() {
    var s = scene, a = canvas.width / canvas.height, half = Math.max((s.arc.R * Math.sin(s.arc.amax) + .05) / a, .16);
    return { yaw: 0, pitch: 1.42, dist: half / Math.tan(.375) * 1.02, tx: 0, tz: s.arc.cz - s.arc.R + .06 };
  }
  function viewFor() { return scene && scene.phase === 'fan' ? fanHome() : home(); }
  function home() {
    var s = scene;
    if (s && s.phase === 'reading') {
      // lean in over the cards themselves; the candle, book and deck sit just past the top edge
      var a = canvas.width / canvas.height, w = s.spreadW + .05, d = s.spreadD - .13 + .06;
      var half = Math.max(w / 2 / a, d / 2), cz = s.cardsMidZ;
      return { yaw: 0, pitch: 1.45, dist: half / Math.tan(.375) * 1.04, tx: 0, tz: cz };
    }
    return { yaw: 0, pitch: 1.42, dist: fitDist(), tx: 0, tz: .0 };
  }
  function eye() {
    var cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    return [cam.tx + Math.sin(cam.yaw) * cp * cam.dist, sp * cam.dist, cam.tz + Math.cos(cam.yaw) * cp * cam.dist];
  }
  function goTo(g, ms) { cam.goal = { from: { yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist, tx: cam.tx, tz: cam.tz }, to: g, t0: performance.now(), ms: ms || 700 }; kick(); }

  /* ---------- drawing ---------- */
  var VPm = null, LVPm = null, eyeV = null, lightPos = [0, .2, 0], flick = 1;
  function setCommon(prog, shadowPass) {
    var u = prog.u;
    if (shadowPass) { gl.uniformMatrix4fv(u.uLVP, false, LVPm); return; }
    gl.uniformMatrix4fv(u.uVP, false, VPm); gl.uniformMatrix4fv(u.uLVP, false, LVPm);
    var L = LIGHT[opts.room.light] || LIGHT.candle;
    gl.uniform3fv(u.uLPos, lightPos); gl.uniform3fv(u.uLCol, L.col); gl.uniform1f(u.uLPow, L.pow * flick * (L.candle ? Math.max(1, 1 + (scene.clothD - .45) * 2.6) : 1)); gl.uniform1f(u.uFall, L.fall);
    gl.uniform3fv(u.uAmb, L.amb); gl.uniform3fv(u.uFill, L.fill); gl.uniform1f(u.uExpo, L.expo);
    gl.uniform3fv(u.uCam, eyeV); gl.uniform1f(u.uSpotCos, L.spot ? Math.cos(.62) : 0); gl.uniform3fv(u.uSpotDir, [0, -1, 0]);
    gl.uniform2fv(u.uFadeC, [0, 0]); gl.uniform1f(u.uFadeR, Math.max(scene.tableW, scene.tableD) * .55);
    gl.uniform1f(u.uTexel, 1 / SHADOW);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, shadowTex); gl.uniform1i(u.uSM, 3);
    gl.uniform1i(u.uTex, 0); gl.uniform1i(u.uTex2, 1); gl.uniform1i(u.uNrm, 2);
  }
  function draw(prog, m, model, mat, shadowPass) {
    var u = prog.u;
    gl.bindBuffer(gl.ARRAY_BUFFER, m.p); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(0);
    if (!shadowPass && prog !== PG) { gl.bindBuffer(gl.ARRAY_BUFFER, m.nr); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(1); }
    else gl.disableVertexAttribArray(1);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.uv); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(2);
    gl.uniformMatrix4fv(u.uM, false, model);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, mat.tex || white);
    if (shadowPass) { gl.uniform1i(u.uTex, 0); gl.uniform1f(u.uCut, mat.cut || 0); }
    else {
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, mat.tex2 || mat.tex || white);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, mat.nrm || flat);
      gl.uniform1f(u.uTwo, mat.two ? 1 : 0); gl.uniform1f(u.uShOn, mat.noSh ? 0 : 1); gl.uniform1f(u.uHasNrm, mat.nrm ? 1 : 0); gl.uniform1f(u.uNrmStr, mat.nrmStr || 1);
      gl.uniform1f(u.uShin, mat.shin || 8); gl.uniform1f(u.uSpec, mat.spec || 0); gl.uniform1f(u.uEmis, mat.emis || 0); gl.uniform1f(u.uCut, mat.cut || 0);
      if (u.uTrue) gl.uniform1f(u.uTrue, mat.trueColor || 0);
      gl.uniform3fv(u.uTint, mat.tint || [1, 1, 1]); gl.uniform2fv(u.uUvScale, mat.uvs || [1, 1]);
    }
    var soft = !shadowPass && ext.deriv && (mat.cut || 0) > .3 && prog === P;
    if (soft) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
    if (soft) gl.disable(gl.BLEND);
  }
  function cardModel(c) {
    var dealt = c.dealT, x = c.x, y = c.y, z = c.z, yaw = c.yaw;
    if (dealt < 1) {
      // flying from the pile you chose (or the top of the deck) in an arc
      var t = ease(clamp(dealt, 0, 1)), o0 = scene.dealFromPile ? pileSpot(scene, c.i) : { x: scene.deck.x, z: scene.deck.z, y: deckTop(scene) + .002, yaw: .4 };
      x = lerp(o0.x, c.x, t); z = lerp(o0.z, c.z, t); y = lerp(o0.y, c.y, t) + Math.sin(t * Math.PI) * .07; yaw = lerp(o0.yaw, c.yaw, t);
    }
    var flipA = Math.PI * (1 - c.flip), lift = Math.sin(c.flip * Math.PI) * .05 + c.lift;
    // turn over around the card's long edge, rising a little as it goes
    return M4.mul(M4.tr(x, y + lift, z), M4.mul(M4.ry(yaw), M4.rz(flipA)));
  }
  function scenePass(prog, shadowPass) {
    var s = scene, R = opts.room;
    var tbl = { tex: s.surface.tex, nrm: s.surface.nrm, nrmStr: 1, shin: s.surface.shin, spec: s.surface.spec, uvs: [1, 1] };
    if (!shadowPass) draw(prog, s.meshes.floor, M4.tr(0, -.76, 0), { tex: white, tint: [.015, .012, .01], shin: 2 });
    if (!shadowPass) draw(prog, s.meshes.table, M4.id(), tbl);
    if (!shadowPass) draw(prog, s.meshes.cloth, M4.tr(0, .0004, 0), { tex: s.cloth, cut: .02, shin: CLOTH[R.mat] && CLOTH[R.mat].sheen ? 18 : 4, spec: CLOTH[R.mat] && CLOTH[R.mat].sheen ? .25 : .03 }, shadowPass);
    if (!shadowPass) blobPass();
    // the deck: its back on top, pale card edges on the sides (or the pieces of a shuffle in progress)
    function deckBox(x, z, h, yaw, base) {
      if (h <= .0002) return; base = base || 0;
      if (STONES) {
        // a small mound of blank stones: the middle ones sit on top of the outer ones
        var n = Math.max(1, Math.round(h / DH * DECK_N)), rmax = .011 * Math.sqrt(n);
        for (var k = n - 1; k >= 0; k--) {
          var a = k * 2.399 + yaw, r = .011 * Math.sqrt(k);
          back(x + Math.cos(a) * r, base + .0012 + (rmax - r) * .22 + (k % 3) * .0004, z + Math.sin(a) * r * .9, a * 1.7);
        }
        return;
      }
      draw(prog, s.meshes.deck, M4.mul(M4.tr(x, base + h, z), M4.mul(M4.ry(yaw), M4.sc(1, h / DH, 1))), { tex: edgeTexture(true), uvs: [1, 1 / DH], shin: 10, spec: .08, noSh: true }, shadowPass);
      draw(prog, s.meshes.card, M4.mul(M4.tr(x, base + h + .0003, z), M4.ry(yaw)), { tex: s.back, cut: .5, shin: 14, spec: .1, noSh: true, trueColor: .85 }, shadowPass);
    }
    function back(x, y, z, yaw) { draw(prog, s.meshes.card, M4.mul(M4.tr(x, y, z), M4.ry(yaw)), { tex: s.back, cut: .5, shin: 14, spec: .1, noSh: true, trueColor: .85 }, shadowPass); }
    var dk = s.deck;
    if (s.shufflePieces) s.shufflePieces.forEach(function (pc) { if (pc.box) deckBox(pc.x, pc.z, pc.h, pc.yaw, pc.base); else back(pc.x, pc.y, pc.z, pc.yaw); });
    else deckBox(dk.x, dk.z, deckTop(s), 0);
    s.pack.forEach(function (it) { if (it.vis) back(it.x, it.y, it.z, it.yaw); });
    var bm = M4.mul(M4.tr(s.book.x, .016, s.book.z), M4.ry(s.book.yaw));
    draw(prog, s.meshes.book, bm, { tex: edgeTexture(false), uvs: [1, 1 / .016], tint: [.92, .88, .8], shin: 6, spec: .04, noSh: true }, shadowPass);
    draw(prog, s.meshes.cover, M4.mul(M4.tr(s.book.x, .0163, s.book.z), M4.ry(s.book.yaw)), { tex: bookTexture(), shin: 22, spec: .18, noSh: true }, shadowPass);
    if (R.light === 'candle') {
      var cm = M4.tr(s.candle.x, 0, s.candle.z);
      draw(prog, s.meshes.candle, cm, { tex: waxTexture(), tint: [1, .9, .76], shin: 14, spec: .12, emis: .32, noSh: true }, shadowPass);
    }
    s.cards.forEach(function (c) {
      if (c.dealT < 0) return;
      draw(prog, s.meshes.card, cardModel(c), { tex: c.tex || s.back, tex2: s.back, two: true, cut: .5, shin: 14, spec: .1, noSh: true, trueColor: .85 }, shadowPass);
    });
  }
  function blobPass() {
    var s = scene;
    gl.useProgram(PG.p); gl.uniformMatrix4fv(PG.u.uVP, false, VPm);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_COLOR); gl.depthMask(false);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, blobTexture()); gl.uniform1i(PG.u.uTex, 0); gl.uniform3fv(PG.u.uCol, [1, 1, 1]);
    var dk = s.deck; gl.uniform1f(PG.u.uA, .7 * Math.min(1, s.deckCount / 6 + (s.shufflePieces ? 1 : 0)));
    draw(PG, s.meshes.blob, M4.tr(dk.x + .003, .0006, dk.z + .004), { tex: blobTexture() }, true);
    gl.uniform1f(PG.u.uA, .6); draw(PG, s.meshes.blob, M4.mul(M4.tr(s.book.x + .002, .0006, s.book.z + .003), M4.ry(s.book.yaw)), { tex: blobTexture() }, true);
    if (s.pile.length) { var pv = s.pile.filter(function (i) { return s.pack[i].vis && !s.pack[i].anim; }).length; if (pv) { gl.uniform1f(PG.u.uA, .55); draw(PG, s.meshes.blob, M4.tr(s.pileAt.x + .002, .0006, s.pileAt.z + .003), { tex: blobTexture() }, true); } }
    s.cards.forEach(function (c) {
      if (c.dealT < 0) return;
      var m = cardModel(c), lift = m[13] - c.y; gl.uniform1f(PG.u.uA, Math.max(0, .62 - lift * 9));
      draw(PG, s.meshes.blob, M4.mul(M4.tr(m[12] + .002, c.cross ? .0027 : .0007, m[14] + .003), M4.ry(c.yaw)), { tex: blobTexture() }, true);
    });
    gl.depthMask(true); gl.disable(gl.BLEND); gl.useProgram(P.p);
  }
  function glowPass() {
    if (opts.room.light !== 'candle') return;
    var s = scene, fx = s.candle.x, fz = s.candle.z, fy = .087;
    gl.useProgram(PG.p); gl.uniformMatrix4fv(PG.u.uVP, false, VPm);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    var face = Math.atan2(eyeV[0] - fx, eyeV[2] - fz), tilt = -cam.pitch;
    gl.uniform1f(PG.u.uA, flick);
    gl.uniform3fv(PG.u.uCol, [1, .85, .6]);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, flameTexture()); gl.uniform1i(PG.u.uTex, 0);
    draw(PG, s.meshes.wick, M4.mul(M4.tr(fx, fy, fz), M4.mul(M4.ry(face), M4.mul(M4.rx(tilt * .8), M4.sc(1, .9 + flick * .15, 1)))), { tex: flameTexture() }, true);
    gl.uniform3fv(PG.u.uCol, [.5, .3, .12]); gl.bindTexture(gl.TEXTURE_2D, glowTexture());
    draw(PG, s.meshes.glow, M4.mul(M4.tr(fx, fy + .002, fz), M4.mul(M4.ry(face), M4.mul(M4.rx(tilt), M4.tr(0, -.15, 0)))), { tex: glowTexture() }, true);
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
  function frame(now) {
    raf = 0;
    if (!scene || !scene.ready || !canvas.isConnected) return;
    var dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    var busy = false;
    scene.pack.forEach(function (it) { if (stepItem(it, now)) busy = true; });
    if (scene.shuffle) {
      var r = shufflePieces(scene, now); scene.shufflePieces = r.pieces; busy = true;
      if (r.done) { var cb = scene.shuffle.done; scene.shuffle = null; scene.shufflePieces = null; if (cb) cb(); }
    }
    // deal
    scene.cards.forEach(function (c, i) {
      if (c.dealT < 1) {
        var start = scene.dealT0 + i * (scene.cards.length > 6 ? 90 : 140);
        if (now >= start) {
          if (c.dealT < 0) { c.dealT = 0; if (scene.dealFromPile && scene.pile[i] != null) scene.pack[scene.pile[i]].vis = false; if (opts.onDealTick) opts.onDealTick(i); }
          c.dealT = Math.min(1, c.dealT + dt / .55);
        }
        busy = true;
      }
      if (c.flipAnim) {
        var f = c.flipAnim, t = clamp((now - f.t0) / 700, 0, 1); c.flip = ease(t); busy = true;
        if (t >= 1) { c.flipAnim = null; c.up = true; if (f.done) f.done(); }
      }
    });
    if (cam.goal) {
      var g = cam.goal, t = ease(clamp((now - g.t0) / g.ms, 0, 1));
      ['yaw', 'pitch', 'dist', 'tx', 'tz'].forEach(function (k) { cam[k] = lerp(g.from[k], g.to[k], t); });
      if (t >= 1) cam.goal = null; busy = true;
    }
    // light
    var L = LIGHT[opts.room.light] || LIGHT.candle;
    if (L.candle) { flick = .9 + Math.sin(now / 90) * .03 + Math.sin(now / 37) * .025 + Math.sin(now / 211) * .04; lightPos = [scene.candle.x + Math.sin(now / 150) * .002, .11, scene.candle.z]; }
    else if (L.far) { flick = 1; lightPos = [-1.6, 2.4, -1.2]; }
    else if (L.spot) { flick = 1; lightPos = [0, .95, .05]; }
    else { flick = 1; lightPos = [.4, 1.3, .9]; }
    render();
    // battery: full speed only while something moves; the candle keeps flickering at a gentle
    // 12 fps for a few seconds after you stop touching, then the table holds still and draws nothing
    if (busy) kick(0);
    else if (now < idleAt) kick(33);
    else if (L.candle && !document.documentElement.classList.contains('still') && now < idleAt + 6000) kick(83);
    else { flick = .92; }
  }
  function render() {
    var w = canvas.width, h = canvas.height;
    var e = eye(); eyeV = e;
    VPm = M4.mul(M4.persp(.75, w / h, .02, 12), M4.look(e, [cam.tx, 0, cam.tz], [0, 1, 0]));
    var tgt = [0, 0, 0], ld = Math.hypot(lightPos[0], lightPos[1], lightPos[2]);
    var span = Math.max(scene.tableW, scene.tableD) * .62, fov = 2 * Math.atan(span / ld) * 1.05;
    LVPm = M4.mul(M4.persp(Math.min(fov, 2.4), 1, Math.max(.05, ld * .45), ld * 3 + .5), M4.look(lightPos, tgt, [0, 0, -1]));
    // 1) shadow map
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFB); gl.viewport(0, 0, SHADOW, SHADOW);
    gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.useProgram(PS.p); setCommon(PS, true); scenePass(PS, true);
    // 2) the scene
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h);
    gl.clearColor(.006, .005, .005, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(P.p); setCommon(P, false); scenePass(P, false);
    glowPass();
  }
  function kick(delay) {
    if (raf) return;
    if (delay) { raf = setTimeout(function () { raf = 0; raf = requestAnimationFrame(frame); }, delay); return; }
    raf = requestAnimationFrame(frame);
  }
  // nothing draws while the app is in the background or the screen is off
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else if (scene && scene.ready && canvas && canvas.isConnected) { idleAt = performance.now() + 400; kick(); }
  });
  function stop() { if (raf) { cancelAnimationFrame(raf); clearTimeout(raf); raf = 0; } }
  function resize() {
    if (!canvas.isConnected) return;
    var r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, quality === 'low' ? 1 : window.ARCHIVE ? 2 : 3); // a phone browser has less to spare than the app
    var w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; }
  }

  /* ---------- touch ---------- */
  var ptrs = {}, gesture = null;
  function ray(cx, cy) {
    var r = canvas.getBoundingClientRect(), nx = (cx - r.left) / r.width * 2 - 1, ny = 1 - (cy - r.top) / r.height * 2;
    var e = eye(), f = norm(sub([cam.tx, 0, cam.tz], e)), rt = norm(cross(f, [0, 1, 0])), up = cross(rt, f), t = Math.tan(.75 / 2), a = r.width / r.height;
    return { e: e, dir: norm(add(f, add(scl(rt, nx * t * a), scl(up, ny * t)))) };
  }
  function hitPlane(cx, cy, y) { var R = ray(cx, cy), k = (y - R.e[1]) / R.dir[1]; return k > 0 ? [R.e[0] + R.dir[0] * k, R.e[2] + R.dir[2] * k] : null; }
  // which card of the fan is under the finger (skipping ones already chosen)
  function fanIndex(cx, cy) {
    var s = scene, h = hitPlane(cx, cy, .004); if (!h) return -1;
    var dx = h[0], dz = s.arc.cz - h[1], r = Math.hypot(dx, dz);
    // a thumb sliding along usually sits below the cards, covering them: keep reading it there instead of dropping the card
    if (r - s.arc.R > CH * 1.2 || s.arc.R - r > CH * 4) return -1;
    var a = Math.atan2(dx, dz), lo = -s.arc.amax, hi = s.arc.amax;
    // the end cards sit at the screen's edges, where a thumb can't land (and the back gesture lives there).
    // So the whole fan is reached a little inside the edges: a finger 56px from either edge counts as the end card.
    var rc = canvas.getBoundingClientRect(), hl = hitPlane(rc.left + 56, cy, .004), hr = hitPlane(rc.right - 56, cy, .004);
    if (hl && hr) {
      var al = Math.atan2(hl[0], s.arc.cz - hl[1]), ar = Math.atan2(hr[0], s.arc.cz - hr[1]);
      if (ar > al) { lo = Math.max(lo, al); hi = Math.min(hi, ar); }
    }
    var f = clamp((a - lo) / (hi - lo), 0, 1) * (DECK_N - 1), i = Math.round(f);
    // stay on the lifted card until the finger is clearly over the next one, so the lift doesn't flicker back and forth
    if (s.hover >= 0 && !s.pack[s.hover].picked && Math.abs(f - s.hover) < 0.85) return s.hover;
    if (i < -2 || i > DECK_N + 1) return -1; i = clamp(i, 0, DECK_N - 1);
    for (var d = 0; d < DECK_N; d++) { if (i + d < DECK_N && !s.pack[i + d].picked) return i + d; if (i - d >= 0 && !s.pack[i - d].picked) return i - d; }
    return -1;
  }
  function hover(i) {
    var s = scene; if (i === s.hover) return;
    if (s.hover >= 0 && !s.pack[s.hover].picked) animate(s.pack[s.hover], arcPos(s, s.hover, false), 140, 0, 0);
    s.hover = i; if (i >= 0) { var up = arcPos(s, i, true); s.pack[i].y = up.y; /* above its neighbours at once, so it doesn't rise out from under them as a sliver */ animate(s.pack[i], up, 120, 0, 0); if (opts.onHover) opts.onHover(i); }
    kick();
  }
  function fanOpen() { return scene && scene.phase === 'fan' && scene.pile.length < (opts.n || 1); }
  function objHit(cx, cy, o, r, y) { var h = hitPlane(cx, cy, y); return h && Math.hypot(h[0] - o.x, h[1] - o.z) < r; }
  function deckHit(cx, cy) { var h = hitPlane(cx, cy, DH), d = scene.deck; return h && Math.abs(h[0] - d.x) < CW * .7 && Math.abs(h[1] - d.z) < CH * .7; }
  function pick(cx, cy) {
    var R0 = ray(cx, cy), e = R0.e, dir = R0.dir;
    var best = -1, bestY = -1;
    scene.cards.forEach(function (c, i) {
      if (c.dealT < 1) return;
      var k = (c.y - e[1]) / dir[1]; if (k <= 0) return;
      var px = e[0] + dir[0] * k - c.x, pz = e[2] + dir[2] * k - c.z, cs = Math.cos(-c.yaw), sn = Math.sin(-c.yaw);
      var lx = px * cs + pz * sn, lz = -px * sn + pz * cs;
      if (Math.abs(lx) < CW / 2 + .006 && Math.abs(lz) < CH / 2 + .006 && c.y > bestY) { best = i; bestY = c.y; }
    });
    return best;
  }
  function bindInput() {
    canvas.addEventListener('pointerdown', function (e) {
      canvas.setPointerCapture(e.pointerId); ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(ptrs);
      if (ids.length === 1 && fanOpen() && !opts.watch) { gesture = { kind: 'fan', moved: 0 }; hover(fanIndex(e.clientX, e.clientY)); }
      else if (ids.length === 1) gesture = { kind: 'tap', x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 };
      else gesture = { kind: 'pinch', d0: dist2(), dist0: cam.dist, mid: mid2() };
      cam.goal = null; kick();
    });
    canvas.addEventListener('pointermove', function (e) {
      var p = ptrs[e.pointerId]; if (!p || !gesture) return;
      var dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (gesture.kind === 'pinch' && Object.keys(ptrs).length >= 2) {
        cam.dist = clamp(gesture.dist0 * gesture.d0 / Math.max(10, dist2()), .14, fitDist() * 1.8);
        var m = mid2(), mx = m[0] - gesture.mid[0], my = m[1] - gesture.mid[1]; gesture.mid = m;
        var k = cam.dist / canvas.getBoundingClientRect().height * 1.1, c = Math.cos(cam.yaw), s = Math.sin(cam.yaw);
        cam.tx = clamp(cam.tx - (mx * c + my * s) * k, -scene.tableW / 2, scene.tableW / 2); cam.tz = clamp(cam.tz - (-mx * s + my * c) * k, -scene.tableD / 2, scene.tableD / 2);
      } else if (gesture.kind === 'fan') {
        hover(fanIndex(e.clientX, e.clientY));
      } else {
        gesture.moved += Math.abs(dx) + Math.abs(dy);
        if (gesture.moved > 8) { gesture.kind = 'orbit'; cam.yaw += dx * .006; cam.pitch = clamp(cam.pitch + dy * .005, .95, 1.56); }
      }
      idleAt = performance.now() + 400; kick();
    });
    function up(e) {
      if (!ptrs[e.pointerId]) return; delete ptrs[e.pointerId];
      if (gesture && gesture.kind === 'fan' && scene.hover >= 0 && fanOpen()) {
        var i = scene.hover; scene.hover = -1; toPile(scene, i); kick(); if (opts.onPick) opts.onPick(i);
      } else if (gesture && gesture.kind === 'fan') hover(-1);
      if (gesture && gesture.kind === 'tap' && gesture.moved <= 8 && performance.now() - gesture.t < 450) tap(e.clientX, e.clientY);
      gesture = Object.keys(ptrs).length ? { kind: 'orbit', moved: 99 } : null;
    }
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('dblclick', function () { focused = -1; goTo(viewFor(), 600); });
  }
  function dist2() { var v = Object.values ? Object.values(ptrs) : Object.keys(ptrs).map(function (k) { return ptrs[k]; }); return v.length < 2 ? 1 : Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y); }
  function mid2() { var v = Object.keys(ptrs).map(function (k) { return ptrs[k]; }); return v.length < 2 ? [0, 0] : [(v[0].x + v[1].x) / 2, (v[0].y + v[1].y) / 2]; }
  var focused = -1;
  function tap(x, y) {
    if (!scene) return;
    if (objHit(x, y, scene.candle, .03, .06)) { if (opts.onCandleTap) opts.onCandleTap(); return; }
    if (objHit(x, y, scene.book, .045, .016)) { if (opts.onBookTap) opts.onBookTap(); return; }
    if (scene.phase === 'deck') { if (!opts.watch && deckHit(x, y) && opts.onDeckTap) opts.onDeckTap(); return; }
    if (scene.phase !== 'reading') return;
    var i = pick(x, y);
    if (i < 0) { if (focused >= 0) { focused = -1; goTo(viewFor(), 650); } return; }
    var c = scene.cards[i];
    if (!c.up && !c.flipAnim) { if (!opts.watch) flip(i); return; }  // watching someone else's table: only they turn cards
    if (c.up && focused !== i) { focus(i); return; }
    if (c.up && opts.onOpen) opts.onOpen(i);
  }
  function flip(i, quiet) {
    var c = scene && scene.cards[i]; if (!c || c.up || c.flipAnim) return;
    c.flipAnim = { t0: performance.now(), done: null };
    if (!quiet && opts.onReveal) opts.onReveal(i);
    kick();
  }
  function focus(i) {
    var c = scene.cards[i]; focused = i;
    goTo({ yaw: cam.yaw, pitch: 1.22, dist: .24, tx: c.x, tz: c.z + .012 }, 700);
  }

  function sync(s, o) {
    if (o.phase === 'deck' && s.phase !== 'deck') { gather(s, true); s.cards = []; s.phase = 'deck'; goTo(home(), 700); return; }
    if (o.phase === 'fan') {
      if (s.phase === 'deck') { toFan(s); goTo(fanHome(), 800); }
      (o.picked || []).forEach(function (i, k) { if (!s.pack[i].picked) toPile(s, i, false, k * 110); });
      return;
    }
    if (o.phase === 'reading') {
      if (s.phase === 'fan') {
        var pk = o.picked || [], late = 0;
        pk.forEach(function (i) { if (!s.pack[i].picked) { toPile(s, i, false, late * 110); late++; } });
        gather(s, false, 250 + late * 110);
        setReading(s, o.cards, true, true); s.dealT0 += late * 110 + 200; goTo(home(), 900);
        return;
      }
      if (s.phase === 'deck') { setReading(s, o.cards, !!o.deal, false); goTo(home(), 900); return; }
      // the same reading: bring the faces up to date
      o.cards.forEach(function (c, i) { var sc = s.cards[i]; if (sc && c.up && !sc.up && !sc.flipAnim) flip(i, true); });
    }
  }

  /* ---------- public ---------- */
  var mounted = null;
  window.Table3D = {
    supported: supported,
    // put the table into `host`; reuses the scene when it's the same reading (each flip re-renders the page)
    show: function (host, o) {
      if (!init()) return false;
      opts = o; quality = o.quality || 'high';
      // the deck's size and its cards' shape (tarot unless told otherwise: crystals and Lenormand bring their own)
      var cw = o.cardW || .07, ch = o.cardH || .12, dn = o.deckN || 78;
      if (cw !== CW || ch !== CH || dn !== DECK_N) { CW = cw; CH = ch; DECK_N = dn; GAPX = CW + .018; GAPZ = CH + .032; mounted = null; }
      STONES = !!o.stones;   // rune stones: the deck is a heap of blank stones, and a shuffle is a stir
      var want = quality === 'low' ? 512 : 1024;
      if (!shadowFB || SHADOW !== want) { SHADOW = want; makeShadowTarget(); }
      if (canvas.parentNode !== host) host.appendChild(canvas);
      resize();
      var key = o.key + '|' + o.room.surface + '|' + o.room.mat + '|' + o.room.light;
      if (mounted === key && scene) { sync(scene, o); kick(); return true; }
      mounted = key; if (scene) scene.dead = true; scene = null; focused = -1;
      build(o).then(function (s) {
        if (mounted !== key) return;
        // pick up wherever the reading is (a new table look mid-reading lands without replaying anything)
        if (o.phase === 'fan') { (o.picked || []).forEach(function (i) { toPile(s, i, true); }); toFan(s, true); }
        if (o.phase === 'reading') { s.deckCount = DECK_N; setReading(s, o.cards, !!o.deal, false); }
        scene = s; var h = viewFor(); cam.yaw = h.yaw; cam.pitch = h.pitch; cam.dist = h.dist; cam.tx = h.tx; cam.tz = h.tz;
        if (o.deal && o.phase === 'reading') { cam.pitch = 1.15; cam.dist = h.dist * 1.2; goTo(h, 1600); }
        kick();
      });
      return true;
    },
    // play a shuffle on the deck; `done` runs when it's finished. The cards were already shuffled by the app.
    shuffle: function (style, done) {
      var s = scene; if (!s || s.phase !== 'deck') { if (done) done(); return; }
      if (STONES) style = 'wash';   // stones are stirred on the cloth, never riffled
      s.shuffle = { style: style || 'riffle', t0: performance.now(), done: function () { if (done) done(); } };
      if (style !== 'wash') goTo({ yaw: cam.yaw * .5, pitch: 1.3, dist: .3, tx: s.deck.x - .02, tz: s.deck.z + .03 }, 600);
      else goTo(home(), 500);
      kick();
    },
    flip: function (i) { flip(i, true); },
    flipAll: function (gap) { if (!scene) return; scene.cards.forEach(function (c, i) { setTimeout(function () { flip(i, true); }, i * (gap || 140)); }); },
    focus: function (i) { if (scene) focus(i); },
    // hand all graphics memory back to the phone when the table isn't on screen (otherwise the 3D scene and its
    // card textures stay loaded under the flat table and every other screen, and the phone starts dropping frames)
    release: function () {
      if (!gl) return;
      stop();
      var lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
      if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      gl = null; canvas = null; P = PS = PG = null; ext = {}; scene = null; mounted = null; focused = -1;
      texCache = {}; shadowFB = null; shadowTex = null; white = flat = null; ptrs = {}; gesture = null;
    },
    home: function () { focused = -1; if (scene) goTo(viewFor(), 600); },
    resize: function () { if (canvas) { resize(); kick(); } },
    active: function () { return !!(canvas && canvas.isConnected && scene); },
    phase: function () { return scene ? scene.phase : null; },
    // a still of the current view, for tests and screenshots
    snapshot: function () { if (!scene) return null; render(); return canvas.toDataURL('image/jpeg', .9); }
  };
  window.addEventListener('resize', function () { if (canvas) { resize(); kick(); } });
})();
