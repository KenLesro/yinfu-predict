(function () {
  'use strict';
  const E = window.ShenjiEngine;
  const byId = id => document.getElementById(id);
  const civil = byId('civil'), live = byId('live');
  let timer = null, lastCivil = null, waitingWorker = null;
  const put = (id, text) => { byId(id).textContent = text; };
  function failure(error) {
    put('error', error instanceof Error ? error.message : '未能演局，請重新嘗試');
    byId('error').hidden = false;
    byId('results').hidden = true;
    put('verdict','待演局'); put('relation-subtitle','請檢查輸入');
    put('lunar-date','—'); ['day','month','hour','general'].forEach(id => put(id,'—'));
    put('cast-time',''); put('plate-description',''); put('rule-trace','演局後可查看計算依據。');
    byId('earth-ring').replaceChildren(); byId('heaven-ring').replaceChildren();
    lastCivil = null;
  }
  function renderPlate(chart) {
    const earth = byId('earth-ring'), heaven = byId('heaven-ring');
    earth.replaceChildren(); heaven.replaceChildren();
    heaven.style.setProperty('--rotation', `${chart.rotation}deg`);
    heaven.style.setProperty('--counter-rotation', `${-chart.rotation}deg`);
    chart.plate.forEach((cell,i) => {
      const a = (i-6)*Math.PI/6;
      const e = document.createElement('span'); e.className='plate-char earth-char';
      e.style.left=`${50+42*Math.sin(a)}%`; e.style.top=`${50-42*Math.cos(a)}%`;
      e.textContent=cell.zhi;
      const small=document.createElement('small'); small.textContent=cell.earth; e.append(small); earth.append(e);
      const h=document.createElement('span'); h.className=`plate-char heaven-char element-${cell.wu}${cell.active?' active':''}`;
      h.style.left=`${50+40*Math.sin(a)}%`; h.style.top=`${50-40*Math.cos(a)}%`; h.textContent=cell.heaven; heaven.append(h);
    });
    put('plate-description', `南上北下。月將${chart.generalZhi}加臨${chart.hourZhi}時。` + chart.plate.map(c=>`${c.gua}卦${c.heaven}臨地盤${c.earthAt}`).join('；'));
  }
  function cast() {
    try {
      if (!E) throw new Error('程式檔案未能載入，請保留完整資料夾並重新開啟');
      const c = E.calculate(civil.value);
      byId('error').hidden=true; byId('results').hidden=false;
      put('lunar-date',c.lunarDate); put('day',c.dayGanZhi); put('month',c.monthZhi); put('hour',c.hourZhi); put('general',c.generalZhi);
      put('cast-time', `本局：${civil.value.replace('T',' ')} · UTC+08:00`);
      put('verdict',c.relation.name); put('relation-subtitle',c.relation.subtitle);
      put('environment-title',`天盤 ${c.heaven.wu} · 地盤 ${c.earth.wu}`); put('environment-text',c.relation.text);
      document.querySelector('.environment').dataset.tone=c.relation.tone;
      put('strategy-gan',`${c.dayGan}日取將`); put('strategy-symbol',c.strategy[0]); put('strategy-title',c.strategy[1]); put('strategy-text',c.strategy[2]);
      put('person-title',`${c.person[0]} · ${c.person[1]}`); put('person-text',c.person[2]);
      put('observation-title',c.observation[0]); put('observation-text',c.observation[1]);
      put('rule-trace', `本局月建${c.monthZhi} → 原型月將${c.generalZhi} → 加臨${c.hourZhi}時。天盤${c.heaven.wu}、地盤${c.earth.wu} → ${c.relation.name}。${c.dayGan}日 → ${c.strategy[0]}將。`);
      renderPlate(c); lastCivil=civil.value;
    } catch(error) { failure(error); }
  }
  function refreshNow(force=false) {
    if (!E || (!force && document.activeElement === civil)) return;
    const value=E.beijingNow();
    if(force || value!==lastCivil) { civil.value=value; cast(); }
  }
  function syncLive() {
    if(timer!==null) window.clearInterval(timer);
    timer=null; put('live-label',live.checked?'已開啟':'手動時間');
    if(live.checked && !document.hidden) timer=window.setInterval(()=>refreshNow(),15000);
  }
  byId('casting').addEventListener('submit',event=>{event.preventDefault(); cast();});
  civil.addEventListener('input',()=>{live.checked=false;syncLive();cast();});
  live.addEventListener('change',()=>{if(live.checked) refreshNow(true);syncLive();});
  byId('now').addEventListener('click',()=>{live.checked=false;syncLive();refreshNow(true);});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&live.checked)refreshNow();syncLive();});
  window.addEventListener('pagehide',()=>{if(timer!==null)window.clearInterval(timer);timer=null;});
  window.addEventListener('pageshow',event=>{if(event.persisted){if(live.checked)refreshNow();syncLive();}});
  if(E){refreshNow(true);syncLive();}else{failure(new Error('程式檔案未能載入，請重新開啟完整資料夾'));}
  async function prepareOffline() {
    if(window.Capacitor?.isNativePlatform?.()){put('offline-status','本機應用 · 離線演局');return;}
    if(location.protocol==='file:'){put('offline-status','本機檔案模式');return;}
    if(!('serviceWorker' in navigator)||!window.isSecureContext){put('offline-status','本機計算 · 此環境未啟用離線快取');return;}
    try {
      const registration=await navigator.serviceWorker.register('./sw.js');
      const offerUpdate=worker=>{waitingWorker=worker;byId('update').hidden=false;};
      if(registration.waiting)offerUpdate(registration.waiting);
      registration.addEventListener('updatefound',()=>{
        const worker=registration.installing;
        worker?.addEventListener('statechange',()=>{
          if(worker.state==='installed'&&navigator.serviceWorker.controller)offerUpdate(worker);
        });
      });
      let reloading=false;
      navigator.serviceWorker.addEventListener('controllerchange',()=>{
        if(waitingWorker&&!reloading){reloading=true;location.reload();}
      });
      byId('update').addEventListener('click',()=>waitingWorker?.postMessage({type:'ACTIVATE_UPDATE'}));
      await navigator.serviceWorker.ready;
      put('offline-status','離線資源已就緒');
    } catch {put('offline-status','演局可用 · 離線快取未完成');}
  }
  prepareOffline();
})();
