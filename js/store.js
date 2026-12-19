(function () {
  const listeners = new Set();
  const modeParam = new URLSearchParams(location.search).get("mode");
  const initialMode = (modeParam === "expert" || modeParam === "detail") ? "expert" : "simple";

  const store = {
    unlocked: false,
    mode: initialMode,
    expertTab: "map",
    verifiedOnly: false,
    maskHandles: true,
    data: null,
  };

  document.body.dataset.mode = store.mode;

  function setState(patch) {
    const prev = Object.assign({}, store);
    Object.assign(store, patch);
    document.body.dataset.mode = store.mode;
    document.body.classList.toggle("verified-only", store.mode === "expert" && store.verifiedOnly);
    listeners.forEach(fn => fn(store, prev));
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  window.ReportStore = { store, setState, subscribe };
})();
