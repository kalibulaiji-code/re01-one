// 留言区脚本：负责处理留言提交、展示和本地保存
const form = document.getElementById("message-form");
const nameInput = document.getElementById("message-name");
const contentInput = document.getElementById("message-content");
const messageList = document.getElementById("message-list");
const clearButton = document.getElementById("clear-messages");
const formTip = document.getElementById("form-tip");
const storageKey = "my_web_messages";

// 读取本地保存的留言，如果没有则返回空数组
function getMessages() {
  const saved = localStorage.getItem(storageKey);
  return saved ? JSON.parse(saved) : [];
}

// 把留言数组保存到浏览器本地存储中
function saveMessages(messages) {
  localStorage.setItem(storageKey, JSON.stringify(messages));
}

// 将时间格式化成更适合展示的中文时间
function formatTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// 根据本地数据重新渲染留言列表
function renderMessages() {
  const messages = getMessages();

  if (messages.length === 0) {
    messageList.innerHTML = '<p class="empty-message">还没有留言，来写下第一句话吧。</p>';
    return;
  }

  messageList.innerHTML = messages
    .slice()
    .reverse()
    .map(
      (message) => `
        <article class="message-list-item">
          <h4 class="message-list-name">${escapeHtml(message.name)}</h4>
          <p class="message-list-content">${escapeHtml(message.content)}</p>
          <p class="message-list-time">${formatTime(message.createdAt)}</p>
        </article>
      `
    )
    .join("");
}

// 对用户输入做最基本的转义，避免把标签当成 HTML 插入页面
function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// 提交表单时保存留言并刷新列表
form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const content = contentInput.value.trim();

  if (!name || !content) {
    formTip.textContent = "请先填写昵称和留言内容。";
    return;
  }

  const messages = getMessages();
  messages.push({
    name,
    content,
    createdAt: new Date().toISOString(),
  });

  saveMessages(messages);
  renderMessages();
  form.reset();
  formTip.textContent = "留言发送成功，已经保存在当前浏览器中。";
});

// 清空按钮：删除当前浏览器里保存的全部留言
clearButton.addEventListener("click", () => {
  localStorage.removeItem(storageKey);
  renderMessages();
  formTip.textContent = "本地留言已经清空。";
});

// 页面加载后先把已有留言渲染出来
renderMessages();
