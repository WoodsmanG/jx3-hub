(() => {
  const titleEl = document.getElementById("siteTitle");
  const listEl = document.getElementById("toolList");

  function escapeHtml(str) {
    return String(str ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function renderItem(tool) {
    const isDownload = tool.type !== "web";
    const label = tool.actionLabel || (isDownload ? "下载" : "打开");
    const linkAttrs = isDownload
      ? `href="${escapeHtml(tool.url)}" download="${escapeHtml(tool.fileName || "")}"`
      : `href="${escapeHtml(tool.url)}" target="_blank" rel="noopener noreferrer"`;

    return `
      <li class="tool-row">
        <img class="tool-thumb" src="${escapeHtml(tool.image)}" alt="${escapeHtml(tool.name)}" loading="lazy" />
        <h2 class="tool-name">${escapeHtml(tool.name)}</h2>
        <p class="tool-desc">${escapeHtml(tool.desc)}</p>
        <a class="tool-link" ${linkAttrs}>${escapeHtml(label)}</a>
      </li>
    `;
  }

  async function init() {
    try {
      const res = await fetch("/data/tools.json", { cache: "no-cache" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      if (data.title) {
        titleEl.textContent = data.title;
        document.title = data.title;
      }

      listEl.innerHTML = (data.tools || []).map(renderItem).join("");
    } catch (err) {
      listEl.innerHTML = `<li class="tool-row"><p class="tool-desc">工具列表加载失败，请刷新重试。</p></li>`;
      console.error(err);
    }
  }

  init();
})();
