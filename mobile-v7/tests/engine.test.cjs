const test = require('node:test');
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const E = require('../dist/engine.js');
const {Solar} = require('../dist/vendor/lunar-1.6.12.js');

test('invalid civil dates are rejected instead of silently rolling over',()=>{
  for(const value of ['',null,'2026-02-30T12:00','2025-02-29T12:00','2026-13-01T12:00',
    '2026-01-01T24:00','2026-01-01T12:60','1899-12-31T12:00','2101-01-01T00:00',
    '2026-09-10T12:00<script>','2026-09-10T12:00Z'])assert.throws(()=>E.calculate(value));
  assert.equal(E.parseCivil('2000-02-29T23:59').day,29);
  assert.throws(()=>E.parseCivil('1900-02-29T12:00'));
});
test('all 25 five-element pairs follow an explicit generating/controlling lookup',()=>{
  const generates={木:'火',火:'土',土:'金',金:'水',水:'木'};
  const controls={木:'土',火:'金',土:'水',金:'木',水:'火'};
  for(const h of E.ELEMENTS)for(const e of E.ELEMENTS){
    const expected=h===e?'same':generates[h]===e?'heavenGenerates':generates[e]===h?'earthGenerates':controls[h]===e?'heavenControls':'earthControls';
    assert.equal(E.relation(h,e).key,expected,`${h}/${e}`);
  }
  assert.throws(()=>E.relation('光','火'));
});
test('civil calculation is independent of the host timezone and DST gaps',()=>{
  const modulePath=path.resolve(__dirname,'../dist/engine.js');
  const code=`const E=require(${JSON.stringify(modulePath)});process.stdout.write(JSON.stringify(['2026-03-08T02:30','2026-11-01T01:30','1990-05-20T08:30'].map(E.calculate)))`;
  const outputs=['UTC','Asia/Shanghai','America/New_York','Pacific/Auckland'].map(TZ=>{
    const result=spawnSync(process.execPath,['-e',code],{env:{...process.env,TZ},encoding:'utf8'});
    assert.equal(result.status,0,result.stderr);return result.stdout;
  });
  for(const output of outputs)assert.equal(output,outputs[0]);
  assert.equal(E.beijingNow(new Date('2026-09-09T16:00:00Z')),'2026-09-10T00:00');
});
test('hour boundaries and midnight strategy day are explicit',()=>{
  const a=E.calculate('2026-09-10T22:59'),b=E.calculate('2026-09-10T23:00'),c=E.calculate('2026-09-11T00:00');
  assert.equal(a.hourZhi,'亥');assert.equal(b.hourZhi,'子');assert.equal(c.hourZhi,'子');
  assert.equal(a.dayGan,b.dayGan);assert.notEqual(b.dayGan,c.dayGan);
  assert.equal(E.calculate('2026-09-11T00:59').hourZhi,'子');
  assert.equal(E.calculate('2026-09-11T01:00').hourZhi,'丑');
});
test('prototype mapping parity across 24 months and every hour; no missing records',()=>{
  for(const year of [2025,2026])for(let month=1;month<=12;month++)for(let hour=0;hour<24;hour++){
    const civil=`${year}-${String(month).padStart(2,'0')}-15T${String(hour).padStart(2,'0')}:00`;
    const c=E.calculate(civil),l=Solar.fromYmdHms(year,month,15,hour,0,0).getLunar();
    const oldGeneral=E.ZHI[(1-E.ZHI.indexOf(l.getMonthZhiExact())+12)%12];
    assert.equal(c.generalZhi,oldGeneral);assert.equal(c.dayGan,l.getDayGan());assert.equal(c.hourZhi,l.getTimeZhi());
    assert.equal(c.plate.length,12);assert.equal(c.plate.find(x=>x.active).earthAt,c.hourZhi);
    assert.equal(new Set(c.plate.map(x=>x.earthAt)).size,12);
    for(const row of [c.strategy,c.person,c.observation])assert.ok(row.every(x=>typeof x==='string'&&x.length>0));
  }
});
test('prototype month changes at Jie timestamp, preserving the explicit legacy convention',()=>{
  const liChun=Solar.fromYmdHms(2026,2,5,12,0,0).getLunar().getJieQiTable()['立春'];
  const at=liChun.toYmdHms().replace(' ','T');
  const prior=new Date(Date.parse(at+'Z')-1000).toISOString().slice(0,19);
  assert.equal(E.calculate(prior).monthZhi,'丑');assert.equal(E.calculate(at).monthZhi,'寅');
  assert.equal(E.calculate(prior).generalZhi,'子');assert.equal(E.calculate(at).generalZhi,'亥');
});
test('a blocked/missing calendar dependency produces a controlled error',()=>{
  const context={};vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../dist/engine.js'),'utf8'),context);
  assert.throws(()=>context.ShenjiEngine.calculate('2026-09-10T12:00'),/曆法檔案/);
});
