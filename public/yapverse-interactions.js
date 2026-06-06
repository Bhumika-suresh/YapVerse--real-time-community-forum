(function () {
  const store = {
    get(key, fallback) {
      try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      localStorage.setItem(key, JSON.stringify(value));
    }
  };

  const css = document.createElement("style");
  css.textContent = `
    body.dark-theme { background:#17111b; color:#f6eef8; }
    body.dark-theme .profile-container,
    body.dark-theme .settings-container,
    body.dark-theme .left-sidebar,
    body.dark-theme .right-sidebar,
    body.dark-theme .section,
    body.dark-theme .section-container,
    body.dark-theme .post,
    body.dark-theme .question-container,
    body.dark-theme .left-container,
    body.dark-theme .right-container,
    body.dark-theme .sidebar { background:#2a1732 !important; color:#f6eef8; border-color:#724282; }
    body.dark-theme .user-card,
    body.dark-theme .modal-content,
    body.dark-theme .yv-modal-panel { background:#211227; color:#f6eef8; }
    body.dark-theme .question,
    body.dark-theme h2,
    body.dark-theme h3,
    body.dark-theme h4,
    body.dark-theme .user-name,
    body.dark-theme .question-title { color:#f2c7ff !important; }
    body.dark-theme p,
    body.dark-theme .answer,
    body.dark-theme .user-bio,
    body.dark-theme .bio,
    body.dark-theme .question-content { color:#ead8ef !important; }
    .yv-inline-answer { margin:10px 0 16px; padding:12px; background:#f7ebfa; border:1px solid #c891d5; border-radius:8px; }
    .yv-inline-answer textarea { width:100%; min-height:88px; resize:vertical; padding:10px; border:1px solid #ba68c8; border-radius:6px; }
    .yv-inline-answer button,
    .yv-mini-btn { background:#8e24aa; color:#fff; border:0; border-radius:6px; padding:8px 12px; cursor:pointer; margin-top:8px; }
    .yv-saved-answer { margin-top:8px; color:#3f144b; line-height:1.45; }
    .yv-modal { position:fixed; inset:0; display:none; align-items:center; justify-content:center; background:rgba(0,0,0,.5); z-index:3000; padding:20px; }
    .yv-modal-panel { width:min(520px, 100%); background:white; border-radius:10px; padding:22px; box-shadow:0 16px 40px rgba(0,0,0,.25); }
    .yv-modal-head { display:flex; align-items:center; justify-content:space-between; gap:16px; margin-bottom:12px; }
    .yv-close { border:0; background:#8e24aa; color:#fff; border-radius:50%; width:32px; height:32px; cursor:pointer; }
    .yv-status { display:block; margin-top:8px; color:#4a148c; font-weight:bold; }
  `;
  document.head.appendChild(css);

  const emojiRepairMap = new Map([
    ["ðŸ ", "🏠"],
    ["ðŸ“Œ", "📌"],
    ["âž•", "➕"],
    ["ðŸ“‚", "📂"],
    ["ðŸ’¬", "💬"],
    ["ðŸ”¥", "🔥"],
    ["ðŸ””", "🔔"],
    ["ðŸ‘¤", "👤"],
    ["ðŸ˜‚", "😂"],
    ["ðŸŽ­", "🎭"],
    ["ðŸ’»", "💻"],
    ["ðŸš€", "🚀"],
    ["ðŸŽ®", "🎮"],
    ["ðŸŒ", "🌍"],
    ["ðŸ†", "🏆"],
    ["ðŸŽ¬", "🎬"],
    ["ðŸ“Š", "📊"],
    ["ðŸ“¸", "📸"],
    ["âœ…", "✅"],
    ["âŒ", "❌"],
    ["Â©", "©"],
    ["ðŸ˜Š", "😊"],
    ["ðŸ‘", "👍"],
    ["ðŸ‘", "👁"],
    ["ðŸ”", "🔁"],
    ["âœŽ", "✎"],
    ["ðŸ’¡", "💡"],
    ["ðŸ", "🐍"],
    ["ðŸ·", "🏷"],
    ["ðŸ‘€", "👀"],
    ["ðŸŒŸ", "🌟"],
    ["â€“", "–"],
    ["â€™", "’"],
    ["â€œ", "“"],
    ["â€", "”"],
    ["â–¼", "▼"]
  ]);

  function repairBrokenEmoji(root = document.body) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    textNodes.forEach((node) => {
      let value = node.nodeValue;
      emojiRepairMap.forEach((fixed, broken) => {
        value = value.split(broken).join(fixed);
      });
      node.nodeValue = value;
    });
  }

  function observeEmojiRepairs() {
    repairBrokenEmoji();
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE) {
            let value = node.nodeValue;
            emojiRepairMap.forEach((fixed, broken) => {
              value = value.split(broken).join(fixed);
            });
            node.nodeValue = value;
          } else if (node.nodeType === Node.ELEMENT_NODE) {
            repairBrokenEmoji(node);
          }
        });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function applySavedTheme() {
    const savedTheme = localStorage.getItem("theme");
    document.body.classList.toggle("dark-theme", savedTheme === "dark-theme");
    const toggle = document.getElementById("themeToggle");
    if (toggle) toggle.checked = savedTheme === "dark-theme";
  }

  function setupThemeToggle() {
    const toggle = document.getElementById("themeToggle");
    if (!toggle) return;
    document.querySelector(".language-selector")?.remove();
    applySavedTheme();
    toggle.addEventListener("change", () => {
      const theme = toggle.checked ? "dark-theme" : "light-theme";
      localStorage.setItem("theme", theme);
      document.body.classList.toggle("dark-theme", toggle.checked);
    });
  }

  function setupSettingsInfo() {
    const buttons = [...document.querySelectorAll(".settings-btn")];
    if (!buttons.length) return;
    const copy = {
      "Help Center": "Find answers about posting, polls, spaces, answers, follows, profile settings, and notifications.",
      "Report an Issue": "Tell us what broke, where it happened, and what you expected. Your report is saved locally for this demo.",
      "About Us": "YapVerse is a community Q&A space for yaps, ideas, polls, answers, and topic-based spaces.",
      "Privacy Policy": "YapVerse keeps demo preferences in your browser storage. Account and post data are handled by the local app server.",
      "Terms of Service": "Use YapVerse respectfully, avoid harmful content, and only share posts or images you have permission to share."
    };
    const modal = document.createElement("div");
    modal.className = "yv-modal";
    modal.innerHTML = `
      <div class="yv-modal-panel">
        <div class="yv-modal-head">
          <h3 id="yv-modal-title"></h3>
          <button class="yv-close" type="button" aria-label="Close">X</button>
        </div>
        <p id="yv-modal-body"></p>
        <div id="yv-report-box" style="display:none;">
          <textarea id="yv-report-text" placeholder="Describe the issue..." style="width:100%;min-height:100px;margin-top:10px;padding:10px;border-radius:6px;border:1px solid #ba68c8;"></textarea>
          <button class="yv-mini-btn" id="yv-save-report" type="button">Send Report</button>
          <span class="yv-status" id="yv-report-status"></span>
        </div>
      </div>`;
    document.body.appendChild(modal);
    modal.querySelector(".yv-close").addEventListener("click", () => modal.style.display = "none");
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const label = button.textContent.trim();
        modal.querySelector("#yv-modal-title").textContent = label;
        modal.querySelector("#yv-modal-body").textContent = copy[label] || "This section is ready.";
        modal.querySelector("#yv-report-box").style.display = label === "Report an Issue" ? "block" : "none";
        modal.querySelector("#yv-report-status").textContent = "";
        modal.style.display = "flex";
      });
    });
    modal.querySelector("#yv-save-report").addEventListener("click", () => {
      const text = modal.querySelector("#yv-report-text").value.trim();
      if (!text) {
        modal.querySelector("#yv-report-status").textContent = "Please add a short description.";
        return;
      }
      const reports = store.get("yapverseReports", []);
      reports.unshift({ text, createdAt: new Date().toISOString() });
      store.set("yapverseReports", reports);
      modal.querySelector("#yv-report-text").value = "";
      modal.querySelector("#yv-report-status").textContent = "Report sent. Thank you!";
    });
  }

  function setupAnswers() {
    const questions = [...document.querySelectorAll(".section .question")];
    if (!questions.length) return;
    const answers = store.get("yapverseAnswers", {});
    questions.forEach((question, index) => {
      const button = question.nextElementSibling?.classList?.contains("answer-btn")
        ? question.nextElementSibling
        : null;
      if (!button) return;
      const key = `q-${index}-${question.textContent.trim()}`;
      button.addEventListener("click", () => openAnswerEditor(question, button, key, answers));
      if (answers[key]) {
        button.textContent = "Edit Answer";
        addSavedAnswer(question, answers[key]);
      }
    });

    document.querySelectorAll(".answer-request").forEach((request, index) => {
      if (request.querySelector("button")) return;
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "Answer";
      request.appendChild(button);
      const questionText = request.querySelector("span")?.textContent || request.textContent;
      button.addEventListener("click", () => openAnswerEditor(request, button, `request-${index}-${questionText}`, answers));
    });
  }

  function addSavedAnswer(anchor, text) {
    let saved = anchor.nextElementSibling;
    while (saved && !saved.classList?.contains("yv-saved-answer") && !saved.matches?.("hr")) {
      saved = saved.nextElementSibling;
    }
    if (!saved || !saved.classList?.contains("yv-saved-answer")) {
      saved = document.createElement("div");
      saved.className = "yv-saved-answer";
      anchor.insertAdjacentElement("afterend", saved);
    }
    saved.innerHTML = `<strong>Your answer:</strong> ${escapeHtml(text)}`;
  }

  function openAnswerEditor(anchor, button, key, answers) {
    document.querySelectorAll(".yv-inline-answer").forEach((editor) => editor.remove());
    const editor = document.createElement("div");
    editor.className = "yv-inline-answer";
    editor.innerHTML = `
      <textarea placeholder="Write your answer...">${answers[key] || ""}</textarea>
      <button type="button">Save Answer</button>
      <span class="yv-status"></span>`;
    button.insertAdjacentElement("afterend", editor);
    editor.querySelector("textarea").focus();
    editor.querySelector("button").addEventListener("click", () => {
      const text = editor.querySelector("textarea").value.trim();
      if (!text) {
        editor.querySelector(".yv-status").textContent = "Please write an answer first.";
        return;
      }
      answers[key] = text;
      store.set("yapverseAnswers", answers);
      button.textContent = "Edit Answer";
      addSavedAnswer(anchor, text);
      editor.remove();
    });
  }

  function setupCreateSpace() {
    const button = document.querySelector(".create-space");
    if (!button) return;
    renderHomeSpaces();
    button.addEventListener("click", () => {
      const name = prompt("Name your new space:");
      if (!name || !name.trim()) return;
      const spaces = store.get("yapverseSpaces", []);
      spaces.unshift({ name: name.trim(), createdAt: new Date().toISOString() });
      store.set("yapverseSpaces", spaces);
      renderHomeSpaces();
    });
  }

  function renderHomeSpaces() {
    const sections = [...document.querySelectorAll(".section-container")];
    const mySpaces = sections.find((section) => section.querySelector("h3")?.textContent.trim() === "My Spaces");
    if (!mySpaces) return;
    const spaces = store.get("yapverseSpaces", []);
    const defaults = ["Space Explorers", "Book Lovers", "Music Enthusiasts"];
    mySpaces.querySelectorAll("p").forEach((p) => p.remove());
    [...spaces.map((space) => space.name), ...defaults].forEach((name) => {
      const p = document.createElement("p");
      p.textContent = name;
      mySpaces.appendChild(p);
    });
  }

  function setupSpacePage() {
    const sidebarList = document.querySelector(".sidebar ul");
    if (!sidebarList) return;
    store.get("yapverseSpaces", []).forEach((space) => {
      if ([...sidebarList.children].some((li) => li.textContent.trim() === space.name)) return;
      const li = document.createElement("li");
      li.textContent = space.name;
      li.addEventListener("click", () => {
        document.getElementById("posts").innerHTML = `<div class="post"><h3>${escapeHtml(space.name)}</h3><p>Start the first discussion in this space from the Create Post page.</p></div>`;
      });
      sidebarList.appendChild(li);
    });
  }

  function setupFollowRequests() {
    const container = [...document.querySelectorAll(".section-container")].find((section) => section.querySelector("h3")?.textContent.trim() === "Follow Requests");
    if (!container) return;
    const existing = [...container.querySelectorAll(".follow-request")].map((row) => row.childNodes[0]?.textContent.trim()).filter(Boolean);
    const renderRequests = (requests) => {
      const names = [...new Map(requests.map((item) => [item.name, item])).values()];
      container.querySelectorAll(".follow-request").forEach((row) => row.remove());
      names.forEach((request) => {
      const row = document.createElement("div");
      row.className = "follow-request";
      if (request.id) row.dataset.requesterId = request.id;
      row.innerHTML = `<span>${escapeHtml(request.name)}</span><span><button class="accept-btn" type="button">Accept</button> <button class="decline-btn" type="button">Decline</button></span>`;
      container.appendChild(row);
      });
    };

    const saved = store.get("yapverseFollowRequests", []);
    renderRequests([...saved, ...existing.map((name) => ({ name }))]);

    fetch("/api/follow/requests", { credentials: "include" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (!data?.success) return;
        const serverRequests = data.requests.map((request) => ({
          id: request.fromUser,
          name: request.fromUsername || "YapVerse User"
        }));
        renderRequests([...serverRequests, ...saved, ...existing.map((name) => ({ name }))]);
      })
      .catch(() => {});

    container.addEventListener("click", async (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const row = button.closest(".follow-request");
      const name = row.querySelector("span").textContent.trim();
      const requesterId = row.dataset.requesterId;
      if (button.classList.contains("accept-btn")) {
        if (requesterId) {
          await fetch(`/api/follow/requests/${requesterId}/accept`, { method: "POST", credentials: "include" }).catch(() => {});
        }
        const accepted = store.get("yapverseAcceptedFollowers", []);
        if (!accepted.includes(name)) accepted.push(name);
        store.set("yapverseAcceptedFollowers", accepted);
      } else if (requesterId) {
        await fetch(`/api/follow/requests/${requesterId}`, { method: "DELETE", credentials: "include" }).catch(() => {});
      }
      const nextRequests = store.get("yapverseFollowRequests", []).filter((request) => request.name !== name);
      store.set("yapverseFollowRequests", nextRequests);
      row.remove();
    });
  }

  function setupLogout() {
    const button = document.querySelector(".logout-button");
    if (!button) return;
    button.addEventListener("click", async () => {
      try {
        const response = await fetch("/auth/logout", {
          method: "POST",
          credentials: "include"
        });
        const contentType = response.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          const data = await response.json();
          if (data.success) {
            window.location.href = data.redirect || "/login.html";
            return;
          }
          alert(data.message || "Logout failed. Please try again.");
          return;
        }
        if (response.ok) {
          window.location.href = "/login.html";
        } else {
          alert("Logout failed. Please restart the server and try again.");
        }
      } catch {
        alert("Logout failed. Please try again.");
      }
    });
  }

  function setupSuggestedFollows() {
    document.addEventListener("click", (event) => {
      const button = event.target.closest(".suggested-follows .follow-btn, .right-container .follow-btn");
      if (!button || button.textContent.trim() !== "Follow") return;
      const card = button.closest(".user-card");
      const name = card?.querySelector(".user-name")?.textContent.trim();
      if (!name) return;
      const requests = store.get("yapverseFollowRequests", []);
      if (!requests.some((request) => request.name === name)) {
        requests.unshift({ name, createdAt: new Date().toISOString() });
        store.set("yapverseFollowRequests", requests);
      }
      button.textContent = "Requested";
      button.disabled = true;
    });
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));
  }

  document.addEventListener("DOMContentLoaded", () => {
    observeEmojiRepairs();
    applySavedTheme();
    setupThemeToggle();
    setupSettingsInfo();
    setupAnswers();
    setupCreateSpace();
    setupSpacePage();
    setupFollowRequests();
    setupSuggestedFollows();
    setupLogout();
  });
})();
