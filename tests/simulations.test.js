import test from 'node:test';
import assert from 'node:assert/strict';
import {simulations} from '../public/js/core/simulations.js';
import {seedContent} from '../supabase/seed/index.js';
import {boot, user} from './helpers.js';

test('các mô phỏng thuộc nhiều môn và mọi điểm vẽ nằm trong trục ở cả hai đầu tham số', () => {
  const {nodes} = seedContent();
  assert.equal(new Set(simulations.map(model => nodes.find(node => node.id === model.nodeId).courseId)).size, 3);
  for (const simulation of simulations) {
    const [a, b] = simulation.controls;
    for (const x of [a.min, a.max]) {
      for (const y of [b.min, b.max]) {
        const result = simulation.evaluate({[a.id]: x, [b.id]: y});
        const [xMin, xMax] = result.xDomain;
        const [yMin, yMax] = result.yDomain;
        assert.ok(xMax > xMin && yMax > yMin, simulation.id);
        assert.ok(result.series.every(({points}) => points.every(([px, py]) => px >= xMin && px <= xMax && py >= yMin && py <= yMax)), simulation.id);
      }
    }
  }
});

test('đổi tham số bằng sự kiện input và cập nhật đồ thị mà không dựng lại trang', async () => {
  const [model] = simulations;
  const env = await boot(`#/team-b/simulations/${model.id}`, {user});
  assert.match(env.app.innerHTML, /Mô phỏng tương tác/);
  assert.match(env.app.innerHTML, /class="tb-sim-plot"/);

  const attributes = {};
  const inputs = model.controls.map(control => ({valueAsNumber: control.initial, setAttribute(name, value) { attributes[control.id] = value; }}));
  const outputs = model.controls.map(() => ({}));
  const figure = {innerHTML: ''};
  const form = {
    dataset: {simulation: model.id},
    elements: {namedItem: id => inputs[model.controls.findIndex(control => control.id === id)]},
    querySelector: selector => outputs[model.controls.findIndex(control => selector.includes(`"${control.id}"`))],
    parentElement: {querySelector: () => figure}
  };
  const original = env.app.innerHTML;
  env.handlers.input({target: {form}});
  const before = figure.innerHTML;
  inputs[0].valueAsNumber = model.controls[0].max;
  env.handlers.input({target: {form}});
  assert.notEqual(figure.innerHTML, before);
  assert.equal(env.app.innerHTML, original);
  assert.ok(attributes[model.controls[0].id]);
  assert.equal(outputs[0].value, attributes[model.controls[0].id]);
});
