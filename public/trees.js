import { buildBST, traverse, kth, balance, fromLevels, lowestCommonAncestor } from './tree.js';

const $ = id => document.getElementById(id);
function parse(text, levels = false) {
  const tokens = text.trim().replace(/^\[|\]$/g,'').split(/[,;\s]+/).filter(Boolean);
  const keys = tokens.map(token => {
    if (levels && token === 'null') return null;
    if (!/^-?\d+$/.test(token) || !Number.isSafeInteger(+token) || (!levels && +token < 1))
      throw Error('Проверьте значения. Нужны ' + (levels ? 'целые числа или null.' : 'целые числа больше нуля.'));
    return +token;
  });
  const nodes = keys.filter(k => k !== null);
  if (!nodes.length || nodes.length > 100) throw Error('Укажите от 1 до 100 чисел.');
  if (levels && new Set(nodes).size !== nodes.length) throw Error('Ключи для LCA должны быть разными.');
  return keys;
}

function layout(root) {
  const nodes = [];
  function visit(node, parent, depth) {
    if (!node) return;
    visit(node.left,node.key,depth+1);
    nodes.push({key:node.key,count:node.count,parent,depth,order:nodes.length});
    visit(node.right,node.key,depth+1);
  }
  visit(root,null,0);
  return nodes;
}

// Симметричный обход сохраняет горизонтальный порядок при любом вращении.
function draw(view, root, active = [], accent = null, path = [], animate = false) {
  const nodes = layout(root);
  const radius = Math.max(19,...nodes.map(n=>String(n.key).length*4.4+6));
  const spacing = Math.max(radius*2+9, Math.min(80,(view.clientWidth-16)/nodes.length));
  const width = Math.ceil(nodes.length*spacing)+10;
  const height = (Math.max(...nodes.map(n=>n.depth))+1)*(2*radius+33);
  const byKey = new Map(nodes.map(n => [n.key, n]));
  const old = new Map([...view.querySelectorAll('g')].map(g => [+g.dataset.key,+g.dataset.y]));
  const edges = [], labels = [];
  for (const n of nodes) {
    n.x = 5+(n.order+.5)*spacing;
    n.y = (n.depth+.5)*(2*radius+33);
  }
  const motion = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const {key,count,parent,x,y} of nodes) {
    const isAccent = key === accent;
    const picked = active.includes(key);
    const color = isAccent ? '#a65316' : picked ? '#08725e' : '#f3f5f4';
    const offset = motion ? (old.get(key) ?? y)-y : 0;
    if (parent !== null) {
      const up = byKey.get(parent);
      const marked = path.includes(key) && path.includes(parent);
      const move = motion ? `<animate attributeName="y1" from="${old.get(parent) ?? up.y}" to="${up.y}" dur=".32s"/><animate attributeName="y2" from="${y+offset}" to="${y}" dur=".32s"/>` : '';
      edges.push(`<line x1="${up.x}" y1="${up.y}" x2="${x}" y2="${y}" stroke="${marked?'#08725e':'#b7bfbd'}" stroke-width="${marked?3:2}">${move}</line>`);
    }
    labels.push(`<g transform="translate(${x} ${y})" data-key="${key}" data-y="${y}">
      ${offset ? `<animateTransform attributeName="transform" type="translate" from="${x} ${y+offset}" to="${x} ${y}" dur=".32s"/>` : ''}
      <circle r="${radius}" fill="${color}" stroke="${picked||isAccent ? color:'#a8b3b0'}" stroke-width="1.6"/>
      <text y="5" text-anchor="middle" fill="${picked||isAccent?'white':'#252a29'}">${key}</text>
      ${count > 1 ? `<text x="${radius-7}" y="${-radius+2}" fill="#9e570e">×${count}</text>`:''}</g>`);
  }
  view.innerHTML = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">${edges.join('')}${labels.join('')}</svg>`;
  const focus = byKey.get(accent) ?? byKey.get(root.key);
  if (width > view.clientWidth) view.scrollLeft = focus.x - view.clientWidth / 2;
  if (height > view.clientHeight) view.scrollTop = focus.y - view.clientHeight / 2;
  return Math.max(...nodes.map(n=>n.depth))+1;
}

function levelsOf(root) {
  const queue = [root];
  for (let i=0; i<queue.length; i++) {
    if (queue[i]) queue.push(queue[i].left,queue[i].right);
  }
  while (queue.at(-1) === null) queue.pop();
  return queue.map(n => n?.key ?? 'null').join(' ');
}

export function initTrees(player) {
  let frames, current, marked = null, picking = 'p';

  const playback = player('treePlayer','Вращение',showTree);
  function showTree(i) {
    current = frames[i];
    const {root, top, pivot, direction} = current;
    const h = draw($('bstView'),root,top ? [top] : [],marked ?? pivot,[],true);
    $('treeNote').textContent = (top ? `Вращение ${direction} вокруг ${top}. Узел ${pivot} поднялся.` : 'Исходное дерево.') +
      (i === frames.length-1 ? ' Дерево сбалансировано.' : '') + ' Высота в уровнях — ' + h + '.';
    return 'Корень ' + root.key;
  }
  function build() {
    const error = $('bstForm').querySelector('.error');
    error.textContent = '';
    try {
      const root = buildBST(parse($('keys').value));
      frames = [{root:structuredClone(root)}];
      const balanced = balance(root, (tree,top,pivot,direction) => {
        frames.push({root:structuredClone(tree),top,pivot,direction});
      });
      $('asc').textContent = traverse(balanced).join(' → ');
      $('desc').textContent = traverse(balanced,true).join(' → ');
      $('rank').value = Math.min(balanced.size, Math.max(1,+$('rank').value || 1));
      $('answerK').textContent = '';
      marked = null;
      $('balance').disabled = frames.length === 1;
      playback.reset(frames.length);
    } catch (e) { error.textContent = e.message; }
  }
  $('bstForm').onsubmit = e => { e.preventDefault(); build(); };
  $('findK').onclick = () => {
    playback.stop();
    const k = +$('rank').value;
    marked = kth(current.root,k)?.key ?? null;
    $('answerK').textContent = marked ? `Ключ с номером ${k} — ${marked}` : `Введите целое k от 1 до ${current.root.size}.`;
    draw($('bstView'),current.root,[],marked);
  };
  $('balance').onclick = () => {
    marked = null;
    $('answerK').textContent = '';
    playback.start();
  };
  $('useTree').onclick = () => {
    const root = current.root;
    location.hash = 'lca';
    $('levels').value = levelsOf(root);
    const nodes = layout(root);
    $('p').value = nodes[0].key;
    $('q').value = nodes.at(-1).key;
    picking = 'p';
    find();
  };
  function find() {
    let missingVertex = false;
    const error = $('lcaForm').querySelector('.error');
    error.textContent = '';
    try {
      const root = fromLevels(parse($('levels').value,true));
      const all = new Map();
      function collect(n) {
        if (!n) return;
        all.set(n.key,n);
        collect(n.left);
        collect(n.right);
      }
      collect(root);
      const p = all.get($('p').valueAsNumber), q = all.get($('q').valueAsNumber);
      const lca = lowestCommonAncestor(root,p,q);
      if (!lca) {
        missingVertex = true;
        draw($('lcaView'),root);
        throw Error('Выберите две вершины из построенного дерева.');
      }
      const parents = new Map(layout(root).map(n=>[n.key,n.parent]));
      function path(key) {
        const result = [key];
        while (key !== lca.key) {
          key = parents.get(key);
          result.push(key);
        }
        return result;
      }
      const a = path(p.key), b = path(q.key);
      draw($('lcaView'),root,[p.key,q.key],lca.key,[...a,...b]);
      $('lcaAnswer').textContent = 'LCA = ' + lca.key;
      $('paths').textContent = 'p → LCA   ' + a.join(' → ') + '　 |　 q → LCA   ' + b.join(' → ');
    } catch (e) {
      error.textContent = e.message;
      $('lcaAnswer').textContent = '—';
      $('paths').textContent = '';
      if (!missingVertex) $('lcaView').replaceChildren();
    }
  }
  $('lcaView').onclick = e => {
    const node = e.target.closest('g');
    if (!node) return;
    $(picking).value = node.dataset.key;
    picking = picking === 'p' ? 'q' : 'p';
    find();
  };
  $('lcaForm').onsubmit = e => { e.preventDefault(); picking = 'p'; find(); };
  $('resetLca').onclick = () => { $('lcaForm').reset(); picking = 'p'; find(); };
  build();
  find();
  return playback;
}
