{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

/* ---------- Content ---------- */
const jobs = [
  ['Pearson Lanka', 'Quality Assurance Engineer', 'Sep 2024 to present', [
    ['Automation frameworks', 'Design and build scalable frameworks, with end-to-end tests in Playwright and TypeScript.'],
    ['API testing', 'Validate requests, responses and service reliability with Postman and Testfully.'],
    ['CI/CD pipelines', 'Design and maintain GitLab pipelines, including the runners that execute automated tests.'],
    ['Performance', 'Run load tests in Apache JMeter and identify areas to optimise.'],
    ['Monitoring', 'Find bottlenecks with New Relic and Grafana, and debug through AWS CloudWatch logs.'],
    ['Data integrity', 'Validate back-end data in MongoDB using Studio 3T.'],
    ['AI-assisted testing', 'Use Cursor and GitHub Copilot to speed up test script writing.'],
    ['Reporting', 'Write quality management plans, performance test reports and release notes.']]],
  ['Arimac Lanka', 'Quality Assurance Engineer', 'Mar 2023 to Aug 2024', [
    ['Mobile automation', 'Created and ran automated test scripts for mobile apps with Appium.'],
    ['iOS and Android', 'Tested compatibility, usability and performance across devices and OS versions.'],
    ['Test design', 'Developed and executed test cases from detailed requirements.'],
    ['Release documentation', 'Wrote release notes covering features, fixes and enhancements, and tracked bugs in Jira.']]],
  ['Fexcon Lanka', 'Associate Quality Assurance Engineer', 'Sep 2022 to Mar 2023', [
    ['International clients', 'Worked directly with overseas clients, giving updates and handling feedback.'],
    ['Web and mobile testing', 'Covered several projects at once with manual and automated tests.'],
    ['Test management', 'Managed test cases in TestLink and bugs in Jira and Azure DevOps.'],
    ['Specifications', 'Wrote software requirement specification documents.']]],
  ['Millennium IT ESP', 'Quality Assurance Engineer, intern', 'Sep 2021 to Sep 2022', [
    ['Seven projects', 'Managed testing across seven varied projects under tight deadlines.'],
    ['Automation', 'Wrote automated tests with Selenium, Appium, Maven and TestNG.'],
    ['Load and API testing', 'Tested load with JMeter and APIs with Postman.'],
    ['Test planning', 'Developed and executed test plans and detailed test cases.']]]];
$('#jobs').innerHTML = jobs.map(([co, role, when, pts], i) => `<details${i ? '' : ' open'}><summary><span>${when}</span><div><h3>${co}</h3>${role}</div></summary><ul>${pts.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ul></details>`).join('');

const posts = [
  ['2026/07/introduction-to-performance-testing', 'jmeter', 'July 2026', 'Introduction to performance testing with JMeter: can your application handle success?'],
  ['2026/01/why-api-testing-made-me-better-qa', 'api-testing', 'January 2026', 'Why API testing made me a better QA engineer'],
  ['2026/01/playwright-vs-selenium-which-one-should', 'playwright-selenium', 'January 2026', 'Playwright vs Selenium: which one should you choose in 2026?'],
  ['2026/01/how-to-set-up-gitlab-runner-automate', 'gitlab-runner', 'January 2026', 'How to set up a GitLab Runner: automate your CI/CD like a pro'],
  ['2026/01/automation-with-intelligence-my', 'cursor-ai', 'January 2026', 'Automation with intelligence: my experience using Cursor AI in QA']];
$('#posts').innerHTML = posts.map(([u, img, d, t]) => `<a href="https://tirani-sathsarani.blogspot.com/${u}.html" target="_blank" rel="noopener"><img src="assets/img/post-${img}.webp" width="900" height="600" loading="lazy" alt="Cover art for the article"><h3>${t}</h3><time>${d}</time></a>`).join('');

/* ---------- Toolkit tabs ---------- */
const stages = [
  ['Web UI', 'End-to-end tests that behave like a real user, built on frameworks that stay maintainable as the product grows.', ['Playwright', 'TypeScript', 'Selenium', 'TestNG', 'Maven']],
  ['Mobile', 'Automated and hands-on testing of iOS and Android apps for compatibility, usability and performance.', ['Appium', 'Android Studio', 'Java']],
  ['API', 'Checks on requests, responses and service reliability beneath the interface.', ['Postman', 'Testfully']],
  ['Data', 'Back-end validation, so what the screen says matches what was stored.', ['MongoDB', 'Studio 3T', 'SQL']],
  ['Load', 'Load tests that show how an application performs under different conditions.', ['Apache JMeter']],
  ['Release', 'Pipelines that run the tests automatically, and monitoring to spot bottlenecks.', ['GitLab CI/CD', 'GitLab Runner', 'AWS CloudWatch', 'New Relic', 'Grafana']]];
$('#stages').innerHTML = stages.map(([n], i) => `<button type="button" role="tab" id="tab${i}" aria-controls="stage">${n}</button>`).join('');
const tabs = $$('#stages button');
const pick = i => {
  tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; });
  $('#stage').setAttribute('aria-labelledby', 'tab' + i);
  $('#stage').innerHTML = `<p>${stages[i][1]}</p><ul>${stages[i][2].map(t => `<li>${t}</li>`).join('')}</ul>`;
};
tabs.forEach((t, i) => {
  t.onclick = () => pick(i);
  t.onkeydown = e => {
    const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (n === undefined) return;
    e.preventDefault(); const j = (n + tabs.length) % tabs.length; pick(j); tabs[j].focus();
  };
});
pick(0);

/* ---------- Self-testing page: every check reads the live DOM ---------- */
const lum = c => { const v = c.match(/[\d.]+/g).slice(0, 3).map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return v[0] * .2126 + v[1] * .7152 + v[2] * .0722; };
const backdrop = el => { for (; el; el = el.parentElement) { const b = getComputedStyle(el).backgroundColor; if (b !== 'transparent' && b !== 'rgba(0, 0, 0, 0)') return b; } return 'rgb(255, 255, 255)'; };
const contrast = el => { const [a, b] = [lum(getComputedStyle(el).color), lum(backdrop(el))].sort((x, y) => y - x); return (a + .05) / (b + .05); };
const checks = [
  ['loads in under 3 seconds', () => { const n = performance.getEntriesByType('navigation')[0], ms = Math.round(n.loadEventEnd || performance.now()); return [ms < 3000, `${ms} ms`]; }],
  ['every image has alt text', () => { const a = $$('img'), bad = a.filter(i => !i.alt.trim()).length; return [!bad, bad ? `${bad} missing` : `${a.length} images`]; }],
  ['every link has a name', () => { const a = $$('a'), bad = a.filter(l => !l.textContent.trim()).length; return [!bad, bad ? `${bad} unnamed` : `${a.length} links`]; }],
  ['menu links lead somewhere', () => { const a = $$('a[href^="#"]'), bad = a.filter(l => !document.getElementById(l.hash.slice(1))).length; return [!bad, bad ? `${bad} broken` : `${a.length} anchors`]; }],
  ['nothing overflows sideways', () => { const o = Math.max(0, document.body.scrollWidth - document.documentElement.clientWidth); return [o < 2, o < 2 ? `fits ${innerWidth} px` : `${o} px over`]; }],
  ['headings follow in order', () => { const h = $$('h1,h2,h3').map(e => +e.tagName[1]); return [h.filter(x => x === 1).length === 1 && h.every((x, i) => !i || x - h[i - 1] < 2), `${h.length} headings`]; }],
  ['text contrast is at least 4.5:1', () => { const m = Math.min(...$$('p,li,h1,h2,h3,dt,dd,.btn,.tag').map(contrast)); return [m >= 4.5, `lowest ${m.toFixed(1)}:1`]; }]];
$('#tests').innerHTML = checks.map(([n]) => `<li><i>Queue</i><span>${n}</span><small></small></li>`).join('');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let turn = 0;
const run = async () => {
  const me = ++turn, rows = $$('#tests li'); let ok = 0;
  rows.forEach(r => { r.className = ''; r.children[0].textContent = 'Queue'; r.children[2].textContent = ''; });
  $('#summary').textContent = 'Running';
  for (let i = 0; i < checks.length; i++) {
    if (!calm) await new Promise(r => setTimeout(r, 170));
    if (me !== turn) return;
    let pass, note;
    try { [pass, note] = checks[i][1](); } catch (e) { pass = false; note = 'Test error'; }
    ok += pass; rows[i].className = pass ? 'pass' : 'fail';
    rows[i].children[0].textContent = pass ? 'Pass' : 'Fail'; rows[i].children[2].textContent = note;
  }
  $('#summary').textContent = ok === checks.length ? `All ${ok} passed` : `${checks.length - ok} failed, ${ok} passed`;
};
$('#run').onclick = run;
$('#inject').onclick = e => {
  const img = $('#portrait'), broken = img.classList.toggle('broken');
  img.alt = broken ? '' : 'Illustrated portrait of Tirani Sathsarani';
  e.currentTarget.setAttribute('aria-pressed', broken);
  e.currentTarget.textContent = broken ? 'Fix the bug' : 'Inject a bug';
  run();
};
if (document.readyState === 'complete') run(); else addEventListener('load', () => setTimeout(run, 0));

/* ---------- Bug hunt ---------- */
const shop = [
  ['shop', 'Petal Lane', '', 'The shop name is fine.'],
  ['', 'Rose bouquet × 2', 'LKR 5,000', 'Two at LKR 2,500 each. That adds up.'],
  ['', 'Free delivery over LKR 4,000', '', 'The offer itself is fine. Is it applied?'],
  ['', 'Delivery fee', 'LKR 400', 0, 'Logic', 'Orders over LKR 4,000 should ship free, but a fee is charged.'],
  ['', 'Delivery adress', 'Colombo 05', 0, 'Content', '"Adress" is missing a d.'],
  ['', 'Arrives', '31 February', 0, 'Date', 'February never has 31 days.'],
  ['', 'nimal@@mail.com', '✓ Valid', 0, 'Validation', 'An email with two @ signs was accepted.'],
  ['total', 'Total', 'LKR 5,900', 0, 'Calculation', '5,000 plus 400 is 5,400, not 5,900.'],
  ['pay', 'Pay now', '', 'The button works. You may not want to press it yet.']];
const start = () => {
  let n = 0;
  $('#found').textContent = 0;
  $('#log').innerHTML = '<li class="empty">Your bug reports will appear here.</li>';
  $('#shop').innerHTML = shop.map(([c, a, b]) => `<button type="button" class="${c}"><span>${a}</span>${b ? `<span>${b}</span>` : ''}</button>`).join('') + '<p class="say" role="status">Tap a line to inspect it</p>';
  $$('#shop button').forEach((b, i) => b.onclick = () => {
    const [, , , fine, kind, why] = shop[i], say = $('#shop .say');
    if (fine) { b.classList.add('ok'); say.textContent = fine; return; }
    if (b.classList.contains('hit')) { say.textContent = 'Already logged.'; return; }
    b.classList.add('hit'); if (!n) $('#log').innerHTML = '';
    $('#found').textContent = ++n;
    $('#log').insertAdjacentHTML('beforeend', `<li><b>${kind}</b>${why}</li>`);
    say.textContent = n === 5 ? 'All five found. Sharp eyes!' : 'Bug logged.';
  });
};
$('#reset').onclick = start; start();

/* ---------- Copy email ---------- */
$('#copy').onclick = async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText('tiranisathsarani@gmail.com'); b.textContent = 'Copied'; }
  catch { b.textContent = 'Copy failed, select it above'; }
  setTimeout(() => b.textContent = 'Copy email', 2000);
};
}
