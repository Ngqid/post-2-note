// 在 Threads 的「分享」選單裡加一個「Post 2 Note」
let lastPostUrl = null;

// 記住最後按的是哪一則貼文的分享鍵
document.addEventListener('click', event => {
  const share = event.target.closest('[role=button]');
  const title = share?.querySelector('svg title')?.textContent.trim();
  if (title !== '分享' && title !== 'Share') return;
  // 從分享鍵往外找，第一個含有貼文連結的層，就是這則貼文
  let node = share, link = null;
  for (let i = 0; node && i < 25 && !link; i++, node = node.parentElement) link = node.querySelector('a[href*="/post/"]');
  lastPostUrl = link ? new URL(link.getAttribute('href'), location.href).href : (/\/post\//.test(location.pathname) ? location.href : null);
}, true);

const ICON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v10M7.5 9 12 13.5 16.5 9"/><path d="M5 15v3.5a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5V15"/></svg>';

function addTile(dialog) {
  if (dialog.dataset.threadsFlow) return;
  const tile = [...dialog.querySelectorAll('[role=button]')].find(b => /^(複製連結|Copy link)$/.test(b.innerText.trim()));
  const row = tile?.parentElement?.parentElement;
  if (!row) return;
  dialog.dataset.threadsFlow = '1';
  const wrapper = tile.parentElement.cloneNode(true);
  const button = wrapper.querySelector('[role=button]');
  button.querySelector('svg').outerHTML = ICON;
  const label = [...button.querySelectorAll('span')].find(s => !s.children.length);
  label.textContent = 'Post 2 Note';
  button.addEventListener('click', async event => {
    event.preventDefault();
    event.stopPropagation();
    label.textContent = '讀取中…';
    const data = await captureThread(lastPostUrl || location.href).catch(e => ({ error: `讀取失敗：${e.message}` }));
    chrome.runtime.sendMessage({ type: 'open-save', data });
    [...dialog.querySelectorAll('[role=button]')].find(b => /^(取消|Cancel)$/.test(b.innerText.trim()))?.click();
  }, true);
  row.append(wrapper);
}

new MutationObserver(() => document.querySelectorAll('[role=dialog]').forEach(addTile)).observe(document.body, { childList: true, subtree: true });
