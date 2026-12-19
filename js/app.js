(function () {
  const { decryptPayload } = window.ReportCrypto;
  const { store, setState, subscribe } = window.ReportStore;
  const { mountSimpleView } = window.SimpleView;
  const { mountExpertView } = window.ExpertView;

  const lockScreen = document.getElementById("lockScreen");
  const unlockForm = document.getElementById("unlockForm");
  const pwInput = document.getElementById("pwInput");
  const togglePwBtn = document.getElementById("togglePwBtn");
  const unlockBtn = document.getElementById("unlockBtn");
  const lockError = document.getElementById("lockError");

  const appShell = document.getElementById("appShell");
  const appTitle = document.getElementById("appTitle");
  const headerBadge = document.getElementById("headerBadge");
  const expertSubBar = document.getElementById("expertSubBar");
  const expertNavTabs = document.getElementById("expertNavTabs");
  const verifiedToggle = document.getElementById("verifiedOnlyToggle");
  const maskHandlesToggle = document.getElementById("maskHandlesToggle");
  const viewRoot = document.getElementById("viewRoot");

  let activeViewHandle = null;
  let mountedMode = null;

  togglePwBtn.addEventListener("click", () => {
    const show = pwInput.type === "password";
    pwInput.type = show ? "text" : "password";
    togglePwBtn.textContent = show ? "숨기기" : "보기";
  });

  unlockForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const pw = pwInput.value;
    if (!pw) return;

    lockError.textContent = "복호화 중...";
    unlockBtn.disabled = true;

    try {
      const encPayload = window.__ENC_PAYLOAD__;
      if (!encPayload) throw new Error("암호화 데이터 파일(data/payload.js)을 찾지 못했습니다.");
      const data = await decryptPayload(encPayload, pw);
      pwInput.value = "";
      lockError.textContent = "";
      lockScreen.hidden = true;
      appShell.hidden = false;
      setState({ unlocked: true, data });
    } catch (err) {
      lockError.textContent = err.message || "복호화에 실패했습니다.";
      pwInput.select();
    } finally {
      unlockBtn.disabled = false;
    }
  });

  document.querySelectorAll("[data-mode-btn]").forEach(btn => {
    btn.addEventListener("click", () => {
      const nextMode = btn.dataset.modeBtn;
      if (nextMode === store.mode) return;
      try {
        const url = new URL(location.href);
        if (nextMode === "expert") url.searchParams.set("mode", "detail");
        else url.searchParams.delete("mode");
        history.replaceState(null, "", url);
      } catch (e) {}
      setState({ mode: nextMode });
    });
  });

  expertNavTabs.addEventListener("click", e => {
    const btn = e.target.closest(".exp-tab");
    if (!btn) return;
    setState({ expertTab: btn.dataset.etab });
  });

  verifiedToggle.addEventListener("change", () => setState({ verifiedOnly: verifiedToggle.checked }));
  maskHandlesToggle.addEventListener("change", () => setState({ maskHandles: maskHandlesToggle.checked }));

  subscribe((s) => {
    if (!s.unlocked || !s.data) return;

    document.querySelectorAll("[data-mode-btn]").forEach(btn => {
      const active = btn.dataset.modeBtn === s.mode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    const isExpert = s.mode === "expert";
    const copy = s.data.copy || {};
    appTitle.textContent = isExpert ? (copy.expertTitle || "자세히 보기") : (copy.simpleTitle || "분석 요약");
    headerBadge.textContent = isExpert ? "자세히 보기" : "안심 · 조용함";
    expertSubBar.hidden = !isExpert;
    verifiedToggle.checked = s.verifiedOnly;
    maskHandlesToggle.checked = s.maskHandles;

    expertNavTabs.querySelectorAll(".exp-tab").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.etab === s.expertTab);
    });

    if (mountedMode !== s.mode) {
      if (activeViewHandle && activeViewHandle.cleanup) activeViewHandle.cleanup();
      viewRoot.innerHTML = "";
      mountedMode = s.mode;

      if (isExpert) {
        activeViewHandle = mountExpertView(viewRoot, s.data, {
          expertTab: s.expertTab,
          verifiedOnly: s.verifiedOnly,
          maskHandles: s.maskHandles,
          onSelectTab: (tabKey) => setState({ expertTab: tabKey }),
        });
      } else {
        activeViewHandle = mountSimpleView(viewRoot, s.data, {
          onSwitchToExpert: () => {
            try {
              const url = new URL(location.href);
              url.searchParams.set("mode", "detail");
              history.replaceState(null, "", url);
            } catch (e) {}
            setState({ mode: "expert" });
            window.scrollTo({ top: 0, behavior: "smooth" });
          },
        });
      }
    } else if (isExpert && activeViewHandle && activeViewHandle.sync) {
      activeViewHandle.sync({
        expertTab: s.expertTab,
        verifiedOnly: s.verifiedOnly,
        maskHandles: s.maskHandles,
      });
    }
  });
})();
