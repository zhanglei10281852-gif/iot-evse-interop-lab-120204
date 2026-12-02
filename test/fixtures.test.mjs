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
test('两种班次请求可以各自占用时窗，但有共享供电输出', () => {
  const q = lab.benches.find(b => b.id === 'bench-Q');
  const j = lab.benches.find(b => b.id === 'bench-junction');
  assert.equal(q.supply, j.supply);
  const [short, drop] = ['short', 'drop'].map(wire => lab.trialTypes.find(trial => trial.wire === wire));
  const qWindow = lab.observationWindows.find(w => w.bench === q.id);
  const jWindow = lab.observationWindows.find(w => w.bench === j.id);
  assert(q.changeSeconds + short.dwellSeconds <= qWindow.endT - qWindow.startT);
  assert(j.changeSeconds + drop.dwellSeconds <= jWindow.endT - jWindow.startT);
  assert(q.changeSeconds + short.dwellSeconds + j.changeSeconds + drop.dwellSeconds >
    Math.max(qWindow.endT, jWindow.endT) - Math.min(qWindow.startT, jWindow.startT));
});
const extra = await read('protocol-suite.json');
test('附加运行资料中的设备和时间可相互核对', () => {
  assert(extra.certificateScope.some(cert => cert.bench === extra.calibrationNote.bench && cert.rev === extra.calibrationNote.rev));
  assert(extra.certificateScope.some(cert => cert.bench !== extra.calibrationNote.bench));
  const apply = extra.sampleEvents.find(event => event.kind === 'accepted');
  const late = extra.sampleEvents.at(-1);
  assert.equal(apply.side, late.side);
  assert.notEqual(apply.boot, late.boot);
  assert(apply.observeAtMs < late.observeAtMs && apply.deviceTimeMs > late.deviceTimeMs);
});
test('同一台架同一标定下的两个批准记录跨不同的实测区间', () => {
  const note=extra.calibrationNote;
  const permits=extra.certificateScope.filter(item => item.bench===note.bench && item.rev===note.rev);
  const intersects = item => item.witnessT[0] < note.affectedT[1] && note.affectedT[0] < item.witnessT[1];
  assert(permits.some(intersects));
  assert(permits.some(item => !intersects(item)));
});
