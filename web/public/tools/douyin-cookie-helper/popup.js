const DOMAINS = [".douyin.com", ".snssdk.com", ".amemv.com"];

function setStatus(text, type) {
  const node = document.getElementById("status");
  node.textContent = text;
  node.className = type || "";
}

function mergeCookies(cookies) {
  const jar = new Map();
  for (const cookie of cookies) {
    jar.set(cookie.name, cookie.value);
  }
  return [...jar.entries()].map(([name, value]) => `${name}=${value}`).join("; ");
}

function isLoggedIn(cookieString) {
  return (
    cookieString.includes("sessionid=") ||
    cookieString.includes("sessionid_ss=")
  );
}

async function collectCookies() {
  const all = [];
  for (const domain of DOMAINS) {
    const items = await chrome.cookies.getAll({ domain });
    all.push(...items);
  }
  return mergeCookies(all);
}

async function handleCopy() {
  const button = document.getElementById("copyBtn");
  button.disabled = true;
  setStatus("正在读取 Cookie...", "");

  try {
    const cookieString = await collectCookies();
    if (!cookieString) {
      setStatus("未找到 Cookie。请先打开 douyin.com 并登录。", "err");
      return;
    }
    if (!isLoggedIn(cookieString)) {
      setStatus("Cookie 里没有登录信息。请确认已在 douyin.com 登录。", "err");
      return;
    }

    await navigator.clipboard.writeText(cookieString);
    setStatus("✓ 已复制！请回到 KidWatch 家长后台，点「从剪贴板粘贴」并绑定。", "ok");
  } catch (error) {
    setStatus(`复制失败：${error.message || error}`, "err");
  } finally {
    button.disabled = false;
  }
}

document.getElementById("copyBtn").addEventListener("click", () => {
  void handleCopy();
});
