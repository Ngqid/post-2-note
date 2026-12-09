// 組出筆記內容；results[i] 是第 i 個媒體的檔名，下載失敗為 null
function buildNote(data, results) {
  const { code, user, posts } = data;
  const first = posts[0].text.split('\n')[0] || user;
  const title = first.replace(/[\\/:*?"<>|#^\[\]]/g, ' ').slice(0, 40).trim() || user;
  let n = 0;
  const failed = [];
  const segments = posts.map(post => {
    const embeds = post.media.map(m => {
      const file = results[n++];
      if (file) return `![[附件/${file}]]`;
      failed.push(`第 ${n} 個${m.ext === 'mp4' ? '影片' : '圖片'}下載失敗`);
      return `> 第 ${n} 個媒體下載失敗，請看原文連結。`;
    });
    return [post.text, ...embeds].filter(Boolean).join('\n\n');
  });
  const url = `https://www.threads.com/@${user}/post/${code}`;
  const tags = [...new Set((posts.map(p => p.text).join(' ').match(/(?<=^|\s)#[\p{L}\p{N}_]+/gu) || []).map(t => t.slice(1)))];
  const warnings = [...new Set(data.warnings)];
  const q = JSON.stringify;
  const note = ['---', `title: ${q(title)}`, `author: ${q(user)}`, `username: ${q(user)}`, `saved_at: ${q(new Date().toISOString())}`,
    `source_url: ${q(url)}`, `post_id: ${q(code)}`, `tags: ${q(tags)}`, '---', '', '<!-- threads-flow:original -->',
    segments.join('\n\n<!-- threads-flow:continuation -->\n'),
    ...(warnings.length ? ['', ...warnings.map(w => `> ${w}`)] : []), '', `原文連結: ${url}`, ''].join('\n');
  return { title, note, problems: [...failed, ...warnings] };
}

// 先寫媒體、最後寫筆記；下載失敗一律記在筆記裡。report(id, 文字, 狀態) 回報每一項進度
async function writeThread(dir, data, report) {
  report('check', '檢查這篇是否已存過', 'run');
  for await (const name of dir.keys()) {
    if (name.endsWith('.md') && name.includes(data.code)) { report('check', `這篇已存過：${name}`, 'skip'); return { exists: name }; }
  }
  report('check', '這篇還沒存過', 'ok');
  const attachments = await dir.getDirectoryHandle('附件', { create: true });
  const results = [];
  const items = data.posts.flatMap((p, i) => p.media.map((m, k) => ({ ...m, post: i + 1, k: k + 1, of: p.media.length })));
  report('text', `讀到 ${data.posts.length} 則貼文（含續文）、${items.length} 個媒體（${data.posts.map((p, i) => `第 ${i + 1} 則 ${p.media.length} 個`).join('、')}）`, 'ok');
  for (const m of items) {
    const n = results.length + 1;
    const label = `媒體 ${n}/${items.length}（${m.ext === 'mp4' ? '影片' : '圖片'}；第 ${m.post} 則貼文的第 ${m.k}/${m.of} 個）`;
    const file = `threads-${data.code}-${n}.${m.ext}`;
    report(`m${n}`, `${label} 下載中…`, 'run');
    try {
      const res = await fetch(m.url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      if (!blob.size) throw new Error('檔案是空的');
      const out = await (await attachments.getFileHandle(file, { create: true })).createWritable();
      await out.write(blob);
      await out.close();
      results.push(file);
      report(`m${n}`, `${label} 已存 ${(blob.size / 1048576).toFixed(1)} MB → 附件/${file}`, 'ok');
    } catch (e) {
      results.push(null);
      report(`m${n}`, `${label} 失敗：${e.message}`, 'fail');
    }
  }
  const { title, note, problems } = buildNote(data, results);
  report('note', '寫入筆記…', 'run');
  const noteName = `${title} - ${data.code}.md`;
  const out = await (await dir.getFileHandle(noteName, { create: true })).createWritable();
  await out.write(note);
  await out.close();
  report('note', `筆記已存：${noteName}`, 'ok');
  return { saved: results.filter(Boolean).length, total: items.length, problems };
}
if (typeof module !== 'undefined') module.exports = { buildNote, writeThread };
