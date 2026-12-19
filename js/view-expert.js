(function () {
  const EXPERT_HTML = `
<div class="e-wrap">
  <!-- KPI Strip -->
  <section class="e-kpi-strip" id="eKpiStrip"></section>

  <!-- TAB 1: 관계 지도 (군집 네트워크 / 원형 지도 전환 + 우측 인스펙터) -->
  <section class="e-view active" id="etab-map">
    <div class="e-panel">
      <div class="e-panel-head">
        <div>
          <h2>관측 관계 지도</h2>
          <p class="e-desc" id="eMapDesc"></p>
        </div>
        <div class="e-seg" id="eMapModeSeg" role="tablist">
          <button type="button" class="e-seg-btn active" data-mapview="network" role="tab" aria-selected="true">군집 네트워크</button>
          <button type="button" class="e-seg-btn" data-mapview="radial" role="tab" aria-selected="false">원형 지도</button>
        </div>
      </div>

      <div class="e-toolbar">
        <div class="e-toolbar-row">
          <div class="e-chips" id="eGroupChips"></div>
        </div>
        <div class="e-toolbar-row">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;flex:1 1 auto;">
            <input type="search" id="eSearchInput" class="e-input" placeholder="아이디 · 이름 · 바이오 검색..." />
            <button type="button" class="e-btn" id="eHideMajorBtn">대형매체 숨김</button>
            <button type="button" class="e-btn hide-in-verified" id="eArchiveEdgeBtn">아카이브 선</button>
          </div>
          <span class="e-map-status" id="eMapStatus"></span>
        </div>
      </div>

      <div class="e-map-split">
        <div>
          <div class="e-canvas-wrap" id="eCanvasWrap">
            <svg id="eNetworkSvg" viewBox="0 0 1800 1200">
              <g id="eNetworkVp">
                <g id="eClusterLabels"></g>
                <g id="eEdgesLayer"></g>
                <g id="eNodesLayer"></g>
              </g>
            </svg>
            <svg id="eRadialSvg" class="svg-hidden" style="display:none" viewBox="0 0 1400 1400">
              <g id="eRadialVp"></g>
            </svg>
            <div class="e-zoom-float">
              <button type="button" class="e-zbtn" id="eZoomOut" title="축소">−</button>
              <button type="button" class="e-zbtn" id="eZoomIn" title="확대">+</button>
              <button type="button" class="e-zbtn" id="eZoomReset" title="화면 초기화">전체</button>
            </div>
          </div>
          <div class="e-legend-bar" id="eLegendBar"></div>
        </div>

        <aside class="e-inspector" id="eInspector">
          <div class="e-insp-empty">
            지도에서 노드나 핵심 허브(★)를 선택하면 확정 수치, 연결 이웃, 추정 해석, 미확인 한계가 항목별로 정리되어 표시됩니다.
          </div>
        </aside>
      </div>
    </div>
  </section>

  <!-- TAB 2: 가설 · 검증 -->
  <section class="e-view" id="etab-verify">
    <div class="e-panel">
      <div class="e-panel-head">
        <div>
          <h2>3단 사실 검증 보드</h2>
          <p class="e-desc">확정·추정·미확인 등급을 분리해 정리했습니다. 항목을 클릭하면 근거 참조가 열립니다.</p>
        </div>
      </div>
      <div class="e-board" id="eBoard">
        <div class="e-board-col col-v" id="eBoardV"></div>
        <div class="e-board-col col-i g-inferred" id="eBoardI"></div>
        <div class="e-board-col col-u g-unknown" id="eBoardU"></div>
      </div>
    </div>

    <div class="e-panel">
      <div class="e-panel-head">
        <div>
          <h2>제약조건 &amp; 후보 인물 적합도</h2>
          <p class="e-desc">6대 관측 제약조건 기준선과 4가지 후보 유형별 가설 평가입니다. 행을 누르면 상세 근거가 펼쳐집니다.</p>
        </div>
      </div>
      <div class="e-constraints" id="eConstraints"></div>
      <div class="e-notice only-verified-note">확정만 보기 모드에서는 가설 적합도 매트릭스와 미확인 판별 변수가 숨겨집니다.</div>

      <div class="hide-in-verified">
        <div class="e-table-wrap">
          <table class="e-table" id="eMatrixTable"></table>
        </div>
        <div class="e-trigger-list" id="eTriggers"></div>
      </div>
    </div>
  </section>

  <!-- TAB 3: 군집 · 허브 분석 -->
  <section class="e-view" id="etab-clusters">
    <div class="e-grid2">
      <div class="e-panel">
        <div class="e-panel-head">
          <div>
            <h2>7개 군집별 관계 구성</h2>
            <p class="e-desc">맞팔 · 일방 팔로잉 · 일방 팔로워 누적 분포</p>
          </div>
        </div>
        <svg id="eCompSvg" viewBox="0 0 640 300" style="width:100%;height:280px;"></svg>
      </div>
      <div class="e-panel">
        <div class="e-panel-head">
          <div>
            <h2>3대 주요 군집 지표 비교</h2>
            <p class="e-desc">맞팔 비율 · 핵심 1인 1-hop · 내부 밀도 · 게시물 0 비율</p>
          </div>
        </div>
        <svg id="eMajorCmpSvg" viewBox="0 0 640 300" style="width:100%;height:280px;"></svg>
      </div>
    </div>

    <div class="e-panel" style="padding-top:14px;">
      <div class="e-summary-strip" id="eClusterStrip"></div>
    </div>

    <div class="e-panel">
      <div class="e-panel-head">
        <div>
          <h2>핵심 허브 이상치 표</h2>
          <p class="e-desc">대형매체 제외 관측 연결선 기준 · 행을 누르면 관계 지도에서 1-hop으로 바로 이동합니다.</p>
        </div>
      </div>
      <div class="e-table-wrap">
        <table class="e-table" id="eHubTable"></table>
      </div>
    </div>
  </section>

  <!-- TAB 4: 타임라인 · 원장 -->
  <section class="e-view" id="etab-ledger">
    <div class="e-panel">
      <div class="e-panel-head">
        <div>
          <h2>확정 타임라인 · 시각 미확인 분리 산점도</h2>
          <p class="e-desc">관측 시각이 확인된 사건은 상단 시간축에, 시각 미확인 노드는 하단에 분리 배치했습니다.</p>
        </div>
        <div class="e-seg" id="eScatterSeg">
          <button type="button" class="e-seg-btn active" data-xmode="group">그룹별</button>
          <button type="button" class="e-seg-btn" data-xmode="degree">연결선 수</button>
        </div>
      </div>
      <div class="e-canvas-wrap" style="height:460px;">
        <svg id="eScatterSvg" viewBox="0 0 980 480"></svg>
      </div>
      <div class="e-inspector" id="eScatterInsp" style="position:static;max-height:none;min-height:auto;margin-top:12px;">
        <span style="color:var(--muted);">산점도의 점을 누르면 확인 시각과 상세 속성이 여기에 표시됩니다.</span>
      </div>
    </div>

    <div class="e-panel">
      <div class="e-panel-head">
        <div>
          <h2>클레임 원장</h2>
          <p class="e-desc" id="eClaimsDesc"></p>
        </div>
        <div class="e-seg" id="eClaimFilterSeg">
          <button type="button" class="e-seg-btn active" data-cf="all">전체</button>
          <button type="button" class="e-seg-btn" data-cf="obs">직접 관측</button>
          <button type="button" class="e-seg-btn" data-cf="conf">당사자 확인</button>
        </div>
      </div>
      <div class="e-table-wrap">
        <table class="e-table" id="eClaimsTable"></table>
      </div>
      <div class="hide-in-verified" style="margin-top:12px;">
        <button type="button" class="e-btn" id="eArchiveToggle">아카이브·충돌 로그 보기</button>
        <div id="eArchiveWrap" hidden style="margin-top:10px;"></div>
      </div>
    </div>
  </section>
</div>`;

  function mountExpertView(container, data, opts) {
    const ac = new AbortController();
    const signal = ac.signal;
    container.innerHTML = EXPERT_HTML;

    const D = data;
    const NODES = D.nodes || [];
    const EDGES = D.edges || [];
    const ARCHIVE_EDGES = D.archiveEdges || [];
    const BIO_CLUES = D.bioClues || [];
    const CLAIMS = D.claims || [];
    const EVENTS = (D.meta && D.meta.timeline_events) || [];
    const BOARD = D.board || { verified: [], inferred: [], unknown: [] };
    const COPY = D.copy || {};
    const EXP = COPY.expert || {};
    const GL = COPY.expertGroupLabels || COPY.groupLabels || {};
    const TARGET = COPY.targetHandle || (D.meta && D.meta.account && D.meta.account.handle) || "target";
    const SNAP = (D.meta && D.meta.account && D.meta.account.observed_at) || "";

    let verifiedOnly = Boolean(opts && opts.verifiedOnly);
    let maskHandles = opts && opts.maskHandles !== undefined ? Boolean(opts.maskHandles) : true;
    let activeTab = (opts && opts.expertTab) || "map";
    let mapView = "network"; // "network" | "radial"
    let activeGroup = "all";
    let searchQuery = "";
    let hideMajor = false;
    let showArchiveEdges = false;
    let selectedId = null;
    let openCandKey = null;
    let scatterXMode = "group";
    let claimFilter = "all";

    const GROUPS = [
      { key: "pohang_daegu", label: GL.pohang_daegu || "그룹1", color: "#34D399" },
      { key: "sumin", label: GL.sumin || "그룹2", color: "#60A5FA" },
      { key: "yushin", label: GL.yushin || "그룹3", color: "#FBBF24" },
      { key: "rescene", label: GL.rescene || "그룹4", color: "#A78BFA" },
      { key: "small", label: GL.small || "소묶음", color: "#F472B6" },
      { key: "isolated", label: GL.isolated || "고립", color: "#94A3B8" },
      { key: "major", label: GL.major || "대형매체", color: "#38BDF8" },
    ].map(g => Object.assign({}, g, { count: NODES.filter(n => n.group === g.key).length }));
    const GROUP_MAP = Object.fromEntries(GROUPS.map(g => [g.key, g]));
    const NODE_MAP = Object.fromEntries(NODES.map(n => [n.id, n]));
    const REL_KR = { mutual: "맞팔", following_only: "일방 팔로잉", follower_only: "일방 팔로워" };

    function esc(s) {
      return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    function maskId(id) {
      const s = String(id || "");
      if (!maskHandles || !s || s === TARGET || s.includes("****")) return s;
      if (s.length <= 3) return s[0] + "**";
      const keep = Math.min(4, Math.max(2, Math.floor(s.length * 0.4)));
      return s.slice(0, keep) + "*".repeat(Math.min(6, s.length - keep));
    }

    const ALL_IDS_SORTED = NODES.map(n => n.id).filter(id => id && id !== TARGET && !id.includes("*")).sort((a, b) => b.length - a.length);
    function maskInline(html) {
      if (!maskHandles || !html) return html;
      let out = String(html);
      out = out.replace(/@([A-Za-z0-9._]{3,30})/g, (_, h) => "@" + maskId(h));
      out = out.replace(/<code>([^<]+)<\/code>/g, (_, inner) => {
        if (NODE_MAP[inner]) return "<code>" + esc(maskId(inner)) + "</code>";
        let r = inner;
        ALL_IDS_SORTED.forEach(nid => { if (r.includes(nid)) r = r.split(nid).join(maskId(nid)); });
        return "<code>" + r + "</code>";
      });
      return out;
    }

    // KPI Strip
    const mutualN = NODES.filter(n => n.rel === "mutual").length;
    const fOnlyN = NODES.filter(n => n.rel === "following_only").length;
    const flwOnlyN = NODES.filter(n => n.rel === "follower_only").length;
    const scannedN = NODES.filter(n => n.scan === "scanned").length;
    const privN = NODES.filter(n => n.vis === "private").length;
    const unkScanN = NODES.filter(n => n.scan !== "scanned").length;
    const edgeVerN = EDGES.filter(e => e.verifiedFrom !== "unknown").length;
    const edgeUnkN = EDGES.length - edgeVerN;

    container.querySelector("#eKpiStrip").innerHTML =
      '<div class="e-kpi"><div class="e-kpi-label">팔로워 / 팔로잉</div><div class="e-kpi-val">' + (mutualN + flwOnlyN) + ' / ' + (mutualN + fOnlyN) + '</div><div class="e-kpi-sub">맞팔 ' + mutualN + ' · 일방 팔로워 ' + flwOnlyN + ' · 게시물 0</div></div>' +
      '<div class="e-kpi"><div class="e-kpi-label">관측 노드 · 연결선</div><div class="e-kpi-val">' + NODES.length + '명 · ' + EDGES.length + '건</div><div class="e-kpi-sub">출처 확인 실선 ' + edgeVerN + ' · 미확인 점선 ' + edgeUnkN + '</div></div>' +
      '<div class="e-kpi"><div class="e-kpi-label">스캔 커버리지</div><div class="e-kpi-val">' + scannedN + ' / ' + NODES.length + '</div><div class="e-kpi-sub">비공개 ' + privN + ' · 미스캔/제한 ' + unkScanN + '</div></div>' +
      '<div class="e-kpi"><div class="e-kpi-label">기준 스냅샷</div><div class="e-kpi-val">' + esc(SNAP.slice(5) || "-") + '</div><div class="e-kpi-sub">가입 2021-06 · 아이디 변경 1회</div></div>';

    container.querySelector("#eMapDesc").textContent = "관측 노드 " + NODES.length + "명과 연결선 " + EDGES.length + "건 · 노드를 선택하면 우측 패널에 상세 속성이 표시됩니다.";

    // Center-anchored Pan & Zoom
    let nTx = 0, nTy = 0, nScale = 1;
    let rTx = 0, rTy = 0, rScale = 1;
    const netVp = container.querySelector("#eNetworkVp");
    const radVp = container.querySelector("#eRadialVp");
    const netSvg = container.querySelector("#eNetworkSvg");
    const radSvg = container.querySelector("#eRadialSvg");
    const canvasWrap = container.querySelector("#eCanvasWrap");

    function applyTf() {
      netVp.setAttribute("transform", "translate(" + (900 + nTx) + "," + (600 + nTy) + ") scale(" + nScale + ") translate(-900,-600)");
      radVp.setAttribute("transform", "translate(" + (700 + rTx) + "," + (700 + rTy) + ") scale(" + rScale + ") translate(-700,-700)");
    }

    function fitNetworkNodes(list) {
      if (!list.length || activeGroup === "all") {
        nTx = 0; nTy = 0; nScale = 1; applyTf(); return;
      }
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      list.forEach(n => {
        if (n.x < minX) minX = n.x;
        if (n.x > maxX) maxX = n.x;
        if (n.y < minY) minY = n.y;
        if (n.y > maxY) maxY = n.y;
      });
      const bw = Math.max(260, maxX - minX + 200);
      const bh = Math.max(220, maxY - minY + 200);
      nScale = Math.max(1.0, Math.min(2.4, Math.min(1800 / bw, 1200 / bh)));
      const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
      nTx = (900 - cx) * nScale;
      nTy = (600 - cy) * nScale;
      applyTf();
    }

    function focusNodeInNetwork(nodeId) {
      const n = NODE_MAP[nodeId];
      if (!n) return;
      nScale = 1.9;
      nTx = (900 - n.x) * nScale;
      nTy = (600 - n.y) * nScale;
      applyTf();
    }

    function syncSvgVisibility() {
      const isNet = mapView === "network";
      netSvg.classList.toggle("svg-hidden", !isNet);
      radSvg.classList.toggle("svg-hidden", isNet);
      netSvg.style.display = isNet ? "block" : "none";
      radSvg.style.display = isNet ? "none" : "block";
      container.querySelectorAll("#eMapModeSeg .e-seg-btn").forEach(x => {
        const active = x.dataset.mapview === mapView;
        x.classList.toggle("active", active);
        x.setAttribute("aria-selected", active ? "true" : "false");
      });
    }

    (function initPanZoom() {
      const pointers = new Set();
      let panId = null, pinchDist = 0, downX = 0, downY = 0, lastX = 0, lastY = 0, moved = false, suppress = false;
      canvasWrap.addEventListener("pointerdown", e => {
        suppress = false;
        if (e.target.closest && e.target.closest("button")) return;
        pointers.add(e.pointerId);
        if (pointers.size === 1) { panId = e.pointerId; downX = lastX = e.clientX; downY = lastY = e.clientY; moved = false; }
        else panId = null;
      });
      window.addEventListener("pointermove", e => {
        if (!pointers.has(e.pointerId) || panId !== e.pointerId || pointers.size > 1) return;
        if (!moved) {
          if (Math.hypot(e.clientX - downX, e.clientY - downY) < 6) return;
          moved = true; suppress = true; lastX = e.clientX; lastY = e.clientY; return;
        }
        const dx = (e.clientX - lastX) * 1.5, dy = (e.clientY - lastY) * 1.5;
        if (mapView === "network") { nTx += dx; nTy += dy; } else { rTx += dx; rTy += dy; }
        lastX = e.clientX; lastY = e.clientY;
        applyTf();
      }, { signal });
      const endP = e => { pointers.delete(e.pointerId); if (panId === e.pointerId) panId = null; };
      window.addEventListener("pointerup", endP, { signal });
      window.addEventListener("pointercancel", endP, { signal });
      canvasWrap.addEventListener("click", e => { if (!suppress) return; suppress = false; e.stopPropagation(); e.preventDefault(); }, true);
      canvasWrap.addEventListener("wheel", e => {
        e.preventDefault();
        const f = e.deltaY < 0 ? 1.12 : 0.89;
        if (mapView === "network") nScale = Math.max(0.5, Math.min(4.5, nScale * f));
        else rScale = Math.max(0.5, Math.min(4.5, rScale * f));
        applyTf();
      }, { passive: false });
      canvasWrap.addEventListener("touchstart", e => {
        if (e.touches.length === 2) pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      }, { passive: true });
      canvasWrap.addEventListener("touchmove", e => {
        if (e.touches.length === 2 && pinchDist > 0) {
          const nd = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
          const f = nd / pinchDist;
          if (mapView === "network") nScale = Math.max(0.5, Math.min(4.5, nScale * f));
          else rScale = Math.max(0.5, Math.min(4.5, rScale * f));
          pinchDist = nd; applyTf();
        }
      }, { passive: true });
      canvasWrap.addEventListener("touchend", e => { if (e.touches.length < 2) pinchDist = 0; }, { passive: true });
    })();

    container.querySelector("#eZoomIn").addEventListener("click", () => {
      if (mapView === "network") nScale = Math.min(4.5, nScale * 1.25);
      else rScale = Math.min(4.5, rScale * 1.25);
      applyTf();
    });
    container.querySelector("#eZoomOut").addEventListener("click", () => {
      if (mapView === "network") nScale = Math.max(0.5, nScale * 0.8);
      else rScale = Math.max(0.5, rScale * 0.8);
      applyTf();
    });
    container.querySelector("#eZoomReset").addEventListener("click", () => {
      if (mapView === "network") { nTx = 0; nTy = 0; nScale = 1; }
      else { rTx = 0; rTy = 0; rScale = 1; }
      applyTf();
    });

    // Group chips
    const chipsEl = container.querySelector("#eGroupChips");
    function renderGroupChips() {
      chipsEl.innerHTML =
        '<button type="button" class="e-chip' + (activeGroup === "all" ? " active" : "") + '" data-grp="all">전체 (' + NODES.length + ')</button>' +
        GROUPS.map(g =>
          '<button type="button" class="e-chip' + (activeGroup === g.key ? " active" : "") + '" data-grp="' + g.key + '">' +
            '<span class="e-dot" style="background:' + g.color + '"></span>' + esc(g.label) + ' (' + g.count + ')' +
          '</button>'
        ).join("");
    }
    chipsEl.addEventListener("click", e => {
      const b = e.target.closest(".e-chip");
      if (!b) return;
      activeGroup = activeGroup === b.dataset.grp ? "all" : b.dataset.grp;
      renderGroupChips();
      renderMapTab();
      if (mapView === "network") fitNetworkNodes(NODES.filter(n => nodeVis(n, true)));
    });

    container.querySelector("#eMapModeSeg").addEventListener("click", e => {
      const b = e.target.closest(".e-seg-btn");
      if (!b) return;
      mapView = b.dataset.mapview;
      renderMapTab();
      applyTf();
    });

    container.querySelector("#eSearchInput").addEventListener("input", e => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderMapTab();
    });

    container.querySelector("#eHideMajorBtn").addEventListener("click", e => {
      hideMajor = !hideMajor;
      e.currentTarget.classList.toggle("active", hideMajor);
      renderMapTab();
    });

    container.querySelector("#eArchiveEdgeBtn").addEventListener("click", e => {
      showArchiveEdges = !showArchiveEdges;
      e.currentTarget.classList.toggle("active", showArchiveEdges);
      if (showArchiveEdges && mapView !== "network") {
        mapView = "network";
      }
      renderMapTab();
      if (showArchiveEdges && ARCHIVE_EDGES.length) {
        const anchorId = ARCHIVE_EDGES[0].a;
        if (NODE_MAP[anchorId]) {
          activeGroup = "all";
          renderGroupChips();
          renderMapTab();
          focusNodeInNetwork(anchorId);
        }
      }
    });

    function nodeVis(n, useSearch) {
      if (hideMajor && n.group === "major") return false;
      if (activeGroup !== "all" && n.group !== activeGroup) return false;
      if (useSearch && searchQuery) {
        const hay = (n.id + " " + maskId(n.id) + " " + (n.name || "") + " " + (n.bio || "") + " " + (n.uiCategory || "")).toLowerCase();
        if (!hay.includes(searchQuery)) return false;
      }
      return true;
    }

    function renderInspector(id, targetEl) {
      const el = targetEl || container.querySelector("#eInspector");
      const n = NODE_MAP[id];
      if (!n) {
        el.innerHTML = '<div class="e-insp-empty">지도에서 노드나 핵심 허브(★)를 선택하면 확정 수치, 연결 이웃, 추정 해석, 미확인 한계가 항목별로 정리되어 표시됩니다.</div>';
        return;
      }
      const g = GROUP_MAP[n.group];
      const nbs = [];
      EDGES.forEach(e => {
        if (verifiedOnly && e.verifiedFrom === "unknown") return;
        if (e.a === id) nbs.push({ id: e.b, type: e.type, vf: e.verifiedFrom });
        else if (e.b === id) nbs.push({ id: e.a, type: e.type, vf: e.verifiedFrom });
      });
      const nv = nbs.filter(x => x.vf !== "unknown").length;
      const nbTxt = nbs.slice(0, 12).map(x => esc(maskId(x.id))).join(", ") + (nbs.length > 12 ? " 외 " + (nbs.length - 12) + "명" : "");

      let html =
        '<div class="e-insp-head">' +
          '<div><div class="e-insp-id">' + esc(maskId(n.id)) + '</div>' +
          (n.name ? '<div class="e-insp-name">' + esc(n.name) + '</div>' : '') + '</div>' +
          '<span class="e-pill no-dot" style="background:' + g.color + '22;color:' + g.color + ';">' + esc(g.label) + ' · ' + esc(REL_KR[n.rel] || n.rel) + '</span>' +
        '</div>' +
        '<div class="e-insp-metrics">' +
          '<div class="e-insp-metric"><span>게시물</span><strong>' + esc(n.posts || "-") + '</strong></div>' +
          '<div class="e-insp-metric"><span>팔로워</span><strong>' + esc(n.followers || "-") + '</strong></div>' +
          '<div class="e-insp-metric"><span>팔로잉</span><strong>' + esc(n.following || "-") + '</strong></div>' +
        '</div>' +
        '<div class="e-insp-sec">' +
          '<div class="e-insp-sec-title"><span class="e-pill v">확정</span><span>직접 관측 · ' + esc(n.vis) + '</span></div>' +
          (n.uiCategory ? '<div class="e-insp-line"><b>카테고리:</b> ' + esc(n.uiCategory) + '</div>' : '') +
          (n.extLink ? '<div class="e-insp-line"><b>외부링크(비활성):</b> <code>' + esc(n.extLink) + '</code></div>' : '') +
          (n.bio ? '<div class="e-insp-line">' + maskInline(esc(n.bio)) + '</div>' : '') +
          (n.confirmedTime ? '<div class="e-insp-line"><b>확인 시각:</b> ' + esc(n.confirmedTime) + ' (' + esc(n.timeSource) + ')</div>' : '') +
          (n.verifiedTags || []).map(t => '<div class="e-insp-line">• ' + maskInline(esc(t)) + '</div>').join("") +
          '<div class="e-insp-line"><b>연결 ' + nbs.length + '명</b> (확정 ' + nv + '): ' + (nbTxt || "없음") + '</div>' +
        '</div>';

      if (n.inferences && n.inferences.length) {
        html += '<div class="e-insp-sec g-inferred"><div class="e-insp-sec-title"><span class="e-pill i">추정</span></div>' +
          n.inferences.map(f => '<div class="e-insp-line">• ' + maskInline(esc(f.text)) + ' <span style="color:var(--faint);">(' + esc(f.confidence) + ')</span></div>').join("") +
        '</div>';
      }
      if (n.unknowns && n.unknowns.length) {
        html += '<div class="e-insp-sec g-unknown"><div class="e-insp-sec-title"><span class="e-pill u">미확인</span></div>' +
          n.unknowns.map(u => '<div class="e-insp-line">• ' + esc(u) + '</div>').join("") +
        '</div>';
      }
      el.innerHTML = html;
    }

    function renderMapTab() {
      syncSvgVisibility();

      const visList = NODES.filter(n => nodeVis(n, true));
      const statusEl = container.querySelector("#eMapStatus");
      if (statusEl) {
        statusEl.textContent = (mapView === "network" ? "군집 네트워크" : "원형 지도") + " · 표시 " + visList.length + " / " + NODES.length + "명";
      }

      container.querySelector("#eLegendBar").innerHTML = mapView === "network"
        ? '<span class="e-legend-item">— 실선: 출처 확인 (' + edgeVerN + ')</span>' +
          '<span class="e-legend-item hide-in-verified">┈ 점선: 출처 미확인 (' + edgeUnkN + ')</span>' +
          '<span class="e-legend-item hide-in-verified"><span style="color:#FBBF24;">┈</span> 노란 파선: 바이오 멘션 (' + BIO_CLUES.length + ')</span>' +
          '<span class="e-legend-item">★ 핵심 맞팔 허브</span>'
        : '<span class="e-legend-item">안쪽 링: 맞팔 (' + mutualN + '명)</span>' +
          '<span class="e-legend-item">바깥 링: 일방 팔로잉 (' + fOnlyN + '명)</span>' +
          '<span class="e-legend-item">◆ 분홍 마름모: 일방 팔로워 (' + flwOnlyN + '명)</span>';

      if (mapView === "network") renderNetwork(visList);
      else renderRadial(visList);
      renderInspector(selectedId);
    }

    function renderNetwork(visList) {
      const visSet = new Set(visList.map(n => n.id));
      const visGrps = new Set(visList.map(n => n.group));
      const gc = k => (GROUP_MAP[k] ? GROUP_MAP[k].count : 0);

      const lblDefs = [
        { k: "sumin", x: 340, y: 52 },
        { k: "pohang_daegu", x: 1280, y: 52 },
        { k: "small", x: 820, y: 52 },
        { k: "rescene", x: 260, y: 720 },
        { k: "yushin", x: 880, y: 650 },
        { k: "isolated", x: 1360, y: 650 },
      ];
      container.querySelector("#eClusterLabels").innerHTML = lblDefs
        .filter(d => visGrps.has(d.k))
        .map(d => '<text x="' + d.x + '" y="' + d.y + '" class="e-cluster-lbl" text-anchor="middle">' + esc(GROUP_MAP[d.k].label) + ' (' + gc(d.k) + ')</text>')
        .join("");

      if (selectedId && !visSet.has(selectedId)) selectedId = null;

      const hl = new Set();
      if (selectedId) {
        hl.add(selectedId);
        EDGES.forEach(e => {
          if (verifiedOnly && e.verifiedFrom === "unknown") return;
          if (e.a === selectedId) hl.add(e.b);
          if (e.b === selectedId) hl.add(e.a);
        });
      }

      let eHtml = "";
      EDGES.forEach(e => {
        if (!visSet.has(e.a) || !visSet.has(e.b)) return;
        const isUnk = e.verifiedFrom === "unknown";
        if (verifiedOnly && isUnk) return;
        const na = NODE_MAP[e.a], nb = NODE_MAP[e.b];
        if (!na || !nb) return;
        const isHl = selectedId && (e.a === selectedId || e.b === selectedId);
        const op = selectedId && !isHl ? ' style="opacity:0.12"' : "";
        const cls = "e-edge" + (e.type === "mutual" ? " mutual" : "") + (isUnk ? " unknown" : "") + (isHl ? " hl" : "");
        eHtml += '<line x1="' + na.x + '" y1="' + na.y + '" x2="' + nb.x + '" y2="' + nb.y + '" class="' + cls + '"' + op + '/>';
      });
      if (showArchiveEdges && !verifiedOnly) {
        ARCHIVE_EDGES.forEach(e => {
          const na = NODE_MAP[e.a];
          if (!na || !visSet.has(e.a)) return;
          eHtml += '<line x1="' + na.x + '" y1="' + na.y + '" x2="' + (na.x + 95) + '" y2="' + (na.y - 50) + '" class="e-edge archive" style="stroke-width:2.4"/>';
          eHtml += '<circle cx="' + (na.x + 95) + '" cy="' + (na.y - 50) + '" r="7" fill="rgba(248,113,113,0.22)" stroke="#F87171" stroke-width="1.8" stroke-dasharray="3,2"/>';
          eHtml += '<text x="' + (na.x + 106) + '" y="' + (na.y - 46) + '" font-size="12" font-weight="700" fill="#FCA5A5">' + esc(maskId(e.b)) + ' (아카이브 · 언팔됨)</text>';
        });
      }
      if (!verifiedOnly) {
        BIO_CLUES.forEach(c => {
          if (!visSet.has(c.a) || !visSet.has(c.b)) return;
          const na = NODE_MAP[c.a], nb = NODE_MAP[c.b];
          if (!na || !nb) return;
          eHtml += '<line x1="' + na.x + '" y1="' + na.y + '" x2="' + nb.x + '" y2="' + nb.y + '" class="e-edge clue"/>';
        });
      }
      container.querySelector("#eEdgesLayer").innerHTML = eHtml;

      let nHtml = "";
      visList.forEach(n => {
        const g = GROUP_MAP[n.group];
        const dim = selectedId && !hl.has(n.id) ? 0.18 : 1;
        const r = n.isHub ? 12 : (n.rel === "mutual" ? 8.5 : 6.5);
        const stroke = n.rel === "mutual" ? "#FFFFFF" : (n.rel === "follower_only" ? "#F472B6" : "rgba(255,255,255,0.25)");
        const sw = n.isHub ? 2.5 : (n.rel === "mutual" ? 1.8 : 1);
        const star = n.isHub ? '<text x="' + n.x + '" y="' + (n.y + 4) + '" text-anchor="middle" font-size="11" fill="#0B0E14" font-weight="800">★</text>' : "";
        const selRing = selectedId === n.id ? '<circle cx="' + n.x + '" cy="' + n.y + '" r="' + (r + 5) + '" fill="none" stroke="#FBBF24" stroke-width="2.2"/>' : "";
        nHtml += '<g class="e-node" data-id="' + esc(n.id) + '" style="cursor:pointer;opacity:' + dim + '">' +
          selRing +
          '<circle cx="' + n.x + '" cy="' + n.y + '" r="' + r + '" fill="' + g.color + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>' +
          star +
          '<text x="' + n.x + '" y="' + (n.y + r + 13) + '" text-anchor="middle" class="e-node-lbl">' + esc(maskId(n.id)) + '</text>' +
        '</g>';
      });
      if (!visList.length) {
        nHtml = '<text x="900" y="600" text-anchor="middle" font-size="22" font-weight="700" fill="#647085">조건에 해당하는 노드가 없습니다.</text>';
      }
      container.querySelector("#eNodesLayer").innerHTML = nHtml;
    }

    function renderRadial(visList) {
      const cx = 700, cy = 700;
      const visSet = new Set(visList.map(n => n.id));
      if (selectedId && !visSet.has(selectedId)) selectedId = null;
      const hl = new Set();
      if (selectedId) {
        hl.add(selectedId);
        EDGES.forEach(e => {
          if (verifiedOnly && e.verifiedFrom === "unknown") return;
          if (e.a === selectedId) hl.add(e.b);
          if (e.b === selectedId) hl.add(e.a);
        });
      }

      let out =
        '<circle cx="' + cx + '" cy="' + cy + '" r="220" fill="none" stroke="rgba(255,255,255,0.12)" stroke-dasharray="6,5"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="430" fill="none" stroke="rgba(255,255,255,0.12)"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="585" fill="none" stroke="rgba(255,255,255,0.07)" stroke-dasharray="4,4"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="42" fill="#F87171" stroke="#fff" stroke-width="2.2"/>' +
        '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="13.5" font-weight="800" fill="#0B0E14">' + esc(TARGET) + '</text>';

      if (!visList.length) {
        out += '<text x="' + cx + '" y="' + (cy + 120) + '" text-anchor="middle" font-size="18" font-weight="700" fill="#647085">조건에 해당하는 노드가 없습니다.</text>';
        radVp.innerHTML = out;
        return;
      }

      const gap = 0.08;
      const layoutGrps = GROUPS.filter(g => visList.some(n => n.group === g.key));
      const total = Math.max(1, visList.length);
      const usable = Math.PI * 2 - gap * layoutGrps.length;
      let cur = -Math.PI / 2;

      layoutGrps.forEach(g => {
        const list = visList.filter(n => n.group === g.key);
        const span = usable * (list.length / total);
        const mid = cur + span / 2;
        out += '<text x="' + (cx + Math.cos(mid) * 648) + '" y="' + (cy + Math.sin(mid) * 648) + '" text-anchor="middle" font-size="13.5" font-weight="700" fill="' + g.color + '">' + esc(g.label) + ' (' + list.length + ')</text>';

        const inner = list.filter(n => n.rel === "mutual");
        const outer = list.filter(n => n.rel !== "mutual");
        inner.forEach((n, idx) => {
          const a = cur + (span * (idx + 0.5)) / Math.max(1, inner.length);
          const r = 220 + (idx % 2 === 0 ? -12 : 12);
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          const dim = selectedId && !hl.has(n.id) ? 0.15 : 1;
          out += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x + '" y2="' + y + '" stroke="' + g.color + '" stroke-opacity="0.28" stroke-width="1.3" style="opacity:' + dim + '"/>';
          out += '<g class="e-rnode" data-id="' + esc(n.id) + '" style="cursor:pointer;opacity:' + dim + '">' +
            (selectedId === n.id ? '<circle cx="' + x + '" cy="' + y + '" r="14" fill="none" stroke="#FBBF24" stroke-width="2.2"/>' : '') +
            '<circle cx="' + x + '" cy="' + y + '" r="8" fill="' + g.color + '" stroke="#fff" stroke-width="1.5"/>' +
            '<text x="' + (x + Math.cos(a) * 18) + '" y="' + (y + Math.sin(a) * 18) + '" text-anchor="middle" font-size="10" fill="#CBD5E1">' + esc(maskId(n.id)) + '</text></g>';
        });
        outer.forEach((n, idx) => {
          const a = cur + (span * (idx + 0.5)) / Math.max(1, outer.length);
          const r = idx % 2 === 0 ? 430 : 535;
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          const dim = selectedId && !hl.has(n.id) ? 0.15 : 1;
          const shape = n.rel === "follower_only"
            ? '<rect x="' + (x - 7) + '" y="' + (y - 7) + '" width="14" height="14" transform="rotate(45 ' + x + ' ' + y + ')" fill="' + g.color + '" stroke="#F472B6" stroke-width="2"/>'
            : '<circle cx="' + x + '" cy="' + y + '" r="6.5" fill="' + g.color + '" fill-opacity="0.85" stroke="rgba(255,255,255,0.28)"/>';
          const showLbl = list.length <= 28 || selectedId === n.id;
          out += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x + '" y2="' + y + '" stroke="' + g.color + '" stroke-opacity="0.10" stroke-dasharray="3,4" style="opacity:' + dim + '"/>';
          out += '<g class="e-rnode" data-id="' + esc(n.id) + '" style="cursor:pointer;opacity:' + dim + '">' +
            (selectedId === n.id ? '<circle cx="' + x + '" cy="' + y + '" r="13" fill="none" stroke="#FBBF24" stroke-width="2.2"/>' : '') +
            shape +
            (showLbl ? '<text x="' + x + '" y="' + (y + 17) + '" text-anchor="middle" font-size="9.5" fill="#94A3B8">' + esc(maskId(n.id)) + '</text>' : '') +
          '</g>';
        });
        cur += span + gap;
      });
      radVp.innerHTML = out;
    }

    container.querySelector("#eNodesLayer").addEventListener("click", e => {
      const g = e.target.closest(".e-node");
      if (!g) return;
      e.stopPropagation();
      selectedId = selectedId === g.dataset.id ? null : g.dataset.id;
      renderMapTab();
    });
    radVp.addEventListener("click", e => {
      const g = e.target.closest(".e-rnode");
      if (!g) return;
      e.stopPropagation();
      selectedId = selectedId === g.dataset.id ? null : g.dataset.id;
      renderMapTab();
    });
    netSvg.addEventListener("click", e => { if (!e.target.closest(".e-node") && selectedId) { selectedId = null; renderMapTab(); } });
    radSvg.addEventListener("click", e => { if (!e.target.closest(".e-rnode") && selectedId) { selectedId = null; renderMapTab(); } });

    // TAB 2: VERIFY
    function renderVerifyTab() {
      container.querySelector("#eBoardV").innerHTML =
        '<h3><span>확정된 사실</span><span class="e-pill v">확정 ' + BOARD.verified.length + '</span></h3>' +
        BOARD.verified.map(it =>
          '<button type="button" class="e-fact"><span>' + maskInline(it.text) + '</span>' +
          '<span class="e-fact-meta">' + esc(it.source) + ' · ' + esc(it.observed || "") + ' · ' + esc(it.id) + '</span>' +
          '<span class="e-fact-ref">참조: ' + maskInline(esc(it.ref)) + '</span></button>'
        ).join("");
      container.querySelector("#eBoardI").innerHTML =
        '<h3><span>추정 · 가설</span><span class="e-pill i">추정 ' + BOARD.inferred.length + '</span></h3>' +
        BOARD.inferred.map(it =>
          '<button type="button" class="e-fact"><span>' + maskInline(it.text) + '</span>' +
          '<span class="e-fact-meta">확신도 ' + esc(it.confidence) + ' · ' + esc(it.id) + '</span>' +
          '<span class="e-fact-ref">근거: ' + maskInline(esc(it.basis)) + '</span></button>'
        ).join("");
      container.querySelector("#eBoardU").innerHTML =
        '<h3><span>미확인 · 한계</span><span class="e-pill u">미확인 ' + BOARD.unknown.length + '</span></h3>' +
        BOARD.unknown.map(it =>
          '<button type="button" class="e-fact"><span>' + maskInline(it.text) + '</span>' +
          '<span class="e-fact-meta">' + esc(it.id) + '</span>' +
          '<span class="e-fact-ref">참조: ' + maskInline(esc(it.ref)) + '</span></button>'
        ).join("");

      container.querySelectorAll("#eBoard .e-fact").forEach(btn => {
        btn.addEventListener("click", () => {
          const open = btn.classList.contains("open");
          container.querySelectorAll("#eBoard .e-fact.open").forEach(x => x.classList.remove("open"));
          if (!open) btn.classList.add("open");
        });
      });

      const constraints = EXP.constraints || [];
      container.querySelector("#eConstraints").innerHTML = constraints.map(c =>
        '<div class="e-const-card' + (c.hideInVerified ? ' hide-in-verified' : '') + '">' +
          '<div class="e-const-head"><span class="e-const-title">' + esc(c.id) + '. ' + esc(c.title) + '</span>' +
          '<span class="e-pill ' + (c.grade === "verified" ? "v" : "i") + '">' + esc(c.source) + '</span></div>' +
          '<div class="e-const-body">' + maskInline(c.text) + '</div>' +
        '</div>'
      ).join("");

      const cols = [
        { k: "r1", l: "R1 공간" }, { k: "r2", l: "R2 시간축" }, { k: "r3", l: "R3 신규진입" },
        { k: "r4", l: "R4 이중재현" }, { k: "r5", l: "R5 무공격" }, { k: "r6", l: "R6 무응답" }
      ];
      const cands = EXP.candidates || [];
      const head = '<thead><tr><th>후보 인물 유형</th>' + cols.map(c => '<th>' + c.l + '</th>').join("") + '<th>종합</th></tr></thead>';
      const body = cands.map(c => {
        const open = openCandKey === c.key;
        const cells = cols.map(col => {
          const f = c.fits[col.k] || { level: "-", cls: "", note: "" };
          return '<td><span class="fit ' + f.cls + '">' + esc(f.level) + '</span></td>';
        }).join("");
        return '<tr class="clickable' + (open ? ' open' : '') + '" data-cand="' + esc(c.key) + '">' +
          '<td><b>' + esc(c.name) + '</b> <span style="color:var(--faint);">' + (open ? '▾' : '▸') + '</span></td>' +
          cells + '<td><span class="rank ' + c.rankCls + '">' + esc(c.rank) + '</span></td></tr>' +
          '<tr class="' + (open ? '' : 'row-hidden') + '"><td colspan="8"><div class="cand-detail-box">' +
            '<div><b>종합 해석:</b> ' + maskInline(c.summary) + '</div>' +
            '<div><b>지지 근거:</b> ' + maskInline(esc(c.support)) + '</div>' +
            '<div><b>반증·충돌:</b> ' + maskInline(esc(c.contra)) + '</div>' +
            '<div><b>갱신 메모:</b> ' + esc(c.updateMemo) + '</div>' +
          '</div></td></tr>';
      }).join("");
      container.querySelector("#eMatrixTable").innerHTML = head + '<tbody>' + body + '</tbody>';

      container.querySelector("#eTriggers").innerHTML = (EXP.unknownTriggers || []).map(t =>
        '<div class="e-trigger-item"><span class="e-pill u" style="margin-right:6px;">판별 변수</span>' + maskInline(t) + '</div>'
      ).join("");
    }

    container.querySelector("#eMatrixTable").addEventListener("click", e => {
      const tr = e.target.closest("tr[data-cand]");
      if (!tr) return;
      openCandKey = openCandKey === tr.dataset.cand ? null : tr.dataset.cand;
      renderVerifyTab();
    });

    // TAB 3: CLUSTERS & HUBS
    function clusterStats(key) {
      const lst = NODES.filter(n => n.group === key);
      const ids = new Set(lst.map(n => n.id));
      const es = EDGES.filter(e => ids.has(e.a) && ids.has(e.b));
      const deg = {}; lst.forEach(n => { deg[n.id] = 0; });
      es.forEach(e => { deg[e.a]++; deg[e.b]++; });
      const mut = lst.filter(n => n.rel === "mutual").length;
      const p0 = lst.filter(n => String(n.posts) === "0" || !n.posts).length;
      let hub = lst[0] || { id: "-" };
      lst.forEach(n => { if (deg[n.id] > deg[hub.id]) hub = n; });
      return {
        n: lst.length,
        mutualPct: lst.length ? mut / lst.length * 100 : 0,
        hub: hub.id,
        hubCov: lst.length ? ((deg[hub.id] + 1) / lst.length) * 100 : 0,
        density: lst.length > 1 ? (es.length / (lst.length * (lst.length - 1) / 2)) * 100 : 0,
        posts0Pct: lst.length ? p0 / lst.length * 100 : 0
      };
    }

    function renderClustersTab() {
      const maxTotal = Math.max(1, ...GROUPS.map(g => g.count));
      let h1 = "";
      GROUPS.forEach((g, i) => {
        const lst = NODES.filter(n => n.group === g.key);
        const m = lst.filter(n => n.rel === "mutual").length;
        const fo = lst.filter(n => n.rel === "following_only").length;
        const fl = lst.filter(n => n.rel === "follower_only").length;
        const y = 20 + i * 38, x0 = 115, bw = 390;
        const wm = (m / maxTotal) * bw, wfo = (fo / maxTotal) * bw, wfl = (fl / maxTotal) * bw;
        h1 += '<text x="105" y="' + (y + 15) + '" text-anchor="end" font-size="12" font-weight="600" fill="#CBD5E1">' + esc(g.label) + ' (' + lst.length + ')</text>';
        h1 += '<rect x="' + x0 + '" y="' + y + '" width="' + wm + '" height="18" fill="' + g.color + '" rx="4"/>';
        h1 += '<rect x="' + (x0 + wm) + '" y="' + y + '" width="' + wfo + '" height="18" fill="' + g.color + '" fill-opacity="0.30" rx="2"/>';
        if (wfl > 0) h1 += '<rect x="' + (x0 + wm + wfo) + '" y="' + y + '" width="' + wfl + '" height="18" fill="#F472B6" rx="2"/>';
        h1 += '<text x="' + (x0 + wm + wfo + wfl + 8) + '" y="' + (y + 14) + '" font-size="11" fill="#8E9BB0">맞팔 ' + m + ' · 일방 ' + (fo + fl) + '</text>';
      });
      container.querySelector("#eCompSvg").innerHTML = h1;

      const P = clusterStats("pohang_daegu"), S = clusterStats("sumin"), Y = clusterStats("yushin");
      const metrics = [
        { name: "맞팔 비율(%)", vals: [P.mutualPct, S.mutualPct, Y.mutualPct] },
        { name: "1위 1-hop(%)", vals: [P.hubCov, S.hubCov, Y.hubCov] },
        { name: "내부 밀도(%)", vals: [P.density, S.density, Y.density] },
        { name: "게시물 0(%)", vals: [P.posts0Pct, S.posts0Pct, Y.posts0Pct] },
      ];
      const cols = ["#34D399", "#60A5FA", "#FBBF24"];
      const labels = [GROUP_MAP.pohang_daegu.label, GROUP_MAP.sumin.label, GROUP_MAP.yushin.label];
      let h2 = '<g font-size="11" fill="#8E9BB0">' +
        labels.map((lb, idx) => '<rect x="' + (24 + idx * 125) + '" y="8" width="9" height="9" rx="2" fill="' + cols[idx] + '"/><text x="' + (38 + idx * 125) + '" y="16">' + esc(lb) + '</text>').join("") + '</g>';
      metrics.forEach((mt, mi) => {
        const gx = 30 + mi * 150;
        mt.vals.forEach((v, vi) => {
          const bh = (Math.min(v, 100) / 100) * 190, bx = gx + vi * 34, by = 242 - bh;
          h2 += '<rect x="' + bx + '" y="' + by + '" width="26" height="' + bh + '" fill="' + cols[vi] + '" rx="4"/>';
          h2 += '<text x="' + (bx + 13) + '" y="' + (by - 5) + '" text-anchor="middle" font-size="10.5" fill="#CBD5E1">' + v.toFixed(1) + '</text>';
        });
        h2 += '<text x="' + (gx + 46) + '" y="266" text-anchor="middle" font-size="11.5" font-weight="600" fill="#CBD5E1">' + mt.name + '</text>';
      });
      container.querySelector("#eMajorCmpSvg").innerHTML = h2;

      container.querySelector("#eClusterStrip").innerHTML =
        '<div class="e-summary-cell"><strong>' + esc(GROUP_MAP.pohang_daegu.label) + ' (' + P.n + '명)</strong>핵심 <code>' + esc(maskId(P.hub)) + '</code> · 1-hop ' + P.hubCov.toFixed(1) + '% · 밀도 ' + P.density.toFixed(1) + '%</div>' +
        '<div class="e-summary-cell"><strong>' + esc(GROUP_MAP.sumin.label) + ' (' + S.n + '명)</strong>핵심 <code>' + esc(maskId(S.hub)) + '</code> · 1-hop ' + S.hubCov.toFixed(1) + '% · 밀도 ' + S.density.toFixed(1) + '%</div>' +
        '<div class="e-summary-cell"><strong>' + esc(GROUP_MAP.yushin.label) + ' (' + Y.n + '명)</strong>핵심 <code>' + esc(maskId(Y.hub)) + '</code> · 1-hop ' + Y.hubCov.toFixed(1) + '% · 밀도 ' + Y.density.toFixed(1) + '%</div>';

      // Outlier Hub Table
      const actNodes = NODES.filter(n => n.group !== "major");
      const actSet = new Set(actNodes.map(n => n.id));
      const edgeSrc = verifiedOnly ? EDGES.filter(e => e.verifiedFrom !== "unknown") : EDGES;
      const actEdges = edgeSrc.filter(e => actSet.has(e.a) && actSet.has(e.b));
      const adj = Object.fromEntries(actNodes.map(n => [n.id, new Set()]));
      const mCnt = Object.fromEntries(actNodes.map(n => [n.id, 0]));
      const dCnt = Object.fromEntries(actNodes.map(n => [n.id, 0]));
      actEdges.forEach(e => {
        adj[e.a].add(e.b); adj[e.b].add(e.a);
        if (e.type === "mutual") { mCnt[e.a]++; mCnt[e.b]++; } else { dCnt[e.a]++; dCnt[e.b]++; }
      });
      const deg = Object.fromEntries(actNodes.map(n => [n.id, adj[n.id].size]));
      const allVals = actNodes.map(n => deg[n.id]);
      const meanAll = allVals.reduce((a, b) => a + b, 0) / Math.max(1, allVals.length);
      const stdAll = Math.sqrt(allVals.reduce((a, x) => a + (x - meanAll) ** 2, 0) / Math.max(1, allVals.length)) || 1;
      const byGrp = {}; actNodes.forEach(n => (byGrp[n.group] = byGrp[n.group] || []).push(n));

      const betw = Object.fromEntries(actNodes.map(n => [n.id, 0]));
      Object.entries(byGrp).forEach(([grp, lst]) => {
        if (lst.length < 3) return;
        const gids = lst.map(n => n.id), gset = new Set(gids);
        const cb = Object.fromEntries(gids.map(id => [id, 0]));
        gids.forEach(s => {
          const S = [], P = {}, sigma = {}, dist = {}, Q = [s];
          gids.forEach(w => { P[w] = []; sigma[w] = 0; dist[w] = -1; });
          sigma[s] = 1; dist[s] = 0;
          while (Q.length) {
            const v = Q.shift(); S.push(v);
            adj[v].forEach(w => {
              if (!gset.has(w)) return;
              if (dist[w] < 0) { Q.push(w); dist[w] = dist[v] + 1; }
              if (dist[w] === dist[v] + 1) { sigma[w] += sigma[v]; P[w].push(v); }
            });
          }
          const delta = Object.fromEntries(gids.map(w => [w, 0]));
          while (S.length) {
            const w = S.pop();
            P[w].forEach(v => { delta[v] += (sigma[v] / sigma[w]) * (1 + delta[w]); });
            if (w !== s) cb[w] += delta[w];
          }
        });
        const norm = (gids.length - 1) * (gids.length - 2);
        gids.forEach(id => { betw[id] = norm > 0 ? cb[id] / norm : 0; });
      });

      const outliers = [];
      Object.entries(byGrp).forEach(([grp, lst]) => {
        const vals = lst.map(n => deg[n.id]);
        const mg = vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length);
        const sg = Math.sqrt(vals.reduce((a, x) => a + (x - mg) ** 2, 0) / Math.max(1, vals.length)) || 1;
        lst.forEach(n => {
          const u = n.id, zg = (deg[u] - mg) / sg, za = (deg[u] - meanAll) / stdAll;
          let sameN = 0; adj[u].forEach(v => { if (NODE_MAP[v] && NODE_MAP[v].group === grp) sameN++; });
          const cov = ((sameN + 1) / lst.length) * 100;
          if (zg >= 2.0 || za >= 2.0 || (lst.length >= 10 && cov >= 50.0)) {
            let spoke = 0; adj[u].forEach(v => { if (deg[v] === 1) spoke++; });
            let role = "군집 일방 허브", rCls = "u";
            if (n.rel === "mutual") {
              rCls = "i";
              if (cov >= 60 && betw[u] >= 0.5) role = "단일 별 진입 허브";
              else if (cov >= 50 && betw[u] < 0.5) role = "고밀도망 맞팔 씨앗";
              else role = "다중 허브 거점";
            }
            outliers.push({ n, grp, deg: deg[u], m: mCnt[u], d: dCnt[u], spoke, cov, betw: betw[u], zg, za, role, rCls });
          }
        });
      });
      outliers.sort((a, b) => b.zg - a.zg);

      container.querySelector("#eHubTable").innerHTML =
        '<thead><tr><th>순위</th><th>아이디</th><th>군집</th><th>관계</th><th class="num">연결(맞/단)</th><th class="num">단독 매달림</th><th class="num">1-hop</th><th class="num">매개중심성</th><th class="num">Z(군집/전체)</th><th>역할</th></tr></thead><tbody>' +
        outliers.map((r, i) => {
          const g = GROUP_MAP[r.grp];
          const pill = verifiedOnly ? '<span class="e-pill v">확정 수치</span>' : '<span class="e-pill ' + r.rCls + '">' + r.role + '</span>';
          return '<tr class="clickable" data-hub="' + esc(r.n.id) + '"><td>' + (i + 1) + '</td><td><b>' + esc(maskId(r.n.id)) + '</b></td>' +
            '<td style="color:' + g.color + ';font-weight:600;">' + esc(g.label) + '</td><td>' + (REL_KR[r.n.rel] || r.n.rel) + '</td>' +
            '<td class="num">' + r.deg + ' (' + r.m + '/' + r.d + ')</td><td class="num">' + r.spoke + '</td><td class="num">' + r.cov.toFixed(1) + '%</td>' +
            '<td class="num">' + r.betw.toFixed(3) + '</td><td class="num">' + (r.zg >= 0 ? "+" : "") + r.zg.toFixed(2) + ' / ' + (r.za >= 0 ? "+" : "") + r.za.toFixed(2) + '</td>' +
            '<td>' + pill + '</td></tr>';
        }).join("") + '</tbody>';
    }

    container.querySelector("#eHubTable").addEventListener("click", e => {
      const tr = e.target.closest("tr[data-hub]");
      if (!tr) return;
      activeGroup = "all"; searchQuery = ""; hideMajor = false;
      container.querySelector("#eSearchInput").value = "";
      container.querySelector("#eHideMajorBtn").classList.remove("active");
      selectedId = tr.dataset.hub;
      mapView = "network";
      renderGroupChips();
      if (opts && opts.onSelectTab) opts.onSelectTab("map");
      else setTab("map");
      focusNodeInNetwork(selectedId);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // TAB 4: TIMELINE & LEDGER
    function hashJ(s, seed) {
      let h = seed;
      for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997;
      return (h / 997) - 0.5;
    }

    function evLabel(ev) {
      const short = String(ev.timestamp || "").slice(5);
      const ba = String(ev.before_after || "").replace(/->/g, "→");
      const th = ev.target_handle ? String(ev.target_handle).split("->").map(x => maskId(x.trim())).join("→") : "";
      switch (ev.event_type) {
        case "follow_received": return short + " · " + th + " 맞팔";
        case "follow_sent_by_target": return short + " · " + th + " 팔로우";
        case "followers_count_change": return short + " · 팔로워 " + ba;
        case "follower_identified_as_mutual": return short + " · " + th + " 맞팔 전환";
        case "following_count_change": return short + " · 팔로우 " + ba;
        case "following_replaced": return short + " · " + th;
        default: return short + " · " + ev.event_type;
      }
    }

    function renderLedgerTab() {
      const svg = container.querySelector("#eScatterSvg");
      const W = 980, H = 480, padL = 220, padR = 24, plotW = W - padL - padR;
      const sepY = 258, unkTop = 276, unkBot = 434;
      const evs = EVENTS.slice();
      const topY = 44, botY = 240, step = evs.length > 1 ? (botY - topY) / (evs.length - 1) : 0;
      const evY = evs.map((_, i) => topY + i * step);
      const tsY = {}, handleY = {};
      evs.forEach((ev, i) => {
        tsY[ev.timestamp] = evY[i];
        if (ev.target_handle) {
          String(ev.target_handle).split(",").forEach(h => {
            h = h.trim();
            if (h.includes("->")) h.split("->").forEach(x => { handleY[x.trim()] = evY[i]; });
            else handleY[h] = evY[i];
          });
        }
      });
      const degMap = new Map();
      EDGES.forEach(e => { degMap.set(e.a, (degMap.get(e.a) || 0) + 1); degMap.set(e.b, (degMap.get(e.b) || 0) + 1); });
      const xCats = scatterXMode === "group" ? GROUPS.map(g => g.label) : ["0", "1", "2", "3", "4", "5+"];
      const colW = plotW / xCats.length;

      let out = '<text x="' + (padL - 10) + '" y="22" text-anchor="end" font-size="11" font-weight="700" fill="#6EE7B7">확정 타임라인 (' + evs.length + '건)</text>';
      evs.forEach((ev, i) => {
        out += '<line x1="' + padL + '" y1="' + evY[i] + '" x2="' + (W - padR) + '" y2="' + evY[i] + '" stroke="rgba(255,255,255,0.08)"/>';
        out += '<text x="' + (padL - 10) + '" y="' + (evY[i] + 3.5) + '" text-anchor="end" font-size="10.5" fill="' + (ev.source_type === "user_report" ? "#93C5FD" : "#8E9BB0") + '">' + esc(evLabel(ev)) + '</text>';
      });
      out += '<g class="g-unknown"><line x1="' + padL + '" y1="' + sepY + '" x2="' + (W - padR) + '" y2="' + sepY + '" stroke="rgba(255,255,255,0.22)" stroke-dasharray="5,4"/>' +
        '<text x="' + (padL - 10) + '" y="' + ((unkTop + unkBot) / 2) + '" text-anchor="end" font-size="11.5" font-weight="700" fill="#647085">시각 미확인</text></g>';
      xCats.forEach((cat, i) => {
        out += '<text x="' + (padL + colW * (i + 0.5)) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="11" font-weight="600" fill="#CBD5E1">' + esc(cat) + '</text>';
      });
      NODES.forEach(n => {
        const deg = degMap.get(n.id) || 0;
        const colIdx = scatterXMode === "group" ? GROUPS.findIndex(g => g.key === n.group) : (deg >= 5 ? 5 : deg);
        const cx = padL + colW * (colIdx + 0.5) + hashJ(n.id, 17) * (colW * 0.62);
        let ty = null;
        if (n.confirmedTime && tsY[n.confirmedTime] != null) ty = tsY[n.confirmedTime];
        else if (handleY[n.id] != null) ty = handleY[n.id];
        const g = GROUP_MAP[n.group];
        if (ty != null) {
          out += '<circle class="e-scdot" data-id="' + esc(n.id) + '" cx="' + cx + '" cy="' + ty + '" r="7" fill="' + g.color + '" stroke="#fff" stroke-width="1.6" style="cursor:pointer"/>';
          out += '<text x="' + cx + '" y="' + (ty - 11) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FDE68A">' + esc(maskId(n.id)) + '</text>';
        } else {
          const cy = unkTop + 14 + (hashJ(n.id, 53) + 0.5) * (unkBot - unkTop - 28);
          out += '<circle class="e-scdot g-unknown" data-id="' + esc(n.id) + '" cx="' + cx + '" cy="' + cy + '" r="' + (4 + Math.min(deg, 8) * 0.45) + '" fill="' + g.color + '" fill-opacity="0.72" style="cursor:pointer"/>';
        }
      });
      svg.innerHTML = out;
      svg.querySelectorAll(".e-scdot").forEach(el => {
        el.onclick = () => renderInspector(el.dataset.id, container.querySelector("#eScatterInsp"));
      });

      const verified = CLAIMS.filter(c => c.grade === "verified");
      const stale = CLAIMS.filter(c => c.grade === "stale");
      const filtered = verified.filter(c => {
        if (claimFilter === "obs") return c.source_badge === "[직접 관측]";
        if (claimFilter === "conf") return c.source_badge === "[당사자 확인]";
        return true;
      });
      container.querySelector("#eClaimsDesc").textContent = "확정 " + verified.length + "건 표시 중 (" + filtered.length + "건 필터됨) · 구버전 충돌 " + stale.length + "건은 하단 아카이브로 격리";
      const head = '<thead><tr><th>ID</th><th>출처</th><th>대상</th><th>유형</th><th>내용</th><th>관측 시각</th><th>비고</th></tr></thead>';
      container.querySelector("#eClaimsTable").innerHTML = head + '<tbody>' + filtered.map(c =>
        '<tr><td><code>' + esc(c.claim_id) + '</code></td>' +
        '<td><span class="e-tag">' + esc(c.source_badge.replace(/[\[\]]/g, "")) + '</span></td>' +
        '<td><b>' + esc(NODE_MAP[c.subject] ? maskId(c.subject) : c.subject) + '</b></td>' +
        '<td><code>' + esc(c.predicate) + '</code></td>' +
        '<td>' + esc(NODE_MAP[c.object] ? maskId(c.object) : c.object) + '</td>' +
        '<td style="white-space:nowrap;color:var(--muted);">' + esc(c.observed_at || "—") + '</td>' +
        '<td style="color:var(--muted);">' + maskInline(esc(c.note)) + '</td></tr>'
      ).join("") + '</tbody>';

      container.querySelector("#eArchiveWrap").innerHTML =
        '<div class="e-table-wrap"><table class="e-table">' + head + '<tbody>' + stale.map(c =>
          '<tr><td><code>' + esc(c.claim_id) + '</code></td><td><span class="e-pill s">아카이브</span></td>' +
          '<td><b>' + esc(c.subject) + '</b></td><td><code>' + esc(c.predicate) + '</code></td><td>' + esc(c.object) + '</td>' +
          '<td>' + esc(c.observed_at || "—") + '</td><td style="color:var(--muted);">' + esc(c.note) + '</td></tr>'
        ).join("") + '</tbody></table></div>';
    }

    container.querySelector("#eScatterSeg").addEventListener("click", e => {
      const b = e.target.closest(".e-seg-btn");
      if (!b) return;
      scatterXMode = b.dataset.xmode;
      container.querySelectorAll("#eScatterSeg .e-seg-btn").forEach(x => x.classList.toggle("active", x.dataset.xmode === scatterXMode));
      renderLedgerTab();
    });

    container.querySelector("#eClaimFilterSeg").addEventListener("click", e => {
      const b = e.target.closest(".e-seg-btn");
      if (!b) return;
      claimFilter = b.dataset.cf;
      container.querySelectorAll("#eClaimFilterSeg .e-seg-btn").forEach(x => x.classList.toggle("active", x.dataset.cf === claimFilter));
      renderLedgerTab();
    });

    container.querySelector("#eArchiveToggle").addEventListener("click", e => {
      const w = container.querySelector("#eArchiveWrap");
      w.hidden = !w.hidden;
      e.currentTarget.textContent = w.hidden ? "아카이브·충돌 로그 보기" : "아카이브·충돌 로그 숨기기";
    });

    function setTab(tabKey) {
      activeTab = tabKey;
      container.querySelectorAll(".e-view").forEach(v => v.classList.toggle("active", v.id === "etab-" + tabKey));
      if (tabKey === "map") { renderMapTab(); applyTf(); }
      if (tabKey === "verify") renderVerifyTab();
      if (tabKey === "clusters") renderClustersTab();
      if (tabKey === "ledger") renderLedgerTab();
    }

    renderGroupChips();
    setTab(activeTab);

    return {
      sync: function (next) {
        if (next.verifiedOnly !== undefined) verifiedOnly = Boolean(next.verifiedOnly);
        if (next.maskHandles !== undefined) maskHandles = Boolean(next.maskHandles);
        setTab(next.expertTab || activeTab);
      },
      cleanup: function () { ac.abort(); }
    };
  }

  window.ExpertView = { mountExpertView };
})();
