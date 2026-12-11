(() => {
  const brandLogo = document.getElementById("brandLogo");
  const brandName = document.getElementById("brandName");
  const brandSub = document.getElementById("brandSub");
  const xhsLink = document.getElementById("xhsLink");
  const xhsLabel = document.getElementById("xhsLabel");
  const container = document.getElementById("sectionsContainer");

  function escapeHtml(str) {
    return String(str ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function renderItem(item, showTypeIcon) {
    const isDownload = item.type !== "web";
    const iconPath = isDownload
      ? '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4" />'
      : '<circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" />';
    const typeIcon = showTypeIcon
      ? `<svg class="tool-type-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPath}</svg>`
      : "";
    const label = item.actionLabel || (isDownload ? "下载" : "打开");
    const linkAttrs = isDownload
      ? `href="${escapeHtml(item.url)}" download="${escapeHtml(item.fileName || "")}"`
      : `href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer"`;

    const metaParts = [];
    if (item.updatedAt) {
      metaParts.push(`<span class="tool-date">${escapeHtml(item.updatedAt)}</span>`);
    }
    if (item.size) {
      metaParts.push(`<span class="tool-size">${escapeHtml(item.size)}</span>`);
    }

    return `
      <li class="tool-row">
        <img class="tool-thumb" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" width="64" height="64" loading="lazy" />
        <h2 class="tool-name">${typeIcon}<span>${escapeHtml(item.name)}</span></h2>
        <p class="tool-desc">${escapeHtml(item.desc)}</p>
        <div class="tool-meta">${metaParts.join("")}</div>
        <a class="tool-link" ${linkAttrs}>${escapeHtml(label)}</a>
      </li>
    `;
  }

  function renderSection(section) {
    return `
      <section class="group" id="${escapeHtml(section.id)}">
        <h1 class="section-title">${escapeHtml(section.title)}</h1>
        <ul class="tool-list">
          ${(section.items || []).map(item => renderItem(item, section.id === "tools")).join("")}
        </ul>
      </section>
    `;
  }

  async function init() {
    try {
      const res = await fetch("/data/tools.json", { cache: "no-cache" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      if (data.brand) {
        if (data.brand.logo) brandLogo.src = data.brand.logo;
        if (data.brand.name) brandName.textContent = data.brand.name;
        if (data.brand.subtitle) brandSub.textContent = data.brand.subtitle;
        if (data.brand.xhsUrl) xhsLink.href = data.brand.xhsUrl;
        if (data.brand.xhsLabel) xhsLabel.textContent = data.brand.xhsLabel;
        document.title = `${data.brand.name} · ${data.brand.subtitle}`;
      }

      container.innerHTML = (data.sections || []).map(renderSection).join("");
    } catch (err) {
      container.innerHTML = `<section class="group"><p class="tool-desc">列表加载失败，请刷新重试。</p></section>`;
      console.error(err);
    }
  }

  init();
})();
