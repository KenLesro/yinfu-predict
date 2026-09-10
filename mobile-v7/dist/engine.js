(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./vendor/lunar-1.6.12.js').Solar);
  } else {
    root.ShenjiEngine = factory(root.Solar);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Solar) {
  'use strict';
  const ZHI = Object.freeze(['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥']);
  const GAN = Object.freeze(['甲','乙','丙','丁','戊','己','庚','辛','壬','癸']);
  const ELEMENTS = Object.freeze(['木','火','土','金','水']);
  const GUAS = Object.freeze({
    '乾': {heaven:'夰', earth:'夾', wu:'金', direction:'西北'},
    '兑': {heaven:'鋋', earth:'通', wu:'金', direction:'正西'},
    '离': {heaven:'焱', earth:'烈', wu:'火', direction:'正南'},
    '震': {heaven:'雺', earth:'信', wu:'木', direction:'正東'},
    '巽': {heaven:'飍', earth:'揚', wu:'木', direction:'東南'},
    '坎': {heaven:'囦', earth:'災', wu:'水', direction:'正北'},
    '艮': {heaven:'屵', earth:'純', wu:'土', direction:'東北'},
    '坤': {heaven:'甡', earth:'靜', wu:'土', direction:'西南'}
  });
  const ZHI_GUA = Object.freeze(['坎','艮','艮','震','巽','巽','离','坤','坤','兑','乾','乾']);
  const RELATIONS = Object.freeze({
    same: {name:'比和', subtitle:'天地同氣', tone:'gold', text:'天盤與地盤同屬一行，原稿取「穩固」之象。'},
    heavenGenerates: {name:'天生地', subtitle:'相生 · 天施地受', tone:'green', text:'天盤五行生地盤五行，原稿取「助力」之象。'},
    earthGenerates: {name:'地生天', subtitle:'相生 · 地施天受', tone:'green', text:'地盤五行生天盤五行，原稿取「得力」之象。'},
    heavenControls: {name:'天剋地', subtitle:'相剋 · 迫局', tone:'red', text:'天盤五行剋地盤五行，原稿稱為「迫」。'},
    earthControls: {name:'地剋天', subtitle:'相剋 · 逆局', tone:'red', text:'地盤五行剋天盤五行，原稿稱為「逆」。'}
  });
  const STRATEGIES = Object.freeze([
    ['棘','進取','原稿取主動之象。可用來反思：目標、資源與退出條件是否清楚？'],
    ['儿','退而觀勢','原稿取退讓之象。可用來反思：暫緩是否能換來更完整的資訊？'],
    ['出','出奇','原稿取變通之象。可用來反思：是否存在成本更小的新方法？'],
    ['㞢','收斂','原稿取休息之象。可用來反思：哪些承諾需要重新確認？'],
    ['券','守信','原稿取守成之象。可用來反思：應當保住哪些長期積累？'],
    ['圠','和解','原稿取調整之象。可用來反思：分歧與界線是否已說清？'],
    ['㑒','接引','原稿取聯結之象。可用來反思：哪些協作需要先取得共識？'],
    ['禹','攻堅','原稿取克難之象。可用來反思：最難的一步能否拆成小步？'],
    ['洤','觀變','原稿取變化之象。可用來反思：目前的判斷有哪些證據？'],
    ['癸將','收束','原稿此字缺少通用字形，以「癸將」代稱。可用來反思：如何把事情妥善收尾？']
  ]);
  const PERSONS = Object.freeze([
    ['清','主事','關注誰有決策權，以及責任如何分配。'],
    ['貞','信任','關注言行是否一致，不由身分推斷品格。'],
    ['朴','執行','關注具體工作如何落實。'],
    ['質','合作','關注彼此承諾與合作基礎。'],
    ['誠','辨真','關注資訊是否可靠，先核實再判斷。'],
    ['廉','界線','關注衝突能否以清楚的界線化解。'],
    ['潔','權責','關注權力、責任與公開承諾。'],
    ['烈','專長','關注是否需要專業協助。'],
    ['英','配合','關注分工與相互支持。'],
    ['白','分歧','關注不同意見與可協商之處。'],
    ['狹','距離','關注溝通空間與個人界線。'],
    ['杰','照應','關注家人、夥伴與後勤需求。']
  ]);
  const OBSERVATIONS = Object.freeze([
    ['天淵司','水聲、清掃與地面活動'],['天廚司','飲食、聚會與天色'],
    ['天馬司','交通、信件與行人'],['天庾司','談話、爭論與窗戶'],
    ['天苑司','雷聲、動物與周遭動靜'],['天關司','金屬聲與突發聲響'],
    ['天社司','紅色、光線與文字'],['天廟司','香氣、祭祀與動物聲'],
    ['天槍司','搬運與敲擊聲'],['天門司','門鎖與尋物'],
    ['天江司','犬吠與孩童聲'],['天籥司','樓梯、水景與夜間活動']
  ]);
  const mod = (x, n) => ((x % n) + n) % n;
  function relation(heaven, earth) {
    const h = ELEMENTS.indexOf(heaven), e = ELEMENTS.indexOf(earth);
    if (h < 0 || e < 0) throw new RangeError('無效的五行資料');
    const key = h === e ? 'same' : mod(h+1,5) === e ? 'heavenGenerates'
      : mod(e+1,5) === h ? 'earthGenerates' : mod(h+2,5) === e ? 'heavenControls' : 'earthControls';
    return {...RELATIONS[key], key};
  }
  function parseCivil(value) {
    if (typeof value !== 'string') throw new TypeError('請輸入日期與時間');
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
    if (!match) throw new RangeError('請填寫完整的日期與時間');
    const [year,month,day,hour,minute,second] = match.slice(1).map(v => Number(v || 0));
    if (year < 1900 || year > 2100) throw new RangeError('目前支援 1900–2100 年');
    const d = new Date(Date.UTC(year,month-1,day,hour,minute,second));
    if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month-1 || d.getUTCDate() !== day || d.getUTCHours() !== hour || d.getUTCMinutes() !== minute || d.getUTCSeconds() !== second) {
      throw new RangeError('日期或時間不存在，請重新選擇');
    }
    return {year,month,day,hour,minute,second};
  }
  function beijingNow(now = new Date()) {
    if (!(now instanceof Date) || !Number.isFinite(now.getTime())) throw new RangeError('無效的時間');
    return new Date(now.getTime() + 8*60*60*1000).toISOString().slice(0,16);
  }
  function calculate(civil) {
    const p = parseCivil(civil);
    if (!Solar || typeof Solar.fromYmdHms !== 'function') throw new Error('曆法檔案未能載入，請重新開啟完整專案');
    // Civil UTC+08:00 fields are passed directly: never parse them in the device timezone.
    const lunar = Solar.fromYmdHms(p.year,p.month,p.day,p.hour,p.minute,p.second).getLunar();
    // Intentionally preserve the V6.1 prototype's midnight day boundary and month formula.
    const dayGan = lunar.getDayGan(), hourZhi = lunar.getTimeZhi(), monthZhi = lunar.getMonthZhiExact();
    const h = ZHI.indexOf(hourZhi), m = ZHI.indexOf(monthZhi), d = GAN.indexOf(dayGan);
    if ([h,m,d].some(i => i < 0)) throw new Error('曆法資料不完整');
    const g = mod(1-m,12), generalZhi = ZHI[g];
    const heaven = GUAS[ZHI_GUA[g]], earth = GUAS[ZHI_GUA[h]];
    return {
      version:'7.0.0', rule:'prototype-v6.1-month-jian', civil,
      timezone:'UTC+08:00', dayBoundary:'00:00',
      lunarDate: `${lunar.getYearInChinese()}年${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
      dayGan, dayGanZhi:lunar.getDayInGanZhi(), monthZhi, hourZhi, generalZhi,
      rotation:(h-g)*30, heaven, earth, relation:relation(heaven.wu,earth.wu),
      strategy:STRATEGIES[d], person:PERSONS[h], observation:OBSERVATIONS[h],
      plate:ZHI.map((zhi,i) => ({zhi, gua:ZHI_GUA[i], ...GUAS[ZHI_GUA[i]],
        earthAt:ZHI[mod(i+h-g,12)], active:i===g}))
    };
  }
  return Object.freeze({ZHI,GAN,ELEMENTS,GUAS,ZHI_GUA,parseCivil,beijingNow,relation,calculate});
});
