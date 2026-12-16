// 기출문제 칸. 시뮬레이션 화면 아래에는 자동으로 붙고, 단원별 기출문제 화면에서는 PQ.mount로 붙입니다.
// 문제 자료(practice/data/)는 수업 코드로 암호화되어 있고, 코드를 입력해야 풀립니다.
(function () {
  if (location.protocol.indexOf('http') !== 0 || !window.crypto || !crypto.subtle || !window.fetch) return;
  var m = location.pathname.match(/\/sim\/([^/]+)\//), KEY = 'pq-code', meta = null, keyP = {}, styled = false;

  var css = '.pq{background:#fff;border:1px solid #d9dde4;border-radius:12px;padding:14px;margin:12px 0;font-size:15px;line-height:1.55;color:#1d2330}' +
    '.pq h2{font-size:17px;margin:0 0 4px}.pq .pq-sub{color:#5b6475;font-size:13px;margin:0 0 10px}' +
    '.pq button,.pq input,.pq select{font:inherit;font-size:15px;border-radius:8px;border:1px solid #d9dde4;background:#fff;color:#1d2330;padding:10px 14px;touch-action:manipulation}' +
    '.pq button{cursor:pointer}.pq button:disabled{opacity:.45}.pq button.pq-main{background:#2f6fdf;border-color:#2f6fdf;color:#fff;font-weight:700}' +
    '.pq .pq-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}.pq input{flex:1 1 140px;min-width:0}' +
    '.pq select{width:100%;max-width:100%;margin:0 0 10px}' +
    '.pq .pq-grp{grid-column:1/-1;margin:26px 0 0;padding-bottom:5px;border-bottom:2px solid #2f6fdf;color:#1f3a68;font-size:17px}' +
    '.pq .pq-zoom{overflow-x:auto;margin:0 0 10px;-webkit-overflow-scrolling:touch}.pq img{display:block;width:100%;max-width:none;height:auto;cursor:zoom-in}.pq .pq-tip{font-size:12px;color:#5b6475;margin:-4px 0 10px}' +
    '.pq-pop{position:fixed;inset:0;z-index:9999;background:rgba(20,24,32,.94);display:none;flex-direction:column}' +
    '.pq-pbar{display:flex;gap:8px;align-items:center;padding:10px 12px;background:#1d2330}.pq-pbar button{font:inherit;font-size:16px;font-weight:700;min-width:42px;padding:8px 10px;white-space:nowrap;border-radius:8px;border:1px solid #5b6475;background:#2a3140;color:#fff;touch-action:manipulation}.pq-pbar button:disabled{opacity:.35}' +
    '.pq-pbar .pq-px{margin-left:auto;background:#2f6fdf;border-color:#2f6fdf}.pq-plv{color:#fff;font-size:14px;min-width:46px;text-align:center;font-variant-numeric:tabular-nums}' +
    '.pq-pscroll{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;background:#fff}.pq-pscroll img{display:block;width:100%;max-width:none;height:auto}' +
    '.pq .pq-load{color:#5b6475;font-size:14px;margin:0 0 10px;min-height:120px}' +
    '.pq .pq-ch{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.pq .pq-ch button{padding:11px 4px;font-size:17px}' +
    '.pq .pq-ch button.on{border-color:#2f6fdf;background:#e8eefb;font-weight:700}' +
    '.pq .pq-ch button.ok{border-color:#2e9e6a;background:#e3f4ec;font-weight:700}.pq .pq-ch button.no{border-color:#d64541;background:#fbe9e8}' +
    '.pq .pq-res{font-weight:700;margin:10px 0 0}.pq .pq-exp{border-top:1px solid #d9dde4;padding:10px 0 0;margin:10px 0 0}.pq .pq-exp b{display:block;font-size:13px;color:#5b6475;margin:0 0 6px}' +
    '.pq .pq-rec{font-size:13px;color:#5b6475;margin:0 0 8px}.pq .pq-rec a{color:#5b6475;margin-left:6px}.pq .pq-err{color:#d64541;font-size:14px;margin:8px 0 0}.pq .pq-copy{font-size:12px;color:#5b6475;margin:12px 0 0}' +
    '.pq .pq-meta{font-size:14px;margin:0 0 2px;line-height:1.5}.pq .pq-meta b{margin-right:6px}.pq .pq-meta span{color:#2f6fdf;display:inline-block}.pq .pq-pt{font-size:13px;color:#1d2330;margin:2px 0 0}.pq .pq-era{font-size:12px;color:#5b6475;margin:0 0 10px}' +
    '.pq .pq-seg{display:flex;gap:8px;margin:0 0 10px}.pq .pq-seg button{flex:1;padding:9px 6px;font-weight:700;border-radius:8px}.pq .pq-seg button.on{background:#2f6fdf;border-color:#2f6fdf;color:#fff}' +
    '.pq .pq-item{border-top:2px solid #d9dde4;padding-top:12px;margin-top:18px;min-width:0}.pq .pq-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,max(420px,calc(50% - 14px))),1fr));gap:0 28px;align-items:start}.pq .pq-item .pq-meta b{font-size:16px}.pq .pq-tag{font-style:normal}' +
    '.pq a.pq-link{font-size:13px;color:#5b6475;margin-left:auto}.pq a.pq-sim{display:block;font-size:15px;color:#2f6fdf;font-weight:700;text-decoration:none;text-align:center;border:1px solid #2f6fdf;border-radius:8px;padding:10px 12px;margin:0 0 10px;background:#f3f7ff}' +
    '.pq .pq-chk{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:6px;margin:0 0 12px}.pq .pq-chk label{display:flex;gap:8px;align-items:center;border:1px solid #d9dde4;border-radius:8px;padding:9px 10px;font-size:14px;cursor:pointer}.pq .pq-chk label.on{border-color:#2f6fdf;background:#f3f7ff}.pq .pq-chk input{flex:none;width:18px;height:18px;margin:0}.pq .pq-chk small{color:#5b6475;margin-left:auto}' +
    '.pq h3{font-size:15px;margin:14px 0 6px}.pq .pq-bar{position:sticky;bottom:0;background:#fff;border-top:1px solid #d9dde4;margin:14px -14px -14px;padding:10px 14px;border-radius:0 0 12px 12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;z-index:5}.pq .pq-bar span{font-size:14px;color:#5b6475;margin-right:auto}' +
    '.pq .pq-score{font-size:22px;font-weight:800;margin:6px 0}.pq .pq-omr{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:4px;margin:8px 0 4px}.pq .pq-omr a{display:block;text-align:center;font-size:13px;padding:6px 2px;border-radius:6px;border:1px solid #d9dde4;color:#1d2330;text-decoration:none}.pq .pq-omr a.ok{border-color:#2e9e6a;background:#e3f4ec}.pq .pq-omr a.no{border-color:#d64541;background:#fbe9e8}.pq .pq-omr a.on{border-color:#2f6fdf;background:#e8eefb}' + '.pq .pq-desc{font-size:13px;color:#5b6475;margin:-4px 0 10px;line-height:1.55}.pq h3.pq-codeh{margin-top:26px;padding-top:14px;border-top:1px solid #d9dde4}.pq .pq-codebox{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;border:1px dashed #9fb6e6;background:#f3f7ff;border-radius:10px;padding:10px 12px;margin:0 0 12px;font-size:14px}.pq .pq-codebox b{font-size:21px;letter-spacing:2px;font-family:ui-monospace,Menlo,Consolas,monospace;color:#1f3a68}.pq .pq-codebox button{padding:6px 12px;font-size:14px}.pq .pq-codebox small{flex-basis:100%;color:#5b6475;font-size:12px}.pq .pq-bar span.pq-late{color:#d64541;font-weight:700}.pq .pq-sum{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 10px}.pq .pq-sum div{background:#f4f6f9;border-radius:10px;padding:10px 6px;text-align:center}.pq .pq-sum b{display:block;font-size:21px}.pq .pq-sum small{color:#5b6475;font-size:12px}.pq .pq-legend{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:12px;color:#5b6475;margin:0 0 12px}.pq .pq-legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}.pq .pq-weak{border:1px solid #f0c7c5;background:#fdf3f2;border-radius:10px;padding:10px 12px;margin:0 0 14px}.pq .pq-weak > b{display:block;margin:0 0 2px}.pq a.pq-btn{display:inline-block;margin-top:8px;background:#2f6fdf;color:#fff;font-weight:700;text-decoration:none;border-radius:8px;padding:9px 14px;font-size:14px}.pq .pq-unit{border:1px solid #d9dde4;border-radius:10px;padding:4px 12px;margin:0 0 10px}.pq .pq-sr{display:grid;grid-template-columns:minmax(0,1fr) minmax(70px,110px);gap:2px 10px;align-items:center;font-size:14px;padding:7px 0}.pq .pq-sr .nm{word-break:keep-all;line-height:1.4}.pq .pq-sr .nb{grid-column:1/-1;font-size:12px;color:#5b6475}.pq .pq-ut .nm{font-weight:800;font-size:15px}.pq .pq-sbar{height:9px;border-radius:99px;background:#e9ecf1;overflow:hidden}.pq .pq-sbar i{display:block;height:100%;border-radius:99px}.pq details.pq-std{border-top:1px solid #eef0f4}.pq details.pq-std summary{list-style:none;cursor:pointer}.pq details.pq-std summary::-webkit-details-marker{display:none}.pq details.pq-std summary .nm::before{content:"▸ ";color:#5b6475}.pq details.pq-std[open] summary .nm::before{content:"▾ "}.pq .pq-tp{padding-left:12px;border-left:3px solid #eef0f4;margin:0 0 8px 4px}.pq .pq-set{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;border:1px solid #d9dde4;border-radius:10px;padding:10px 12px;margin:0 0 8px}.pq .pq-seti{flex:1 1 220px;min-width:0}.pq .pq-seti b{display:block;font-size:15px}.pq .pq-seti small{display:block;font-size:12px;color:#5b6475;line-height:1.5}.pq .pq-seti small.pq-setc{font-family:ui-monospace,Menlo,Consolas,monospace}.pq .pq-setb{display:flex;gap:6px;flex-wrap:wrap}.pq .pq-setb button{padding:7px 11px;font-size:14px}.pq .pq-save{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:0 0 12px;font-size:14px}.pq .pq-save button{padding:8px 12px;font-size:14px;font-weight:700}.pq .pq-save small{color:#5b6475;font-size:12px}.pq .pq-subj{flex-wrap:wrap}.pq .pq-subj button{flex:1 1 30%;min-width:0;padding:9px 4px;font-size:14px}.pq .pq-vw button{padding:7px 6px;font-size:14px}.pq .pq-mapwrap{max-width:560px;margin:0 auto 8px}@media (max-width:420px){.pq .pq-mapwrap{margin:0 -10px 8px}}.pq svg.pq-world{display:block;width:100%;height:auto;border-radius:14px;font-family:inherit;user-select:none;-webkit-user-select:none}.pq .pq-pin{cursor:pointer;outline:none}.pq .pq-pin:focus circle:nth-of-type(1),.pq .pq-pin.on > circle{stroke:#1d2330}.pq .pq-spot{border:2px solid #2f6fdf;border-radius:12px;padding:12px;margin:0 0 12px;background:#f3f7ff}.pq .pq-spot > b{display:block;font-size:16px}.pq .pq-spot > small{display:block;color:#5b6475;font-size:12px;margin-bottom:4px}.pq .pq-spot.pq-next{border-style:dashed}';

  // 그림 크게 보기: 화면 전체를 덮는 창. 처음에는 화면 폭에 맞추고, +/− 로 키우며 위아래·옆으로 밀어 본다.
  // 휴대폰의 '뒤로' 버튼을 누르면 창만 닫힌다.
  var zp = null;
  function zoomPop(src, alt) {
    if (!zp) {
      zp = el('div', 'pq-pop'); var bar = el('div', 'pq-pbar'), sc = el('div', 'pq-pscroll'), im = el('img'), lv = el('span', 'pq-plv');
      var minus = el('button', '', '−'), plus = el('button', '', '+'), fit = el('button', '', '맞춤'), x = el('button', 'pq-px', '닫기 ✕');
      [minus, plus, fit, x].forEach(function (b) { b.type = 'button'; });
      bar.appendChild(minus); bar.appendChild(lv); bar.appendChild(plus); bar.appendChild(fit); bar.appendChild(x); sc.appendChild(im); zp.appendChild(bar); zp.appendChild(sc);
      var Z = [1, 1.5, 2, 3, 4]; zp.zi = 0;
      zp.set = function (i) { zp.zi = Math.max(0, Math.min(Z.length - 1, i)); im.style.width = (Z[zp.zi] * 100) + '%'; lv.textContent = Math.round(Z[zp.zi] * 100) + '%'; minus.disabled = zp.zi === 0; plus.disabled = zp.zi === Z.length - 1; };
      minus.addEventListener('click', function () { zp.set(zp.zi - 1); }); plus.addEventListener('click', function () { zp.set(zp.zi + 1); }); fit.addEventListener('click', function () { zp.set(0); sc.scrollTo(0, 0); });
      zp.close = function () { if (!zp.open) return; zp.open = false; zp.style.display = 'none'; document.documentElement.style.overflow = ''; };
      x.addEventListener('click', function () { if (zp.hist) history.back(); else zp.close(); });
      window.addEventListener('popstate', function () { if (zp.open) { zp.hist = false; zp.close(); } });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && zp.open) x.click(); });
      zp.im = im; zp.sc = sc; document.body.appendChild(zp);
    }
    zp.im.src = src; zp.im.alt = alt || ''; zp.set(0); zp.style.display = 'flex'; zp.open = true; zp.sc.scrollTo(0, 0);
    document.documentElement.style.overflow = 'hidden';
    zp.hist = false; try { history.pushState({ pqzoom: 1 }, ''); zp.hist = true; } catch (e) {}
  }

  // 난이도: 정답률(%) 기준 6단계. 정답률이 없는 문항(평가원 2015학년도·교육청 2016학년도까지 등)은 'none'
  var LV = [['최상', '최상 (정답률 30% 미만)'], ['상', '상 (정답률 30~49%)'], ['중상', '중상 (정답률 50~59%)'], ['중', '중 (정답률 60~79%)'], ['중하', '중하 (정답률 80~89%)'], ['하', '하 (정답률 90% 이상)'], ['none', '정답률 없음 (예전 시험)']];
  function lvOf(x) { var r = x.r; if (r == null || r === '') return 'none'; r = +r; return r < 30 ? '최상' : r < 50 ? '상' : r < 60 ? '중상' : r < 80 ? '중' : r < 90 ? '중하' : '하'; }

  // 출처: 평가원(수능·6월·9월 모의평가) / 교육청(학력평가). 고른 탭은 기기에 기억
  function isEdu(x) { return !/_(06|09|11)_\d\d$/.test(x.id); }
  function getSort() { try { var v = localStorage.getItem('pq-sort'); return v === 'easy' || v === 'hard' ? v : ''; } catch (e) { return ''; } }
  function setSort(v) { try { localStorage.setItem('pq-sort', v); } catch (e) {} }
  function getOrg() { try { return localStorage.getItem('pq-org') === 'edu' ? 'edu' : 'kice'; } catch (e) { return 'kice'; } }
  function setOrg(v) { try { localStorage.setItem('pq-org', v); } catch (e) {} }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function b64(s) { var bin = atob(s), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; }
  function getCode() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  // 학습 기록: 이 기기에만 저장한다. { 문항 id: [마지막에 맞았는지(1/0), 푼 횟수, 처음에 맞았는지(1/0)] }
  var LOG = 'pq-log', log = null;
  function getLog() { if (!log) { try { log = JSON.parse(localStorage.getItem(LOG) || '{}') || {}; } catch (e) { log = {}; } } return log; }
  function mark(id, ok) { var g = getLog(), r = g[id]; g[id] = r ? [ok ? 1 : 0, r[1] + 1, r[2]] : [ok ? 1 : 0, 1, ok ? 1 : 0]; try { localStorage.setItem(LOG, JSON.stringify(g)); } catch (e) {} }
  function clearLog(ids) { var g = getLog(); ids.forEach(function (id) { delete g[id]; }); try { localStorage.setItem(LOG, JSON.stringify(g)); } catch (e) {} }
  function setCode(v) { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch (e) {} }
  function makeKey(code) {
    code = code.trim(); if (keyP[code]) return keyP[code];
    return keyP[code] = crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']).then(function (k) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(meta.salt), iterations: meta.iter, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); });
  }

  // box: 붙일 요소, o: { base: data 폴더 경로, file: 목록 파일 이름, title, sub, simBase: 시뮬레이션 폴더 경로, names: {시뮬레이션 이름: 제목}, codes: {성취기준: 짧은 이름} }
  function mount(box, o) {
    var key = null, all = null, list = null, idx = 0, std = '', tp = '', lv = '', mode = '', urls = [], cache = {}, srt = getSort();
    // std: 고른 2022 성취기준, tp: 고른 주제
    function pool() { var h = hasBoth(); return all.filter(function (x) { return !h || isEdu(x) === (getOrg() === 'edu'); }); }
    function hasBoth() { return all.some(isEdu) && all.some(function (x) { return !isEdu(x); }); }
    function scope() { return pool().filter(function (x) { return (!std || x.c === std) && (!tp || x.t === tp) && (!lv || lvOf(x) === lv); }); }
    function apply() { var g = getLog(); list = sortList(scope().filter(function (x) { var r = g[x.id]; return mode === 'new' ? !r : mode === 'wrong' ? r && !r[0] : true; })); idx = 0; }
    // 늘어놓기: ''는 받은 순서(최신 출제부터), easy/hard는 주제(유형)별로 묶고 묶음 안에서 정답률 순.
    // 정답률이 없는 문항은 묶음 끝에 최신 순으로.
    function sortList(a) {
      if (!srt) return a;
      var k = srt === 'easy' ? 1 : -1;
      return a.map(function (x, i) { return [x, i]; }).sort(function (p, q) {
        var x = p[0], y = q[0];
        if (x.c !== y.c) return x.c < y.c ? -1 : 1;
        if (x.t !== y.t) return (x.t || '').localeCompare(y.t || '', 'ko');
        var rx = x.r == null || x.r === '' ? null : +x.r, ry = y.r == null || y.r === '' ? null : +y.r;
        if ((rx == null) !== (ry == null)) return rx == null ? 1 : -1;
        if (rx != null && rx !== ry) return k * (ry - rx);
        if ((x.p || 2) !== (y.p || 2)) return k * ((x.p || 2) - (y.p || 2));
        return p[1] - q[1];
      }).map(function (p) { return p[0]; });
    }
    box.className = 'pq';
    function freeUrls() { urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = []; }
    function pic(blob, alt) { var u = URL.createObjectURL(blob); urls.push(u); var w = el('div', 'pq-zoom'), im = el('img'); im.alt = alt; im.src = u; im.addEventListener('click', function () { zoomPop(u, alt); }); w.appendChild(im); return w; }
    // 파일 = iv(12바이트) + 암호문. 실패 이유를 구분한다: 'net'(받지 못함) / 'key'(코드가 틀림)
    function load(name, k) {
      return fetch(o.base + name).then(function (r) { if (!r.ok) throw new Error('net'); return r.arrayBuffer(); }, function () { throw new Error('net'); })
        .then(function (buf) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, k, new Uint8Array(buf, 12)).catch(function () { throw new Error('key'); }); });
    }
    function open(code, onFail) {
      makeKey(code).then(function (k) {
        return load(o.file, k).then(function (buf) { key = k; setCode(code.trim()); all = JSON.parse(new TextDecoder().decode(buf)); std = ''; tp = ''; lv = ''; mode = '';
          if (o.std && all.some(function (x) { return x.c === o.std; })) { std = o.std; if (hasBoth() && !pool().some(function (x) { return x.c === std; })) setOrg(getOrg() === 'edu' ? 'kice' : 'edu'); o.std = ''; }
          apply(); cache = {}; show(); });
      }).catch(function (e) {
        if (e && e.message === 'key') { setCode(''); onFail('수업 코드가 맞지 않습니다. 대문자와 소문자, 띄어쓰기를 확인하세요.'); }
        else onFail('문제를 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.'); });
    }
    function head() { box.innerHTML = ''; box.appendChild(el('h2', '', o.title)); box.appendChild(el('p', 'pq-sub', o.sub)); }
    function gate(msg) {
      head();
      var row = el('div', 'pq-row'), inp = el('input'), go = el('button', 'pq-main', '문제 열기');
      inp.type = 'text'; inp.placeholder = '수업 코드'; inp.autocomplete = 'off'; inp.autocapitalize = 'off'; inp.spellcheck = false; inp.setAttribute('aria-label', '수업 코드');
      row.appendChild(inp); row.appendChild(go); box.appendChild(row);
      var err = el('p', 'pq-err', msg || ''); box.appendChild(err);
      box.appendChild(el('p', 'pq-copy', '수업 시간에 안내받은 수업 코드를 입력하세요. 한 번 입력하면 이 기기에 기억됩니다.'));
      var run = function () { if (!inp.value.trim()) { err.textContent = '수업 코드를 입력하세요.'; return; } go.disabled = true; go.textContent = '여는 중…'; open(inp.value, gate); };
      go.addEventListener('click', run); inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
    }
    function getItem(it) {
      if (cache[it.id]) return Promise.resolve(cache[it.id]);
      return load('q/' + it.id + '.bin', key).then(function (buf) {
        var n = new DataView(buf).getUint32(0), d = { q: new Blob([new Uint8Array(buf, 4, n)], { type: 'image/webp' }), e: new Blob([new Uint8Array(buf, 4 + n)], { type: 'image/webp' }) };
        cache[it.id] = d; return d; });
    }
    // 보기 방식: 'one' 한 문제씩, 'all' 한꺼번에(10문제씩 이어서). 고른 방식은 이 기기에 기억한다.
    var VKEY = 'pq-view-' + (o.codes ? 'unit' : 'sim'), PAGE = 10, marks = ['①', '②', '③', '④', '⑤'];
    function getView() { try { var v = localStorage.getItem(VKEY); if (v === 'one' || v === 'all') return v; } catch (e) {} return o.codes ? 'all' : 'one'; }
    function setView(v) { try { localStorage.setItem(VKEY, v); } catch (e) {} }
    // 문제 하나: 시뮬레이션 연결, 그림, 답 고르기, 정답 확인, 해설. lazy이면 화면 가까이 왔을 때 그림을 불러온다.
    function item(it, lazy, num, onMark) {
      var wrap = el('div'), picked = 0, data = null, g = getLog(), r = g[it.id];
      var mt = el('p', 'pq-meta'), hb = el('b'), tag = el('i', 'pq-tag');
      if (num) { var setTag = function (v) { tag.textContent = v == null ? '' : v ? '✓ ' : '✗ '; tag.style.color = v ? '#2e9e6a' : '#d64541'; }; setTag(r ? r[0] : null); hb.appendChild(tag); hb.appendChild(document.createTextNode(num + '. ')); }
      hb.appendChild(document.createTextNode(it.src)); mt.appendChild(hb);
      if (it.c) mt.appendChild(el('span', '', '[' + it.c + '] ' + (it.t || (o.codes && o.codes[it.c]) || '')));
      wrap.appendChild(mt);
      if (it.p) wrap.appendChild(el('p', 'pq-pt', '배점 ' + it.p + '점' + (it.r != null ? ', 정답률 ' + it.r + '% (난이도 ' + lvOf(it) + ')' : '')));
      if (it.e) wrap.appendChild(el('p', 'pq-era', '출제 당시: ' + it.e + ' 교육과정' + (it.o ? ' ' + it.o : '')));
      if (o.names && it.s) { var sa = el('a', 'pq-sim', '▶ 시뮬레이션 열기: ' + (o.names[it.s] || it.s)); sa.href = o.simBase + it.s + '/'; wrap.appendChild(sa); }
      var area = el('div', 'pq-load', '문제를 불러오는 중…'); wrap.appendChild(area);
      var ch = el('div', 'pq-ch'), btns = [];
      marks.forEach(function (mk, k) { var b = el('button', '', mk); b.type = 'button'; b.setAttribute('aria-label', (k + 1) + '번');
        b.addEventListener('click', function () { if (ch.dataset.done) return; picked = k + 1; btns.forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); }); btns.push(b); ch.appendChild(b); });
      wrap.appendChild(ch);
      var res = el('p', 'pq-res'), exp = el('div', 'pq-exp'); exp.style.display = 'none';
      var row = el('div', 'pq-row'), chk = el('button', 'pq-main', '정답 확인'); chk.disabled = true; row.appendChild(chk);
      function fetchPic() {
        getItem(it).then(function (d) { if (!area.isConnected) return; data = d; area.className = ''; area.textContent = ''; area.appendChild(pic(d.q, it.src)); area.appendChild(el('p', 'pq-tip', '그림을 누르면 크게 볼 수 있어요.')); chk.disabled = false;
        }).catch(function () { if (!area.isConnected) return; area.textContent = '문제를 불러오지 못했습니다. '; var again = el('a', '', '다시 불러오기'); again.href = '#';
          again.addEventListener('click', function (e) { e.preventDefault(); area.textContent = '문제를 불러오는 중…'; fetchPic(); }); area.appendChild(again); });
      }
      if (lazy && window.IntersectionObserver) { var ob = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { ob.disconnect(); fetchPic(); } }, { rootMargin: '800px 0px' }); ob.observe(area); }
      else fetchPic();
      chk.addEventListener('click', function () {
        if (!picked) { res.textContent = '답을 먼저 고르세요.'; res.style.color = '#5b6475'; return; }
        ch.dataset.done = '1'; var ok = picked === it.a; mark(it.id, ok); if (num) setTag(ok);
        btns.forEach(function (x, k) { x.classList.remove('on'); if (k + 1 === it.a) x.classList.add('ok'); else if (k + 1 === picked) x.classList.add('no'); });
        res.textContent = ok ? '정답입니다.' : '정답은 ' + marks[it.a - 1] + '입니다.'; res.style.color = ok ? '#2e9e6a' : '#d64541';
        if (data && data.e.size) { exp.appendChild(el('b', '', /_(0[3457]|10)_\d\d$/.test(it.id) ? '해설 (교육청)' : '해설 (EBS)')); exp.appendChild(pic(data.e, '해설')); exp.style.display = 'block'; }
        chk.disabled = true; });
      wrap.appendChild(res); wrap.appendChild(exp); wrap.appendChild(row);
      return { el: wrap, row: row };
    }
    function show() {
      var it = list[idx], g = getLog(), view = getView(); freeUrls(); head(); box.classList.toggle('pq-all', view === 'all' && !!it);
      var sc = scope(), nDone = 0, nOk = 0; sc.forEach(function (x) { var r = g[x.id]; if (r) { nDone++; if (r[0]) nOk++; } });
      var recRow = el('p', 'pq-rec'); recRow.appendChild(document.createTextNode('내 기록: ' + sc.length + '문제 중 ' + nDone + '문제 풀었어요' + (nDone ? ' (맞음 ' + nOk + ', 틀림 ' + (nDone - nOk) + ')' : '') + ' '));
      if (nDone) { var rz = el('a', '', '기록 지우기'); rz.href = '#'; rz.addEventListener('click', function (e) { e.preventDefault(); if (window.confirm('여기 보이는 ' + sc.length + '문제의 기록을 지울까요?')) { clearLog(sc.map(function (x) { return x.id; })); apply(); show(); } }); recRow.appendChild(rz); }
      if (hasBoth()) {   // 평가원 기출 / 교육청 기출 탭
        var org = getOrg(), og = el('div', 'pq-seg pq-org'), ne = all.filter(isEdu).length;
        [['kice', '평가원 기출', all.length - ne], ['edu', '교육청 기출', ne]].forEach(function (a) { var b = el('button', a[0] === org ? 'on' : '', a[1] + ' (' + a[2] + ')'); b.type = 'button';
          b.addEventListener('click', function () { if (a[0] !== getOrg()) { setOrg(a[0]); std = ''; tp = ''; lv = ''; apply(); show(); } }); og.appendChild(b); });
        box.appendChild(og);
      }
      var P = pool();
      if (o.codes) {   // 성취기준별로, 그 안에서 주제별로 골라 보기
        var cnt = {}, ord = []; P.forEach(function (x) { if (!cnt[x.c]) { cnt[x.c] = 0; ord.push(x.c); } cnt[x.c]++; }); ord.sort();
        if (ord.length > 1) {
          var ts = el('select'); ts.setAttribute('aria-label', '성취기준 고르기');
          var o0 = el('option', '', '성취기준: 전체 (' + P.length + '문제)'); o0.value = ''; ts.appendChild(o0);
          ord.forEach(function (c) { var op = el('option', '', '[' + c + '] ' + (o.codes[c] || '') + ' (' + cnt[c] + '문제)'); op.value = c; ts.appendChild(op); }); ts.value = std;
          ts.addEventListener('change', function () { std = ts.value; tp = ''; apply(); show(); }); box.appendChild(ts);
        }
        var base = std ? P.filter(function (x) { return x.c === std; }) : P, tc = {}, tf = {}, tord = [];
        base.forEach(function (x) { if (!(x.t in tc)) { tc[x.t] = 0; tf[x.t] = x.c; tord.push(x.t); } tc[x.t]++; });
        tord.sort(function (a, b) { return tf[a] < tf[b] ? -1 : tf[a] > tf[b] ? 1 : a.localeCompare(b, 'ko'); });
        if (tord.length > 1) {
          var tt = el('select'); tt.setAttribute('aria-label', '주제 고르기');
          var t0 = el('option', '', '주제: 전체 (' + base.length + '문제)'); t0.value = ''; tt.appendChild(t0);
          tord.forEach(function (t) { var op = el('option', '', (t || '주제 없음') + ' (' + tc[t] + '문제)'); op.value = t; tt.appendChild(op); }); tt.value = tp;
          tt.addEventListener('change', function () { tp = tt.value; apply(); show(); }); box.appendChild(tt);
        }
      }
      // 난이도별로 골라 보기 (정답률 기준, 2016학년도부터)
      var lbase = P.filter(function (x) { return (!std || x.c === std) && (!tp || x.t === tp); }), lc = {};
      lbase.forEach(function (x) { var l = lvOf(x); lc[l] = (lc[l] || 0) + 1; });
      if (LV.some(function (L) { return L[0] !== 'none' && lc[L[0]]; })) {
        var ls = el('select'); ls.setAttribute('aria-label', '난이도 고르기');
        var l0 = el('option', '', '난이도: 전체 (' + lbase.length + '문제)'); l0.value = ''; ls.appendChild(l0);
        LV.forEach(function (L) { if (!lc[L[0]] && lv !== L[0]) return; var op = el('option', '', L[1] + ' (' + (lc[L[0]] || 0) + '문제)'); op.value = L[0]; ls.appendChild(op); }); ls.value = lv;
        ls.addEventListener('change', function () { lv = ls.value; apply(); show(); }); box.appendChild(ls);
        var so = el('select'); so.setAttribute('aria-label', '문제 늘어놓는 순서');
        [['', '순서: 최신 출제부터'], ['easy', '순서: 주제(유형)별 쉬운 문제부터'], ['hard', '순서: 주제(유형)별 어려운 문제부터']].forEach(function (a) { var op = el('option', '', a[1]); op.value = a[0]; so.appendChild(op); }); so.value = srt;
        so.addEventListener('change', function () { srt = so.value; setSort(srt); apply(); show(); }); box.appendChild(so);
      }
      box.appendChild(recRow);
      var ms = el('select'); ms.setAttribute('aria-label', '볼 문제 고르기');
      [['', '모든 문제 보기'], ['new', '아직 안 푼 문제만 보기'], ['wrong', '틀린 문제만 보기']].forEach(function (a) { var op = el('option', '', a[1]); op.value = a[0]; ms.appendChild(op); }); ms.value = mode;
      ms.addEventListener('change', function () { mode = ms.value; apply(); show(); }); box.appendChild(ms);
      var seg = el('div', 'pq-seg');
      [['one', '한 문제씩'], ['all', '한꺼번에 보기']].forEach(function (a) { var b = el('button', a[0] === view ? 'on' : '', a[1]); b.type = 'button';
        b.addEventListener('click', function () { if (a[0] !== getView()) { setView(a[0]); show(); } }); seg.appendChild(b); });
      box.appendChild(seg);
      var out = el('a', 'pq-link', '수업 코드 지우기'); out.href = '#';
      out.addEventListener('click', function (e) { e.preventDefault(); setCode(''); keyP = {}; key = null; all = list = null; cache = {}; freeUrls(); start(); });
      function tail() {
        box.appendChild(el('p', 'pq-copy', '학습 기록은 이 기기의 이 브라우저에만 저장돼요. 다른 기기에서는 보이지 않고, 인터넷 사용 기록을 지우면 함께 지워져요.')); box.appendChild(el('p', 'pq-copy', '문제와 해설의 저작권은 한국교육과정평가원과 EBS, 해당 시·도 교육청에 있습니다. 수업을 듣는 학생의 학습을 위해서만 제공하므로 다른 곳에 올리거나 나누어 주지 마세요.'));
      }
      if (!it) { box.appendChild(el('p', 'pq-load', !sc.length ? '이 조건에 맞는 문제가 없어요. 난이도나 주제를 바꿔 보세요.' : mode === 'wrong' ? '틀린 문제가 없어요.' : '안 푼 문제가 없어요. 모두 풀었어요!')); return; }
      if (view === 'all') {
        var holder = el('div', 'pq-grid'), moreRow = el('div', 'pq-row'), more = el('button', '', ''), shown = 0;
        more.type = 'button'; moreRow.appendChild(more); moreRow.appendChild(out);
        var addMore = function () {
          list.slice(shown, shown + PAGE).forEach(function (x, j) {
            var prevX = list[shown + j - 1];
            if (srt && (!prevX || prevX.c !== x.c || prevX.t !== x.t)) {
              var n = list.filter(function (y) { return y.c === x.c && y.t === x.t; }).length;
              holder.appendChild(el('h3', 'pq-grp', (x.t || '주제 없음') + ' · ' + n + '문제'));
            }
            var card = el('div', 'pq-item'); card.appendChild(item(x, true, shown + j + 1).el);
            holder.appendChild(card); });
          shown = Math.min(list.length, shown + PAGE);
          var left = list.length - shown; more.style.display = left ? '' : 'none';
          more.textContent = '다음 ' + Math.min(PAGE, left) + '문제 더 보기 (남은 문제 ' + left + '개)';
        };
        more.addEventListener('click', addMore);
        box.appendChild(el('p', 'pq-rec', '모두 ' + list.length + '문제입니다. 아래로 내리며 풀어 보세요.'));
        box.appendChild(holder); addMore(); box.appendChild(moreRow); tail(); return;
      }
      var sel = el('select'); sel.setAttribute('aria-label', '문제 고르기');
      list.forEach(function (x, k) { var r = g[x.id], op = el('option', '', (r ? (r[0] ? '✓ ' : '✗ ') : '') + (k + 1) + '. ' + (srt ? '[' + (x.t || '주제 없음') + '] ' + (x.r != null && x.r !== '' ? '정답률 ' + x.r + '% · ' : '') : '') + x.src); op.value = k; sel.appendChild(op); }); sel.value = idx;
      sel.addEventListener('change', function () { idx = +sel.value; show(); }); box.appendChild(sel);
      var one = item(it, false, 0), prev = el('button', '', '이전'), next = el('button', '', '다음 문제');
      prev.disabled = idx === 0; next.disabled = idx === list.length - 1;
      prev.addEventListener('click', function () { idx--; show(); }); next.addEventListener('click', function () { idx++; show(); });
      one.row.appendChild(prev); one.row.appendChild(next); one.row.appendChild(out);
      box.appendChild(one.el); tail();
    }
    function start() {
      head();
      var row = el('div', 'pq-row'), go = el('button', 'pq-main', '기출문제 풀어 보기'); row.appendChild(go); box.appendChild(row);
      var run = function () { var c = getCode(); if (c) { go.disabled = true; go.textContent = '여는 중…'; open(c, gate); } else gate(); };
      go.addEventListener('click', run); if (o.auto) run();
    }
    start();
  }

  // 모의고사 만들기: 만드는 방식은 세 가지. 다 푼 뒤 한꺼번에 채점한다.
  //  · 단원 고르기: 단원·출처·문제 수를 골라 단원마다 고르게 무작위로 뽑음
  //  · 약점 위주: 학습 기록에서 맞힌 비율이 낮은 성취기준을 골라, 틀렸던 문제 → 안 푼 문제 순으로 뽑음(사람마다 달라 시험지 코드 없음)
  //  · 수능형 실전: 평가원 기출(수능·6월·9월)에서 문항 번호마다 하나씩 20문항, 3점 문항 10개로 50점, 제한 30분
  // 시험지 코드(9자리): 방식·문제 수·출처·단원·뽑기 순서 번호(seed)·문항 수 확인값을 담음. 같은 코드면 어느 기기에서나 같은 문제가 같은 순서로 나온다.
  // o: { base, units: {단원 코드: [과목, 단원 이름]}, counts: {단원 코드: 문제 수}, codes }
  // 푸는 중인 시험(문항 id, 고른 답, 시작 시각)은 이 기기에 저장해서 새로 고침해도 이어서 풀 수 있다.
  function exam(box, o) {
    var marks = ['①', '②', '③', '④', '⑤'], key = null, urls = [], cache = {}, EKEY = 'pq-exam', SKEY = 'pq-exam-set', T = null;
    var UK = Object.keys(o.units), NS = [10, 15, 20], ORG = ['kice', 'edu', 'both'], LIMIT = 30 * 60 * 1000;
    // 내 시험지 세트: 만든 모의고사를 이 기기에 저장해 두고 다시 푼다. [{ id, name, made, mode, sub, units, items, code, tries: [{ pt, total, ok, n, ms, at }] }]
    var SETS = 'pq-sets', SETN = 'pq-sets-n', MAXSET = 30;
    function getSets() { var a = rd(SETS, []); return Array.isArray(a) ? a : []; }
    function findSet(id) { return getSets().filter(function (x) { return x.id === id; })[0] || null; }
    function modeName(m) { return m === 'suneung' ? '수능형 실전' : m === 'weak' ? '약점 위주' : '단원 고르기'; }
    function resultOf(ex) { var ok = 0, pt = 0, total = 0; ex.items.forEach(function (x) { total += x.p || 2; if (ex.ans[x.id] === x.a) { ok++; pt += x.p || 2; } }); return { pt: pt, total: total, ok: ok, n: ex.items.length, ms: ex.t1 - ex.t0, at: ex.t1 }; }
    function addTry(id, r) { var a = getSets(); a.forEach(function (x) { if (x.id === id) { x.tries = (x.tries || []).concat([r]).slice(-20); } }); wr(SETS, a); }
    function saveSet(ex) { var a = getSets(); if (a.length >= MAXSET) return null;
      var num = Math.max(rd(SETN, 0), a.reduce(function (m, x) { var k = /^시험지 세트 (\d+)$/.exec(x.name); return k ? Math.max(m, +k[1]) : m; }, 0)) + 1; wr(SETN, num);
      var set = { id: Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), name: '시험지 세트 ' + num, made: Date.now(), mode: ex.mode || 'unit', sub: ex.sub, units: ex.units || [], items: ex.items, code: ex.code || null, tries: ex.done ? [resultOf(ex)] : [] };
      a.unshift(set); wr(SETS, a); return set; }
    function replay(set) { var ex = { items: set.items, ans: {}, t0: Date.now(), units: set.units || [], done: false, mode: set.mode, sub: set.sub, code: set.code || null, setId: set.id };
      if (set.mode === 'suneung') ex.limit = LIMIT; wr(EKEY, ex); resume(ex); box.scrollIntoView({ block: 'start' }); }
    function day(t) { var d = new Date(t); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; }
    var unitsWith = function () { return UK.filter(function (u) { return o.counts[u]; }); };
    var SUBS = []; UK.forEach(function (u) { var s = o.units[u][0]; if (s !== '미분류' && SUBS.indexOf(s) < 0) SUBS.push(s); });   // 물리학, 역학과 에너지, 전자기와 양자
    var unitsOfSub = function (s) { return UK.filter(function (u) { return o.units[u][0] === s && o.counts[u]; }); };
    box.className = 'pq';
    function freeUrls() { urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = []; }
    function pic(blob, alt) { var u = URL.createObjectURL(blob); urls.push(u); var w = el('div', 'pq-zoom'), im = el('img'); im.alt = alt; im.src = u; im.addEventListener('click', function () { zoomPop(u, alt); }); w.appendChild(im); return w; }
    function load(name, k) {
      return fetch(o.base + name).then(function (r) { if (!r.ok) throw new Error('net'); return r.arrayBuffer(); }, function () { throw new Error('net'); })
        .then(function (buf) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, k, new Uint8Array(buf, 12)).catch(function () { throw new Error('key'); }); });
    }
    function getItem(it) {
      if (cache[it.id]) return Promise.resolve(cache[it.id]);
      return load('q/' + it.id + '.bin', key).then(function (buf) {
        var n = new DataView(buf).getUint32(0), d = { q: new Blob([new Uint8Array(buf, 4, n)], { type: 'image/webp' }), e: new Blob([new Uint8Array(buf, 4 + n)], { type: 'image/webp' }) };
        cache[it.id] = d; return d; });
    }
    function lists(us) { return Promise.all(us.map(function (u) { return load('u_' + u + '.bin', key).then(function (b) { return JSON.parse(new TextDecoder().decode(b)).map(function (x) { x.u = u; return x; }); }); })); }
    function rd(k, d) { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } }
    function wr(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    function head(sub) { if (T) { clearInterval(T); T = null; } freeUrls(); box.innerHTML = ''; box.appendChild(el('h2', '', sub ? '모의고사' : '모의고사 만들기')); box.appendChild(el('p', 'pq-sub', sub ? sub + ' · 그림 속 번호는 원래 시험의 번호예요.' : '만드는 방식을 고르고 조건을 정하면 기출문제를 뽑아 한 회차 모의고사를 만들어요. 다 푼 뒤 한꺼번에 채점해요.')); }
    function gate(msg) {
      head();
      var row = el('div', 'pq-row'), inp = el('input'), go = el('button', 'pq-main', '시작하기');
      inp.type = 'text'; inp.placeholder = '수업 코드'; inp.autocomplete = 'off'; inp.autocapitalize = 'off'; inp.spellcheck = false; inp.setAttribute('aria-label', '수업 코드');
      row.appendChild(inp); row.appendChild(go); box.appendChild(row);
      var err = el('p', 'pq-err', msg || ''); box.appendChild(err);
      box.appendChild(el('p', 'pq-copy', '수업 시간에 안내받은 수업 코드를 입력하세요. 한 번 입력하면 이 기기에 기억됩니다.'));
      var run = function () { if (!inp.value.trim()) { err.textContent = '수업 코드를 입력하세요.'; return; } go.disabled = true; go.textContent = '여는 중…'; open(inp.value); };
      go.addEventListener('click', run); inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
    }
    function open(code) {
      var us = unitsWith();
      makeKey(code).then(function (k) { return load('u_' + us[0] + '.bin', k).then(function () { key = k; setCode(code.trim()); var ex = rd(EKEY, null); if (ex && ex.items && ex.items.length) resume(ex); else settings(); }); })
        .catch(function (e) { if (e && e.message === 'key') { setCode(''); gate('수업 코드가 맞지 않습니다. 대문자와 소문자, 띄어쓰기를 확인하세요.'); } else gate('문제를 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.'); });
    }

    // ---------- 뽑기 순서 번호(seed)로 늘 같은 결과를 내는 난수 ----------
    var rand = Math.random;
    function seeded(seed) { var a = seed >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function newSeed() { return Math.floor(Math.random() * 1048576); }
    // ---------- 시험지 코드: 45비트 = 판(2) 방식(2) 문제 수(2) 출처(2) 단원(12) seed(20) 확인값(5), 32글자로 9자리 ----------
    var ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    function maskOf(us) { var m = 0; us.forEach(function (u) { var i = UK.indexOf(u); if (i >= 0 && i < 12) m |= 1 << i; }); return m; }
    function unitsOf(m) { return UK.filter(function (u, i) { return i < 12 && (m >> i) & 1; }); }
    function chkOf(us) { return us.reduce(function (t, u) { return t + (o.counts[u] || 0); }, 0) % 32; }
    function enc(f) { var bits = [], put = function (v, n) { for (var i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
      put(1, 2); put(f.mode, 2); put(f.ni, 2); put(f.org, 2); put(f.mask, 12); put(f.seed, 20); put(f.chk, 5);
      var s = ''; for (var i = 0; i < 45; i += 5) { var v = 0; for (var j = 0; j < 5; j++) v = v * 2 + bits[i + j]; s += ABC[v]; } return s.slice(0, 3) + '-' + s.slice(3, 6) + '-' + s.slice(6); }
    function dec(str) { var s = String(str || '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/I/g, '1'); if (s.length !== 9) return null;
      var bits = []; for (var i = 0; i < 9; i++) { var v = ABC.indexOf(s[i]); if (v < 0) return null; for (var j = 4; j >= 0; j--) bits.push((v >> j) & 1); }
      var p = 0, get = function (n) { var v = 0; for (var i = 0; i < n; i++) v = v * 2 + bits[p++]; return v; };
      if (get(2) !== 1) return null; var f = { mode: get(2), ni: get(2), org: get(2), mask: get(12), seed: get(20), chk: get(5) };
      if (f.mode > 1 || f.ni > 2 || f.org > 2) return null; if (f.mode === 0 && !unitsOf(f.mask).length) return null; return f; }

    // 1단계: 만드는 방식과 조건 고르기
    function settings(msg) {
      head();
      var st = rd(SKEY, {}), sel = {}, n = st.n || 20, org = st.org || 'kice', fresh = !!st.fresh, sub = SUBS.indexOf(st.sub) >= 0 ? st.sub : SUBS[0];
      var mode = /^#(weak|suneung)$/.test(location.hash) ? location.hash.slice(1) : (st.mode === 'weak' || st.mode === 'suneung' ? st.mode : 'unit');
      (st.units || []).forEach(function (u) { if (o.counts[u]) sel[u] = 1; });
      box.appendChild(el('h3', '', '만드는 방식'));
      var mseg = el('div', 'pq-seg'), mdesc = el('p', 'pq-desc'), DESC = {
        unit: '고른 단원에서 고르게 무작위로 뽑아요. 다 만들면 시험지 코드가 나와서 친구와 같은 문제를 풀 수 있어요.',
        weak: '내 학습 기록에서 맞힌 비율이 낮은 성취기준을 골라, 틀렸던 문제와 안 푼 문제를 먼저 뽑아요. 단원을 고르지 않으면 모든 단원에서 찾아요.',
        suneung: '고른 과목의 단원에 들어 있는 평가원 기출(수능·6월·9월 모의평가)에서, 원래 시험의 문항 번호마다 한 문제씩 뽑아 실제 수능처럼 20문항(2점 10개, 3점 10개, 50점)을 만들어요. 앞 번호일수록 쉬운 문제예요. 제한 시간 30분이 지나면 저절로 채점해요.' };
      var parts = {};
      [['unit', '단원 고르기'], ['weak', '약점 위주'], ['suneung', '수능형 실전']].forEach(function (a) { var b = el('button', a[0] === mode ? 'on' : '', a[1]); b.type = 'button';
        b.addEventListener('click', function () { mode = a[0]; [].forEach.call(mseg.children, function (x) { x.classList.remove('on'); }); b.classList.add('on'); sync(); }); mseg.appendChild(b); });
      box.appendChild(mseg); box.appendChild(mdesc);
      var sec = function (k) { var d = el('div'); parts[k] = d; box.appendChild(d); return d; };
      // 문제 수
      var sN = sec('n'); sN.appendChild(el('h3', '', '문제 수'));
      var seg = el('div', 'pq-seg'); NS.forEach(function (v) { var b = el('button', v === n ? 'on' : '', v + '문제'); b.type = 'button';
        b.addEventListener('click', function () { n = v; [].forEach.call(seg.children, function (x) { x.classList.remove('on'); }); b.classList.add('on'); }); seg.appendChild(b); }); sN.appendChild(seg);
      // 수능형: 과목
      var sS = sec('sub'); sS.appendChild(el('h3', '', '과목'));
      var sg2 = el('div', 'pq-seg'); SUBS.map(function (x) { return [x, x]; }).forEach(function (a) { var b = el('button', a[0] === sub ? 'on' : '', a[1]); b.type = 'button';
        b.addEventListener('click', function () { sub = a[0]; [].forEach.call(sg2.children, function (x) { x.classList.remove('on'); }); b.classList.add('on'); }); sg2.appendChild(b); }); sS.appendChild(sg2);
      // 단원
      var sU = sec('units'), uh = el('h3', '', '단원 (여러 개 고를 수 있어요)'); sU.appendChild(uh);
      var subj = {}, order = []; UK.forEach(function (u) { var s = o.units[u][0]; if (!subj[s]) { subj[s] = []; order.push(s); } subj[s].push(u); });
      var boxes = [];
      order.forEach(function (s) {
        var grid = el('div', 'pq-chk'), all = el('label'), ca = el('input'); ca.type = 'checkbox'; all.appendChild(ca); all.appendChild(el('b', '', s + ' 전체'));
        var mine = subj[s].filter(function (u) { return o.counts[u]; }); if (!mine.length) return;
        var syncAll = function () { ca.checked = mine.every(function (u) { return sel[u]; }); all.classList.toggle('on', ca.checked); };
        ca.addEventListener('change', function () { mine.forEach(function (u) { if (ca.checked) sel[u] = 1; else delete sel[u]; }); boxes.forEach(function (f) { f(); }); });
        grid.appendChild(all);
        mine.forEach(function (u) { var lb = el('label'), c = el('input'); c.type = 'checkbox'; lb.appendChild(c); lb.appendChild(document.createTextNode(o.units[u][1])); lb.appendChild(el('small', '', o.counts[u] + ''));
          var f = function () { c.checked = !!sel[u]; lb.classList.toggle('on', c.checked); syncAll(); }; boxes.push(f);
          c.addEventListener('change', function () { if (c.checked) sel[u] = 1; else delete sel[u]; f(); }); grid.appendChild(lb); });
        sU.appendChild(grid); });
      boxes.forEach(function (f) { f(); });
      // 출처
      var sO = sec('org'); sO.appendChild(el('h3', '', '출처'));
      var sg = el('div', 'pq-seg'); [['kice', '평가원'], ['edu', '교육청'], ['both', '모두']].forEach(function (a) { var b = el('button', a[0] === org ? 'on' : '', a[1]); b.type = 'button';
        b.addEventListener('click', function () { org = a[0]; [].forEach.call(sg.children, function (x) { x.classList.remove('on'); }); b.classList.add('on'); }); sg.appendChild(b); }); sO.appendChild(sg);
      // 안 푼 문제 먼저
      var sF = sec('fresh'), fl = el('div', 'pq-chk'), flb = el('label', fresh ? 'on' : ''), fc = el('input'); fc.type = 'checkbox'; fc.checked = fresh; flb.appendChild(fc); flb.appendChild(document.createTextNode('아직 안 푼 문제를 먼저 뽑기 (이때는 시험지 코드가 없어요)'));
      fc.addEventListener('change', function () { fresh = fc.checked; flb.classList.toggle('on', fresh); }); fl.appendChild(flb); sF.appendChild(fl);
      function sync() { mdesc.textContent = DESC[mode]; parts.n.style.display = mode === 'suneung' ? 'none' : ''; parts.sub.style.display = mode === 'suneung' ? '' : 'none';
        parts.units.style.display = mode === 'suneung' ? 'none' : ''; uh.textContent = mode === 'weak' ? '단원 (고르지 않으면 모든 단원)' : '단원 (여러 개 고를 수 있어요)';
        parts.org.style.display = mode === 'suneung' ? 'none' : ''; parts.fresh.style.display = mode === 'unit' ? '' : 'none'; }
      sync();
      var err = el('p', 'pq-err', msg || ''), row = el('div', 'pq-row'), go = el('button', 'pq-main', '모의고사 만들기'); row.appendChild(go); box.appendChild(row); box.appendChild(err);
      var busy = function (on) { go.disabled = on; go.textContent = on ? '만드는 중…' : '모의고사 만들기'; };
      go.addEventListener('click', function () {
        var us = UK.filter(function (u) { return sel[u]; });
        if (mode === 'unit' && !us.length) { err.textContent = '단원을 하나 이상 고르세요.'; return; }
        wr(SKEY, { n: n, units: us, org: org, fresh: fresh, mode: mode, sub: sub }); busy(true); err.textContent = '';
        var fail = function () { busy(false); err.textContent = '문제를 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.'; };
        if (mode === 'suneung') lists(unitsOfSub(sub)).then(function (ls) { makeSuneung(ls, sub, newSeed()); }).catch(fail);
        else if (mode === 'weak') { var wu = us.length ? us : unitsWith(); lists(wu).then(function (ls) { makeWeak(ls, n, org, wu); }).catch(fail); }
        else lists(us).then(function (ls) { make(ls, n, org, fresh, us, newSeed()); }).catch(fail);
      });
      // 내 시험지 세트
      box.appendChild(el('h3', 'pq-codeh', '내 시험지 세트'));
      var setBox = el('div'); box.appendChild(setBox);
      (function drawSets() { setBox.innerHTML = ''; var a = getSets();
        if (!a.length) { setBox.appendChild(el('p', 'pq-desc', '아직 저장한 시험지가 없어요. 모의고사를 만든 뒤 \'시험지 세트로 저장\'을 누르면 여기에 모여서 언제든 다시 풀 수 있어요.')); return; }
        setBox.appendChild(el('p', 'pq-desc', '저장한 모의고사 ' + a.length + '개 (최대 ' + MAXSET + '개). 이 기기의 이 브라우저에만 저장돼요.'));
        a.forEach(function (x) { var row = el('div', 'pq-set'), info = el('div', 'pq-seti'), tot = x.items.reduce(function (t, y) { return t + (y.p || 2); }, 0), tr = x.tries || [];
          info.appendChild(el('b', '', x.name));
          var last = tr[tr.length - 1], best = tr.reduce(function (m, y) { return Math.max(m, y.pt); }, -1);
          info.appendChild(el('small', '', x.items.length + '문제 · ' + tot + '점 · ' + modeName(x.mode) + (x.mode === 'suneung' && SUBS.indexOf(x.sub) >= 0 ? ' · ' + x.sub : '') + ' · ' + day(x.made) + ' 저장'
            + (tr.length ? ' · 최근 ' + last.pt + '점, 가장 높은 ' + best + '점 (' + tr.length + '번 풂)' : ' · 아직 안 풂')));
          if (x.code) info.appendChild(el('small', 'pq-setc', '시험지 코드 ' + x.code));
          var bt = el('div', 'pq-setb'), go1 = el('button', 'pq-main', '다시 풀기'), rn = el('button', '', '이름 바꾸기'), dl = el('button', '', '지우기');
          [go1, rn, dl].forEach(function (b) { b.type = 'button'; bt.appendChild(b); });
          go1.addEventListener('click', function () { replay(x); });
          rn.addEventListener('click', function () { var v = window.prompt('새 이름을 적어 주세요.', x.name); if (v == null) return; v = v.trim().slice(0, 30); if (!v) return;
            var b = getSets(); b.forEach(function (y) { if (y.id === x.id) y.name = v; }); wr(SETS, b); drawSets(); });
          dl.addEventListener('click', function () { if (!window.confirm('\'' + x.name + '\'을(를) 지울까요? 푼 기록도 함께 지워져요.')) return; wr(SETS, getSets().filter(function (y) { return y.id !== x.id; })); drawSets(); });
          row.appendChild(info); row.appendChild(bt); setBox.appendChild(row); }); })();
      // 시험지 코드로 풀기
      box.appendChild(el('h3', 'pq-codeh', '시험지 코드로 풀기'));
      box.appendChild(el('p', 'pq-desc', '선생님이나 친구가 알려 준 9자리 코드를 넣으면 같은 문제를 같은 순서로 풀어요.'));
      var crow = el('div', 'pq-row'), cin = el('input'), cgo = el('button', '', '코드로 시작'), cerr = el('p', 'pq-err');
      cin.type = 'text'; cin.placeholder = '예: K7Q-2MX-A9P'; cin.autocomplete = 'off'; cin.autocapitalize = 'characters'; cin.spellcheck = false; cin.setAttribute('aria-label', '시험지 코드'); cin.maxLength = 13;
      crow.appendChild(cin); crow.appendChild(cgo); box.appendChild(crow); box.appendChild(cerr);
      var runCode = function () { var f = dec(cin.value); if (!f) { cerr.textContent = '코드를 다시 확인해 주세요. 숫자와 영어 대문자 9자리예요(0, 1, O, I는 쓰지 않아요).'; return; }
        cgo.disabled = true; cgo.textContent = '만드는 중…'; cerr.textContent = '';
        var back = function () { cgo.disabled = false; cgo.textContent = '코드로 시작'; cerr.textContent = '문제를 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.'; };
        if (f.mode === 1) { var sn = SUBS[f.mask]; if (!sn) { cgo.disabled = false; cgo.textContent = '코드로 시작'; cerr.textContent = '이 코드의 과목을 찾지 못했어요.'; return; }
          var su = unitsOfSub(sn); lists(su).then(function (ls) { makeSuneung(ls, sn, f.seed, f.chk !== chkOf(su)); }).catch(back); }
        else { var us = unitsOf(f.mask).filter(function (u) { return o.counts[u]; }); if (!us.length) { cgo.disabled = false; cgo.textContent = '코드로 시작'; cerr.textContent = '이 코드의 단원을 찾지 못했어요.'; return; }
          lists(us).then(function (ls) { make(ls, NS[f.ni], ORG[f.org], false, us, f.seed, f.chk !== chkOf(us)); }).catch(back); } };
      cgo.addEventListener('click', runCode); cin.addEventListener('keydown', function (e) { if (e.key === 'Enter') runCode(); });
      var mapA = el('p', 'pq-copy'), ma = el('a', '', '나의 실력 지도 보기 →'); ma.href = 'map.html'; mapA.appendChild(ma); box.appendChild(mapA);
    }
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    // 같은 묶음(key)끼리 모은 뒤 묶음을 무작위 순서로 돌아가며 하나씩 꺼내 한 줄로 늘어놓는다.
    function spread(a, key, inner) {
      var gs = {}, ks = []; a.forEach(function (x) { var k = key(x); if (!gs[k]) { gs[k] = []; ks.push(k); } gs[k].push(x); });
      var q = shuffle(ks).map(function (k) { return inner ? inner(gs[k]) : shuffle(gs[k]); }), out = [], left = a.length;
      for (var i = 0; left; i++) { var c = q[i % q.length]; if (c.length) { out.push(c.shift()); left--; } }
      return out;
    }
    // 단원 안: 성취기준(c)을 돌아가며, 같은 성취기준 안에서는 주제(t)를 돌아가며 늘어놓아 한쪽에 몰리지 않게 한다.
    function order(c) { return spread(c, function (x) { return x.c || ''; }, function (g) { return spread(g, function (x) { return x.t || ''; }); }); }
    function slim(x) { return { id: x.id, src: x.src, a: x.a, c: x.c, t: x.t, p: x.p, r: x.r }; }
    function easyFirst(pick) { var w = function (x) { return (x.p || 2) * 1000 - (x.r != null ? +x.r : 60); }; return pick.sort(function (a, b) { return w(a) - w(b) || (a.id < b.id ? -1 : 1); }); }
    // 단원 고르기: 단원마다 고르게(돌아가며) 뽑는다. 쉬운 문제(2점, 정답률 높은 문제)가 앞에 오도록 늘어놓는다.
    function make(ls, n, org, fresh, us, seed, changed) {
      rand = seeded(seed);
      var seen = {}, g = getLog(), per = ls.map(function (l) {
        var c = l.slice().sort(function (a, b) { return a.id < b.id ? -1 : 1; }).filter(function (x) { if (seen[x.id]) return false; seen[x.id] = 1; return org === 'both' || isEdu(x) === (org === 'edu'); });
        if (!fresh) return order(c);
        return order(c.filter(function (x) { return !g[x.id]; })).concat(order(c.filter(function (x) { return g[x.id]; }))); });
      var pick = [], k = 0; while (pick.length < n && per.some(function (c) { return c.length; })) { var c = per[k % per.length]; if (c.length) pick.push(c.shift()); k++; }
      rand = Math.random;
      if (!pick.length) { settings('고른 조건에 맞는 문제가 없어요. 출처나 단원을 바꿔 보세요.'); return; }
      var ex = { items: easyFirst(pick).map(slim), ans: {}, t0: Date.now(), units: us, done: false, mode: 'unit',
        code: fresh ? null : enc({ mode: 0, ni: Math.max(0, NS.indexOf(n)), org: Math.max(0, ORG.indexOf(org)), mask: maskOf(us), seed: seed, chk: chkOf(us) }), changed: !!changed };
      wr(EKEY, ex); resume(ex);
    }
    // 수능형 실전: 고른 2022 개정 과목의 단원에 든 평가원 기출에서, 원래 문항 번호(1~20)마다 그 번호였던 문제를 하나씩. 3점 문항이 10개가 되도록 같은 번호 안에서 바꿔 맞춘다.
    function makeSuneung(ls, sub, seed, changed) {
      rand = seeded(seed);
      var seen = {}, slot = {};
      [].concat.apply([], ls).sort(function (a, b) { return a.id < b.id ? -1 : 1; }).forEach(function (x) {
        if (seen[x.id] || isEdu(x)) return; seen[x.id] = 1; var k = +x.id.slice(-2); if (k >= 1 && k <= 20) (slot[k] = slot[k] || []).push(x); });
      var pick = {}, ks = []; for (var k = 1; k <= 20; k++) if (slot[k]) { ks.push(k); pick[k] = shuffle(slot[k].slice())[0]; }
      var p3 = function () { return ks.filter(function (k) { return (pick[k].p || 2) === 3; }).length; };
      for (var round = 0; round < 3 && p3() !== 10; round++) {
        var from = p3() > 10 ? 3 : 2, to = 5 - from;
        shuffle(ks.slice()).some(function (k) { if (p3() === 10) return true; if ((pick[k].p || 2) !== from) return false;
          var alt = shuffle(slot[k].filter(function (x) { return (x.p || 2) === to; }))[0]; if (alt) pick[k] = alt; return false; });
      }
      rand = Math.random;
      if (ks.length < 10) { settings('수능형 모의고사를 만들 문제가 부족해요.'); return; }
      var su = unitsOfSub(sub), ex = { items: ks.map(function (k) { return slim(pick[k]); }), ans: {}, t0: Date.now(), units: su, done: false, mode: 'suneung', sub: sub, limit: LIMIT,
        code: enc({ mode: 1, ni: 2, org: 0, mask: Math.max(0, SUBS.indexOf(sub)), seed: seed, chk: chkOf(su) }), changed: !!changed };
      wr(EKEY, ex); resume(ex);
    }
    // 약점 위주: 성취기준마다 (맞힘+1)/(푼 문제+2)로 맞힌 비율을 어림해 낮은 순으로 최대 5개, 약할수록 많이 뽑는다.
    function makeWeak(ls, n, org, us) {
      var g = getLog(), seen = {}, by = {};
      [].concat.apply([], ls).forEach(function (x) { if (seen[x.id] || !x.c || !(org === 'both' || isEdu(x) === (org === 'edu'))) return; seen[x.id] = 1; (by[x.c] = by[x.c] || []).push(x); });
      var st = Object.keys(by).map(function (c) { var s = 0, k = 0; by[c].forEach(function (x) { var r = g[x.id]; if (r) { s++; if (r[0]) k++; } }); return { c: c, s: s, k: k, acc: (k + 1) / (s + 2) }; })
        .filter(function (a) { return a.s > 0; }).sort(function (a, b) { return a.acc - b.acc || b.s - a.s; });
      if (!st.length) { settings('아직 이 조건의 학습 기록이 없어요. 단원별 기출문제나 다른 모의고사를 먼저 풀어 보세요.'); return; }
      var weak = st.slice(0, 5), wsum = weak.reduce(function (t, a) { return t + (1 - a.acc); }, 0), pick = [];
      var queues = weak.map(function (a) { var l = by[a.c];
        return shuffle(l.filter(function (x) { var r = g[x.id]; return r && !r[0]; })).concat(shuffle(l.filter(function (x) { return !g[x.id]; })), shuffle(l.filter(function (x) { var r = g[x.id]; return r && r[0]; }))); });
      var quota = weak.map(function (a) { return Math.max(1, Math.round(n * (1 - a.acc) / wsum)); });
      for (var k = 0; pick.length < n && queues.some(function (q) { return q.length; }); k++) { var i = k % queues.length; if ((quota[i] > 0 || k >= n * 4) && queues[i].length) { pick.push(queues[i].shift()); quota[i]--; } if (k > n * 20) break; }
      var ex = { items: easyFirst(pick.slice(0, n)).map(slim), ans: {}, t0: Date.now(), units: us, done: false, mode: 'weak', code: null,
        weak: weak.map(function (a) { return { c: a.c, s: a.s, k: a.k }; }) };
      wr(EKEY, ex); resume(ex);
    }
    function mmss(ms) { var s = Math.max(0, Math.floor(ms / 1000)), m = Math.floor(s / 60); return m + '분 ' + ('0' + (s % 60)).slice(-2) + '초'; }
    // 2단계: 풀기, 3단계: 채점 결과
    function resume(ex) {
      var N = ex.items.length, total = ex.items.reduce(function (t, x) { return t + (x.p || 2); }, 0);
      var mySet = ex.setId ? findSet(ex.setId) : null; if (ex.setId && !mySet) ex.setId = null;
      head((mySet ? mySet.name + ' · ' : '') + (ex.mode === 'suneung' ? '수능형 실전 · ' + (SUBS.indexOf(ex.sub) >= 0 ? ex.sub + ' · ' : '') + N + '문제 · 만점 ' + total + '점 · 제한 30분'
        : N + '문제 · 만점 ' + total + '점 · ' + (ex.mode === 'weak' ? '약점 위주' : ex.units.map(function (u) { return o.units[u] ? o.units[u][1] : u; }).join(', '))));
      var sv = el('div', 'pq-save'); box.appendChild(sv);
      (function drawSave() { sv.innerHTML = ''; var cur = ex.setId ? findSet(ex.setId) : null;
        if (cur) { sv.appendChild(el('span', '', '📁 ' + cur.name + '에 저장된 시험지예요' + (ex.done ? '' : '. 채점하면 점수가 기록돼요.'))); return; }
        var b = el('button', '', '📁 시험지 세트로 저장'); b.type = 'button'; sv.appendChild(b); sv.appendChild(el('small', '', '저장해 두면 \'내 시험지 세트\'에서 언제든 다시 풀 수 있어요.'));
        b.addEventListener('click', function () { var set = saveSet(ex); if (!set) { window.alert('시험지 세트는 ' + MAXSET + '개까지 저장할 수 있어요. 안 쓰는 세트를 지운 뒤 다시 눌러 주세요.'); return; } ex.setId = set.id; wr(EKEY, ex); drawSave(); }); })();
      if (ex.code) { var cb = el('div', 'pq-codebox'); cb.appendChild(el('span', '', '시험지 코드')); cb.appendChild(el('b', '', ex.code));
        var cp = el('button', '', '복사'); cp.type = 'button'; cp.addEventListener('click', function () { var done = function () { cp.textContent = '복사했어요'; setTimeout(function () { cp.textContent = '복사'; }, 1500); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ex.code).then(done, function () {}); }); cb.appendChild(cp);
        cb.appendChild(el('small', '', '이 코드를 \'시험지 코드로 풀기\'에 넣으면 누구나 같은 문제를 같은 순서로 풀어요.')); box.appendChild(cb);
        if (ex.changed) box.appendChild(el('p', 'pq-err', '코드를 만든 뒤 문제 자료가 바뀌어서, 코드를 만든 사람과 일부 문제가 다를 수 있어요.')); }
      if (ex.weak) box.appendChild(el('p', 'pq-desc', '약한 성취기준: ' + ex.weak.map(function (a) { return (o.codes && o.codes[a.c] || a.c) + '(' + a.k + '/' + a.s + ')'; }).join(', ') + ' · 괄호는 맞힌 문제/푼 문제'));
      var omr = el('div', 'pq-omr'), cells = [], score = null;
      if (ex.done) {
        var ok = 0, pt = 0; ex.items.forEach(function (x) { if (ex.ans[x.id] === x.a) { ok++; pt += x.p || 2; } });
        score = el('div'); score.appendChild(el('p', 'pq-score', pt + '점 / ' + total + '점'));
        score.appendChild(el('p', 'pq-rec', N + '문제 중 ' + ok + '문제 맞음 · 걸린 시간 ' + mmss(ex.t1 - ex.t0) + (ex.limit ? ' (제한 30분' + (ex.auto ? ', 시간이 끝나 저절로 채점' : '') + ')' : ''))); box.appendChild(score);
      }
      box.appendChild(omr);
      var holder = el('div', 'pq-grid'); box.appendChild(holder);
      ex.items.forEach(function (it, i) {
        var card = el('div', 'pq-item'), mt = el('p', 'pq-meta'), hb = el('b', '', (i + 1) + '번'); card.id = 'pq-q' + (i + 1);
        hb.appendChild(el('small', '', ' (' + (it.p || 2) + '점)')); mt.appendChild(hb); card.appendChild(mt);
        if (ex.done) { card.appendChild(el('p', 'pq-pt', it.src)); if (it.c) card.appendChild(el('p', 'pq-era', '[' + it.c + '] ' + (it.t || (o.codes && o.codes[it.c]) || '') + (it.r != null ? ' · 정답률 ' + it.r + '%' : ''))); }
        var area = el('div', 'pq-load', '문제를 불러오는 중…'); card.appendChild(area);
        var ch = el('div', 'pq-ch'), btns = [], cell = el('a', '', (i + 1) + ''); cell.href = '#pq-q' + (i + 1); cells.push(cell);
        var paint = function () { var v = ex.ans[it.id]; btns.forEach(function (b, k) { b.className = ''; if (ex.done) { if (k + 1 === it.a) b.className = 'ok'; else if (k + 1 === v) b.className = 'no'; } else if (k + 1 === v) b.className = 'on'; });
          cell.className = ex.done ? (v === it.a ? 'ok' : 'no') : v ? 'on' : ''; cell.textContent = (i + 1) + (v ? ' ' + marks[v - 1] : ''); };
        marks.forEach(function (mk, k) { var b = el('button', '', mk); b.type = 'button'; b.setAttribute('aria-label', (i + 1) + '번 문제 ' + (k + 1) + '번');
          b.addEventListener('click', function () { if (ex.done) return; ex.ans[it.id] = ex.ans[it.id] === k + 1 ? undefined : k + 1; wr(EKEY, ex); paint(); count(); }); btns.push(b); ch.appendChild(b); });
        card.appendChild(ch); paint();
        var exp = el('div', 'pq-exp'); exp.style.display = 'none';
        if (ex.done) { var v = ex.ans[it.id], rs = el('p', 'pq-res', v === it.a ? '정답입니다.' : (v ? '오답 (고른 답 ' + marks[v - 1] + ')' : '답하지 않음') + ' · 정답 ' + marks[it.a - 1]); rs.style.color = v === it.a ? '#2e9e6a' : '#d64541'; card.appendChild(rs);
          var sx = el('button', '', '해설 보기'); sx.type = 'button'; var r2 = el('div', 'pq-row'); r2.appendChild(sx); card.appendChild(r2); card.appendChild(exp);
          sx.addEventListener('click', function () { if (exp.style.display === 'none') { exp.style.display = 'block'; sx.textContent = '해설 닫기'; if (!exp.firstChild) getItem(it).then(function (d) { exp.appendChild(el('b', '', isEdu(it) ? '해설 (교육청)' : '해설 (EBS)')); exp.appendChild(pic(d.e, '해설')); }); } else { exp.style.display = 'none'; sx.textContent = '해설 보기'; } }); }
        var fetchPic = function () { getItem(it).then(function (d) { if (!area.isConnected) return; area.className = ''; area.textContent = ''; area.appendChild(pic(d.q, (i + 1) + '번 문제')); })
          .catch(function () { if (!area.isConnected) return; area.textContent = '문제를 불러오지 못했습니다. '; var again = el('a', '', '다시 불러오기'); again.href = '#'; again.addEventListener('click', function (e) { e.preventDefault(); area.textContent = '문제를 불러오는 중…'; fetchPic(); }); area.appendChild(again); }); };
        if (window.IntersectionObserver) { var ob = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { ob.disconnect(); fetchPic(); } }, { rootMargin: '800px 0px' }); ob.observe(area); } else fetchPic();
        holder.appendChild(card);
      });
      cells.forEach(function (c) { omr.appendChild(c); });
      var bar = el('div', 'pq-bar'), info = el('span'); bar.appendChild(info);
      function finish(auto) { if (ex.done) return; ex.done = true; ex.auto = !!auto; ex.t1 = auto ? ex.t0 + ex.limit : Date.now(); ex.items.forEach(function (x) { if (ex.ans[x.id]) mark(x.id, ex.ans[x.id] === x.a); }); if (ex.setId) addTry(ex.setId, resultOf(ex)); wr(EKEY, ex); resume(ex); box.scrollIntoView({ block: 'start' });
        if (auto) setTimeout(function () { window.alert('제한 시간 30분이 끝나서 채점했어요.'); }, 50); }
      function count() { var a = ex.items.filter(function (x) { return ex.ans[x.id]; }).length;
        if (ex.done) { info.textContent = '채점을 마쳤어요.'; return; }
        if (ex.limit) { var left = ex.limit - (Date.now() - ex.t0); if (left <= 0) { finish(true); return; } info.textContent = '답한 문제 ' + a + ' / ' + N + ' · 남은 시간 ' + mmss(left); info.classList.toggle('pq-late', left < 5 * 60 * 1000); }
        else info.textContent = '답한 문제 ' + a + ' / ' + N + ' · ' + mmss(Date.now() - ex.t0); }
      if (!ex.done) {
        var grade = el('button', 'pq-main', '채점하기'); grade.type = 'button'; bar.appendChild(grade);
        grade.addEventListener('click', function () {
          var left = ex.items.filter(function (x) { return !ex.ans[x.id]; }).length;
          if (!window.confirm(left ? '아직 답하지 않은 문제가 ' + left + '개 있어요. 그래도 채점할까요?' : '채점할까요?')) return; finish(false); });
        var quit = el('a', 'pq-link', '그만두기'); quit.href = '#'; bar.appendChild(quit);
        quit.addEventListener('click', function (e) { e.preventDefault(); if (window.confirm('이 모의고사를 그만둘까요? 고른 답은 저장되지 않아요.')) { wr(EKEY, null); settings(); } });
        T = setInterval(count, 1000);
      } else {
        var again = el('button', 'pq-main', ex.mode === 'weak' ? '약점 모의고사 다시 만들기' : '같은 조건으로 새 모의고사'), ch2 = el('button', '', '조건 바꾸기'); again.type = ch2.type = 'button'; bar.appendChild(again); bar.appendChild(ch2);
        again.addEventListener('click', function () { var st = rd(SKEY, null); wr(EKEY, null); again.disabled = true; var bad = function () { settings('문제를 불러오지 못했습니다.'); };
          if (ex.mode === 'suneung') { var s2 = SUBS.indexOf(ex.sub) >= 0 ? ex.sub : SUBS[0]; lists(unitsOfSub(s2)).then(function (ls) { makeSuneung(ls, s2, newSeed()); }).catch(bad); }
          else if (ex.mode === 'weak') lists(ex.units).then(function (ls) { makeWeak(ls, (st && st.n) || N, (st && st.org) || 'kice', ex.units); }).catch(bad);
          else if (st && st.units && st.units.length) lists(st.units).then(function (ls) { make(ls, st.n, st.org, st.fresh, st.units, newSeed()); }).catch(bad);
          else settings(); });
        ch2.addEventListener('click', function () { wr(EKEY, null); settings(); });
        if (ex.setId && findSet(ex.setId)) { var rp = el('button', '', '이 세트 다시 풀기'); rp.type = 'button'; bar.appendChild(rp); rp.addEventListener('click', function () { replay(findSet(ex.setId)); }); }
      }
      count(); box.appendChild(bar);
      box.appendChild(el('p', 'pq-copy', '채점한 결과는 단원별 기출문제의 학습 기록(✓, ✗)과 나의 실력 지도에도 남아요. 학습 기록은 이 기기의 이 브라우저에만 저장돼요.'));
      box.appendChild(el('p', 'pq-copy', '문제와 해설의 저작권은 한국교육과정평가원과 EBS, 해당 시·도 교육청에 있습니다. 수업을 듣는 학생의 학습을 위해서만 제공하므로 다른 곳에 올리거나 나누어 주지 마세요.'));
    }
    var c = getCode(); if (c) { head(); box.appendChild(el('p', 'pq-load', '여는 중…')); open(c); } else gate();
  }

  // 나의 실력 지도: 학습 기록(문항마다 마지막 결과)을 과목 → 단원 → 성취기준 → 주제로 모아 맞힌 비율을 색 막대로 보여 준다.
  // o: { base, units, counts, codes, exam: 모의고사 화면 주소 }
  function skill(box, o) {
    var key = null; box.className = 'pq';
    var UK = Object.keys(o.units).filter(function (u) { return o.counts[u]; });
    function load(name, k) {
      return fetch(o.base + name).then(function (r) { if (!r.ok) throw new Error('net'); return r.arrayBuffer(); }, function () { throw new Error('net'); })
        .then(function (buf) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, k, new Uint8Array(buf, 12)).catch(function () { throw new Error('key'); }); });
    }
    function head() { box.innerHTML = ''; box.appendChild(el('h2', '', '나의 실력 지도')); box.appendChild(el('p', 'pq-sub', '이 기기에서 푼 기출문제로 단원·성취기준·주제마다 맞힌 비율을 보여 줘요. 문제마다 마지막으로 푼 결과로 계산해요.')); }
    function gate(msg) {
      head(); var row = el('div', 'pq-row'), inp = el('input'), go = el('button', 'pq-main', '실력 지도 보기');
      inp.type = 'text'; inp.placeholder = '수업 코드'; inp.autocomplete = 'off'; inp.autocapitalize = 'off'; inp.spellcheck = false; inp.setAttribute('aria-label', '수업 코드');
      row.appendChild(inp); row.appendChild(go); box.appendChild(row); var err = el('p', 'pq-err', msg || ''); box.appendChild(err);
      var run = function () { if (!inp.value.trim()) { err.textContent = '수업 코드를 입력하세요.'; return; } go.disabled = true; go.textContent = '여는 중…'; open(inp.value); };
      go.addEventListener('click', run); inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
    }
    function open(code) {
      makeKey(code).then(function (k) { return Promise.all(UK.map(function (u) { return load('u_' + u + '.bin', k).then(function (b) { return JSON.parse(new TextDecoder().decode(b)); }); }))
        .then(function (ls) { key = k; setCode(code.trim()); draw(ls); }); })
        .catch(function (e) { if (e && e.message === 'key') { setCode(''); gate('수업 코드가 맞지 않습니다. 대문자와 소문자, 띄어쓰기를 확인하세요.'); } else gate('문제를 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.'); });
    }
    function col(a) { return a == null ? '#c9ced8' : a >= .8 ? '#2e9e6a' : a >= .6 ? '#d6a400' : a >= .4 ? '#e07b24' : '#d64541'; }
    function stat(items, g) { var s = 0, k = 0; items.forEach(function (x) { var r = g[x.id]; if (r) { s++; if (r[0]) k++; } }); return { n: items.length, s: s, k: k, a: s ? k / s : null }; }
    function row(name, st, cls) { var r = el('div', 'pq-sr' + (cls ? ' ' + cls : '')), nm = el('span', 'nm', name), b = el('div', 'pq-sbar'), i = el('i');
      i.style.width = (st.a == null ? 0 : Math.max(4, Math.round(st.a * 100))) + '%'; i.style.background = col(st.a); b.appendChild(i); r.appendChild(nm); r.appendChild(b);
      r.appendChild(el('span', 'nb', st.s ? '맞힌 비율 ' + Math.round(st.a * 100) + '% · 맞힘 ' + st.k + ' / 푼 문제 ' + st.s + ' · 전체 ' + st.n + '문제' : '아직 안 풀었어요 · 전체 ' + st.n + '문제')); return r; }
    // ---------- 과목 탭(물리학·역학과 에너지·전자기와 양자) + 탐험 지도 / 목록 ----------
    var SUBS = []; UK.forEach(function (u) { var s = o.units[u][0]; if (s !== '미분류' && SUBS.indexOf(s) < 0) SUBS.push(s); });
    function pref(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
    function setPref(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    var ALL = null, sel = null, openC = '';
    function draw(ls) {
      if (ls) { var seen = {}; ALL = []; ls.forEach(function (l, i) { l.forEach(function (x) { if (seen[x.id]) return; seen[x.id] = 1; x.u = UK[i]; ALL.push(x); }); }); }
      var sb = pref('pq-map-subj', SUBS[0]); if (SUBS.indexOf(sb) < 0) sb = SUBS[0];
      var view = pref('pq-map-view', 'map') === 'list' ? 'list' : 'map';
      head(); var g = getLog();
      var tabs = el('div', 'pq-seg pq-subj'); SUBS.forEach(function (s) { var b = el('button', s === sb ? 'on' : '', s); b.type = 'button';
        b.addEventListener('click', function () { setPref('pq-map-subj', s); openC = ''; draw(); }); tabs.appendChild(b); }); box.appendChild(tabs);
      var units = UK.filter(function (u) { return o.units[u][0] === sb; }), items = ALL.filter(function (x) { return units.indexOf(x.u) >= 0; });
      // 성취기준 묶음(단원 순서 → 성취기준 번호 순)
      var stds = []; units.forEach(function (u) { var cs = {}, co = []; items.forEach(function (x) { if (x.u !== u || !x.c) return; if (!cs[x.c]) { cs[x.c] = []; co.push(x.c); } cs[x.c].push(x); }); co.sort();
        co.forEach(function (c) { var st = stat(cs[c], g); st.c = c; st.u = u; st.items = cs[c]; st.e = (st.k + 1) / (st.s + 2); stds.push(st); }); });
      var tot = stat(items, g), explored = stds.filter(function (a) { return a.s; }).length, sum = el('div', 'pq-sum');
      [[tot.s + '', '푼 문제'], [tot.s ? Math.round(tot.a * 100) + '%' : '-', '맞힌 비율'], [explored + ' / ' + stds.length, '탐험한 곳(성취기준)']].forEach(function (a) { var d = el('div'); d.appendChild(el('b', '', a[0])); d.appendChild(el('small', '', a[1])); sum.appendChild(d); });
      box.appendChild(sum);
      // 다음 목적지: 2문제 이상 푼 곳 중 가장 약한 곳(80% 미만) → 없으면 아직 안 가 본 첫 곳 → 없으면 가장 약한 곳
      var weak = stds.filter(function (a) { return a.s > 0 && a.a < .8; }).sort(function (a, b) { return (b.s >= 2) - (a.s >= 2) || a.e - b.e; });
      var next = weak[0] || stds.filter(function (a) { return !a.s; })[0] || stds.slice().sort(function (a, b) { return a.e - b.e; })[0];
      var vs = el('div', 'pq-seg pq-vw'); [['map', '🗺️ 탐험 지도'], ['list', '목록으로 보기']].forEach(function (a) { var b = el('button', a[0] === view ? 'on' : '', a[1]); b.type = 'button';
        b.addEventListener('click', function () { setPref('pq-map-view', a[0]); draw(); }); vs.appendChild(b); }); box.appendChild(vs);
      var lg = el('div', 'pq-legend'); [['#2e9e6a', '80% 이상'], ['#d6a400', '60~79%'], ['#e07b24', '40~59%'], ['#d64541', '40% 미만'], ['#c9ced8', '안 가 본 곳']].forEach(function (a) { var s = el('span'), i = el('i'); i.style.background = a[0]; s.appendChild(i); s.appendChild(document.createTextNode(a[1])); lg.appendChild(s); }); box.appendChild(lg);
      if (view === 'map') mapView(units, stds, next, g); else listView(units, items, stds.slice(0), g, weak);
      box.appendChild(el('p', 'pq-copy', '맞힌 비율은 문제마다 마지막으로 푼 결과로 계산해요. 학습 기록은 이 기기의 이 브라우저에만 저장돼요. 다른 기기에서는 보이지 않고, 인터넷 사용 기록을 지우면 함께 지워져요.'));
    }
    function listView(units, items, stds, g, weak) {
      if (weak.length) { var wb = el('div', 'pq-weak'); wb.appendChild(el('b', '', '먼저 다시 볼 곳'));
        weak.slice(0, 3).forEach(function (a) { wb.appendChild(row('[' + a.c + '] ' + (o.codes[a.c] || ''), a)); });
        var wa = el('a', 'pq-btn', '약점 모의고사 만들기 →'); wa.href = o.exam + '#weak'; wb.appendChild(wa); box.appendChild(wb); }
      units.forEach(function (u) { var its = items.filter(function (x) { return x.u === u; }); if (!its.length) return;
        var card = el('div', 'pq-unit'); card.appendChild(row(o.units[u][1], stat(its, g), 'pq-ut'));
        stds.filter(function (a) { return a.u === u; }).forEach(function (a) { var d = el('details', 'pq-std'), sm = el('summary'); sm.appendChild(row('[' + a.c + '] ' + (o.codes[a.c] || ''), a)); d.appendChild(sm);
          d.appendChild(topics(a, g)); card.appendChild(d); });
        box.appendChild(card); });
    }
    function topics(a, g) { var ts = {}, to = []; a.items.forEach(function (x) { var t = x.t || '주제 없음'; if (!ts[t]) { ts[t] = []; to.push(t); } ts[t].push(x); }); to.sort(function (p, q) { return p.localeCompare(q, 'ko'); });
      var tp = el('div', 'pq-tp'); to.forEach(function (t) { tp.appendChild(row(t, stat(ts[t], g))); }); return tp; }
    // 탐험 지도: 단원 = 섬, 성취기준 = 오솔길 위의 지점(한 줄에 3곳, 줄마다 방향을 바꿔 구불구불). 안 가 본 곳은 안개, 잘하는 곳(80% 이상, 3문제 이상)은 깃발
    function mapView(units, stds, next, g) {
      var NS = 'http://www.w3.org/2000/svg', W = 360, COLS = [64, 180, 296], ROW = 96, y = 18, parts = [], nodes = [], ports = [];
      function mk(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
      var svg = mk('svg', { viewBox: '0 0 ' + W + ' 100', class: 'pq-world', role: 'img', 'aria-label': '탐험 지도' });
      var defs = mk('defs', {}); defs.innerHTML = '<linearGradient id="pqsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfeaf7"/><stop offset="1" stop-color="#a7d3ec"/></linearGradient>'
        + '<radialGradient id="pqfog"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'; svg.appendChild(defs);
      var sea = mk('rect', { x: 0, y: 0, width: W, height: 100, fill: 'url(#pqsea)', rx: 14 }); svg.appendChild(sea);
      var waves = mk('g', { stroke: '#ffffff', 'stroke-opacity': '.55', fill: 'none', 'stroke-width': 1.4, 'stroke-linecap': 'round' }); svg.appendChild(waves);
      var land = mk('g', {}), trail = mk('g', {}), pins = mk('g', {}); svg.appendChild(land); svg.appendChild(trail); svg.appendChild(pins);
      units.forEach(function (u, ui) {
        var ss = stds.filter(function (a) { return a.u === u; }); if (!ss.length) return;
        var rows = Math.ceil(ss.length / 3), top = y, h = 72 + rows * ROW, cx = W / 2, cy = top + h / 2;
        // 섬 모양: 모서리가 둥근 사각형 둘레에 물결(단원마다 모양이 조금 다름)
        var pts = [], n = 44; for (var i = 0; i < n; i++) { var t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), r = 1 + .035 * Math.sin(t * 5 + ui * 1.7) + .025 * Math.sin(t * 9 + ui);
          var px = cx + Math.sign(c) * Math.pow(Math.abs(c), .55) * (W / 2 - 14) * r, py = cy + Math.sign(s) * Math.pow(Math.abs(s), .55) * (h / 2 - 2) * r; pts.push(px.toFixed(1) + ',' + py.toFixed(1)); }
        land.appendChild(mk('polygon', { points: pts.join(' '), fill: '#f1e2b3', stroke: '#d4bd84', 'stroke-width': 2 }));
        var inner = pts.map(function (p) { var q = p.split(','), dx = q[0] - cx, dy = q[1] - cy; return (cx + dx * .9).toFixed(1) + ',' + (cy + dy * .86).toFixed(1); });
        land.appendChild(mk('polygon', { points: inner.join(' '), fill: '#d9ecb9', opacity: '.85' }));
        var st = stat([].concat.apply([], ss.map(function (a) { return a.items; })), g), ex = ss.filter(function (a) { return a.s; }).length;
        land.appendChild(mk('text', { x: 30, y: top + 26, 'font-size': 15, 'font-weight': 800, fill: '#5a4320' }, (ui + 1) + '. ' + o.units[u][1]));
        land.appendChild(mk('text', { x: W - 30, y: top + 26, 'font-size': 11.5, 'text-anchor': 'end', fill: '#7a6136' }, '탐험 ' + ex + '/' + ss.length + '곳' + (st.s ? ' · ' + Math.round(st.a * 100) + '%' : '')));
        // 나무 몇 그루(꾸밈)
        [[34, top + h - 26], [W - 36, top + 46], [W - 48, top + h - 30]].forEach(function (p, k) { land.appendChild(mk('text', { x: p[0], y: p[1], 'font-size': 15, 'text-anchor': 'middle', opacity: .8 }, k === 1 ? '🌲' : '🌳')); });
        ss.forEach(function (a, i) { var r = Math.floor(i / 3), c = i % 3, col = r % 2 ? 2 - c : c, x = COLS[col], yy = top + 74 + r * ROW + (c === 1 ? 8 : 0); nodes.push({ a: a, x: x, y: yy }); });
        ports.push([nodes[nodes.length - ss.length], nodes[nodes.length - 1]]);
        y = top + h + 34;
      });
      var H = y - 10; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); sea.setAttribute('height', H);
      for (var wy = 30; wy < H; wy += 46) for (var wx = (wy / 46 % 2) * 40 + 8; wx < W; wx += 80) waves.appendChild(mk('path', { d: 'M' + wx + ' ' + wy + ' q 6 -5 12 0 t 12 0' }));
      // 오솔길(같은 섬 안)과 뱃길(섬과 섬 사이)
      for (var i = 1; i < nodes.length; i++) { var p = nodes[i - 1], q = nodes[i], sameIsland = p.a.u === q.a.u;
        var mx = (p.x + q.x) / 2 + (sameIsland ? 0 : 40), my = (p.y + q.y) / 2 + (sameIsland ? -14 : 0);
        trail.appendChild(mk('path', { d: 'M' + p.x + ' ' + p.y + ' Q ' + mx + ' ' + my + ' ' + q.x + ' ' + q.y, fill: 'none', stroke: sameIsland ? '#a0743c' : '#3f7fb3', 'stroke-width': sameIsland ? 3 : 2.4, 'stroke-dasharray': sameIsland ? '7 6' : '3 6', 'stroke-linecap': 'round', opacity: .8 })); }
      nodes.forEach(function (nd) { var a = nd.a, gx = mk('g', { class: 'pq-pin' + (openC === a.c ? ' on' : ''), tabindex: 0, role: 'button', 'aria-label': '[' + a.c + '] ' + (o.codes[a.c] || '') + (a.s ? ' 맞힌 비율 ' + Math.round(a.a * 100) + '%' : ' 아직 안 가 봄') });
        if (next && a.c === next.c) { var ring = mk('circle', { cx: nd.x, cy: nd.y, r: 20, fill: 'none', stroke: '#2f6fdf', 'stroke-width': 3 });
          ring.appendChild(mk('animate', { attributeName: 'r', values: '20;30;20', dur: '1.8s', repeatCount: 'indefinite' })); ring.appendChild(mk('animate', { attributeName: 'opacity', values: '1;0;1', dur: '1.8s', repeatCount: 'indefinite' }));
          gx.appendChild(ring); gx.appendChild(mk('text', { x: nd.x, y: nd.y - 26, 'font-size': 10.5, 'font-weight': 800, 'text-anchor': 'middle', fill: '#1f4fb0' }, '★ 다음 목적지')); }
        if (!a.s) gx.appendChild(mk('circle', { cx: nd.x, cy: nd.y, r: 28, fill: 'url(#pqfog)' }));
        gx.appendChild(mk('circle', { cx: nd.x, cy: nd.y, r: 17, fill: col(a.s ? a.a : null), stroke: '#fff', 'stroke-width': 3 }));
        gx.appendChild(mk('text', { x: nd.x, y: nd.y + 4.5, 'font-size': a.s ? 11.5 : 15, 'font-weight': 800, 'text-anchor': 'middle', fill: '#fff' }, a.s ? Math.round(a.a * 100) + '%' : '?'));
        if (a.s >= 3 && a.a >= .8) { gx.appendChild(mk('line', { x1: nd.x + 12, y1: nd.y - 12, x2: nd.x + 12, y2: nd.y - 34, stroke: '#5a4320', 'stroke-width': 2 }));
          gx.appendChild(mk('path', { d: 'M' + (nd.x + 12) + ' ' + (nd.y - 34) + ' l 14 5 l -14 5 z', fill: '#d64541' })); }
        var nm = o.codes[a.c] || a.c, l1 = nm.slice(0, 8), l2 = nm.length > 8 ? nm.slice(8, 15) + (nm.length > 15 ? '…' : '') : '';
        gx.appendChild(mk('text', { x: nd.x, y: nd.y + 33, 'font-size': 12, 'font-weight': 700, 'text-anchor': 'middle', fill: '#3b3324' }, l1));
        if (l2) gx.appendChild(mk('text', { x: nd.x, y: nd.y + 47, 'font-size': 12, 'font-weight': 700, 'text-anchor': 'middle', fill: '#3b3324' }, l2));
        var go = function () { openC = openC === a.c ? '' : a.c; draw(); var d = box.querySelector('.pq-spot'); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
        gx.addEventListener('click', go); gx.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
        pins.appendChild(gx); });
      // 나침반(꾸밈)
      var cmp = mk('g', { transform: 'translate(' + (W - 22) + ' ' + (H - 24) + ')', opacity: .75 }); cmp.appendChild(mk('circle', { r: 13, fill: '#fff', stroke: '#7a6136', 'stroke-width': 1.5 }));
      cmp.appendChild(mk('path', { d: 'M0 -10 L3 0 L0 10 L-3 0 Z', fill: '#d64541' })); cmp.appendChild(mk('text', { y: -15, 'font-size': 8, 'text-anchor': 'middle', fill: '#5a4320', 'font-weight': 800 }, 'N')); svg.appendChild(cmp);
      var wrap = el('div', 'pq-mapwrap'); wrap.appendChild(svg); box.appendChild(wrap);
      box.appendChild(el('p', 'pq-desc', '지점을 누르면 그곳의 주제별 기록을 보고 바로 문제를 풀러 갈 수 있어요. 안개(?)는 문제를 풀면 걷히고, 80% 이상(3문제 이상) 맞힌 곳에는 깃발이 꽂혀요.'));
      var a = openC ? stds.filter(function (x) { return x.c === openC; })[0] : null;
      if (a) { var sp = el('div', 'pq-spot'); sp.appendChild(el('b', '', '[' + a.c + '] ' + (o.codes[a.c] || ''))); sp.appendChild(el('small', '', o.units[a.u][1]));
        sp.appendChild(row('이 성취기준 전체', a)); if (!a.s) sp.appendChild(el('p', 'pq-desc', '아직 안 가 본 곳이에요. 문제를 풀면 안개가 걷혀요.'));
        sp.appendChild(topics(a, g)); var gb = el('a', 'pq-btn', '여기 문제 풀러 가기 →'); gb.href = 'index.html#' + a.u + '/' + encodeURIComponent(a.c); sp.appendChild(gb);
        box.appendChild(sp); }
      else if (next) { var hint = el('div', 'pq-spot pq-next'); hint.appendChild(el('b', '', '★ 다음 목적지: [' + next.c + '] ' + (o.codes[next.c] || '')));
        hint.appendChild(el('small', '', next.s ? '맞힌 비율 ' + Math.round(next.a * 100) + '% · 가장 약한 곳이에요' : '아직 안 가 본 곳이에요'));
        var nb = el('a', 'pq-btn', '여기 문제 풀러 가기 →'); nb.href = 'index.html#' + next.u + '/' + encodeURIComponent(next.c); hint.appendChild(nb); box.appendChild(hint); }
    }
    var c = getCode(); if (c) { head(); box.appendChild(el('p', 'pq-load', '여는 중…')); open(c); } else gate();
  }

  function ready(base) {
    return fetch(base + 'index.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || d.v !== 2) return null; meta = d;
      if (!styled) { styled = true; var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }
      return d; });
  }
  window.PQ = { ready: ready, mount: mount, exam: exam, skill: skill };

  if (m) ready('../../practice/data/').then(function (d) {   // 시뮬레이션 화면
    if (!d || !d.sims || !d.sims[m[1]]) return;
    var box = el('section'); (document.querySelector('.wrap') || document.body).appendChild(box);
    mount(box, { base: '../../practice/data/', file: m[1] + '.bin', title: '연결된 기출문제', sub: '이 시뮬레이션과 관련된 기출문제(평가원·교육청) ' + d.sims[m[1]] + '개를 풀어 볼 수 있어요.' });
  }).catch(function () {});
})();
