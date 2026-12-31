/* The 3D bug field, command menu, live vitals and moving type. No libraries. */
{
const $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Words that light up as you scroll (CSS does the animation) ---------- */
const st = $('#statement'), words = st.textContent.trim().split(/\s+/);
st.innerHTML = words.map((w, i) => `<i style="--p:${(i / words.length).toFixed(3)}">${w}</i>`).join(' ');

const tools = ['Playwright', 'Selenium', 'Appium', 'Postman', 'JMeter', 'TypeScript', 'GitLab CI/CD', 'Grafana', 'New Relic', 'MongoDB'];
$('#marquee').innerHTML = [...tools, ...tools].map(t => `<span>${t}</span>`).join('');

/* ---------- Live vitals ---------- */
{
  let on = false, frames = 0, t0 = 0;
  const hist = [];
  const count = () => {
    $('#v-dom').textContent = document.getElementsByTagName('*').length;
    $('#v-req').textContent = performance.getEntriesByType('resource').length + 1;
  };
  const tick = t => {
    if (!on) return;
    frames++;
    if (t - t0 >= 500) {
      const fps = Math.round(frames * 1000 / (t - t0));
      frames = 0; t0 = t;
      hist.push(fps); if (hist.length > 40) hist.shift();
      $('#v-fps').textContent = fps;
      const top = Math.max(60, ...hist);
      $('#v-line path').setAttribute('d', hist.map((v, i) => `${i ? 'L' : 'M'}${(i * 300 / 39).toFixed(1)} ${(57 - v / top * 52).toFixed(1)}`).join(''));
      count();
    }
    requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => {
    const was = on; on = e.isIntersecting;
    if (on && !was) { t0 = performance.now(); frames = 0; requestAnimationFrame(tick); }
  }).observe($('#vitals'));
  count();
}

/* ---------- Command menu ---------- */
{
  const go = id => () => $(id).scrollIntoView();
  const open = u => () => window.open(u, '_blank', 'noopener');
  const press = (at, id) => () => { $(at).scrollIntoView(); $(id).click(); };
  const cmds = [
    ['Experience', 'Section', go('#experience')], ['Toolkit', 'Section', go('#toolkit')], ['Projects', 'Section', go('#projects')],
    ['Writing', 'Section', go('#writing')], ['Qualifications', 'Section', go('#about')], ['Contact', 'Section', go('#contact')],
    ['Run the page tests', 'Action', press('#tests-live', '#run')], ['Inject or fix a bug', 'Action', press('#tests-live', '#inject')],
    ['Play the bug hunt', 'Action', go('#hunt')], ['Copy email address', 'Action', press('#contact', '#copy')],
    ['LinkedIn', 'Link', open('https://www.linkedin.com/in/tirani-sathsarani')], ['GitHub', 'Link', open('https://github.com/tiranisathsarani')], ['Blog', 'Link', open('https://tirani-sathsarani.blogspot.com/')]];
  const d = $('#palette'), q = $('#q'), box = $('#cmds');
  let list = [], at = 0;
  const mark = () => {
    [...box.children].forEach((b, i) => b.setAttribute('aria-selected', i === at));
    if (list.length) { q.setAttribute('aria-activedescendant', 'c' + at); box.children[at].scrollIntoView({ block: 'nearest', behavior: 'instant' }); }
    else q.removeAttribute('aria-activedescendant');
  };
  const draw = () => {
    const s = q.value.trim().toLowerCase();
    list = cmds.filter(c => (c[0] + ' ' + c[1]).toLowerCase().includes(s)); at = 0;
    box.innerHTML = list.map(([n, k], i) => `<button type="button" role="option" tabindex="-1" id="c${i}">${n}<small>${k}</small></button>`).join('') || '<p>Nothing matches. Try "test" or "contact".</p>';
    list.forEach((c, i) => { box.children[i].onclick = () => pick(i); box.children[i].onpointermove = () => { if (at !== i) { at = i; mark(); } }; });
    mark();
  };
  const pick = i => { if (!list[i]) return; const run = list[i][2]; d.close(); run(); };
  const show = () => { if (d.open) return d.close(); q.value = ''; draw(); d.showModal(); q.focus(); };
  $('#cmd').onclick = show;
  q.oninput = draw;
  q.onkeydown = e => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step && list.length) { e.preventDefault(); at = (at + step + list.length) % list.length; mark(); }
    if (e.key === 'Enter') { e.preventDefault(); pick(at); }
  };
  d.onclick = e => { if (e.target === d) d.close(); };
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); show(); } });
  if (/Mac|iPhone|iPad/.test(navigator.platform)) $('kbd').textContent = '⌘ K';
}

/* ---------- 3D field: a grid of points with bugs jumping out of line ---------- */
field: {
  const cv = $('#field'), hero = $('.hero'), hud = $('#hud'), again = $('#release'), TOTAL = 10;
  const gl = cv.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) { $('.hud').hidden = true; $('.hud').style.display = 'none'; break field; }
  const F = 1.3, CAM = .8, HOR = .02;
  const vs = `attribute vec4 p;uniform float t,asp,dpr;uniform vec2 m;uniform vec3 r[4];varying vec4 c;
  void main(){
    float x=p.x,d=p.y,k=p.z;
    float y=.1*sin(x*1.3+t*.7)*cos(d*1.1-t*.5)+.05*sin(x*2.7-d*1.9+t);
    float glow=0.;
    for(int i=0;i<4;i++){float a=t-r[i].z;float q=distance(vec2(x,d),r[i].xy)-a*2.2;float w=exp(-q*q*14.)*exp(-a*1.1)*step(0.,a);y+=w*.22;glow+=w;}
    if(k>.5&&k<1.5)y+=.2+.05*sin(t*9.+p.w*9.);
    vec2 s=vec2(x*F/(d*asp),HOR+(y-CAM)*F/d);
    float near=exp(-pow(length((s-m)*vec2(asp,1.))*3.6,2.));
    if(k<.5)s.y+=near*.035;
    gl_Position=vec4(s*d,0.,d);
    float fade=smoothstep(8.,3.,d);
    vec3 col=mix(vec3(.36,.7,.71),vec3(.56,.86,.8),clamp(near+glow,0.,1.));
    float size=(3.1+near*3.4+glow*4.)*(1.4/sqrt(d));
    float al=fade*(.8+near*.2+glow*.2);
    if(k>.5&&k<1.5){col=vec3(1.,.5,.42);size=26./sqrt(d);al=1.;}
    if(k>1.5){col=vec3(.56,.95,.84);size=15./sqrt(d);al=1.;}
    c=vec4(col,al);gl_PointSize=size*dpr*(k>.5?1.:1.35);
  }`.replace(/\bF\b/g, F).replace(/\bCAM\b/g, CAM).replace(/\bHOR\b/g, HOR);
  const fs = `precision mediump float;varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.55,d);gl_FragColor=vec4(c.rgb,1.)*(a*c.a);}`;
  const pr = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error('Field shader failed', gl.getProgramInfoLog(pr)); $('.hud').style.display = 'none'; break field; }
  gl.useProgram(pr);
  const U = n => gl.getUniformLocation(pr, n), u = { t: U('t'), asp: U('asp'), dpr: U('dpr'), m: U('m'), r: U('r[0]') };
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const grid = gl.createBuffer(), bugBuf = gl.createBuffer();
  let count = 0, asp = 1, W = 1, H = 1, dpr = 1, bugs = [], caught = 0;
  const m = [9, 9], ripples = new Float32Array(12).fill(-99);
  let rip = 0, seen = true, busy = false;

  const spawn = () => {
    caught = 0; again.hidden = true;
    bugs = Array.from({ length: TOTAL }, (_, i) => {
      const d = 1.55 + Math.random() * 2.6, u = -.88 + 1.76 * (i + .2 + Math.random() * .6) / TOTAL;
      return { u, d, k: 1, s: Math.random() * 7 };
    });
    hud.textContent = `Sweep the field to catch ${TOTAL} bugs`;
  };
  const size = () => {
    const b = cv.getBoundingClientRect(); if (!b.width || !b.height) return; W = b.width; H = b.height; asp = W / H; dpr = Math.min(devicePixelRatio || 1, 1.75);
    cv.width = W * dpr; cv.height = H * dpr; gl.viewport(0, 0, cv.width, cv.height);
    const half = 7 * asp / F, gap = Math.max(.075, half / 110), a = [];
    for (let d = .95; d < 7.6; d += .085) for (let x = -half; x <= half; x += gap) if (Math.abs(x) * F / (d * asp) < 1.08) a.push(x, d, 0, 0);
    count = a.length / 4;
    gl.bindBuffer(gl.ARRAY_BUFFER, grid); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW);
  };
  const worldX = b => b.u * b.d * asp / F;
  const wave = (x, d, t) => .1 * Math.sin(x * 1.3 + t * .7) * Math.cos(d * 1.1 - t * .5) + .05 * Math.sin(x * 2.7 - d * 1.9 + t);
  const hit = t => {
    for (const b of bugs) {
      if (b.k !== 1) continue;
      const x = worldX(b), sx = (b.u + 1) / 2 * W, sy = (1 - (HOR + (wave(x, b.d, t) + .2 - CAM) * F / b.d)) / 2 * H;
      const mx = (m[0] + 1) / 2 * W, my = (1 - m[1]) / 2 * H;
      if (Math.hypot(sx - mx, sy - my) > 46) continue;
      b.k = 2; caught++;
      ripples.set([x, b.d, t], rip * 3); rip = (rip + 1) % 4;
      hud.textContent = caught === TOTAL ? 'Field clear. All 10 bugs caught' : `${caught} of ${TOTAL} bugs caught`;
      again.hidden = caught !== TOTAL;
    }
  };
  const draw = ms => {
    busy = false;
    const t = calm ? 4 : ms / 1000;
    hit(t);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.t, t); gl.uniform1f(u.asp, asp); gl.uniform1f(u.dpr, dpr); gl.uniform2f(u.m, m[0], m[1]); gl.uniform3fv(u.r, ripples);
    gl.bindBuffer(gl.ARRAY_BUFFER, grid); gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.POINTS, 0, count);
    gl.bindBuffer(gl.ARRAY_BUFFER, bugBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(bugs.flatMap(b => [worldX(b), b.d, b.k, b.s])), gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.POINTS, 0, bugs.length);
    if (!calm) ask();
  };
  const ask = () => { if (seen && !busy) { busy = true; requestAnimationFrame(draw); } };
  const move = e => { const b = cv.getBoundingClientRect(); m[0] = (e.clientX - b.left) / W * 2 - 1; m[1] = 1 - (e.clientY - b.top) / H * 2; ask(); };
  hero.addEventListener('pointermove', move); hero.addEventListener('pointerdown', move);
  hero.addEventListener('pointerleave', () => { m[0] = m[1] = 9; ask(); });
  again.onclick = () => { spawn(); m[0] = m[1] = 9; ask(); };
  cv.addEventListener('webglcontextlost', () => { seen = false; });
  new ResizeObserver(() => { size(); ask(); }).observe(cv);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; ask(); }).observe(cv);
  spawn(); size(); ask();
}
}
