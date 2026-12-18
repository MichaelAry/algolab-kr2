import { initTrees } from './trees.js';
import { initSearchComparison } from './search-comparison.js';

const $ = id => document.getElementById(id);
const paths = {
  dice:'M6 3H18Q21 3 21 6V18Q21 21 18 21H6Q3 21 3 18V6Q3 3 6 3M8 8h.4M16 8h.4M12 12h.4M8 16h.4M16 16h.4',
  play:'M6 4v16l14-8z', pause:'M6 5h4v14H6zM14 5h4v14h-4z',
  prev:'M17 5l-9 7 9 7zM5 5v14', next:'M7 5l9 7-9 7zM19 5v14',
};
function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="${['play','pause'].includes(name) ? 'currentColor':'none'}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
document.querySelectorAll('i[data-icon]').forEach(i => i.innerHTML = icon(i.dataset.icon));

// Один плеер для прохода по массиву и для последовательности вращений.
function player(id, title, draw) {
  const panel = $(id);
  panel.className = 'player';
  panel.innerHTML = `<div class="controls"><button aria-label="Назад">${icon('prev')}</button><button class="primary" aria-label="Воспроизвести"></button><button aria-label="Вперёд">${icon('next')}</button></div><input type="range" min="0" aria-label="${title}"><output></output><span class="readout"></span>`;
  const [prev, play, next] = panel.querySelectorAll('button');
  const slider = panel.querySelector('input');
  let position = 0, last = 0, timer;
  function stop() {
    clearInterval(timer);
    timer = null;
    play.innerHTML = icon('play');
    play.ariaLabel = 'Воспроизвести';
  }
  function show(i) {
    position = i;
    if (i === last) stop();
    slider.value = i;
    prev.disabled = !i;
    next.disabled = i === last;
    play.disabled = slider.disabled = !last;
    const base = id === 'treePlayer' ? 0 : 1;
    panel.querySelector('output').textContent = title + ' ' + (i + base) + ' из ' + (last + base);
    panel.querySelector('.readout').textContent = draw(i);
  }
  function jump(i) { stop(); show(i); }
  function start() {
    if (!last) return;
    if (position === last) show(0);
    stop();
    play.innerHTML = icon('pause');
    play.ariaLabel = 'Пауза';
    timer = setInterval(() => show(position + 1), last > 80 ? 90 : 850);
  }
  play.onclick = () => timer ? stop() : start();
  prev.onclick = () => jump(position - 1);
  next.onclick = () => jump(position + 1);
  slider.oninput = () => jump(+slider.value);
  return { stop, start, jump, reset(total) { last = total - 1; slider.max = last; jump(0); } };
}

const modes = [...$('modes').children], algos = [...$('algos').children];
const names = [['Бинарный','Интерполяционный'],['Фибоначчиев','Гибридный']];
const colors = ['#687b86','#08725e'];
let mode = 0, algo = 0, seed = 5, x, data, chart, step, request = 0;
const playback = player('searchPlayer', 'Шаг', showStep);
const trees = initTrees(player);
function navigate() {
  const current = ['#bst','#lca'].includes(location.hash) ? location.hash : '#search';
  playback.stop();
  trees.stop();
  document.querySelectorAll('nav a').forEach(a => {
    a.classList.toggle('active', a.hash === current);
    if (a.hash === current) {
      a.setAttribute('aria-current', 'page');
      document.title = document.querySelector(current + ' h1').textContent + ' · AlgoLab';
    } else a.removeAttribute('aria-current');
    document.querySelector(a.hash).hidden = a.hash !== current;
  });
  if (location.hash === '#searchComparison') {
    const comparison = $('searchComparison');
    comparison.open = true;
    comparison.scrollIntoView();
  } else {
    window.scrollTo(0,0);
  }
}
window.onhashchange = navigate;
navigate();

function highlight(buttons, value) {
  buttons.forEach((b,i) => {
    b.classList.toggle('active',i === value);
    b.setAttribute('aria-pressed',i === value);
  });
}
function paintIndex(i) {
  if (i === step.index && step.relation !== 0) return '#a65316';
  if (data.values[i] === x) return colors[1];
  if (i < step.left || i > step.right) return '#e4e6e5';
  return colors[0];
}

const indicators = {
  id:'indicators',
  afterDatasetsDraw({ctx, chartArea: area, scales, width}) {
    const barX = scales.x.getPixelForValue(step.index);
    const top = scales.y.getPixelForValue(data.values[step.index]);
    ctx.save();
    if (data.values.length > area.width/3) {
      ctx.fillStyle = paintIndex(step.index);
      ctx.fillRect(barX-1.5,top,3,area.bottom-top);
    }
    if (x >= scales.y.min && x <= scales.y.max) {
      const y = scales.y.getPixelForValue(x);
      ctx.beginPath();
      ctx.setLineDash([5,4]);
      ctx.moveTo(area.left,y);
      ctx.lineTo(area.right,y);
      ctx.strokeStyle = '#08725e';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const label = String(data.values[step.index]);
    ctx.font = 'bold 12px Arial';
    const w = ctx.measureText(label).width + 16;
    const cx = Math.min(width - w/2, Math.max(w/2,barX));
    ctx.beginPath();
    ctx.roundRect(cx-w/2,top-31,w,23,6);
    ctx.moveTo(barX-5,top-9);
    ctx.lineTo(barX,top-3);
    ctx.lineTo(barX+5,top-9);
    ctx.fillStyle = paintIndex(step.index);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'white';
    ctx.fillText(label,cx,top-15);
    ctx.restore();
  }
};
const axis = { border:{display:false,dash:[4,4]},grid:{color:'#e4e6e5'},ticks:{maxTicksLimit:6,color:'#626968'} };
function drawArray(maximum) {
  chart?.destroy();
  const n = data.values.length;
  const scale = mode ? {type:'logarithmic',ticks:{...axis.ticks,callback:v => Number.isInteger(Math.log10(v)) ? Number(v).toExponential(0) : ''}} :
    {min:0,max:Math.max(1,maximum),ticks:{...axis.ticks,precision:0}};
  chart = new Chart($('chart'),{
    type:'bar',plugins:[indicators],
    data:{labels:data.values.map((_,i)=>i),datasets:[{
      data:data.values,backgroundColor:c => paintIndex(c.dataIndex),
      borderRadius:n>100 ? 0 : 4,barPercentage:n>90 ? 1 : .79,categoryPercentage:1,minBarLength:2
    }]},
    options:{
      animation:false,maintainAspectRatio:false,layout:{padding:{top:33}},
      interaction:{mode:'index',intersect:false},
      plugins:{legend:{display:false},tooltip:{callbacks:{
        title:items=>'Индекс '+items[0].label,label:c=>' '+c.raw
      }}},
      scales:{x:{grid:{display:false},border:{display:false},ticks:{maxTicksLimit:18,maxRotation:0,color:'#626968'}},y:{...axis,...scale}}
    }
  });
}
function showStep(i) {
  step = data.runs[algo].history[i];
  if (!$('hybridPhase').hidden) {
    const remaining = step.right - step.left + 1;
    $('phaseInfo').textContent = `${step.phase} · Осталось ${remaining} из ${data.values.length} · [${step.left}, ${step.right}]`;
  }
  chart.update('none');
  return 'A[' + step.index + '] = ' + data.values[step.index];
}

function selectAlgorithm(i) {
  algo = i;
  highlight(algos,algo);
  const history = data.runs[i].history;
  $('hybridPhase').hidden = !(mode === 1 && algo === 1);
  playback.reset(history.length);
  $('trace').innerHTML = history.map((s,k) => `<tr><td>${k+1}</td><td>${s.phase}</td><td>[${s.left}, ${s.right}]</td><td>${x} ${['&lt;','=','&gt;'][s.relation+1]} A[${s.index}] = ${data.values[s.index]}</td><td>${s.comparisons-(history[k-1]?.comparisons || 0)}</td></tr>`).join('');
}
function drawResults() {
  const found = data.runs[0].index !== -1;
  $('status').className = 'badge' + (found ? '' : ' miss');
  $('status').textContent = (found ? 'Найдено' : 'Не найдено') + ' · x = ' + x;
  $('metrics').innerHTML = data.runs.map((r,i) => `<tr>
    <td>${names[mode][i]}</td>
    <td>${r.comparisons}</td>
    <td>${r.steps}</td><td>${r.index < 0 ? '—' : r.index}</td><td><code>${i ? 'O(N)' : 'O(log N)'}</code></td>
    </tr>`).join('');
  $('values').textContent = data.values.join(', ');
  $('hybridStats').hidden = !mode;
  if (!mode) return;
  const hybrid = data.runs[1];
  const firstBinary = hybrid.history.findIndex(s => s.phase === 'Бинарный');
  $('jumpBinary').hidden = firstBinary < 0;
  $('jumpBinary').onclick = firstBinary < 0 ? null : () => playback.jump(firstBinary);
  $('hybridStats').textContent = firstBinary >= 0
    ? `Шаги гибридного поиска · Интерполяция — ${firstBinary}, бинарный поиск — ${hybrid.steps - firstBinary}.`
    : 'Гибридный поиск завершился на этапе интерполяции.';
}

async function run(animate = false) {
  playback.stop();
  const id = ++request;
  const params = new URLSearchParams({seed,mode:mode?'exp':'uniform',x:$('x').value,n:$('n').value,m:$('m').value});
  const error = $('inputs').querySelector('.error');
  error.textContent = '';
  try {
    const result = await fetch('/search?' + params);
    if (!result.ok) throw Error('Проверьте N (1–10 000), M (0–10⁹) и целое x.');
    const next = await result.json();
    if (id !== request) return;
    data = next;
    x = Number(params.get('x'));
    step = data.runs[algo].history[0];
    drawArray(+params.get('m'));
    drawResults();
    selectAlgorithm(algo);
    if (animate) playback.start();
  } catch (e) {
    if (id === request) error.textContent = e.message;
  }
}
$('inputs').onsubmit = e => { e.preventDefault(); run(true); };
$('refresh').onclick = () => {
  if (!$('inputs').reportValidity()) return;
  seed = crypto.getRandomValues(new Uint32Array(1))[0];
  run();
};
$('dice').onclick = () => {
  if (!data) return;
  $('x').value = data.values[Math.floor(Math.random()*data.values.length)];
  if ($('inputs').reportValidity()) run();
};
document.querySelectorAll('[data-step]').forEach(b => b.onclick = () => {
  const input = b.parentElement.querySelector('input');
  input.stepUp(+b.dataset.step);
});
algos.forEach((b,i) => b.onclick = () => { if (data) selectAlgorithm(i); });
const targets = [72,4346088], seeds = [5,21];
modes.forEach((b,i) => b.onclick = () => {
  if (i === mode) return;
  targets[mode] = $('x').value || targets[mode];
  seeds[mode] = seed;
  mode = i;
  algo = 0;
  seed = seeds[i];
  $('x').value = targets[i];
  if (!$('n').checkValidity()) $('n').value = 32;
  if (!$('m').checkValidity()) $('m').value = 100;
  $('uniform').hidden = !!mode;
  $('growth').hidden = !mode;
  highlight(modes,mode);
  algos.forEach((button,j) => button.textContent = names[i][j]);
  run();
});
highlight(modes, mode);
if (location.hash === '#exp') modes[1].click();
else run();

initSearchComparison();
