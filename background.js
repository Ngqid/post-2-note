importScripts('capture.js');

async function openSaveWindow(data) {
  await chrome.storage.session.set({ data });
  chrome.windows.create({ url: 'save.html', type: 'popup', width: 520, height: 260 });
}

// 按工具列圖示：存目前這篇貼文
chrome.action.onClicked.addListener(async tab => {
  let data = { error: '請在 Threads 貼文頁面按這個按鈕' };
  if (/^https:\/\/www\.threads\.(com|net)\//.test(tab.url || '')) {
    try { data = (await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: captureThread, args: [tab.url] }))[0].result; }
    catch (e) { data = { error: `讀取失敗：${e.message}` }; }
  }
  await openSaveWindow(data);
});

// 在分享選單按「Post 2 Note」：內容由頁面讀好再傳來
chrome.runtime.onMessage.addListener(message => {
  if (message?.type === 'open-save') openSaveWindow(message.data);
});
