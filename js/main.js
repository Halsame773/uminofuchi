/* 海淵交信室 公式サイト
   告知・海淵種・よくあるご質問は、Googleスプレッドシート「海淵交信室 サイトデータ」から読み込みます。
   シートが読めないとき（公開前、通信エラーなど）は、下の FALLBACK の内容を表示します。 */
{
  // スプレッドシートのID（URLの /d/ と /edit の間の文字列）
  const SHEET_ID = '1j4MADpHFNc7IiOP-Gl9oUH0uV1KjwqXoQY9WNy38QVk';

  // シートが読めないときに表示する内容（シートの列名と同じ名前）
  const FALLBACK = {
    news: [
      {'表示': 'TRUE', '日付': 'A.S.349/12/01', 'タイトル1行目': '海淵更新室', 'タイトル2行目': '改装完了', '画像': 'logo', 'リンク': ''},
      {'表示': 'TRUE', '日付': 'A.S.330/08/17', 'タイトル1行目': '友好海淵種', 'タイトル2行目': '新たに発見', '画像': 'news-02.jpg', 'リンク': ''},
      {'表示': 'TRUE', '日付': 'A.S.328/09/13', 'タイトル1行目': '友好海淵種', 'タイトル2行目': '新たに発見', '画像': 'news-03.jpg', 'リンク': ''}
    ],
    cast: [
      {'表示': 'TRUE', '個体番号': 'KN-001', '名前': 'エフィラ', '学名': 'Medusanthropus infantis', '状態': '回遊中', '友好度': '高', '発見海域': '夜半層', '意思疎通': '良好', '危険度': '要観察', '観測状況': '継続中', '画像': 'cast-kn001.jpg'},
      {'表示': 'TRUE', '個体番号': 'KN-002', '名前': 'ペルシエール', '学名': 'Conchianthropus habitans', '状態': '調査中', '友好度': '中', '発見海域': '調査中', '意思疎通': '調査中', '危険度': '調査中', '観測状況': '調査中', '画像': 'cast-kn002.jpg'}
    ],
    faq: [
      {'表示': 'TRUE', '質問': 'ボイチェンでも応募可能ですか？', '回答': '可能です。\n当イベントでは声とアバターのイメージを重視します。'}
    ]
  };

  // 海淵種カードに並べる項目（シートの列名）
  const CAST_STATS = ['友好度', '発見海域', '意思疎通', '危険度', '観測状況', '個体番号'];

  /* ---------- 背景動画：動きを減らす設定の人には止めて、静止画を見せる ---------- */
  const heroVideo = document.querySelector('.hero-video');
  if (heroVideo && matchMedia('(prefers-reduced-motion: reduce)').matches) heroVideo.pause();

  /* ---------- 共通の小道具 ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const shown = r => String(r['表示'] ?? '').trim().toUpperCase() === 'TRUE';
  // 画像はサイトの images フォルダにあるファイル名だけを受け付ける
  const imgSrc = name => /^[\w.-]+\.(jpe?g|png|webp|gif)$/i.test(String(name).trim()) ? 'images/' + String(name).trim() : '';
  // 画像が見つからないとき：同じ名前で拡張子だけ違うファイル（.png/.jpg/.jpeg/.webp）を順に試し、
  // それでもなければ onMissing を実行する
  function withFallback(root, onMissing) {
    root.querySelectorAll('img.photo').forEach(img => {
      const base = img.getAttribute('src').replace(/\.[a-z]+$/i, '');
      const tries = ['.png', '.jpg', '.jpeg', '.webp'].map(e => base + e).filter(u => u !== img.getAttribute('src'));
      img.addEventListener('error', function next() {
        const u = tries.shift();
        if (u) img.src = u; else { img.removeEventListener('error', next); onMissing(img); }
      });
    });
  }
  const safeLink = url => /^https?:\/\//i.test(String(url).trim()) ? String(url).trim() : '';

  // CSVを2次元配列に（ダブルクォート・改行入りのセルにも対応）
  function parseCSV(text) {
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') q = false;
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else if (c !== '\r') cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }
  function toObjects(rows) {
    const [head = [], ...body] = rows;
    const keys = head.map(h => h.trim());
    return body.map(r => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? '').trim()])));
  }
  async function loadTab(tab) {
    const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(tab)}`;
    const res = await fetch(url, {cache: 'no-store'});
    if (!res.ok) throw new Error(tab + ': ' + res.status);
    const text = await res.text();
    if (text.trimStart().startsWith('<')) throw new Error(tab + ': シートが公開されていません');
    return toObjects(parseCSV(text));
  }

  /* ---------- 告知 ---------- */
  const newsBox = document.getElementById('news-cards');
  const dotsBox = document.getElementById('news-dots');
  function renderNews(rows) {
    if (!newsBox) return;
    const items = rows.filter(shown);
    newsBox.innerHTML = items.map(n => {
      // 「logo」または画像の指定なし → 海淵交信室のロゴ画像
      const file = String(n['画像']).trim() === 'logo' || !imgSrc(n['画像']) ? 'images/news-logo.jpg' : imgSrc(n['画像']);
      const pic = `<img class="photo" src="${esc(file)}" alt="">`;
      const link = safeLink(n['リンク']);
      const tag = link ? `a href="${esc(link)}"` : 'article';
      return `<${tag} class="nc">
        <div class="pic">${pic}</div>
        <time>${esc(n['日付'])}</time>
        <h3>${esc(n['タイトル1行目'])}${n['タイトル2行目'] ? '<br>' + esc(n['タイトル2行目']) : ''}</h3>
      </${link ? 'a' : 'article'}>`;
    }).join('');
    // 画像が見つからないときは、海淵交信室のロゴ画像に切り替える
    withFallback(newsBox, img => { img.src = 'images/news-logo.jpg'; });
    dotsBox.innerHTML = items.map((n, i) =>
      `<button type="button" aria-label="${i + 1}件目の告知" aria-current="false"></button>`).join('');
    [...dotsBox.children].forEach((b, i) => b.addEventListener('click', () => showNews(i)));
    markNews();
  }
  function showNews(i) {
    const cards = [...newsBox.children];
    if (!cards.length) return;
    i = Math.max(0, Math.min(cards.length - 1, i));
    newsBox.scrollTo({left: cards[i].offsetLeft - (newsBox.clientWidth - cards[i].offsetWidth) / 2, behavior: 'smooth'});
  }
  function markNews() {
    const cards = [...newsBox.children], dots = [...dotsBox.children];
    const box = newsBox.getBoundingClientRect(), mid = box.left + box.width / 2;
    let best = 0, d = Infinity;
    cards.forEach((c, i) => { const r = c.getBoundingClientRect(), k = Math.abs(r.left + r.width / 2 - mid); if (k < d) { d = k; best = i; } });
    dots.forEach((b, i) => b.setAttribute('aria-current', String(i === best)));
  }
  if (newsBox) newsBox.addEventListener('scroll', () => requestAnimationFrame(markNews), {passive: true});
  window.addEventListener('resize', markNews);
  if (newsBox) newsBox.addEventListener('keydown', e => {
    const cur = [...dotsBox.children].findIndex(b => b.getAttribute('aria-current') === 'true');
    if (e.key === 'ArrowRight') { e.preventDefault(); showNews(cur + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); showNews(cur - 1); }
  });

  /* ---------- 海淵種 ---------- */
  const castBox = document.getElementById('cast-cards');
  function renderCast(rows) {
    if (!castBox) return;
    castBox.innerHTML = rows.filter(shown).map(c => {
      const src = imgSrc(c['画像']);
      return `<article class="cast">
        ${src ? `<img class="photo" src="${esc(src)}" alt="${esc(c['名前'])}">` : ''}
        ${c['状態'] ? `<p class="status"><span>${esc(c['状態'])}</span></p>` : ''}
        <dl>${CAST_STATS.map(k => `<dt>${esc(k)}：</dt><dd>${esc(c[k] || '—')}</dd>`).join('')}</dl>
        <h3>${esc(c['名前'])}</h3>
        <p class="sci" lang="la">${esc(c['学名'])}</p>
      </article>`;
    }).join('');
    // 画像が見つからないときは、写真の枠ごと隠す
    withFallback(castBox, img => img.remove());
  }

  /* ---------- よくあるご質問 ---------- */
  const faqBox = document.getElementById('faq');
  function renderFaq(rows) {
    if (!faqBox) return;
    const items = rows.filter(r => shown(r) && r['質問']);
    faqBox.innerHTML = items.length
      ? items.map(f => `<div class="item"><p class="q">Q.${esc(f['質問'])}</p>${f['回答'] ? `<p class="a">A.${esc(f['回答'])}</p>` : ''}</div>`).join('')
      : '<p class="empty">ただいま準備中です。</p>';
  }

  /* ---------- 表示 ---------- */
  renderNews(FALLBACK.news);
  renderCast(FALLBACK.cast);
  renderFaq(FALLBACK.faq);

  // このページにある欄のシートだけ読み込む
  const tabs = [['news', renderNews, newsBox], ['cast', renderCast, castBox], ['faq', renderFaq, faqBox]].filter(t => t[2]);
  tabs.forEach(([tab, render]) => {
    loadTab(tab).then(render).catch(err => console.warn('シートを読めなかったので、内蔵データで表示しています', err.message));
  });
}
