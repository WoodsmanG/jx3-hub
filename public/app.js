(() => {
  const state = {
    catalog: null,
    activeCategory: "全部",
    query: ""
  };

  const els = {
    themeToggle: document.getElementById("themeToggle"),
    statToolCount: document.getElementById("statToolCount"),
    statUpdated: document.getElementById("statUpdated"),
    categoryTabs: document.getElementById("categoryTabs"),
    searchInput: document.getElementById("searchInput"),
    featuredContainer: document.getElementById("featuredContainer"),
    toolsGrid: document.getElementById("toolsGrid"),
    emptyState: document.getElementById("emptyState"),
    resetFilterBtn: document.getElementById("resetFilterBtn"),
    roadmapGrid: document.getElementById("roadmapGrid"),
    modal: document.getElementById("detailModal"),
    modalCategory: document.getElementById("modalCategory"),
    modalTitle: document.getElementById("modalTitle"),
    modalBody: document.getElementById("modalBody"),
    modalClose: document.getElementById("modalClose"),
    toast: document.getElementById("toast")
  };

  let toastTimer = null;

  function escapeHtml(str) {
    return String(str ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2400);
  }

  function initTheme() {
    const saved = localStorage.getItem("jx3-hub-theme");
    const preferred = saved || "dark";
    document.documentElement.setAttribute("data-theme", preferred);

    els.themeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("jx3-hub-theme", next);
    });
  }

  function downloadIconSvg() {
    return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
  }

  function externalIconSvg() {
    return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`;
  }

  function bookIconSvg() {
    return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`;
  }

  function getFilteredTools() {
    if (!state.catalog) return [];
    const q = state.query.trim().toLowerCase();
    return state.catalog.tools.filter((tool) => {
      const catOk = state.activeCategory === "全部" || tool.category === state.activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      const haystack = [
        tool.name,
        tool.enName,
        tool.subtitle,
        tool.summary,
        tool.category,
        ...(tool.tags || []),
        ...(tool.supportedMaps || [])
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  function renderCategories() {
    const tools = state.catalog.tools;
    const counts = new Map();
    counts.set("全部", tools.length);
    for (const tool of tools) {
      counts.set(tool.category, (counts.get(tool.category) || 0) + 1);
    }

    els.categoryTabs.innerHTML = Array.from(counts.entries())
      .map(([cat, count]) => {
        const active = cat === state.activeCategory ? " active" : "";
        return `
          <button class="tab-btn${active}" type="button" role="tab" aria-selected="${cat === state.activeCategory}" data-category="${escapeHtml(cat)}">
            <span>${escapeHtml(cat)}</span>
            <span class="tab-count">${count}</span>
          </button>
        `;
      })
      .join("");

    els.categoryTabs.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeCategory = btn.dataset.category;
        renderCategories();
        renderTools();
      });
    });
  }

  function renderPrimaryAction(tool) {
    if (tool.type === "web") {
      return `
        <a class="btn btn-primary" href="${escapeHtml(tool.url)}" target="_blank" rel="noopener noreferrer">
          ${externalIconSvg()}
          <span>打开工具</span>
        </a>
      `;
    }
    const sizeLabel = tool.fileSize ? ` (${escapeHtml(tool.fileSize)})` : "";
    return `
      <a class="btn btn-primary" href="${escapeHtml(tool.downloadUrl)}" download="${escapeHtml(tool.fileName || "")}">
        ${downloadIconSvg()}
        <span>立即下载 ${escapeHtml(tool.fileName || tool.name)}${sizeLabel}</span>
      </a>
    `;
  }

  function renderFeaturedCard(tool) {
    const highlightsHtml = (tool.highlights || [])
      .map(
        (h) => `
        <div class="highlight-item">
          <strong>${escapeHtml(h.title)}</strong>
          <p>${escapeHtml(h.desc)}</p>
        </div>
      `
      )
      .join("");

    const mapsHtml = (tool.supportedMaps || [])
      .map((m) => `<span class="map-chip">${escapeHtml(m)}</span>`)
      .join("");

    return `
      <article class="featured-card" data-tool-id="${escapeHtml(tool.id)}">
        <div class="featured-layout">
          <div>
            <div class="tool-kicker">
              <span class="pill pill-jade">首发收录</span>
              <span class="pill pill-gold">${escapeHtml(tool.category)}</span>
              ${tool.platform ? `<span class="pill pill-muted">${escapeHtml(tool.platform)}</span>` : ""}
              ${tool.version ? `<span class="pill pill-muted">${escapeHtml(tool.version)}</span>` : ""}
            </div>

            <div class="tool-title-row">
              <h2 class="tool-title">${escapeHtml(tool.name)}</h2>
              ${tool.enName ? `<span class="tool-en">${escapeHtml(tool.enName)}</span>` : ""}
            </div>
            <p class="tool-subtitle">${escapeHtml(tool.subtitle)}</p>
            <p class="tool-summary">${escapeHtml(tool.summary)}</p>

            ${highlightsHtml ? `<div class="highlights-grid">${highlightsHtml}</div>` : ""}

            <div class="actions-row">
              ${renderPrimaryAction(tool)}
              <button class="btn btn-secondary" type="button" data-open-detail="${escapeHtml(tool.id)}">
                ${bookIconSvg()}
                <span>使用说明与校验</span>
              </button>
              ${
                tool.mirrorUrl
                  ? `<a class="btn btn-ghost" href="${escapeHtml(tool.mirrorUrl)}" target="_blank" rel="noopener noreferrer">GitHub 备用下载 ${externalIconSvg()}</a>`
                  : ""
              }
            </div>
          </div>

          <aside class="featured-aside">
            ${
              tool.screenshot
                ? `
              <div class="preview-frame" data-open-detail="${escapeHtml(tool.id)}" title="点击查看详细说明">
                <div class="preview-bar">
                  <span class="preview-dots"><i></i><i></i><i></i></span>
                  <span>界面预览</span>
                </div>
                <img src="${escapeHtml(tool.screenshot)}" alt="${escapeHtml(tool.name)} 界面截图" loading="lazy" />
              </div>
            `
                : ""
            }

            <div class="meta-panel">
              <div class="meta-row">
                <span class="meta-key">运行环境</span>
                <span class="meta-val">${escapeHtml(tool.platform || "Web")}</span>
              </div>
              ${
                tool.fileSize
                  ? `
                <div class="meta-row">
                  <span class="meta-key">文件体积</span>
                  <span class="meta-val">${escapeHtml(tool.fileSize)} · 单文件</span>
                </div>
              `
                  : ""
              }
              <div class="meta-row">
                <span class="meta-key">更新日期</span>
                <span class="meta-val">${escapeHtml(tool.updatedAt || "-")}</span>
              </div>
              ${
                mapsHtml
                  ? `
                <div class="maps-box">
                  <span class="maps-label">内置识别 8 张竞技场地图</span>
                  <div class="maps-list">${mapsHtml}</div>
                </div>
              `
                  : ""
              }
            </div>
          </aside>
        </div>
      </article>
    `;
  }

  function renderCompactCard(tool) {
    const tagsHtml = (tool.tags || [])
      .map((t) => `<span class="pill pill-muted">${escapeHtml(t)}</span>`)
      .join("");

    return `
      <article class="tool-card" data-tool-id="${escapeHtml(tool.id)}">
        <div>
          <div class="tool-kicker">
            <span class="pill pill-gold">${escapeHtml(tool.category)}</span>
            ${tool.platform ? `<span class="pill pill-muted">${escapeHtml(tool.platform)}</span>` : ""}
          </div>
          <h3>${escapeHtml(tool.name)}</h3>
          <p>${escapeHtml(tool.summary || tool.subtitle)}</p>
          ${tagsHtml ? `<div class="tag-row">${tagsHtml}</div>` : ""}
        </div>

        <div class="actions-row">
          ${renderPrimaryAction(tool)}
          <button class="btn btn-secondary" type="button" data-open-detail="${escapeHtml(tool.id)}">详情</button>
        </div>
      </article>
    `;
  }

  function renderTools() {
    const filtered = getFilteredTools();
    const featured = filtered.filter((t) => t.featured);
    const others = filtered.filter((t) => !t.featured);

    els.featuredContainer.innerHTML = featured.map(renderFeaturedCard).join("");
    els.toolsGrid.innerHTML = others.map(renderCompactCard).join("");
    els.emptyState.hidden = filtered.length > 0;

    document.querySelectorAll("[data-open-detail]").forEach((node) => {
      node.addEventListener("click", () => {
        const tool = state.catalog.tools.find((t) => t.id === node.dataset.openDetail);
        if (tool) openModal(tool);
      });
    });
  }

  function renderRoadmap() {
    const items = state.catalog.roadmap || [];
    els.roadmapGrid.innerHTML = items
      .map(
        (item) => `
        <div class="roadmap-card">
          <span class="pill pill-muted">${escapeHtml(item.category)} · 规划中</span>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.desc)}</p>
        </div>
      `
      )
      .join("");
  }

  function openModal(tool) {
    els.modalCategory.textContent = `${tool.category}${tool.platform ? " · " + tool.platform : ""}${tool.version ? " · " + tool.version : ""}`;
    els.modalTitle.textContent = tool.name;

    const stepsHtml = (tool.steps || [])
      .map((s) => `<li>${escapeHtml(s)}</li>`)
      .join("");

    const mapsHtml = (tool.supportedMaps || [])
      .map((m) => `<span class="map-chip">${escapeHtml(m)}</span>`)
      .join("");

    const notesHtml = (tool.notes || [])
      .map((n) => `<div>• ${escapeHtml(n)}</div>`)
      .join("");

    els.modalBody.innerHTML = `
      ${
        tool.screenshot
          ? `<div class="modal-screenshot"><img src="${escapeHtml(tool.screenshot)}" alt="${escapeHtml(tool.name)} 界面预览" /></div>`
          : ""
      }

      ${
        stepsHtml
          ? `
        <div class="modal-section">
          <h4>快速上手</h4>
          <ol class="step-list">${stepsHtml}</ol>
        </div>
      `
          : ""
      }

      ${
        mapsHtml
          ? `
        <div class="modal-section">
          <h4>内置支持识别地图（亦可在 settings.ini 自定义）</h4>
          <div class="maps-list">${mapsHtml}</div>
        </div>
      `
          : ""
      }

      ${
        tool.sha256
          ? `
        <div class="modal-section">
          <h4>文件完整性校验 (SHA-256)</h4>
          <div class="hash-box">
            <code class="hash-value">${escapeHtml(tool.sha256)}</code>
            <button class="btn btn-secondary" type="button" id="copyHashBtn">复制校验值</button>
          </div>
        </div>
      `
          : ""
      }

      ${
        notesHtml
          ? `
        <div class="modal-section">
          <h4>安全与使用提示</h4>
          <div class="note-box">${notesHtml}</div>
        </div>
      `
          : ""
      }

      <div class="actions-row">
        ${renderPrimaryAction(tool)}
        ${
          tool.mirrorUrl
            ? `<a class="btn btn-secondary" href="${escapeHtml(tool.mirrorUrl)}" target="_blank" rel="noopener noreferrer">GitHub 备用线路 ${externalIconSvg()}</a>`
            : ""
        }
      </div>
    `;

    const copyBtn = document.getElementById("copyHashBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(tool.sha256);
          showToast("已复制 SHA-256 校验值");
        } catch {
          showToast("复制失败，请手动选中复制");
        }
      });
    }

    els.modal.hidden = false;
    document.body.style.overflow = "hidden";
    els.modalClose.focus();
  }

  function closeModal() {
    els.modal.hidden = true;
    document.body.style.overflow = "";
  }

  async function init() {
    initTheme();

    els.modalClose.addEventListener("click", closeModal);
    els.modal.addEventListener("click", (e) => {
      if (e.target === els.modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !els.modal.hidden) closeModal();
    });

    els.searchInput.addEventListener("input", (e) => {
      state.query = e.target.value;
      renderTools();
    });

    els.resetFilterBtn.addEventListener("click", () => {
      state.activeCategory = "全部";
      state.query = "";
      els.searchInput.value = "";
      renderCategories();
      renderTools();
    });

    try {
      const res = await fetch("/data/tools.json", { cache: "no-cache" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.catalog = await res.json();

      els.statToolCount.textContent = String(state.catalog.tools.length);
      if (state.catalog.site?.updatedAt) {
        els.statUpdated.textContent = state.catalog.site.updatedAt;
      }

      renderCategories();
      renderTools();
      renderRoadmap();
    } catch (err) {
      els.featuredContainer.innerHTML = `<div class="empty-state"><p>工具目录加载失败，请刷新重试。</p></div>`;
      console.error("Failed to load tools catalog:", err);
    }
  }

  init();
})();
