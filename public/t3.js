/*! THRE3RIC SDK v1 · 트릭 코인 · 리워드 · 내 정보
 *  THRE3RIC의 모든 작품이 같은 지갑(트릭 코인)과 같은 리워드를 쓰게 해 줘요.
 *
 *  넣는 법 (작품 HTML 안에 한 줄):
 *    <script src="https://eric1013-pro.github.io/thre3ric-space-/t3.js"></script>
 *
 *  쓰는 법:
 *    T3.work = 'E3에 올린 작품 ID'           // E3 밖(따로 연 페이지)에서 결제할 때만 필요해요
 *    const me  = await T3.me()               // { nick, tier, inE3 }   (E3 밖이면 null)
 *    const bal = await T3.balance()          // { tc, rw }              (E3 밖이면 null)
 *    const r   = await T3.pay(5, '부스터 x3') // { ok, bal }  확인 창에서 크루가 밀어서 결제해요
 *    const g   = await T3.reward(10, '3분 기록 달성') // { ok, got, pts }  하루 한도 안에서만 쌓여요
 *
 *  - E3 STORE 안에서 실행되면: 실행기가 확인 창을 띄우고 결과를 돌려줘요 (postMessage).
 *  - 따로 연 페이지(github.io 등)에서는: 결제만 E3 결제 창(작은 새 창)으로 열어요. 리워드는 E3 안에서만 쌓여요.
 *  - 미리 실행 · 테스트 버전에서는 결제와 적립이 막혀 있어요 ({ ok:false, why:'preview' }).
 */
(function () {
  'use strict'
  if (window.T3 && window.T3.v) return
  // E3 주소: 이 파일을 부른 주소에서 알아내요 (thre3ric-space- · thre3ric-store 어디서 불러도 그 E3로)
  var E3 = (function () { try { var s = document.currentScript && document.currentScript.src; if (s) return s.replace(/t3\.js(\?.*)?$/, '') } catch (e) {} return 'https://eric1013-pro.github.io/thre3ric-space-/' })()
  var inE3 = window.parent !== window
  var wait = {}, seq = 0
  function id() { return 't3' + Date.now().toString(36) + (++seq) }
  function post(m) { try { (inE3 ? window.parent : null).postMessage(m, '*') } catch (e) {} }
  function ask(m, key, fallback, ms) {
    return new Promise(function (res) {
      var k = key || id(); wait[k] = res; post(m(k))
      setTimeout(function () { if (wait[k]) { delete wait[k]; res(fallback) } }, ms || 8000)
    })
  }
  function done(k, v) { var f = wait[k]; if (f) { delete wait[k]; f(v) } }
  window.addEventListener('message', function (e) {
    var d = e.data; if (!d || typeof d !== 'object') return
    if (d.t3payDone) done(d.t3payDone, { ok: !!d.ok, bal: d.bal, why: d.why || '' })
    if (d.t3balIs) done(d.t3balIs, { tc: d.bal, rw: d.rw })
    if (d.t3meIs) done(d.t3meIs, { nick: d.nick, tier: d.tier, inE3: true })
    if (d.t3rewardDone) done(d.t3rewardDone, { ok: !!d.ok, got: d.got || 0, pts: d.pts, why: d.why || '' })
  })
  var T3 = {
    v: 1,
    inE3: inE3,
    work: '',
    me: function () { return inE3 ? ask(function (k) { return { t3me: k } }, null, null, 3000) : Promise.resolve(null) },
    balance: function () { return inE3 ? ask(function (k) { return { t3bal: k } }, null, null, 3000) : Promise.resolve(null) },
    pay: function (n, item) {
      n = Math.round(+n || 0); item = String(item || 'item').slice(0, 40)
      if (n <= 0) return Promise.resolve({ ok: false, why: 'amount' })
      if (inE3) return ask(function (k) { return { t3pay: { id: k, n: n, item: item } } }, null, { ok: false, why: 'timeout' }, 120000)
      // E3 밖: 결제 창을 열고, 그 창이 결과를 보내 줘요
      if (!T3.work) return Promise.resolve({ ok: false, why: 'no-work' })
      var k = id()
      var u = E3 + '#/t3pay?w=' + encodeURIComponent(T3.work) + '&n=' + n + '&item=' + encodeURIComponent(item) + '&id=' + k + '&o=' + encodeURIComponent(location.origin)
      var win = window.open(u, 't3pay', 'width=420,height=720')
      if (!win) return Promise.resolve({ ok: false, why: 'popup' })
      return new Promise(function (res) {
        wait[k] = res
        var t = setInterval(function () { if (win.closed) { clearInterval(t); setTimeout(function () { done(k, { ok: false, why: 'closed' }) }, 400) } }, 500)
      })
    },
    reward: function (n, why) {
      n = Math.round(+n || 0)
      if (!inE3 || n <= 0) return Promise.resolve({ ok: false, got: 0, why: inE3 ? 'amount' : 'outside' })
      return ask(function (k) { return { t3reward: { id: k, n: n, why: String(why || '').slice(0, 30) } } }, null, { ok: false, got: 0, why: 'timeout' }, 6000)
    },
  }
  window.T3 = T3
})()
