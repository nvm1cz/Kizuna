import {getNode} from '../core/catalog.js';
import {simulations} from '../core/simulations.js';
import {esc, link} from './helpers.js';

const number = new Intl.NumberFormat('vi-VN', {maximumFractionDigits: 2});
const ticks = ([min, max]) => Array.from({length: 5}, (_, index) => min + (max - min) * index / 4);

function plot({xLabel, yLabel, yTicks}, {xDomain, yDomain, series}, title) {
  const left = 55, right = 570, top = 27, bottom = 203;
  const scale = ([min, max], start, end) => value => start + (value - min) / (max - min) * (end - start);
  const x = scale(xDomain, left, right), y = scale(yDomain, bottom, top);
  const verticals = ticks(xDomain).map(value => `<path d="M${x(value)} ${top} V${bottom}"/><text x="${x(value)}" y="224" text-anchor="middle">${number.format(value)}</text>`).join('');
  const horizontals = (yTicks || ticks(yDomain)).map(value => `<path d="M${left} ${y(value)} H${right}"/><text x="${left - 8}" y="${y(value) + 4}" text-anchor="end">${number.format(value)}</text>`).join('');
  const marks = series.map(({points, style, label}, index) => `<g class="tb-plot-series-${index}" aria-label="${esc(label)}">
    ${style === 'points' ? points.map(([a, b]) => `<circle cx="${x(a)}" cy="${y(b)}" r="4"/>`).join('')
    : `<polyline points="${points.map(([a, b]) => `${x(a)},${y(b)}`).join(' ')}"/>`}
  </g>`).join('');
  return `<figure class="tb-sim-figure">
    <svg class="tb-sim-plot" viewBox="0 0 594 252" role="img" aria-label="${esc(`Đồ thị ${title}. Trục ngang ${xLabel}, trục dọc ${yLabel}.`)}">
      <g class="tb-plot-grid">${verticals}${horizontals}</g>
      <path class="tb-plot-axis" d="M${left} ${top} V${bottom} H${right}"/>
      <text x="${left}" y="17">${esc(yLabel)}</text>
      <text x="${right}" y="245" text-anchor="end">${esc(xLabel)}</text>
      ${marks}
    </svg>
    <figcaption class="tb-sim-legend">${series.map(({label, style}, index) => `<span><i class="tb-plot-series-${index}${style === 'points' ? ' is-point' : ''}" aria-hidden="true"></i>${esc(label)}</span>`).join('')}</figcaption>
  </figure>`;
}

function simulationResult(simulation, values) {
  const result = simulation.evaluate(values);
  return `${plot(simulation.plot, result, simulation.title)}
    <dl class="tb-sim-metrics">${result.metrics.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
    <p>${esc(result.interpretation)}</p>`;
}

function parameterLabel(control, value) {
  return `${number.format(value)}${control.unit ? ` ${control.unit}` : ''}`;
}

function slider(control) {
  const id = `tb-sim-${control.id}`;
  const initial = parameterLabel(control, control.initial);
  return `<div class="tb-sim-slider">
    <div><label for="${esc(id)}">${esc(control.label)}</label><output for="${esc(id)}" data-sim-value="${esc(control.id)}">${esc(initial)}</output></div>
    <input type="range" id="${esc(id)}" name="${esc(control.id)}" min="${control.min}" max="${control.max}" step="${control.step}" value="${control.initial}" aria-valuetext="${esc(initial)}">
  </div>`;
}

export function simulationPage(id) {
  const simulation = simulations.find(item => item.id === id) || simulations[0];
  const node = getNode(simulation.nodeId);
  const values = Object.fromEntries(simulation.controls.map(control => [control.id, control.initial]));
  return `<section class="node-step tb-simulation">
    <h2>Mô phỏng tương tác</h2>
    <nav class="tabs tb-sim-tabs" aria-label="Chọn mô phỏng">${simulations.map(item => link(`team-b/simulations/${item.id}`, 'tab', esc(item.title), item === simulation ? 'aria-current="page"' : '')).join('')}</nav>
    <h3>${esc(simulation.title)}</h3>
    <p>${esc(simulation.intro)}</p>
    ${node ? link(`node/${node.id}`, 'text-link', esc(node.title)) : ''}
    <div class="tb-sim-layout">
      <form class="tb-sim-controls" data-simulation="${esc(simulation.id)}" aria-label="Tham số mô phỏng">
        ${simulation.controls.map(slider).join('')}
        <button type="reset" class="btn btn-ghost">Đặt lại tham số</button>
      </form>
      <div class="tb-sim-result" data-simulation-result>${simulationResult(simulation, values)}</div>
    </div>
  </section>`;
}

export function updateSimulation(form) {
  const simulation = simulations.find(item => item.id === form.dataset.simulation);
  if (!simulation) return;
  const values = {};
  for (const control of simulation.controls) {
    const input = form.elements.namedItem(control.id);
    values[control.id] = input.valueAsNumber;
    const text = parameterLabel(control, input.valueAsNumber);
    input.setAttribute('aria-valuetext', text);
    form.querySelector(`[data-sim-value="${control.id}"]`).value = text;
  }
  form.parentElement.querySelector('[data-simulation-result]').innerHTML = simulationResult(simulation, values);
}
