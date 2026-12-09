const status = document.getElementById('status');
const button = document.getElementById('go');
const steps = document.getElementById('steps');
const say = text => { status.textContent = text; };
const ICON = { run: '⏳', ok: '✓', fail: '✗', skip: '–' };
// 每一項各佔一行，狀態會原地更新
const report = (id, text, state) => {
  let li = document.getElementById(`s-${id}`);
  if (!li) { li = document.createElement('li'); li.id = `s-${id}`; steps.append(li); }
  li.textContent = `${ICON[state]} ${text}`;
  li.style.color = state === 'fail' ? '#c0392b' : state === 'ok' ? '#1d7a3c' : '';
  window.resizeTo(window.outerWidth, Math.min(560, 150 + steps.children.length * 24));
};
const ask = label => new Promise(resolve => { button.textContent = label; button.hidden = false; button.focus(); button.onclick = () => { button.hidden = true; resolve(); }; });

(async () => {
  const { data } = await chrome.storage.session.get('data');
  if (!data || data.error) return say(data?.error || '沒有資料');
  report('read', `讀取貼文：@${data.user}`, 'ok');
  let dir = await loadDir();
  while (!dir) {
    say('第一次使用：請選擇存放貼文的資料夾（例如 Obsidian 筆記庫裡的資料夾）');
    await ask('選擇資料夾');
    try { dir = await showDirectoryPicker({ mode: 'readwrite' }); await saveDir(dir); }
    catch (e) { say(`沒有選到資料夾（${e.name}）`); }
  }
  report('dir', `儲存資料夾：${dir.name}`, 'ok');
  while (await dir.queryPermission({ mode: 'readwrite' }) !== 'granted') {
    say(`請按「儲存」並允許寫入「${dir.name}」`);
    await ask('儲存');
    await dir.requestPermission({ mode: 'readwrite' });
  }
  report('perm', '已取得寫入權限', 'ok');
  say('儲存中…');
  const result = await writeThread(dir, data, report);
  if (result.exists) { say('這篇已經存過了'); return setTimeout(() => window.close(), 2500); }
  for (const w of [...new Set(data.warnings)]) report(`w-${w}`, `${w}（筆記裡已註明）`, 'fail');
  if (result.problems.length) return say('已儲存，但有缺漏（請手動關閉視窗）');
  say(`✓ 全部完成（媒體 ${result.saved}/${result.total}），即將關閉`);
  setTimeout(() => window.close(), 2000);
})().catch(e => { say(`儲存失敗：${e.message}`); report('err', e.message, 'fail'); });
