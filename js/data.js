/* 海淵交信室 公式サイト：各ページで共通に使う、スプレッドシートの読み込みと小道具
   告知・海淵種・よくあるご質問は、Googleスプレッドシート「海淵交信室 サイトデータ」から読み込みます。
   シートが読めないとき（公開前、通信エラーなど）は、下の FALLBACK の内容を表示します。 */
{
  // スプレッドシートのID（URLの /d/ と /edit の間の文字列）
  const SHEET_ID = '1j4MADpHFNc7IiOP-Gl9oUH0uV1KjwqXoQY9WNy38QVk';

  // シートが読めないときに表示する内容（シートの列名と同じ名前）
  const FALLBACK = {
    news: [
      {'表示': 'TRUE', '日付': 'A.S.349/12/01', 'タイトル1行目': '海淵交信室', 'タイトル2行目': '改装完了', '画像': '000-NewsImage.png', 'リンク': '',
       '一覧の文': '349年6月から行われていた海淵交信室の改装工事が完了しました。', '記事タイトル': '海淵交信室の改装工事が完了しました',
       '記事本文': 'この度、海淵交信室の改装工事が完了し、新設備がオープンしました。\n本施設は、危険を伴うことなく電子空間を通じて、安全に海淵種と交流できる、新しい形の体験型施設です。\n現在は関係者のみ入場可能ですが、A.S.350年2月には一般公開予定です。',
       '写真1': '01-海淵種紹介.jpg', '説明1': '【海淵種紹介】\n様々な海域に生息する「海淵種」の生態や特徴を\n展示パネルやスタッフの説明を通じて\n詳しく知ることができます。',
       '写真2': '01-交流スペース.jpg', '説明2': '【交流席】\nVR技術を駆使し、臨場感あふれる電子空間で\n安全に滞在・交流ができるスペースです。\n夜半層に生きる無数の魚たちや、\nここへ訪れる海淵種との交流をお楽しみください。',
       '写真3': '01-エントランス.jpg', '説明3': '【エントランス】\n一般公開の際に、皆様が最初に訪れるエリアです。\nスタッフの案内まで、ホログラムの魚が泳ぐ\n美しいドーム空間でお待ちください。'},
      {'表示': 'TRUE', '日付': 'A.S.330/08/17', 'タイトル1行目': '友好海淵種', 'タイトル2行目': '新たに発見', '画像': '002-NewsImage.png', 'リンク': '',
       '一覧の文': '新たな友好海淵種(ペルシエール)が発見されました。', '記事タイトル': '新たな友好海淵種（ペルシエール）が発見されました',
       '記事本文': 'このたび、深淵層において新たな海淵種が確認されました。\n\n本個体は「ペルシエール」と命名され、現在、海淵交信室にて観測および調査が進められています。\n\n深淵層に生息する海淵種の中で、友好的な個体が確認されたのは今回が初めてとなります。今後の観測を通じて、本個体の特徴や生態について、さらなる情報の収集と分析を進めてまいります。\n\n海淵交信室では、引き続き海淵種の発見と生態の解明に向けた調査を行ってまいります。\n\n今後の観測報告にもご注目ください。',
       '写真1': '002-Main.jpg', '写真2': '002-Photo.png',
       'レイアウト': '発見', '海淵種の名前': 'ペルシエール', '個体番号': 'KN-002'},
      {'表示': 'TRUE', '日付': 'A.S.328/09/13', 'タイトル1行目': '友好海淵種', 'タイトル2行目': '新たに発見', '画像': '001-NewsImage.png', 'リンク': '',
       '一覧の文': '新たな友好海淵種(エフィラ)が発見されました。', '記事タイトル': '新たな友好海淵種（エフィラ）が発見されました',
       '写真1': '001-Main.jpg', '写真2': '001-Photo.png',
       'レイアウト': '発見', '海淵種の名前': 'エフィラ', '個体番号': 'KN-001'}
    ],
    cast: [
      {'表示': 'TRUE', '個体番号': 'KN-001', '名前': 'エフィラ', '学名': 'Medusanthropus infantis', '状態': '回遊中', '友好度': '高', '発見海域': '夜半層', '意思疎通': '良好', '危険度': '要観察', '観測状況': '継続中', '画像': '001-Image.jpg', '生態': 'クラゲに類似した形態的特徴を有する海淵種。\n海淵種に関する知見が乏しかった時期において、初めて人語を発する様子が確認された個体である。\n初回の発話は、業務中の観測員による発言を学習・模倣したものと推測される。', '目撃情報': '主な目撃地点は、海淵交信室が位置する夜半層である。\n人間に対して非常に友好的な反応を示し、深層からの残留物を贈与する行動が確認されている。\n一方で、人間の身体的特性に対する理解は十分ではない。自身と同様に水中を自由に遊泳できるものと認識している節があり、しばしば人間を深層へ誘導しようとする行動が見られる。', '回遊海域': '夜半層,宵闇層', '写真': '001-Main.jpg', '撮影': '海淵交信室員', 'ギャラリー': '001-Gallery1.png,001-Gallery2.png'},
      {'表示': 'TRUE', '個体番号': 'KN-002', '名前': 'ペルシエール', '学名': 'Conchianthropus habitans', '状態': '回遊中', '友好度': '中', '発見海域': '深淵層', '意思疎通': '可能', '危険度': '低', '観測状況': '継続中', '画像': '002-Image.jpg', '生態': '貝殻を住処とする小型の海淵種。\n自身の身体が収まる大きさの貝殻を好み、その周辺を生活圏とする。\n貝殻の近くでは活発で、他の生物にも積極的に接近する。\n住処を離れると、途端に臆病になる様子が観測されている。', '目撃情報': '我々が調査可能な最深域である深淵層にて初めて発見された。\n発見後は、夜半層から深淵層にかけての広い範囲で度々目撃されるようになった。\n複数回にわたり対話を試みた結果、人間に対して興味を示す様子が確認された。\nその後、海淵交信室を訪れるようになり、現在では交信室周辺においても継続的にその姿が確認されている。', '回遊海域': '夜半層,宵闇層,暗黒層,深淵層', '写真': '002-Main.jpg', '撮影': '海底遺物調査隊', 'ギャラリー': '002-Gallery1.png,002-Gallery2.png'},
      {'表示': 'TRUE', '個体番号': 'KN-005', '名前': 'ルカ', '学名': 'Coelacanthropus explorator', '状態': '回遊中', '友好度': '高', '発見海域': '深淵層', '意思疎通': '良好', '危険度': '低', '観測状況': '継続中', '画像': '005-Image.jpg', '生態': 'シーラカンスに類似した形態的特徴を有する海淵種。\n\n好奇心旺盛かつ自由奔放な性質を持ち、未知の事象や環境に対して強い関心を示す。特に、かつて人間が生活していた水没都市の探索を好み、残された建造物や周辺環境を積極的に調査する様子が見られる。\n退屈な状況を嫌い、興味を失った対象への関心は長続きしない。また、強い光を苦手とする様子が確認されている。', '目撃情報': '暗黒層にて初めてその姿が確認された個体。\n\nかつて人間が生活していた建造物が残る海域を中心に目撃されており、水没した街の内部や周辺を探索する姿が度々確認されている。特定の場所に留まることは少なく、興味を引かれた対象を追って広範囲を移動する傾向がある。', '回遊海域': '暗黒層,深淵層', '写真': '005-Main.jpg', '撮影': '海底遺物調査隊', 'ギャラリー': '005-Gallery1.png,005-Gallery2.png'}
    ],
    faq: [
      {'表示': 'TRUE', '質問': 'ボイチェンでも応募可能ですか？', '回答': '可能です。\n当イベントでは声とアバターのイメージを重視します。'}
    ]
  };

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const shown = r => String(r['表示'] ?? '').trim().toUpperCase() === 'TRUE';
  // 画像はサイトの images フォルダにあるファイル名だけを受け付ける
  // （日本語のファイル名も使えます。フォルダの区切りや記号の入った名前は受け付けません）
  const imgSrc = name => {
    const n = String(name ?? '').trim();
    return /^[\p{L}\p{N}_.\-ー]+\.(jpe?g|png|webp|gif)$/iu.test(n) && !n.startsWith('.') ? 'images/' + encodeURIComponent(n) : '';
  };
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
  // 告知の日付「A.S.349/12/01」→「A.S.349　12月1日」（形が違うときはそのまま）
  const fmtDate = d => {
    const m = String(d ?? '').trim().match(/^(.*?)(\d+)\/(\d+)\/(\d+)$/);
    return m ? `${m[1]}${m[2]}　${+m[3]}月${+m[4]}日` : String(d ?? '').trim();
  };
  // 告知の記事ページのURL（日付で記事を見分けます）
  const newsUrl = n => 'news.html?id=' + encodeURIComponent(String(n['日付'] ?? '').trim());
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

  window.KAIEN = {SHEET_ID, FALLBACK, esc, shown, imgSrc, withFallback, safeLink, fmtDate, newsUrl, parseCSV, toObjects, loadTab};
}
