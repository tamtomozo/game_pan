// 開発こぼれ話の 吹き出し：本文を 1行に たたみ、「続きを読む」で 全文を だす
// （JS が うごかない ときは、さいしょから 全文が みえる）
(function () {
  var en = document.documentElement.lang === 'en';
  var LABEL = en ? { more: 'Read more', less: 'Show less' } : { more: '続きを読む', less: '閉じる' };
  var bubbles = [].slice.call(document.querySelectorAll('.bubble'));

  bubbles.forEach(function (bb) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'more';
    btn.textContent = LABEL.more;
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', function () {
      var open = bb.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? LABEL.less : LABEL.more;
    });
    bb.appendChild(btn);
    bb.classList.add('fold');
  });

  // 1行に おさまる 吹き出し（ひろい がめんなど）には「続きを読む」を ださない
  function fit() {
    bubbles.forEach(function (bb) {
      if (bb.classList.contains('open')) return;
      var tx = bb.querySelector('.tx');
      bb.querySelector('.more').hidden = tx.scrollHeight <= tx.clientHeight + 1;
    });
  }
  var timer = 0;
  window.addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(fit, 150); });
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
