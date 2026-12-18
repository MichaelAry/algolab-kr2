import { generateArray, binarySearch, fibonacciSearch, hybridSearch } from './search.js';

const algorithms = [
  { search: binarySearch, name: 'Бинарный', color: '#52697b' },
  { search: fibonacciSearch, name: 'Фибоначчиев', color: '#a65316' },
  { search: hybridSearch, name: 'Гибридный', color: '#08725e' }
];

function measure(exponential) {
  const values = generateArray(1000, 1_000_000_000, 21, exponential);
  return { values, runs: algorithms.map(({ search }) => values.map(key => search(values, key))) };
}

export function initSearchComparison() {
  const byId = id => document.getElementById(id);
  const distribution = byId('comparisonDistribution');
  const metric = byId('comparisonMetric');
  const scale = byId('comparisonScale');
  const canvas = byId('comparisonChart');
  const samples = { uniform: measure(false), exponential: measure(true) };
  const format = new Intl.NumberFormat('ru', { maximumFractionDigits: 2 });
  let chart;

  const scenarios = [
    ['uniform', 0, 1000, 'Равномерный массив', 'Значение ключа хорошо предсказывает его позицию.'],
    ['exponential', 0, 250, 'Экспоненциальный · начало (0–249)', 'Деление индексов пополам избегает прохода по одной позиции.'],
    ['exponential', 250, 750, 'Экспоненциальный · середина (250–749)', 'При малом смещении гибрид тратит сотни интерполяций.'],
    ['exponential', 990, 1000, 'Экспоненциальный · конец (990–999)', 'Оценка по значениям быстро приближает ключ, вплоть до попадания с первой пробы.']
  ];
  byId('comparisonSummary').innerHTML = scenarios.map(([sample, start, end, label, reason]) => {
    const averages = samples[sample].runs.map(runs =>
      runs.slice(start, end).reduce((sum, run) => sum + run.comparisons, 0) / (end - start));
    const minimum = Math.min(...averages);
    const winner = algorithms[averages.indexOf(minimum)].name;
    return `<tr><th scope="row">${label}</th><td>${winner} · ${format.format(minimum)}</td><td>${reason}</td></tr>`;
  }).join('');

  function render() {
    const { values, runs } = samples[distribution.value];
    const field = metric.value;
    const label = metric.selectedOptions[0].textContent;
    canvas.setAttribute('aria-label', `${label} для трёх алгоритмов по индексам ключей`);
    chart?.destroy();
    chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: values.map((_, index) => index),
        datasets: algorithms.map(({ name, color }, i) => ({
          label: name, data: runs[i].map(run => run[field]),
          borderColor: color, backgroundColor: color, borderWidth: 1.5, pointRadius: 0
        }))
      },
      options: {
        animation: false, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          tooltip: { callbacks: {
            title: ([item]) => `Позиция ${item.label} · ключ ${format.format(values[item.dataIndex])}`
          } }
        },
        scales: {
          x: { ticks: { maxTicksLimit: 11, maxRotation: 0 }, grid: { display: false } },
          y: { type: scale.value, min: 1, ticks: { maxTicksLimit: 8 } }
        }
      }
    });
  }

  for (const control of [distribution, metric, scale]) control.addEventListener('change', render);
  render();
}
