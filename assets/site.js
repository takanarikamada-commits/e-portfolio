// 目次: 狭い画面では閉じておく
const toc = document.querySelector('.toc details');
const narrow = matchMedia('(max-width: 56rem)');
const fit = () => { toc.open = !narrow.matches; };
fit();
narrow.addEventListener('change', fit);

// 目次: 読んでいる場所を強調する
const links = [...document.querySelectorAll('.toc a')];
const spots = links.map(a => document.getElementById(a.hash.slice(1)));
let waiting = false;
const mark = () => {
  waiting = false;
  let now = -1;
  spots.forEach((el, i) => { if (el.getClientRects().length && el.getBoundingClientRect().top < 140) now = i; });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4 && scrollY > 0) now = links.length - 1;
  links.forEach((a, i) => a.classList.toggle('on', i === now));
};
addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(mark); } }, { passive: true });
mark();

// 検索: 入力した言葉をすべて含む項目だけを表示する（全角・半角、大文字・小文字は区別しない）
const box = document.querySelector('.search');
if (box) {
  box.hidden = false;
  const norm = s => s.normalize('NFKC').toLowerCase();
  const items = [...document.querySelectorAll('[data-s]')].map(el => [el, norm(el.textContent)]);
  const groups = [...document.querySelectorAll('.chapter, .year, .part')];
  const hit = document.getElementById('hit');
  document.getElementById('q').addEventListener('input', e => {
    const words = norm(e.target.value).split(/\s+/).filter(Boolean);
    let n = 0;
    for (const [el, text] of items) {
      const ok = words.every(w => text.includes(w));
      el.hidden = !ok;
      if (ok) n++;
    }
    for (const g of groups) g.hidden = words.length > 0 && !g.querySelector('[data-s]:not([hidden])');
    for (const h of document.querySelectorAll('.chapter h4')) {
      h.hidden = words.length > 0 && !h.nextElementSibling.querySelector('[data-s]:not([hidden])');
    }
    hit.textContent = !words.length ? '' : n ? `${n}件見つかりました` : '見つかりませんでした。別の言葉で試してください。';
    mark();
  });
}
