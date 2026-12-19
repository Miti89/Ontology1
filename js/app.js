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
  const verifiedToggle = document.getElementById("verifiedOnlyToggle");
  const maskHandlesToggle = document.getElementById("maskHandlesToggle");
  const filterNote = document.getElementById("filterNote");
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
        if (nextMode === "expert") url.searchParams.set("mode", "expert");
        else url.searchParams.delete("mode");
        history.replaceState(null, "", url);
      } catch (e) {}
      setState({ mode: nextMode });
    });
  });

  verifiedToggle.addEventListener("change", () => {
    setState({ verifiedOnly: verifiedToggle.checked });
  });

  maskHandlesToggle.addEventListener("change", () => {
    setState({ maskHandles: maskHandlesToggle.checked });
  });

  function updateFilterNote(s) {
    filterNote.textContent =
      (s.verifiedOnly ? "확정만 ON" : "전체 등급") + " · " +
      (s.maskHandles ? "아이디 뒤 가림 ON" : "아이디 전체 표시");
  }

  subscribe((s) => {
    if (!s.unlocked || !s.data) return;

    document.querySelectorAll("[data-mode-btn]").forEach(btn => {
      const active = btn.dataset.modeBtn === s.mode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    const isExpert = s.mode === "expert";
    const copy = s.data.copy || {};
    appTitle.textContent = isExpert ? (copy.expertTitle || "상세 대시보드") : (copy.simpleTitle || "정리 요약");
    headerBadge.textContent = isExpert ? "전문가 모드" : "현재 조용함";
    expertSubBar.hidden = !isExpert;
    verifiedToggle.checked = s.verifiedOnly;
    maskHandlesToggle.checked = s.maskHandles;
    updateFilterNote(s);

    if (mountedMode !== s.mode) {
      if (activeViewHandle && activeViewHandle.cleanup) activeViewHandle.cleanup();
      viewRoot.innerHTML = "";
      mountedMode = s.mode;

      if (isExpert) {
        activeViewHandle = mountExpertView(viewRoot, s.data, {
          verifiedOnly: s.verifiedOnly,
          maskHandles: s.maskHandles,
        });
      } else {
        activeViewHandle = mountSimpleView(viewRoot, s.data, {
          onSwitchToExpert: () => {
            setState({ mode: "expert" });
            window.scrollTo({ top: 0, behavior: "smooth" });
          },
        });
      }
    } else if (isExpert && activeViewHandle && activeViewHandle.updateOptions) {
      activeViewHandle.updateOptions({
        verifiedOnly: s.verifiedOnly,
        maskHandles: s.maskHandles,
      });
    }
  });
})();
