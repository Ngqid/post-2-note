const current = document.getElementById('current');
const info = document.getElementById('info');
const status = document.getElementById('status');
const line = text => { const li = document.createElement('li'); li.textContent = text; info.append(li); };
const show = async () => {
  info.replaceChildren();
  const dir = await loadDir();
  current.textContent = dir ? dir.name : '尚未設定';
  if (!dir) return;
  if (await dir.queryPermission({ mode: 'read' }) !== 'granted') return line('（權限已過期，下次儲存時會再確認；內容無法顯示）');
  let notes = 0, others = 0;
  const recent = [];
  for await (const [name, handle] of dir.entries()) {
    if (handle.kind === 'file' && name.endsWith('.md')) { notes++; recent.push({ name, t: (await handle.getFile()).lastModified }); }
    else if (handle.kind === 'file' && !name.startsWith('.')) others++;
  }
  let attachments = '沒有「附件」資料夾（第一次儲存時會建立）';
  try { let n = 0; for await (const _ of (await dir.getDirectoryHandle('附件')).keys()) n++; attachments = `「附件」資料夾內有 ${n} 個檔案`; } catch {}
  line(`筆記 ${notes} 篇；${attachments}`);
  recent.sort((a, b) => b.t - a.t);
  if (recent[0]) line(`最近修改的筆記：${recent[0].name}（${new Date(recent[0].t).toLocaleString()}）`);
};
document.getElementById('pick').onclick = async () => {
  try {
    const dir = await showDirectoryPicker({ mode: 'readwrite' });
    await saveDir(dir);
    await show();
    status.textContent = `已改成「${dir.name}」`;
  } catch (e) { status.textContent = e.name === 'AbortError' ? '' : `沒有設定成功（${e.name}）`; }
};
show();
