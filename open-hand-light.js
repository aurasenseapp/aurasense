/* THE OPEN HAND · the living light in the hand · Build 262 · 22 December 2026 · the founder with Claude
   the founder: "It is still a little clunky and basic in appearance, can we have something that has more".
   The same open hand, now with depth: light rises from the palm into every finger, and gathers at the edge.
   When an answer was good, that finger warms. If this can't run, the drawn hand stays, and nothing else changes.
   It reads nothing but which fingertips are lit, and it speaks to no server. */
(function () {
'use strict';
var night = document.querySelector('.night'), D = window.OPEN_HAND_SHAPE; if (!night || !D) return;
var cv = document.createElement('canvas'), gl; cv.className = 'living'; cv.setAttribute('aria-hidden', 'true');
try { gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' }); } catch (e) {} if (!gl) return;
var still = window.matchMedia('(prefers-reduced-motion: reduce)'), R = Math.PI / 180, LAMPS = ['thumb', 'first', 'long', 'ring', 'little'], FING = ['t', 'i', 'm', 'r', 'l'];
var FIT = { s: 142.97, x: 212.75, y: 358.87, roll: 1.7, i: 3.7, m: 2.5, r: 4.0, l: 2.0, t: 2.9, t1: -1.0 };          /* where the drawn hand's fingertips are */
function bin(s, T) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); }
function mul(a, b) { var o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
function tr(p, k) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, p[0] * k, p[1] * k, p[2] * k, 1]); }
function rot(x, y, z, t) { var c = Math.cos(t), s = Math.sin(t), d = 1 - c; return new Float32Array([c + x * x * d, y * x * d + z * s, z * x * d - y * s, 0, x * y * d - z * s, c + y * y * d, z * y * d + x * s, 0, x * z * d + y * s, y * z * d - x * s, c + z * z * d, 0, 0, 0, 0, 1]); }
function about(p, m) { return mul(mul(tr(p, 1), m), tr(p, -1)); }
var ID = {}; D.bones.forEach(function (b, i) { ID[b.n] = i; }); var NB = D.bones.length;
function pose(t) {
  var M = [], root = rot(0, 0, 1, -FIT.roll * R); M[ID.arm] = M[ID.palm] = root;
  FING.forEach(function (f, n) {
    var par = root;
    for (var k = 0; k < 3; k++) {
      var b = D.bones[ID[f + k]], x = b.t[0] - b.h[0], y = b.t[1] - b.h[1], l = Math.hypot(x, y), curl = (f === 't' ? 0 : 3.2 + 2.6 * Math.sin(t * 1.047 + n * .9 + k * .5)) * R, lean = f === 't' ? (k === 0 ? FIT.t : k === 1 ? FIT.t1 : 0) : (k ? 0 : FIT[f]);
      par = M[ID[f + k]] = mul(par, about(b.h, mul(rot(0, 0, 1, -lean * R), rot(y / l, -x / l, 0, -curl))));
    }
  });
  var out = new Float32Array(NB * 16); M.forEach(function (m, i) { out.set(m, i * 16); }); return out;
}
var HEAD = 'attribute vec3 p,n,b,w;uniform mat4 B[' + NB + '];uniform float G[' + NB + '];uniform vec4 K;uniform vec2 Y;varying vec3 N,W;varying float L,g;' +
  'vec4 place(vec3 q){q.z=-q.z;float c=cos(Y.x),s=sin(Y.x);q.xz=vec2(c*q.x+s*q.z,c*q.z-s*q.x);c=cos(Y.y);s=sin(Y.y);float y=q.y-.8;q.yz=vec2(c*y-s*q.z+.8,s*y+c*q.z);W=q;return vec4(K.x*q.x+K.z,K.y*q.y+K.w,-q.z*.3,1.);}' +
  'vec3 turn(vec3 k){k.z=-k.z;float c=cos(Y.x),s=sin(Y.x);k.xz=vec2(c*k.x+s*k.z,c*k.z-s*k.x);c=cos(Y.y);s=sin(Y.y);k.yz=vec2(c*k.y-s*k.z,s*k.y+c*k.z);return normalize(k);}' +
  'mat4 skin(){return B[int(b.x)]*w.x+B[int(b.y)]*w.y+B[int(b.z)]*w.z;}';
var BODY_V = HEAD + 'void main(){mat4 m=skin();N=turn(mat3(m)*n);L=p.y;g=G[int(b.x)]*w.x+G[int(b.y)]*w.y+G[int(b.z)]*w.z;gl_Position=place((m*vec4(p,1.)).xyz);}';
var BODY_F = 'precision highp float;varying vec3 N,W;varying float L,g;uniform float time,on;' +
  'float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}' +
  'void main(){vec3 n=normalize(N);float f=1.-max(n.z,0.),near=length((W-vec3(.03,.42,.12))*vec3(1.,.85,.6)),swell=.86+.14*sin(time*1.047);' +
  'vec3 vio=vec3(.66,.58,1.),pearl=vec3(1.,.95,1.),warm=vec3(1.,.80,.50);' +
  'vec3 c=vec3(.17,.125,.29)+vio*.13*max(n.y*.6+n.z*.5,0.);' +
  'c+=vio*pow(f,1.7)*.60+pearl*smoothstep(.62,.97,f)*1.05;' +
  'vec3 sp=vec3(W.x*4.4,L*2.0-time*.20,W.z*4.);float a=1.-abs(2.*ns(sp)-1.),e=1.-abs(2.*ns(sp*2.1+4.7)-1.);float v=(pow(a,7.)*.8+pow(e,9.)*.3)*(.30+.70*smoothstep(.3,.75,ns(vec3(W.x*2.,L*2.2-time*.75,1.))));' +
  'c+=mix(warm*.62,vio*1.15,smoothstep(.2,1.,near))*v*.62;' +
  'c+=warm*exp(-near*near*5.)*.40*swell+pearl*exp(-near*near*46.)*.42*swell;' +
  'c+=warm*g*(.22+.42*v+.40*pow(f,1.5))*swell;' +
  'float al=smoothstep(-.62,.0,L)*on;gl_FragColor=vec4(c*al,al*.94);}';
var DOT_V = HEAD + 'attribute vec4 s;uniform float time,px,on;varying float a;void main(){mat4 m=skin();N=turn(mat3(m)*n);L=p.y;g=G[int(b.x)]*w.x+G[int(b.y)]*w.y+G[int(b.z)]*w.z;' +
  'vec3 q=(m*vec4(p+(s.xyz-.5)*.03,1.)).xyz+normalize(mat3(m)*n)*(.010+.036*s.z*(.5+.5*sin(time*.9+s.w*6.28)));gl_Position=place(q);float f=1.-abs(N.z);a=(.05+.34*f*f+g*.10)*(.6+.4*sin(time*1.2+s.w*40.))*smoothstep(-.5,.1,L)*on;gl_PointSize=px*(.5+1.1*s.w*s.w);}';
var DOT_F = 'precision mediump float;varying float a,g;void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d)*4.;gl_FragColor=vec4(mix(vec3(.84,.79,1.),vec3(1.,.86,.62),g)*exp(-r*4.5)*(1.-smoothstep(.7,1.,r))*a,0.);}';
function prog(v, f) {
  var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(p, s); });
  ['p', 'n', 'b', 'w', 's'].forEach(function (a, i) { gl.bindAttribLocation(p, i, a); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  var u = {}, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < c; i++) { var q = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[q] = gl.getUniformLocation(p, q); } return { p: p, u: u };
}
var body = prog(BODY_V, BODY_F), dots = prog(DOT_V, DOT_F); if (!body || !dots) return;
var nv = D.nv, v16 = bin(D.v, Int16Array), n8 = bin(D.n, Int8Array), F = bin(D.f, Uint16Array), bi = bin(D.b, Uint8Array), bw = bin(D.w, Uint8Array), pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), bo = new Float32Array(nv * 3), we = new Float32Array(nv * 3), se = new Float32Array(nv * 4), i, seed = 7;
for (i = 0; i < nv; i++) { var a = i * 3, sum = bw[a] + bw[a + 1] + bw[a + 2]; for (var k = 0; k < 3; k++) { pos[a + k] = v16[a + k] / 12000; nor[a + k] = n8[a + k] / 127; bo[a + k] = bi[a + k] + .01; we[a + k] = bw[a + k] / sum; } }
for (i = 0; i < nv * 4; i++) { seed = seed * 16807 % 2147483647; se[i] = seed / 2147483647; }
function buf(t, d) { var b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; }
[[pos, 3], [nor, 3], [bo, 3], [we, 3], [se, 4]].forEach(function (x, i) { buf(gl.ARRAY_BUFFER, x[0]); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, x[1], gl.FLOAT, false, 0, 0); }); buf(gl.ELEMENT_ARRAY_BUFFER, F);
var glow = new Float32Array(NB), lit = [0, 0, 0, 0, 0], yaw = 0, pit = 0, wy = 0, wp = 0, born = 0, raf = 0, seen = true, last = 0;
function frame(now) {
  raf = 0; if (!born) born = now; var t = (now - born) / 1000, dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (still.matches) t = 3;
  var dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr); if (!w) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  var moving = false; LAMPS.forEach(function (n, k) { var to = document.getElementById('lamp-' + n).getAttribute('class').indexOf('open') > -1 ? 1 : 0; lit[k] = still.matches ? to : lit[k] + (to - lit[k]) * Math.min(1, dt * 1.6); for (var j = 0; j < 3; j++) glow[ID[FING[k] + j]] = lit[k] * (j ? 1 : .7); });
  yaw += (wy - yaw) * .06; pit += (wp - pit) * .06; var on = still.matches ? 1 : Math.min(1, t / 1.4); on = on * on * (3 - 2 * on);
  var B = pose(t), K = [2 * FIT.s / 540, 2 * FIT.s / 300, (FIT.x + 70) / 540 * 2 - 1, 1 - (FIT.y - 46) / 300 * 2], Y = [yaw + (still.matches ? 0 : Math.sin(t * .37) * .10), pit + (still.matches ? 0 : Math.sin(t * .29) * .05)];
  gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  [body, dots].forEach(function (g) { gl.useProgram(g.p); gl.uniformMatrix4fv(g.u.B, false, B); gl.uniform1fv(g.u.G, glow); gl.uniform4fv(g.u.K, K); gl.uniform2fv(g.u.Y, Y); gl.uniform1f(g.u.time, t); gl.uniform1f(g.u.on, on); });
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); gl.enable(gl.BLEND); gl.useProgram(body.p); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawElements(gl.TRIANGLES, D.nf * 3, gl.UNSIGNED_SHORT, 0);
  gl.depthMask(false); gl.useProgram(dots.p); gl.uniform1f(dots.u.px, h * .026); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.POINTS, 0, nv);
  if (seen && !still.matches) go();
}
function go() { if (!raf) raf = requestAnimationFrame(frame); }
night.insertBefore(cv, night.firstChild); night.classList.add('alive');
cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); seen = false; night.classList.remove('alive'); });
new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) go(); }).observe(night);
new MutationObserver(go).observe(night.querySelector('.hand'), { subtree: true, attributes: true, attributeFilter: ['class'] });
night.addEventListener('pointermove', function (e) { var r = night.getBoundingClientRect(); wy = ((e.clientX - r.left) / r.width - .5) * .55; wp = ((e.clientY - r.top) / r.height - .5) * .3; });
night.addEventListener('pointerleave', function () { wy = wp = 0; });
window.addEventListener('resize', go); go();
}());
