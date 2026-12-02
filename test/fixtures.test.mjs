import { readFile } from 'node:fs/promises';
import test from 'node:test';
import assert from 'node:assert/strict';

const read = async name => JSON.parse(await readFile(new URL('../fixtures/' + name, import.meta.url), 'utf8'));

const lab = await read('lab.json');
const shift = await read('handover.json');
test('台架挂接记录符合车型版本和线模能力', () => {
  for (const r of shift.exercises) {
    assert(lab.vehicles.find(v => v.id === r.car)?.simulators.includes(r.bench));
    assert(lab.benches.find(b => b.id === r.bench)?.wire.includes(r.wire));
    assert(lab.chargers.find(c => c.id === r.evse)?.firms.includes(r.firm));
  }
});
test('会话标号跨轮复用且后轮的采样参数发生分歧', () => {
  const same = shift.deviceLog.filter(e => e.session === 'h4');
  assert.equal(new Set(same.map(e => e.round)).size, 2);
  assert.notEqual(same.find(e => e.round === 'r2' && e.kind === 'offer').amp, same.find(e => e.round === 'r2' && e.kind === 'ramp').amp);
});
