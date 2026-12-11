document.addEventListener("DOMContentLoaded", () => {
  // 克隆一份内存数据，支持实时添加预览与导出
  let entries = [...DIARY_ENTRIES];

  const feedEl = document.getElementById("journal-feed");
  const drawerEl = document.getElementById("editor-drawer");
  const toggleBtn = document.getElementById("toggle-editor-btn");
  const previewAddBtn = document.getElementById("preview-add-btn");
  const exportJsBtn = document.getElementById("export-js-btn");

  // 1. 渲染手账列表
  function renderFeed() {
    feedEl.innerHTML = entries.map(item => `
      <article class="diary-entry">
        <div class="entry-meta">
          <span>📅 ${item.date}</span>
          <span>📍 ${item.location || "随记"}</span>
        </div>
        ${item.image ? `
          <div class="entry-photo-wrap">
            <img src="${item.image}" alt="Journal Photo" class="entry-photo" loading="lazy">
          </div>
        ` : ""}
        <p class="entry-text">${item.text}</p>
      </article>
    `).join("");
  }

  // 2. 展开/收起写日记抽屉
  toggleBtn.addEventListener("click", () => {
    drawerEl.classList.toggle("hidden");
    toggleBtn.textContent = drawerEl.classList.contains("hidden") ? "+ 记一笔" : "收起";
  });

  // 3. 构造新日记对象并插入顶部
  function appendNewEntry() {
    const textInput = document.getElementById("entry-text");
    const locInput = document.getElementById("entry-location");
    const imgInput = document.getElementById("entry-image");

    const text = textInput.value.trim();
    if (!text) {
      alert("先写下几句话再保存吧！");
      return false;
    }

    const now = new Date();
    const weekDays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    const dateStr = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 · ${weekDays[now.getDay()]}`;

    const newEntry = {
      id: Date.now(),
      date: dateStr,
      location: locInput.value.trim() || "日常碎片",
      image: imgInput.value.trim(),
      text: text
    };

    entries.unshift(newEntry);
    renderFeed();

    // 清空输入框
    textInput.value = "";
    imgInput.value = "";
    return true;
  }

  previewAddBtn.addEventListener("click", () => {
    if (appendNewEntry()) {
      drawerEl.classList.add("hidden");
      toggleBtn.textContent = "+ 记一笔";
    }
  });

  // 4. 核心黑科技：在纯前端直接序列化生成最新 diary-data.js 并触发下载
  exportJsBtn.addEventListener("click", () => {
    // 如果输入框里还有没点“添加”的文字，顺便一起加进去
    const pendingText = document.getElementById("entry-text").value.trim();
    if (pendingText) {
      appendNewEntry();
    }

    const fileContent = `const DIARY_ENTRIES = ${JSON.stringify(entries, null, 2)};\n`;
    const blob = new Blob([fileContent], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "diary-data.js";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  // 初始化首屏渲染
  renderFeed();
});
