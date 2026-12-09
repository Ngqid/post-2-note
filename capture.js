// 在 Threads 頁面裡執行：重新抓一次貼文網頁，讀其中的結構化資料
async function captureThread(url = location.href) {
  const code = (new URL(url, location.href).pathname.match(/^\/@[^/]+\/post\/([^/?]+)/) || [])[1];
  if (!code) return { error: '請先點進一篇 Threads 貼文再按' };
  const html = await (await fetch(url, { headers: { Accept: 'text/html' } })).text();
  const found = new Map();
  const walk = o => {
    if (!o || typeof o !== 'object') return;
    if (o.code && o.user && 'image_versions2' in o && !found.has(o.code)) found.set(o.code, o);
    Object.values(o).forEach(walk);
  };
  new DOMParser().parseFromString(html, 'text/html').querySelectorAll('script[type="application/json"]').forEach(s => {
    if (s.textContent.includes('image_versions2')) walk(JSON.parse(s.textContent));
  });
  const main = found.get(code);
  if (!main) return { error: '讀不到貼文資料，未儲存' };
  const thread = p => p.text_post_app_info?.self_thread_info;
  const id = thread(main)?.id;
  const posts = !id ? [main] : [...found.values()]
    .filter(p => p.user.username === main.user.username && thread(p)?.id === id)
    .sort((a, b) => thread(a).post_position_in_self_thread - thread(b).post_position_in_self_thread);
  const real = link => { const u = new URL(link); return u.hostname.startsWith('l.threads') ? u.searchParams.get('u') || link : link; };
  const warnings = [];
  const length = thread(main)?.self_thread_length;
  if (length > posts.length) warnings.push(`續文共 ${length} 篇，只讀到 ${posts.length} 篇`);
  return {
    code, user: main.user.username, warnings,
    posts: posts.map(p => {
      const info = p.text_post_app_info || {};
      const fragments = info.text_fragments?.fragments;
      let text = fragments?.length
        ? fragments.map(f => f.link_fragment?.uri ? real(f.link_fragment.uri) : f.plaintext || '').join('')
        : p.caption?.text || '';
      const preview = info.link_preview_attachment?.url;
      if (preview && !text.includes(real(preview))) text += `\n\n${real(preview)}`;
      const media = [];
      for (const m of p.carousel_media?.length ? p.carousel_media : [p]) {
        const video = m.video_versions?.[0]?.url;
        const image = m.image_versions2?.candidates?.[0]?.url;
        if (video) media.push({ url: video, ext: 'mp4' });
        else if (image) media.push({ url: image, ext: 'jpg' });
      }
      if (p.audio) warnings.push('語音內容未下載');
      if (p.giphy_media_info) warnings.push('GIF 未下載');
      if (info.linked_inline_media) warnings.push('內嵌引用的媒體未下載');
      if (info.share_info?.quoted_post) warnings.push('引用的貼文未儲存');
      return { text: text.trim(), media };
    })
  };
}
