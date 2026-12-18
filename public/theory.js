import { experiment, binarySearch, interpolationSearch, fibonacciSearch } from './search.js';
import { buildBST, balance, kth, traverse, fromLevels, lowestCommonAncestor } from './tree.js';

// Схемы читают те же данные и историю шагов, что и основной интерфейс.
const purple = '#6549df', green = '#008366', orange = '#c3550e';
const ink = '#30364f', muted = '#626b82', gray = '#e6e9f4', soft = '#ebe7ff';
const byId = id => document.getElementById(id);
const normal = experiment({ n: 32, m: 100, x: 72, seed: 5 });
const exp = experiment({ exponential: true, x: 4346088, seed: 21, batch: true });

function text(x, y, value, color = ink, anchor = 'middle', size = 14) {
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}">${value}</text>`;
}
function box(x, y, w, h, color, radius = 5) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${color}"/>`;
}
function line(x, y, x2, y2, color = gray, width = 2, dash = '') {
  return `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash || 'none'}"/>`;
}
function circle(x, y, r, color) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
}
function draw(id, height, content, description, width = 640) {
  const panel = byId(id);
  panel.querySelector('.drawing').innerHTML = `<svg role="img" aria-label="${panel.querySelector('figcaption').textContent}" viewBox="0 0 ${width} ${height}">${content}</svg>`;
  panel.querySelector('output').textContent = description;
}
function choices(id, labels, render, initial = 0) {
  const controls = byId(id).querySelector('.choices');
  const buttons = labels.map((label, index) => {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = () => {
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === index));
      render(index);
    };
    controls.append(button);
    return button;
  });
  buttons[initial].click();
}

// Общий масштаб внутри каждой пары. Числа рядом со столбцами — точные счётчики.
choices('comparison', ['1а · x = 72', '1б · x = 4 346 088'], i => {
  const runs = [normal, exp][i].runs;
  const labels = i ? ['Фибоначчиев', 'Гибридный'] : ['Бинарный', 'Интерполяционный'];
  const max = Math.max(...runs.map(r => r.comparisons));
  const graph = runs.map(({ comparisons, steps }, j) => {
    const y = 10 + 64*j;
    const c = j ? green : purple;
    return text(14, y+15, labels[j], ink, 'start', 16) +
      text(626, y+15, steps + ' шаг.  /  ' + comparisons + ' сравн.', c, 'end', 15) +
      box(14,y+26,612,16,gray) + box(14,y+26,612*comparisons/max,16,c);
  }).join('');
  draw('comparison',130,graph,'Оба метода нашли индекс ' + runs[0].index +
    '. Длина полосы показывает число сравнений с ключом. У каждой пары свой масштаб.');
});

const binary = normal.runs[0].history;
let grid = text(9,18,'Шаг',muted,'start') + text(586,18,'Проба',muted);
for (let i=0; i<32; i++) {
  if (i%4 === 0 || i === 31) grid += text(55+15*i,18,i,muted);
}
binary.forEach(({left,right,index,relation},j) => {
  const y = 30 + 35*j;
  grid += text(22,y+17,j+1);
  for (let i=0; i<32; i++) {
    const color = i === index ? (relation ? orange : green) : i<left || i>right ? gray : purple;
    grid += box(49+15*i,y,12,24,color,3);
  }
  grid += text(586,y+17,`A[${index}] = ${normal.values[index]}`,relation ? ink : green);
});
draw('halves',205,grid,'Сверху указаны индексы. Фиолетовые клетки ещё рассматриваются, оранжевая отмечает промах, зелёная — совпадение. Серые позиции уже исключены.');

choices('prediction',['Равномерный массив','Один большой выброс'], i => {
  const values = i ? [1,2,3,4,5,6,1000000] : normal.values;
  const x = i ? 6 : 72;
  const run = interpolationSearch(values,x,true);
  const last = values.length-1, span = values[last]-values[0];
  const px = j => 78+530*j/last;
  const py = v => 194-158*(v-values[0])/span;
  const projected = last*(x-values[0])/span;
  let g = line(78,36,78,194) + line(78,194,608,194) +
    line(78,194,608,36,purple,2,'6 4') +
    line(78,py(x),608,py(x),green,2,'5 4') +
    line(px(projected),py(x),px(projected),194,orange,2,'4 3') +
    text(70,40,values[last],muted,'end') + text(70,py(x)+5,'x = '+x,green,'end') +
    text(78,219,'0',muted) + text(608,219,last,muted) + text(340,237,'Индекс',muted);
  values.forEach((v,j) => {
    const selected = j === run.index;
    g += circle(px(j),py(v),selected ? 7 : 4,selected ? green : purple);
    if (selected) g += text(px(j),py(v)-16,'i = '+j,green);
  });
  if (i) g += circle(px(0),py(values[0]),6,orange);
  draw('prediction',248,g,`Пунктир соединяет крайние точки. Прогноз до округления — ${projected.toLocaleString('ru-RU',{maximumFractionDigits:6})}. Первая проба — индекс ${run.history[0].index}, ответ — ${run.index}. Всего шагов — ${run.steps}.`);
},0);

const fibValues = [2,4,6,8,10,12,14,16,18,20];
let strips = '';
fibonacciSearch(fibValues,16,true).history.forEach(({left,index},step) => {
  const y = 32 + 80*step;
  strips += text(9,y-9,step ? 'Окно 8 = 3 + 5' : 'Окно 13 = 5 + 8',ink,'start');
  for (let j=0; j<13; j++) {
    const color = j === index ? (step ? green : orange) : j<left || j>9 ? gray : j<index ? soft : '#d6f4ea';
    strips += box(8+j*48,y,43,38,color) + text(29+j*48,y+24,fibValues[j] ?? '–',j===index?'white':j<left?muted:ink);
  }
});
draw('fibWindow',166,strips,'В клетках стоят значения. Три пустые позиции нужны только на схеме. После пробы 10 отбрасываются пять чисел, следующая проба попадает в 16.');

choices('switch',['Осталось 501','Осталось 500','Осталось 499'],i => {
  const s = exp.runs[1].history[499+i];
  const edge = 20 + .6*s.left;
  const c = i===2 ? green : purple;
  const g = box(20,46,600,34,gray) + box(edge,46,620-edge,34,c) +
    line(320,25,320,93,ink,1.5,'3 3') + text(320,17,'Половина',ink) +
    text(166,68,'Исключено '+s.left,ink) + text(470,68,'Осталось '+(1000-s.left),'white') +
    text(20,105,0,muted,'start') + text(620,105,999,muted,'end') +
    text(320,138,`Шаг ${500+i}  ·  ${s.phase}  ·  i = ${s.index}`,c,'middle',17);
  draw('switch',153,g,`Границы [${s.left}, ${s.right}]. Проверяем 2 × ${1000-s.left} < 1 000. ` +
    (i===2 ? 'Условие выполнено. Берём середину.' : 'Условие ложно. Делаем ещё одну интерполяцию.'));
},1);

// Все точки на графике получены из 1000 запросов, без усреднения по группам.
function curves(series, ticks, logarithmic) {
  const px = i => 80 + 536*i/999;
  const ordinate = v => logarithmic ? Math.log10(v) : v;
  const py = v => 214 - 190*ordinate(v)/ordinate(ticks.at(-1)[0]);
  let g = '';
  for (const [v,label] of ticks) {
    g += line(80,py(v),616,py(v),gray,1.5) + text(69,py(v)+4,label,muted,'end');
  }
  for (const j of [0,200,400,600,800,999]) g += text(px(j),237,j,muted);
  for (const [values,color] of series) {
    const points = values.map((v,i)=>px(i).toFixed(2)+','+py(v).toFixed(2)).join(' ');
    g += `<polyline points="${points}" stroke="${color}" stroke-width="2" fill="none" stroke-linejoin="round"/>`;
  }
  return g;
}
choices('growthPlot',['Линейная шкала','Логарифмическая'],i=>{
  const ticks = i ? [[1,'1'],[100,'100'],[1e4,'10 тыс.'],[1e6,'1 млн'],[1e8,'100 млн'],[1e10,'10 млрд']] :
    [[0,'0'],[3e9,'3 млрд'],[6e9,'6 млрд'],[9e9,'9 млрд']];
  const g = curves([[exp.values,purple]],ticks,i);
  draw('growthPlot',248,g,i ?
    'Каждый следующий уровень сетки в 100 раз больше предыдущего. Почти прямая линия объясняется экспоненциальным ростом.' :
    'По горизонтали — индекс, по вертикали — значение. На этой шкале даже миллионы кажутся близкими к нулю.');
});
choices('costPlot',['Оба метода','Только Фибоначчи','Только гибрид'],i=>{
  const lines = [[exp.series[1],green],[exp.series[0],purple]];
  const ticks = (i===1 ? [0,10,20,30] : [0,500,1000,1500,2000,2100]).map(v=>[v,v===2100?'':v]);
  const g = curves(i ? [lines[2-i]] : lines,ticks,false);
  draw('costPlot',248,g,['Фиолетовая линия — фибоначчиев поиск, зелёная — гибридный. Результаты Фибоначчи прижаты к нижней границе. Выберите его отдельно, чтобы увеличить масштаб.',
    'Вертикальная шкала увеличена до 30 сравнений. Провалы соответствуют запросам, которые попали в цель за несколько проб.',
    'Для многих ключей в середине массива гибрид совершает около 2 000 сравнений. Ближе к максимуму интерполяция снова начинает отбрасывать большие участки.'][i]);
});

// Раскладка маленьких деревьев по симметричному обходу.
// В пределах выделенного прямоугольника каждому ключу принадлежит один столбец.
function tree(root, left, top, width, row, active, path = [], sizes = false) {
  const nodes = [];
  function visit(n, depth) {
    if (!n) return;
    visit(n.left,depth+1);
    nodes.push({n,depth});
    visit(n.right,depth+1);
  }
  visit(root,0);
  const x = n => left + 27 + (width-54)*nodes.findIndex(item=>item.n===n)/(nodes.length-1 || 1);
  const y = d => top+25+row*d;
  let edges = '', vertices = '';
  for (const {n,depth} of nodes) {
    const cx=x(n), cy=y(depth), selected=n.key===active, marked=path.includes(n.key);
    for (const child of [n.left,n.right]) {
      if (!child) continue;
      const linked = marked && path.includes(child.key);
      edges += line(cx,cy,x(child),y(depth+1),linked ? purple : '#b4bad3',linked?3:2);
    }
    const label = String(n.key) + (n.count>1 ? '×'+n.count : '');
    vertices += circle(cx,cy,20,selected ? green : marked ? purple : soft) +
      text(cx,cy+5,label,selected||marked?'white':ink,'middle',15);
    if (sizes) vertices += text(cx+25,cy-14,'s='+n.size,muted,'start',13);
  }
  return edges+vertices;
}

const bst = buildBST([8,3,10,1,6,6,14,4]);
const order = traverse(bst);
choices('rankPlot',order.map((_,i)=>'k = '+(i+1)),i=>{
  const selected=kth(bst,i+1);
  const path=[];
  let n=bst;
  while (n) {
    path.push(n.key);
    if (n===selected) break;
    n = selected.key<n.key ? n.left : n.right;
  }
  let g = tree(bst,45,5,525,59,selected.key,path,true);
  order.forEach((v,j) => {
    const x=24+j*75;
    g += text(x+33,258,j+1,muted) + box(x,267,66,34,j===i ? green : v===selected.key ? '#ccefe5':soft) +
      text(x+33,290,v,j===i?'white':ink);
  });
  draw('rankPlot',310,g,`Путь ${path.join(' → ')}. На месте ${i+1} стоит ${selected.key}. Число s рядом с узлом — размер поддерева с повторами.` +
    (selected.count>1 ? ' Места 4 и 5 принадлежат одной вершине.' : ''));
},4);

const before = buildBST([30,10,40,5,20]);
const after = buildBST([10,5,30,20,40]);
choices('transfer',['Правое вращение','Левое вращение'],i=>{
  const pair = i ? [after,before] : [before,after];
  const g = text(143,19,'До вращения')+text(497,19,'После вращения')+
    tree(pair[0],8,34,270,65,20,[10,30]) + tree(pair[1],362,34,270,65,20,[10,30]) +
    text(320,135,'→',purple,'middle',32);
  draw('transfer',224,g,i ?
    '20 был левым ребёнком 30. После подъёма 30 он стал правым ребёнком 10. Упорядоченный ряд остался тем же.' :
    '20 был правым ребёнком 10. После подъёма 10 он стал левым ребёнком 30. В обоих случаях 10 < 20 < 30.');
});

const frames = [];
const start = buildBST([30,10,20]);
frames.push(structuredClone(start));
balance(start,root=>frames.push(structuredClone(root)));
let steps = '';
frames.forEach((root,i)=>{
  const left=10+214*i;
  steps += text(left+94,20,['Ввод','Влево вокруг 10','Вправо вокруг 30'][i]) +
    tree(root,left,34,190,66,20);
  if (i<2) steps+=text(left+204,129,'→',purple,'middle',24);
});
draw('doubleTurn',224,steps,'Следите за вершиной 20. Сначала она находится на третьем уровне, затем на втором и, наконец, становится корнем.');

const general = fromLevels([3,5,1,6,2,0,8,null,null,7,4]);
const parents = new Map(), keys = new Map();
function indexTree(node,parent=null) {
  if (!node) return;
  keys.set(node.key,node);
  parents.set(node.key,parent);
  indexTree(node.left,node.key);
  indexTree(node.right,node.key);
}
indexTree(general);
const pairs = [[6,4],[5,4],[5,1],[7,4]];
choices('pathsPlot',pairs.map(([p,q])=>p+' и '+q),i=>{
  const [p,q]=pairs[i];
  const ancestor=lowestCommonAncestor(general,keys.get(p),keys.get(q)).key;
  function branch(key) {
    const path = [key];
    while (key!==ancestor) {
      key=parents.get(key);
      path.push(key);
    }
    return path;
  }
  const a=branch(p), b=branch(q);
  const g = tree(general,6,0,412,62,ancestor,[...a,...b]) +
    box(436,30,198,174,'#f1effc',12) +
    text(456,65,'Путь от '+p,muted,'start') + text(456,90,a.join(' → '),purple,'start',17) +
    text(456,123,'Путь от '+q,muted,'start') + text(456,148,b.join(' → '),purple,'start',17) +
    text(456,184,'LCA = '+ancestor,green,'start',18);
  draw('pathsPlot',240,g,[
    'Оба пути проходят через 5. Подниматься от 5 к 3 уже незачем.',
    'Вершина 5 — предок самой себя. Путь от неё до ответа состоит из одной вершины.',
    'Вершины принадлежат разным поддеревьям корня. Впервые цепочки встречаются в 3.',
    'У 7 и 4 один родитель — 2. Предки 5 и 3 тоже общие, но находятся выше.'
  ][i]);
});

// Неудачный поиск выше максимума позволяет наблюдать длину правой ветви.
const powers = [4,8,16,32,64,128,256,512,1024];
let growth = '';
powers.forEach((n,j)=>{
  const a=Array.from({length:n},(_,i)=>i);
  const count=binarySearch(a,n).steps;
  const x=18+69*j;
  growth += box(x,201-count*15,49,count*15,purple)+text(x+24,193-count*15,count)+text(x+24,225,n,muted);
});
draw('bounds',243,growth,'Снизу — длина массива N, сверху — число шагов для запроса x = N в массиве от 0 до N − 1. При каждом удвоении длины добавляется ровно одна проба.');
