(function () {
  const EXPERT_HTML = `
<div class="expert-nav">
  <div class="mode-tabs" id="modeTabs">
    <button class="mode-tab active" data-tab="graph">지도 보기</button>
    <button class="mode-tab" data-tab="radial">원형 지도</button>
    <button class="mode-tab" data-tab="compare">구조 비교 &amp; 경보</button>
    <button class="mode-tab" data-tab="timeline">타임라인 · 산점도</button>
  </div>
</div>
<div class="wrap">
  <!-- TAB 1: GRAPH -->
  <div class="view active" id="tab-graph">
    <div class="card">
      <h2>🗺️ 관측 관계 지도 <span class="badge g-v">🟢 확정</span> <span class="badge g-i">🟡 추정</span> <span class="badge g-u">⚪ 미확인</span></h2>
      <p class="sub" id="graphSub"></p>
      <div class="controls">
        <div class="chips group-chips" id="groupChips"></div>
        <div class="search-row">
          <input class="search-input" id="searchInput" placeholder="아이디 · 이름 · 바이오 · 경보 검색..." />
          <button class="btn" id="toggleMajorBtn">대형 매체 숨기기</button>
          <button class="btn hide-in-verified" id="toggleArchiveBtn">아카이브 엣지(1)</button>
        </div>
      </div>
      <div class="legend-row" id="groupLegend"></div>
      <div class="legend-row" id="styleLegend"></div>
      <div class="svg-wrap" id="graphWrap">
        <svg id="graphSvg" viewBox="0 0 1800 1200">
          <g id="graphViewport">
            <g id="clusterLabelsLayer"></g>
            <g id="edgesLayer"></g>
            <g id="nodesLayer"></g>
          </g>
        </svg>
        <div class="zoom-float">
          <button class="btn" id="gZoomOut">−</button>
          <button class="btn" id="gZoomIn">+</button>
          <button class="btn" id="gReset">전체</button>
        </div>
      </div>
      <div class="detail-box" id="graphDetail">노드를 누르면 🟢 확정 / 🟡 추정 / ⚪ 미확인을 분리한 속성이 표시됩니다.</div>
    </div>
  </div>

  <!-- TAB 2: RADIAL -->
  <div class="view" id="tab-radial">
    <div class="card">
      <h2 id="radialTitle">🎯 원형 지도 <span class="badge g-v">🟢 확정</span></h2>
      <p class="sub" id="radialSub"></p>
      <div class="controls">
        <div class="chips group-chips" id="radialGroupChips"></div>
      </div>
      <div class="svg-wrap" id="radialWrap" style="height:560px;">
        <svg id="radialSvg" viewBox="0 0 1400 1400">
          <g id="radialViewport"></g>
        </svg>
        <div class="zoom-float">
          <button class="btn" id="rZoomOut">−</button>
          <button class="btn" id="rZoomIn">+</button>
          <button class="btn" id="rReset">전체</button>
        </div>
      </div>
      <div class="detail-box" id="radialDetail">점을 누르면 중심 계정과의 관계(맞팔·일방)와 3등급 분리 속성이 표시됩니다.</div>
    </div>
  </div>

  <!-- TAB 3: COMPARE & ALERTS -->
  <div class="view" id="tab-compare">
    <div class="card" id="boardCard">
      <h2>🧪 3단 사실 검증 보드 <span class="badge g-v">🟢 확정</span> <span class="badge g-i">🟡 추정</span> <span class="badge g-u">⚪ 미확인</span></h2>
      <p class="sub">모든 항목은 3등급 중 하나만 부여했습니다. 항목을 누르거나 마우스를 올리면 연결된 참조가 표시됩니다. <span class="hide-in-verified">[🟢 확정만 보기] ON에서는 🟢 확정된 사실만 남습니다.</span></p>
      <div class="board" id="boardGrid">
        <div class="board-col v" id="boardV"></div>
        <div class="board-col i g-inferred" id="boardI"></div>
        <div class="board-col u g-unknown" id="boardU"></div>
      </div>
    </div>

    <div class="card" id="ontoMatrixCard">
      <h2>🧩 온톨로지 제약조건 &amp; 후보 인물 적합도 매트릭스 <span class="badge g-v">🟢 확정 기준선</span> <span class="badge g-i">🟡 가설 평가</span> <span class="badge g-u">⚪ 미확인 변수</span></h2>
      <p class="sub">온톨로지 6대 제약조건을 기준선으로 정리했습니다.<span class="hide-in-verified"> 후보 행을 누르면 지지 근거·반증이 펼쳐집니다.</span></p>
      <div class="matrix-head">
        <h3>🧱 온톨로지 6대 제약조건 체크바</h3>
        <span class="quiet" style="font-size:11px;font-weight:600;">Constraint Baseline</span>
      </div>
      <div id="constraintBar" class="constraint-bar"></div>
      <div class="banner only-verified-note verified-only-note">🟢 확정만 보기 모드에서는 가설 적합도 매트릭스가 숨겨집니다. 위 🟢 확정 제약조건만 표시됩니다.</div>
      <div class="matrix-block hide-in-verified" id="fitMatrixBlock">
        <div class="matrix-head">
          <h3>후보 인물 유형별 적합도 매트릭스</h3>
          <span class="badge g-i">🟡 추정(가설 평가) — 특정인 단정 금지</span>
        </div>
        <p class="fit-legend">셀 색: <span class="fit fit-high">높음</span> <span class="fit fit-mid">중간</span> <span class="fit fit-low">낮음</span> <span class="fit fit-vlow">매우 낮음</span> · 행을 누르면 상세 근거가 펼쳐집니다.</p>
        <table class="fit-matrix" id="fitMatrixTable"></table>
      </div>
      <div class="unknown-trigger-block hide-in-verified" id="unknownTriggerBlock"></div>
    </div>

    <div class="grid2">
      <div class="card">
        <h2>📊 7개 연결 컴포넌트별 관계 구성 <span class="badge g-v">🟢 확정</span></h2>
        <p class="sub" id="compBarSub"></p>
        <svg id="compBarSvg" viewBox="0 0 640 310" style="height:290px;"></svg>
      </div>
      <div class="card">
        <h2>⚖️ 3대 주요 군집 구조 비교 <span class="badge g-v">🟢 확정 수치</span></h2>
        <p class="sub" id="majorCmpSub"></p>
        <svg id="majorCompareSvg" viewBox="0 0 640 310" style="height:290px;"></svg>
        <div class="detail-box" id="summaryBox" style="margin-top:8px;"></div>
      </div>
    </div>

    <div class="card hide-in-verified">
      <h2>🚨 온톨로지 가설 경보 <span class="badge g-i">🟡 추정</span></h2>
      <p class="sub">아래 가설은 전부 🟡 추정이며 근거와 확신도를 병기했습니다.</p>
      <div class="grid2" id="alertsGrid"></div>
      <div class="banner u g-unknown" id="alertFootnote" style="margin-top:10px;margin-bottom:0;"></div>
    </div>

    <div class="card">
      <h2>🧾 클레임 원장 — 등급별 <span class="badge g-v">🟢 확정</span></h2>
      <p class="sub" id="claimsSub"></p>
      <div style="overflow-x:auto;">
        <table class="stat-table" id="claimsTable"></table>
      </div>
      <div class="hide-in-verified" style="margin-top:10px;">
        <button class="btn" id="archiveToggleBtn">🗄 아카이브·충돌 로그 보기</button>
        <div id="archivePanel" class="archive-panel" style="display:none;"></div>
      </div>
    </div>

    <div class="card" id="outlierCard">
      <h2>🎯 특정 인물 쏠림(튀는 허브) 이상치 표 <span class="badge g-v">🟢 확정 수치</span> <span class="badge g-i">🟡 패턴 배지</span></h2>
      <div class="grade-notes">
        <p class="gn v"><span class="badge g-v">🟢 확정</span> <span class="src-tag src-obs">[직접 관측]</span> 대형매체 제외 관측 연결선 기준. 조건: A(군집 Z≥2.0) · B(전체 Z≥2.0) · C(N≥10 &amp; 1-hop≥50%). 행을 누르면 지도 보기에서 1-hop 하이라이트.</p>
        <p class="gn i g-inferred"><span class="badge g-i">🟡 추정</span> 패턴 배지는 관측 수치를 해석한 라벨임 (확신도: 중간).</p>
        <p class="gn u g-unknown"><span class="badge g-u">⚪ 미확인</span> 부분 로드·비공개·제한 구간은 현재 관측 범위 내 미관측.</p>
      </div>
      <div style="overflow-x:auto;">
        <table class="stat-table" id="outlierHubTable"></table>
      </div>
    </div>
  </div>

  <!-- TAB 4: TIMELINE & SCATTER -->
  <div class="view" id="tab-timeline">
    <div class="card">
      <h2>⏱️ 확정 사건 타임라인 · 시각 미확인 분리 산점도 <span class="badge g-v">🟢 확정</span> <span class="badge g-u">⚪ 미확인</span></h2>
      <p class="sub"><span class="badge g-v">🟢 확정</span> 위 시간축에는 관측 시각이 확인된 사건만 배치했습니다. <span class="g-unknown"><span class="badge g-u">⚪ 미확인</span> 시각이 없는 노드는 아래 영역에 분리 배치했습니다.</span></p>
      <div class="chips" id="scatterModeChips" style="margin-bottom:8px;">
        <button class="chip active" data-xmode="group">1. 7개 그룹별</button>
        <button class="chip" data-xmode="degree">2. 연결선 수</button>
      </div>
      <div class="svg-wrap" style="height:500px;">
        <svg id="scatterSvg" viewBox="0 0 980 500"></svg>
      </div>
      <div class="detail-box" id="scatterDetail">점을 누르면 확인 시각과 출처 근거가 3등급으로 분리 표시됩니다.</div>
    </div>
  </div>
</div>`;

  function mountExpertView(container, data, opts) {
    const ac = new AbortController();
    const signal = ac.signal;
    container.innerHTML = EXPERT_HTML;

    const D = data;
    const NODES = D.nodes || [];
    const ACTIVE_EDGES = D.edges || [];
    const ARCHIVE_EDGES = D.archiveEdges || [];
    const BIO_CLUES = D.bioClues || [];
    const CLAIMS = D.claims || [];
    const EVENTS = (D.meta && D.meta.timeline_events) || [];
    const BOARD = D.board || { verified: [], inferred: [], unknown: [] };
    const ARCHIVE = (D.meta && D.meta.archive) || [];
    const GC = (D.meta && D.meta.grade_counts) || {};
    const COPY = D.copy || {};
    const EXP_COPY = COPY.expert || {};
    const GRP_LABELS = COPY.groupLabels || {};
    const TARGET_HANDLE = COPY.targetHandle || (D.meta && D.meta.account && D.meta.account.handle) || "target";
    const SNAP_TEXT = (D.meta && D.meta.account && D.meta.account.observed_at) || "";

    let verifiedOnly = Boolean(opts && opts.verifiedOnly);
    let maskHandles = opts && opts.maskHandles !== undefined ? Boolean(opts.maskHandles) : true;
    let activeTab = "graph";

    const GROUPS = [
      { key: "pohang_daegu", label: GRP_LABELS.pohang_daegu || "그룹1", color: "#34D399" },
      { key: "sumin", label: GRP_LABELS.sumin || "그룹2", color: "#60A5FA" },
      { key: "yushin", label: GRP_LABELS.yushin || "그룹3", color: "#FBBF24" },
      { key: "rescene", label: GRP_LABELS.rescene || "그룹4", color: "#A78BFA" },
      { key: "small", label: GRP_LABELS.small || "소묶음", color: "#F472B6" },
      { key: "isolated", label: GRP_LABELS.isolated || "고립", color: "#9CA3AF" },
      { key: "major", label: GRP_LABELS.major || "대형매체", color: "#38BDF8" },
    ].map(g => Object.assign({}, g, { count: NODES.filter(n => n.group === g.key).length }));
    const GROUP_MAP = Object.fromEntries(GROUPS.map(g => [g.key, g]));
    const NODE_MAP = Object.fromEntries(NODES.map(n => [n.id, n]));

    function esc(s) {
      return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    // Trailing handle masker (keeps first 3-4 chars, masks the back with *)
    function maskHandleStr(id) {
      const s = String(id || "");
      if (!maskHandles || !s || s === TARGET_HANDLE) return s;
      if (s.includes("****")) return s;
      if (s.length <= 3) return s[0] + "**";
      const keep = Math.min(4, Math.max(2, Math.floor(s.length * 0.4)));
      return s.slice(0, keep) + "*".repeat(Math.min(6, s.length - keep));
    }

    // Mask handles inside free text / HTML snippets when maskHandles is ON
    const ALL_NODE_IDS_SORTED = NODES.map(n => n.id).filter(id => id && id !== TARGET_HANDLE && !id.includes("*")).sort((a, b) => b.length - a.length);
    function maskInlineHandles(html) {
      if (!maskHandles || !html) return html;
      let out = String(html);
      // Mask @mentions
      out = out.replace(/@([A-Za-z0-9._]{3,30})/g, (_, h) => "@" + maskHandleStr(h));
      // Mask known node handles inside <code>...</code> or standalone
      out = out.replace(/<code>([^<]+)<\/code>/g, (_, inner) => {
        if (NODE_MAP[inner]) return "<code>" + esc(maskHandleStr(inner)) + "</code>";
        let res = inner;
        ALL_NODE_IDS_SORTED.forEach(nid => {
          if (res.includes(nid)) res = res.split(nid).join(maskHandleStr(nid));
        });
        return "<code>" + res + "</code>";
      });
      return out;
    }

    function gradeBadge(g) {
      if (g === "verified") return '<span class="badge g-v">🟢 확정</span>';
      if (g === "inferred") return '<span class="badge g-i">🟡 추정</span>';
      if (g === "unknown") return '<span class="badge g-u">⚪ 미확인</span>';
      return '<span class="badge g-s">🗄 아카이브</span>';
    }
    function srcTag(t) {
      if (t === "[당사자 확인]" || t === "[사용자 확인]") return '<span class="src-tag src-conf">' + esc(t) + '</span>';
      if (t === "[직접 관측]") return '<span class="src-tag src-obs">[직접 관측]</span>';
      return '<span class="src-tag src-unk">' + esc(t || "출처 미확인") + '</span>';
    }
    const REL_KR = { mutual: "맞팔", following_only: "일방 팔로잉", follower_only: "일방 팔로워" };

    // Header stats
    const mutualN = NODES.filter(n => n.rel === "mutual").length;
    const followingOnlyN = NODES.filter(n => n.rel === "following_only").length;
    const followerOnlyN = NODES.filter(n => n.rel === "follower_only").length;
    const scannedN = NODES.filter(n => n.scan === "scanned").length;
    const failedN = NODES.filter(n => n.scan === "failed").length;
    const unscannedN = NODES.filter(n => n.scan === "unscanned").length;
    const edgeVerifiedN = ACTIVE_EDGES.filter(e => e.verifiedFrom !== "unknown").length;
    const edgeUnknownN = ACTIVE_EDGES.filter(e => e.verifiedFrom === "unknown").length;
    const bySrc = { both: 0, target_followers: 0, source_following: 0, unknown: 0 };
    ACTIVE_EDGES.forEach(e => { bySrc[e.verifiedFrom] = (bySrc[e.verifiedFrom] || 0) + 1; });

    const gTabBtn = container.querySelector('.mode-tab[data-tab="graph"]');
    if (gTabBtn) gTabBtn.textContent = "지도 보기 (" + NODES.length + ")";

    const statsEl = document.getElementById("expertHeaderStats");
    if (statsEl) {
      statsEl.innerHTML =
        '<span class="badge g-v">🟢 확정</span> <span class="src-tag src-obs">[직접 관측]</span> ' + esc(SNAP_TEXT) + ' 스냅샷 기준 · ' +
        '팔로워 ' + (mutualN + followerOnlyN) + '(맞팔 ' + mutualN + ' + 일방 ' + followerOnlyN + ') · ' +
        '팔로잉 ' + (mutualN + followingOnlyN) + ' · 합집합 ' + NODES.length + ' · ' +
        '연결선 ' + ACTIVE_EDGES.length + '(🟢 실선 ' + edgeVerifiedN + ' / ⚪ 회색 점선 ' + edgeUnknownN + ') · ' +
        '스캔 ' + scannedN + ' / 수집 실패 ' + failedN + ' / 미스캔 ' + unscannedN;
    }

    document.getElementById("graphSub").innerHTML =
      '<span class="badge g-v">🟢 확정</span> 노드 ' + NODES.length + '명과 관계는 [직접 관측] 값입니다. 연결선 ' + ACTIVE_EDGES.length + '건 중 출처 확인 ' + edgeVerifiedN + '건 = 실선. ' +
      '<span class="g-unknown"><span class="badge g-u">⚪ 미확인</span> 출처 미확인 ' + edgeUnknownN + '건 = 회색 점선.</span> ' +
      '<span class="g-inferred"><span class="badge g-i">🟡 추정</span> 바이오 @멘션 ' + BIO_CLUES.length + '건 = 노란 파선.</span>';

    document.getElementById("groupLegend").innerHTML =
      GROUPS.map(g => '<span class="legend-item"><i class="dot" style="background:' + g.color + '"></i> ' + esc(g.label) + '(' + g.count + ')</span>').join("") +
      '<span class="legend-item">★ 핵심 맞팔 허브</span>';

    document.getElementById("styleLegend").innerHTML =
      '<span class="legend-item"><svg class="lg" viewBox="0 0 30 8" width="30" height="8"><line x1="0" y1="4" x2="30" y2="4" class="edge-line mutual"/></svg> 실선 = 🟢 확정 연결 (' + edgeVerifiedN + ')</span>' +
      '<span class="legend-item hide-in-verified"><svg class="lg" viewBox="0 0 30 8" width="30" height="8"><line x1="0" y1="4" x2="30" y2="4" class="edge-line unknown"/></svg> 회색 점선 = ⚪ 출처 미확인 (' + edgeUnknownN + ')</span>' +
      '<span class="legend-item hide-in-verified"><svg class="lg" viewBox="0 0 30 8" width="30" height="8"><line x1="0" y1="4" x2="30" y2="4" class="edge-line clue"/></svg> 노란 파선 = 🟡 추정 연결 (' + BIO_CLUES.length + ')</span>' +
      '<span class="legend-item">● 초록 점 = 🟢 확정 태그</span>' +
      '<span class="legend-item hide-in-verified">● 노랑 점 = 🟡 추정 태그 · ● 회색 점 = ⚪ 미확인</span>';

    document.getElementById("radialTitle").innerHTML = '🎯 원형 지도 (' + esc(TARGET_HANDLE) + ' 중심 ' + NODES.length + '명) <span class="badge g-v">🟢 확정</span>';
    document.getElementById("radialSub").innerHTML =
      '<span class="badge g-v">🟢 확정</span> <span class="src-tag src-obs">[직접 관측]</span> ' + esc(SNAP_TEXT) + ' — 안쪽 링: <b>맞팔 ' + mutualN + '명</b> · 바깥 링: <b>일방 ' + (followingOnlyN + followerOnlyN) + '명</b> (일방 팔로잉 ' + followingOnlyN + ' + 일방 팔로워 ' + followerOnlyN + '). 마름모/분홍 테두리: 일방 팔로워 ' + followerOnlyN + '명.' +
      ' <span class="g-unknown"><span class="badge g-u">⚪ 미확인</span> 비공개·제한·미스캔 내부 목록은 현재 관측 범위 내 미확인.</span>';

    document.getElementById("compBarSub").textContent = "🟢 확정 [직접 관측] " + SNAP_TEXT + " — 활성 노드 " + NODES.length + "명의 관측 관계 누적 분포";
    document.getElementById("majorCmpSub").textContent = "🟢 확정 [직접 관측] " + SNAP_TEXT + " — 3대 주요 군집 관측 수치";

    // Tab switching
    document.getElementById("modeTabs").addEventListener("click", e => {
      const btn = e.target.closest(".mode-tab");
      if (!btn) return;
      container.querySelectorAll(".mode-tab").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeTab = btn.dataset.tab;
      container.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
      document.getElementById("tab-" + activeTab).classList.add("active");
      refreshActiveTab();
    });

    // State for Tab 1 & 2
    let activeGroup = "all";
    let searchQuery = "";
    let hideMajor = false;
    let showArchive = false;
    let selectedId = null;

    const GRAPH_DETAIL_DEFAULT = document.getElementById("graphDetail").innerHTML;
    const RADIAL_DETAIL_DEFAULT = document.getElementById("radialDetail").innerHTML;
    function resetDetail(elId, defHtml) { const el = document.getElementById(elId); if (el) el.innerHTML = defHtml; }

    function syncGroupChips() {
      container.querySelectorAll(".group-chips .chip").forEach(c => c.classList.toggle("active", c.dataset.grp === activeGroup));
    }
    function buildGroupChips(el) {
      el.innerHTML = '<button class="chip" data-grp="all">전체 (' + NODES.length + ')</button>' +
        GROUPS.map(g => '<button class="chip" data-grp="' + g.key + '"><span class="dot" style="background:' + g.color + '"></span>' + esc(g.label) + '(' + g.count + ')</button>').join("");
      el.addEventListener("click", e => {
        const b = e.target.closest(".chip");
        if (!b) return;
        activeGroup = activeGroup === b.dataset.grp ? "all" : b.dataset.grp;
        syncGroupChips();
        renderGraph();
        if (activeTab === "radial") renderRadial();
      });
    }
    buildGroupChips(document.getElementById("groupChips"));
    buildGroupChips(document.getElementById("radialGroupChips"));
    syncGroupChips();

    document.getElementById("searchInput").addEventListener("input", e => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderGraph();
    });
    document.getElementById("toggleMajorBtn").addEventListener("click", e => {
      hideMajor = !hideMajor;
      e.target.classList.toggle("active", hideMajor);
      renderGraph();
    });
    document.getElementById("toggleArchiveBtn").addEventListener("click", e => {
      showArchive = !showArchive;
      e.target.classList.toggle("active", showArchive);
      renderGraph();
    });

    // Pan & Zoom
    let gTx = 0, gTy = 0, gScale = 1;
    const graphViewport = document.getElementById("graphViewport");
    function applyGraphTf() { graphViewport.setAttribute("transform", "translate(" + gTx + "," + gTy + ") scale(" + gScale + ")"); }

    let rTx = 0, rTy = 0, rScale = 1;
    const radialVp = document.getElementById("radialViewport");
    function applyRadialTf() { radialVp.setAttribute("transform", "translate(" + rTx + "," + rTy + ") scale(" + rScale + ")"); }

    function attachPanZoom(wrapId, getTf, setTf, applyFn) {
      const wrap = document.getElementById(wrapId);
      const TAP_SLOP = 6;
      const pointers = new Set();
      let panId = null, pinchDist = 0, downX = 0, downY = 0, lastX = 0, lastY = 0, movedFar = false, suppressClick = false;
      wrap.addEventListener("pointerdown", e => {
        suppressClick = false;
        if (e.target && e.target.closest && e.target.closest("button")) return;
        pointers.add(e.pointerId);
        if (pointers.size === 1) { panId = e.pointerId; downX = lastX = e.clientX; downY = lastY = e.clientY; movedFar = false; }
        else { panId = null; }
      });
      window.addEventListener("pointermove", e => {
        if (!pointers.has(e.pointerId) || panId !== e.pointerId || pointers.size > 1) return;
        if (!movedFar) {
          if (Math.hypot(e.clientX - downX, e.clientY - downY) < TAP_SLOP) return;
          movedFar = true; suppressClick = true; lastX = e.clientX; lastY = e.clientY; return;
        }
        const tf = getTf();
        setTf(tf.tx + (e.clientX - lastX) * 1.5, tf.ty + (e.clientY - lastY) * 1.5, tf.s);
        lastX = e.clientX; lastY = e.clientY; applyFn();
      }, { signal });
      const endPointer = e => { pointers.delete(e.pointerId); if (panId === e.pointerId) panId = null; };
      window.addEventListener("pointerup", endPointer, { signal });
      window.addEventListener("pointercancel", endPointer, { signal });
      wrap.addEventListener("click", e => { if (!suppressClick) return; suppressClick = false; e.stopPropagation(); e.preventDefault(); }, true);
      wrap.addEventListener("wheel", e => {
        e.preventDefault();
        const tf = getTf();
        setTf(tf.tx, tf.ty, Math.max(0.5, Math.min(4.5, tf.s * (e.deltaY < 0 ? 1.12 : 0.89))));
        applyFn();
      }, { passive: false });
      wrap.addEventListener("touchstart", e => {
        if (e.touches.length === 2) pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      }, { passive: true });
      wrap.addEventListener("touchmove", e => {
        if (e.touches.length === 2 && pinchDist > 0) {
          const nd = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
          const tf = getTf();
          setTf(tf.tx, tf.ty, Math.max(0.5, Math.min(4.5, tf.s * (nd / pinchDist))));
          pinchDist = nd; applyFn();
        }
      }, { passive: true });
      wrap.addEventListener("touchend", e => { if (e.touches.length < 2) pinchDist = 0; }, { passive: true });
      wrap.addEventListener("touchcancel", () => { pinchDist = 0; }, { passive: true });
    }
    attachPanZoom("graphWrap", () => ({ tx: gTx, ty: gTy, s: gScale }), (x, y, s) => { gTx = x; gTy = y; gScale = s; }, applyGraphTf);
    attachPanZoom("radialWrap", () => ({ tx: rTx, ty: rTy, s: rScale }), (x, y, s) => { rTx = x; rTy = y; rScale = s; }, applyRadialTf);
    document.getElementById("gZoomIn").onclick = () => { gScale = Math.min(4.5, gScale * 1.25); applyGraphTf(); };
    document.getElementById("gZoomOut").onclick = () => { gScale = Math.max(0.5, gScale * 0.8); applyGraphTf(); };
    document.getElementById("gReset").onclick = () => { gTx = 0; gTy = 0; gScale = 1; applyGraphTf(); };
    document.getElementById("rZoomIn").onclick = () => { rScale = Math.min(4.5, rScale * 1.25); applyRadialTf(); };
    document.getElementById("rZoomOut").onclick = () => { rScale = Math.max(0.5, rScale * 0.8); applyRadialTf(); };
    document.getElementById("rReset").onclick = () => { rTx = 0; rTy = 0; rScale = 1; applyRadialTf(); };

    function nodeSearchHay(n) {
      const tags = [].concat(n.verifiedTags || [], n.unknownTags || [], (n.inferences || []).map(f => f.text)).join(" ");
      return (n.id + " " + maskHandleStr(n.id) + " " + n.name + " " + n.bio + " " + n.note + " " + n.uiCategory + " " + tags).toLowerCase();
    }
    function nodeVisible(n) {
      if (hideMajor && n.group === "major") return false;
      if (activeGroup !== "all" && n.group !== activeGroup) return false;
      if (searchQuery && !nodeSearchHay(n).includes(searchQuery)) return false;
      return true;
    }
    function radialNodeVisible(n) {
      if (hideMajor && n.group === "major") return false;
      if (activeGroup !== "all" && n.group !== activeGroup) return false;
      return true;
    }

    function nodeMark(n) {
      if (n.unknownTags && n.unknownTags.length) return "u";
      if (n.inferenceTags && n.inferenceTags.length) return "i";
      if (n.verifiedTags && n.verifiedTags.length) return "v";
      return null;
    }

    function showNodeDetail(id, targetElId) {
      const n = NODE_MAP[id];
      if (!n) return;
      const grp = GROUP_MAP[n.group];
      const neighbors = [];
      ACTIVE_EDGES.forEach(e => {
        if (verifiedOnly && e.verifiedFrom === "unknown") return;
        if (e.a === id) neighbors.push({ id: e.b, type: e.type, vf: e.verifiedFrom });
        else if (e.b === id) neighbors.push({ id: e.a, type: e.type, vf: e.verifiedFrom });
      });
      const nv = neighbors.filter(x => x.vf !== "unknown").length;
      const nu = neighbors.length - nv;
      const sameGrp = NODES.filter(x => x.group === n.group).length;
      const cov = n.isHub ? (((neighbors.filter(x => NODE_MAP[x.id] && NODE_MAP[x.id].group === n.group).length + 1) / sameGrp) * 100).toFixed(1) : "";
      const relKr = REL_KR[n.rel] || n.rel;
      const refs = (n.claimRefs || []).join(", ");

      const profLine = (n.scan === "unscanned")
        ? '프로필 수치: <span class="badge g-u">⚪ 미확인</span> (미스캔)'
        : '공개: ' + esc(n.vis) + ' · 스캔: ' + esc(n.scan) + ' · 게시물 ' + esc(n.posts || "-") + ' / 팔로워 ' + esc(n.followers || "-") + ' / 팔로우 ' + esc(n.following || "-") + (cov ? ' · 1-hop 커버리지 ' + cov + '%' : "");

      const nbHtml = neighbors.slice(0, 12).map(x => esc(maskHandleStr(x.id)) + '(' + (x.type === "mutual" ? "↔" : (x.vf === "unknown" ? "⚪" : "→")) + ')').join(", ");

      let html = '<div class="dh"><div><b>' + esc(maskHandleStr(n.id)) + '</b> ' + (n.name ? '(' + esc(n.name) + ')' : '') + '</div>' +
        '<div><span class="badge g-v">🟢 확정</span> <span style="color:' + grp.color + ';font-weight:700;">' + esc(grp.label) + ' · ' + relKr + '</span></div></div>';

      html += '<div class="dt-sec dt-v">' +
        '<div class="sec-head"><span class="badge g-v">🟢 확정</span> ' + srcTag("[직접 관측]") + ' <span class="quiet">스냅샷 ' + esc(SNAP_TEXT) + '</span></div>' +
        '<div class="kv">' + profLine + '</div>' +
        '<div class="kv">관계: <b>' + relKr + '</b></div>' +
        (n.uiCategory ? '<div class="kv">UI 카테고리 원문: <b>' + esc(n.uiCategory) + '</b></div>' : '') +
        (n.extLink ? '<div class="kv">외부링크(비활성 텍스트): <code>' + esc(n.extLink) + '</code></div>' : '') +
        (n.bio ? '<div class="kv">프로필 요약: ' + maskInlineHandles(esc(n.bio)) + '</div>' : '') +
        (n.confirmedTime ? '<div class="kv">확인 시각: <b>' + esc(n.confirmedTime) + '</b> (' + esc(n.timeSource) + ')</div>' : '') +
        (n.verifiedTags || []).map(t => '<div class="kv">• ' + maskInlineHandles(esc(t)) + '</div>').join("") +
        (refs ? '<div class="kv quiet">관련 클레임: ' + esc(refs) + '</div>' : '') +
        '<div class="kv">관측 연결 ' + neighbors.length + '명 (🟢 확정 ' + nv + ' · ⚪ 미확인 ' + nu + '): ' + nbHtml + (neighbors.length > 12 ? ' 외 ' + (neighbors.length - 12) + '명' : '') + '</div>' +
        '</div>';

      if (n.inferences && n.inferences.length) {
        html += '<div class="dt-sec dt-i g-inferred"><div class="sec-head"><span class="badge g-i">🟡 추정</span></div>' +
          n.inferences.map(f => '<div class="kv">• ' + maskInlineHandles(esc(f.text)) + ' <span class="quiet">(근거: ' + maskInlineHandles(esc(f.basis)) + ' · 확신도: ' + esc(f.confidence) + ')</span></div>').join("") +
          '</div>';
      }
      if (n.unknowns && n.unknowns.length) {
        html += '<div class="dt-sec dt-u g-unknown"><div class="sec-head"><span class="badge g-u">⚪ 미확인</span></div>' +
          n.unknowns.map(u => '<div class="kv">• ' + esc(u) + '</div>').join("") + '</div>';
      }
      document.getElementById(targetElId).innerHTML = html;
    }

    function renderGraph() {
      const gCount = k => (GROUP_MAP[k] ? GROUP_MAP[k].count : 0);
      document.getElementById("clusterLabelsLayer").innerHTML =
        '<text x="340" y="52" class="cluster-label" text-anchor="middle">' + esc(GROUP_MAP.sumin.label) + ' (' + gCount("sumin") + ')</text>' +
        '<text x="1280" y="52" class="cluster-label" text-anchor="middle">' + esc(GROUP_MAP.pohang_daegu.label) + ' (' + gCount("pohang_daegu") + ')</text>' +
        '<text x="820" y="52" class="cluster-label" text-anchor="middle">' + esc(GROUP_MAP.small.label) + ' (' + gCount("small") + ')</text>' +
        '<text x="260" y="720" class="cluster-label" text-anchor="middle">' + esc(GROUP_MAP.rescene.label) + ' (' + gCount("rescene") + ')</text>' +
        '<text x="880" y="650" class="cluster-label" text-anchor="middle">' + esc(GROUP_MAP.yushin.label) + ' (' + gCount("yushin") + ')</text>' +
        '<text x="1360" y="650" class="cluster-label" text-anchor="middle">' + esc(GROUP_MAP.isolated.label) + ' (' + gCount("isolated") + ')</text>';

      const visSet = new Set(NODES.filter(nodeVisible).map(n => n.id));
      if (selectedId && !visSet.has(selectedId)) { selectedId = null; resetDetail("graphDetail", GRAPH_DETAIL_DEFAULT); }
      const hlNeighbors = new Set();
      if (selectedId) {
        hlNeighbors.add(selectedId);
        ACTIVE_EDGES.forEach(e => {
          if (verifiedOnly && e.verifiedFrom === "unknown") return;
          if (e.a === selectedId) hlNeighbors.add(e.b);
          if (e.b === selectedId) hlNeighbors.add(e.a);
        });
      }

      let eHtml = "";
      ACTIVE_EDGES.forEach(e => {
        if (!visSet.has(e.a) || !visSet.has(e.b)) return;
        if (hideMajor && (NODE_MAP[e.a].group === "major" || NODE_MAP[e.b].group === "major")) return;
        const isUnknown = e.verifiedFrom === "unknown";
        if (verifiedOnly && isUnknown) return;
        const na = NODE_MAP[e.a], nb = NODE_MAP[e.b];
        const isHl = selectedId && (e.a === selectedId || e.b === selectedId);
        const dim = selectedId && !isHl ? ' style="opacity:0.14"' : "";
        const cls = "edge-line" + (e.type === "mutual" ? " mutual" : " directed") + (isUnknown ? " unknown" : "") + (isHl ? " hl" : "");
        eHtml += '<line x1="' + na.x + '" y1="' + na.y + '" x2="' + nb.x + '" y2="' + nb.y + '" class="' + cls + '"' + dim + '/>';
      });
      if (showArchive && !verifiedOnly) {
        ARCHIVE_EDGES.forEach(e => {
          const na = NODE_MAP[e.a];
          if (!na || !visSet.has(e.a)) return;
          eHtml += '<line x1="' + na.x + '" y1="' + na.y + '" x2="' + (na.x + 85) + '" y2="' + (na.y - 45) + '" class="edge-line archive"/>';
          eHtml += '<circle cx="' + (na.x + 85) + '" cy="' + (na.y - 45) + '" r="6" fill="none" stroke="#F87171" stroke-dasharray="3,2"/>';
          eHtml += '<text x="' + (na.x + 94) + '" y="' + (na.y - 41) + '" font-size="11" fill="#FCA5A5">' + esc(maskHandleStr(e.b)) + ' (아카이브)</text>';
        });
      }
      if (!verifiedOnly) {
        BIO_CLUES.forEach(c => {
          if (!visSet.has(c.a) || !visSet.has(c.b)) return;
          const na = NODE_MAP[c.a], nb = NODE_MAP[c.b];
          eHtml += '<line x1="' + na.x + '" y1="' + na.y + '" x2="' + nb.x + '" y2="' + nb.y + '" class="edge-line clue"/>';
        });
      }
      document.getElementById("edgesLayer").innerHTML = eHtml;

      let nHtml = "";
      NODES.forEach(n => {
        if (!visSet.has(n.id)) return;
        const g = GROUP_MAP[n.group];
        const dim = selectedId && !hlNeighbors.has(n.id) ? 0.2 : 1;
        const r = n.isHub ? 12 : (n.rel === "mutual" ? 8.5 : 6.5);
        const stroke = n.rel === "mutual" ? "#FFFFFF" : (n.rel === "follower_only" ? "#F472B6" : "rgba(255,255,255,0.25)");
        const sw = n.isHub ? 2.6 : (n.rel === "mutual" ? 1.8 : 1.1);
        const mk = nodeMark(n);
        let markSvg = "";
        if (mk) {
          const mc = mk === "v" ? "#34D399" : mk === "i" ? "#FBBF24" : "#9CA3AF";
          markSvg = '<circle class="node-mark mark-' + mk + '" cx="' + (n.x + r) + '" cy="' + (n.y - r) + '" r="4.5" fill="' + mc + '" stroke="#0E1015" stroke-width="1.2"/>';
        }
        const star = n.isHub ? '<text x="' + n.x + '" y="' + (n.y + 4) + '" text-anchor="middle" font-size="11" fill="#0E1015" font-weight="800">★</text>' : "";
        const dash = (n.scan !== "scanned") ? ' stroke-dasharray="3,2"' : "";
        nHtml += '<g class="node-g" data-id="' + esc(n.id) + '" style="cursor:pointer;opacity:' + dim + '">' +
          '<circle cx="' + n.x + '" cy="' + n.y + '" r="' + r + '" fill="' + g.color + '" stroke="' + stroke + '" stroke-width="' + sw + '"' + dash + '/>' +
          star + markSvg +
          '<text x="' + n.x + '" y="' + (n.y + r + 13) + '" text-anchor="middle" class="node-label">' + esc(maskHandleStr(n.id)) + '</text>' +
          '</g>';
      });
      document.getElementById("nodesLayer").innerHTML = nHtml;
    }

    document.getElementById("nodesLayer").addEventListener("click", e => {
      const g = e.target.closest(".node-g");
      if (!g) return;
      const id = g.dataset.id;
      if (selectedId === id) { selectedId = null; resetDetail("graphDetail", GRAPH_DETAIL_DEFAULT); }
      else { selectedId = id; }
      renderGraph();
      if (selectedId) showNodeDetail(selectedId, "graphDetail");
    });

    function onMapBlankClick(e, nodeSel, rerender) {
      if (e.target.closest && e.target.closest(nodeSel)) return;
      if (!selectedId) return;
      selectedId = null;
      resetDetail("graphDetail", GRAPH_DETAIL_DEFAULT);
      resetDetail("radialDetail", RADIAL_DETAIL_DEFAULT);
      rerender();
    }
    document.getElementById("graphSvg").addEventListener("click", e => onMapBlankClick(e, ".node-g", renderGraph));

    function renderRadial() {
      const cx = 700, cy = 700;
      const visList = NODES.filter(radialNodeVisible);
      const visSet = new Set(visList.map(n => n.id));
      if (selectedId && !visSet.has(selectedId)) { selectedId = null; resetDetail("radialDetail", RADIAL_DETAIL_DEFAULT); }
      const hl = new Set();
      if (selectedId) {
        hl.add(selectedId);
        ACTIVE_EDGES.forEach(e => {
          if (verifiedOnly && e.verifiedFrom === "unknown") return;
          if (e.a === selectedId) hl.add(e.b);
          if (e.b === selectedId) hl.add(e.a);
        });
      }
      const markSvg = (n, x, y) => {
        const mk = nodeMark(n);
        if (!mk) return "";
        const mc = mk === "v" ? "#34D399" : mk === "i" ? "#FBBF24" : "#9CA3AF";
        return '<circle class="node-mark mark-' + mk + '" cx="' + (x + 9) + '" cy="' + (y - 9) + '" r="4.5" fill="' + mc + '" stroke="#0E1015" stroke-width="1.2"/>';
      };
      const dimOf = id => (selectedId && !hl.has(id) ? 0.15 : 1);
      const lineOp = id => (selectedId ? (hl.has(id) ? 1 : 0.12) : 1);
      const selRing = (id, x, y, r) => (selectedId === id ? '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="#FBBF24" stroke-width="2.5"/>' : "");

      let out =
        '<circle cx="' + cx + '" cy="' + cy + '" r="220" fill="none" stroke="rgba(255,255,255,0.12)" stroke-dasharray="6,5"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="430" fill="none" stroke="rgba(255,255,255,0.12)"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="590" fill="none" stroke="rgba(255,255,255,0.08)" stroke-dasharray="4,4"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="42" fill="#F87171" stroke="#fff" stroke-width="2.5"/>' +
        '<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#0E1015">' + esc(TARGET_HANDLE) + '</text>';
      const gap = 0.08;
      const layoutGroups = GROUPS.filter(g => visList.some(n => n.group === g.key));
      const total = Math.max(1, visList.length);
      const usable = Math.PI * 2 - gap * layoutGroups.length;
      let cur = -Math.PI / 2;

      layoutGroups.forEach(g => {
        const list = visList.filter(n => n.group === g.key);
        const span = usable * (list.length / total);
        const mid = cur + span / 2;
        out += '<text x="' + (cx + Math.cos(mid) * 655) + '" y="' + (cy + Math.sin(mid) * 655) + '" text-anchor="middle" font-size="14" font-weight="700" fill="' + g.color + '">' + esc(g.label) + ' (' + list.length + ')</text>';

        const inner = list.filter(n => n.rel === "mutual");
        const outer = list.filter(n => n.rel !== "mutual");

        inner.forEach((n, idx) => {
          const a = cur + (span * (idx + 0.5)) / Math.max(1, inner.length);
          const r = 220 + (idx % 2 === 0 ? -12 : 12);
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          out += '<line class="r-spoke" x1="' + cx + '" y1="' + cy + '" x2="' + x + '" y2="' + y + '" stroke="' + g.color + '" stroke-opacity="0.30" stroke-width="1.4" style="opacity:' + lineOp(n.id) + '"/>';
          out += '<g class="r-node" data-id="' + esc(n.id) + '" style="cursor:pointer;opacity:' + dimOf(n.id) + '">' +
            '<circle cx="' + x + '" cy="' + y + '" r="8" fill="' + g.color + '" stroke="#fff" stroke-width="1.6"/>' +
            '<text x="' + (x + Math.cos(a) * 16) + '" y="' + (y + Math.sin(a) * 16) + '" text-anchor="middle" font-size="10" fill="#E5E7EB">' + esc(maskHandleStr(n.id)) + '</text>' +
            markSvg(n, x, y) + selRing(n.id, x, y, 16) + '</g>';
        });

        outer.forEach((n, idx) => {
          const row = idx % 2;
          const a = cur + (span * (idx + 0.5)) / Math.max(1, outer.length);
          const r = row === 0 ? 430 : 540;
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          const shape = n.rel === "follower_only"
            ? '<rect x="' + (x - 7) + '" y="' + (y - 7) + '" width="14" height="14" transform="rotate(45 ' + x + ' ' + y + ')" fill="' + g.color + '" stroke="#F472B6" stroke-width="2"/>'
            : '<circle cx="' + x + '" cy="' + y + '" r="6.5" fill="' + g.color + '" fill-opacity="0.85" stroke="rgba(255,255,255,0.28)" stroke-width="1"/>';
          out += '<line class="r-spoke" x1="' + cx + '" y1="' + cy + '" x2="' + x + '" y2="' + y + '" stroke="' + g.color + '" stroke-opacity="0.10" stroke-dasharray="3,4" style="opacity:' + lineOp(n.id) + '"/>';
          out += '<g class="r-node" data-id="' + esc(n.id) + '" style="cursor:pointer;opacity:' + dimOf(n.id) + '">' + shape + markSvg(n, x, y) + selRing(n.id, x, y, 14) + '</g>';
        });
        cur += span + gap;
      });
      radialVp.innerHTML = out;
      radialVp.querySelectorAll(".r-node").forEach(el => {
        el.onclick = () => {
          const id = el.dataset.id;
          if (selectedId === id) { selectedId = null; resetDetail("radialDetail", RADIAL_DETAIL_DEFAULT); resetDetail("graphDetail", GRAPH_DETAIL_DEFAULT); }
          else { selectedId = id; }
          renderRadial();
          if (selectedId) showNodeDetail(selectedId, "radialDetail");
        };
      });
    }
    document.getElementById("radialSvg").addEventListener("click", e => onMapBlankClick(e, ".r-node", renderRadial));

    // TAB 3: BOARD & MATRIX
    function renderBoard() {
      document.getElementById("boardV").innerHTML =
        '<h3><span class="badge g-v">🟢 확정</span> 확정된 사실</h3><p class="col-sub">기계적 관측 · 당사자 직접 확인만</p>' +
        BOARD.verified.map(it =>
          '<button type="button" class="fact"><span class="fact-text">' + maskInlineHandles(it.text) + '</span>' +
          '<span class="fact-meta">' + srcTag(it.source) + ' ' + esc(it.observed || "") + ' · <code>' + esc(it.id) + '</code></span>' +
          '<span class="fact-tip">🔗 참조: ' + maskInlineHandles(esc(it.ref)) + '</span></button>'
        ).join("");
      document.getElementById("boardI").innerHTML =
        '<h3><span class="badge g-i">🟡 추정</span> 추정·가설</h3><p class="col-sub">근거 ID · 확신도 병기</p>' +
        BOARD.inferred.map(it =>
          '<button type="button" class="fact"><span class="fact-text">' + maskInlineHandles(it.text) + '</span>' +
          '<span class="fact-meta"><b>근거:</b> ' + maskInlineHandles(esc(it.basis)) + ' · <b>확신도:</b> ' + esc(it.confidence) + ' · <code>' + esc(it.id) + '</code></span>' +
          '<span class="fact-tip">🔗 참조: ' + maskInlineHandles(esc(it.ref)) + '</span></button>'
        ).join("");
      document.getElementById("boardU").innerHTML =
        '<h3><span class="badge g-u">⚪ 미확인</span> 미확인·한계</h3><p class="col-sub">사각지대 · 비공개 · 제한</p>' +
        BOARD.unknown.map(it =>
          '<button type="button" class="fact u-item"><span class="fact-text">' + maskInlineHandles(it.text) + '</span>' +
          '<span class="fact-meta"><code>' + esc(it.id) + '</code></span>' +
          '<span class="fact-tip">🔗 참조: ' + maskInlineHandles(esc(it.ref)) + '</span></button>'
        ).join("");
      container.querySelectorAll("#boardGrid .fact").forEach(btn => {
        btn.addEventListener("click", () => {
          const wasOpen = btn.classList.contains("open");
          container.querySelectorAll("#boardGrid .fact.open").forEach(x => x.classList.remove("open"));
          if (!wasOpen) btn.classList.add("open");
        });
      });
    }

    const FIT_COLS = [
      { key: "r1", label: "R1 공간·세대" }, { key: "r2", label: "R2 시간축" },
      { key: "r3", label: "R3 신규 진입" }, { key: "r4", label: "R4 이중 재현" },
      { key: "r5", label: "R5 저속·무공격" }, { key: "r6", label: "R6 DM 무응답" }
    ];
    let openCandidateKey = null;

    function renderOntoMatrix() {
      const constraints = EXP_COPY.constraints || [];
      const candidates = EXP_COPY.candidates || [];
      const triggers = EXP_COPY.unknownTriggers || [];

      document.getElementById("constraintBar").innerHTML = constraints.map(c =>
        '<div class="constraint ' + c.cls + (c.hideInVerified ? ' hide-in-verified' : '') + '">' +
          '<div class="constraint-head"><span class="constraint-id">' + esc(c.id) + '.</span>' +
          '<span class="constraint-title">' + esc(c.title) + '</span>' +
          '<span class="badge ' + c.badgeCls + '">' + esc(c.badge) + '</span></div>' +
          '<div class="constraint-text">' + maskInlineHandles(c.text) + '</div>' +
        '</div>'
      ).join("");

      const head = '<thead><tr><th>후보 인물 유형</th>' + FIT_COLS.map(col => '<th>' + esc(col.label) + '</th>').join("") + '<th>종합 순위</th></tr></thead>';
      const rows = candidates.map(c => {
        const open = openCandidateKey === c.key;
        const cells = FIT_COLS.map(col => {
          const f = c.fits[col.key] || { level: "-", cls: "", note: "" };
          return '<td data-label="' + esc(col.label) + '"><span class="fit-cell"><span class="fit ' + f.cls + '">' + esc(f.level) + '</span>' +
            (f.note ? '<span class="cand-note">(' + esc(f.note) + ')</span>' : '') + '</span></td>';
        }).join("");
        return '<tr class="cand-row' + (open ? ' open' : '') + '" data-cand="' + esc(c.key) + '" tabindex="0" role="button">' +
          '<td class="cand-name" data-label="후보 인물 유형">' + esc(c.name) + '<span class="cand-toggle">' + (open ? '▾' : '▸') + '</span></td>' +
          cells + '<td data-label="종합 순위"><span class="rank ' + c.rankCls + '">' + esc(c.rank) + '</span></td></tr>' +
          '<tr class="cand-detail"' + (open ? '' : ' style="display:none"') + '><td colspan="8"><div class="cand-detail-box">' +
            '<div class="cand-detail-head"><span class="badge g-i">🟡 추정</span> <span class="quiet">가설 평가 상세 · 특정인 단정 금지</span></div>' +
            '<div class="cand-detail-row"><span class="tag tag-summary">• 종합 해석:</span> ' + maskInlineHandles(c.summary) + '</div>' +
            '<div class="cand-detail-row"><span class="tag tag-support">• 지지 근거:</span> ' + maskInlineHandles(esc(c.support)) + '</div>' +
            '<div class="cand-detail-row"><span class="tag tag-contra">• 반증(충돌):</span> ' + maskInlineHandles(esc(c.contra)) + '</div>' +
            '<div class="cand-detail-row"><span class="tag tag-update">• 갱신 메모 (R6):</span> ' + esc(c.updateMemo) + '</div>' +
          '</div></td></tr>';
      }).join("");
      document.getElementById("fitMatrixTable").innerHTML = head + '<tbody>' + rows + '</tbody>';

      document.getElementById("unknownTriggerBlock").innerHTML =
        '<div class="matrix-head"><h3>⚪ 미확인 판별 변수 바</h3> <span class="badge g-u">⚪ 미확인</span></div>' +
        '<div class="trigger-tags">' + triggers.map(t => '<span class="trigger-tag">' + maskInlineHandles(t) + '</span>').join("") + '</div>';
    }

    const fitMatrixTbl = document.getElementById("fitMatrixTable");
    fitMatrixTbl.addEventListener("click", e => {
      const row = e.target.closest(".cand-row");
      if (!row) return;
      openCandidateKey = openCandidateKey === row.dataset.cand ? null : row.dataset.cand;
      renderOntoMatrix();
    });

    function clusterStats(key) {
      const lst = NODES.filter(n => n.group === key);
      const ids = new Set(lst.map(n => n.id));
      const edges = ACTIVE_EDGES.filter(e => ids.has(e.a) && ids.has(e.b));
      const deg = {}; lst.forEach(n => { deg[n.id] = 0; });
      edges.forEach(e => { deg[e.a]++; deg[e.b]++; });
      const mutual = lst.filter(n => n.rel === "mutual").length;
      const posts0 = lst.filter(n => String(n.posts) === "0" || n.posts === "" || n.posts == null).length;
      let hub = lst[0] || { id: "-" };
      lst.forEach(n => { if (deg[n.id] > deg[hub.id]) hub = n; });
      return {
        n: lst.length, mutual,
        mutualPct: lst.length ? mutual / lst.length * 100 : 0,
        hub: hub.id,
        hubCov: lst.length ? ((deg[hub.id] + 1) / lst.length) * 100 : 0,
        density: lst.length > 1 ? (edges.length / (lst.length * (lst.length - 1) / 2)) * 100 : 0,
        posts0Pct: lst.length ? posts0 / lst.length * 100 : 0
      };
    }

    function renderCompare() {
      renderBoard();
      renderOntoMatrix();

      // Alerts from decrypted payload
      document.getElementById("alertsGrid").innerHTML = (EXP_COPY.alerts || []).map(a =>
        '<div class="detail-box" style="margin-top:0;border-color:rgba(251,191,36,0.35);">' +
          '<span class="badge g-i">🟡 추정</span> <b>' + maskInlineHandles(esc(a.title)) + '</b> <span class="quiet">· 확신도: ' + esc(a.conf) + '</span>' +
          '<span class="alert-body">' + a.lines.map(l => "• " + maskInlineHandles(l)).join("<br>") + '</span>' +
        '</div>'
      ).join("");
      document.getElementById("alertFootnote").innerHTML = '<span class="badge g-u">⚪ 미확인</span> ' + maskInlineHandles(EXP_COPY.alertFootnote || "");

      // Chart 1
      const maxTotal = Math.max(1, ...GROUPS.map(g => g.count));
      let h1 = "";
      GROUPS.forEach((g, i) => {
        const lst = NODES.filter(n => n.group === g.key);
        const m = lst.filter(n => n.rel === "mutual").length;
        const fo = lst.filter(n => n.rel === "following_only").length;
        const fl = lst.filter(n => n.rel === "follower_only").length;
        const y = 24 + i * 38, x0 = 135, bw = 420;
        const wm = (m / maxTotal) * bw, wfo = (fo / maxTotal) * bw, wfl = (fl / maxTotal) * bw;
        h1 += '<text x="125" y="' + (y + 15) + '" text-anchor="end" font-size="12" font-weight="600" fill="#E5E7EB">' + esc(g.label) + ' (' + lst.length + ')</text>';
        h1 += '<rect x="' + x0 + '" y="' + y + '" width="' + wm + '" height="20" fill="' + g.color + '" rx="3"/>';
        h1 += '<rect x="' + (x0 + wm) + '" y="' + y + '" width="' + wfo + '" height="20" fill="' + g.color + '" fill-opacity="0.35"/>';
        if (wfl > 0) h1 += '<rect x="' + (x0 + wm + wfo) + '" y="' + y + '" width="' + wfl + '" height="20" fill="#F472B6"/>';
        h1 += '<text x="' + (x0 + wm + wfo + wfl + 6) + '" y="' + (y + 15) + '" font-size="11" fill="#A9B0BC">맞팔 ' + m + ' · 팔로잉 ' + fo + (fl ? ' · 팔로워 ' + fl : '') + '</text>';
      });
      document.getElementById("compBarSvg").innerHTML = h1;

      // Chart 2
      const P = clusterStats("pohang_daegu"), S = clusterStats("sumin"), Y = clusterStats("yushin");
      const metrics = [
        { name: "맞팔 비율(%)", vals: [P.mutualPct, S.mutualPct, Y.mutualPct] },
        { name: "핵심 1인 1-hop(%)", vals: [P.hubCov, S.hubCov, Y.hubCov] },
        { name: "내부 밀도(%)", vals: [P.density, S.density, Y.density] },
        { name: "게시물 0개(%)", vals: [P.posts0Pct, S.posts0Pct, Y.posts0Pct] },
      ];
      const cols = ["#34D399", "#60A5FA", "#FBBF24"];
      const names = [GROUP_MAP.pohang_daegu.label + "(" + P.n + ")", GROUP_MAP.sumin.label + "(" + S.n + ")", GROUP_MAP.yushin.label + "(" + Y.n + ")"];
      let h2 = '<g font-size="11" fill="#A9B0BC">' +
        '<rect x="20" y="8" width="10" height="10" fill="' + cols[0] + '"/><text x="35" y="17">' + esc(names[0]) + '</text>' +
        '<rect x="145" y="8" width="10" height="10" fill="' + cols[1] + '"/><text x="160" y="17">' + esc(names[1]) + '</text>' +
        '<rect x="255" y="8" width="10" height="10" fill="' + cols[2] + '"/><text x="270" y="17">' + esc(names[2]) + '</text></g>';
      metrics.forEach((mt, mi) => {
        const gx = 30 + mi * 152;
        mt.vals.forEach((v, vi) => {
          const bh = (Math.min(v, 100) / 100) * 195, bx = gx + vi * 36, by = 245 - bh;
          h2 += '<rect x="' + bx + '" y="' + by + '" width="28" height="' + bh + '" fill="' + cols[vi] + '" rx="4"/>';
          h2 += '<text x="' + (bx + 14) + '" y="' + (by - 5) + '" text-anchor="middle" font-size="10.5" fill="#E5E7EB">' + v.toFixed(1) + '</text>';
        });
        h2 += '<text x="' + (gx + 48) + '" y="268" text-anchor="middle" font-size="11.5" font-weight="600" fill="#E5E7EB">' + mt.name + '</text>';
      });
      document.getElementById("majorCompareSvg").innerHTML = h2;

      document.getElementById("summaryBox").innerHTML =
        '<div class="gn v"><div class="sec-head"><span class="badge g-v">🟢 확정</span> ' + srcTag("[직접 관측]") + '</div>' +
        '<div class="kv">• ' + esc(GROUP_MAP.pohang_daegu.label) + ' ' + P.n + '명: 맞팔 ' + P.mutualPct.toFixed(1) + '% · 핵심(<code>' + esc(maskHandleStr(P.hub)) + '</code>) 1-hop ' + P.hubCov.toFixed(1) + '% · 밀도 ' + P.density.toFixed(1) + '% · 게시물0 ' + P.posts0Pct.toFixed(1) + '%</div>' +
        '<div class="kv">• ' + esc(GROUP_MAP.sumin.label) + ' ' + S.n + '명: 맞팔 ' + S.mutualPct.toFixed(1) + '% · 핵심(<code>' + esc(maskHandleStr(S.hub)) + '</code>) 1-hop ' + S.hubCov.toFixed(1) + '% · 밀도 ' + S.density.toFixed(1) + '% · 게시물0 ' + S.posts0Pct.toFixed(1) + '%</div>' +
        '<div class="kv">• ' + esc(GROUP_MAP.yushin.label) + ' ' + Y.n + '명: 맞팔 ' + Y.mutualPct.toFixed(1) + '% · 핵심(<code>' + esc(maskHandleStr(Y.hub)) + '</code>) 1-hop ' + Y.hubCov.toFixed(1) + '% · 밀도 ' + Y.density.toFixed(1) + '% · 게시물0 ' + Y.posts0Pct.toFixed(1) + '%</div></div>';

      // Claims
      const verifiedClaims = CLAIMS.filter(c => c.grade === "verified");
      const staleClaims = CLAIMS.filter(c => c.grade === "stale");
      document.getElementById("claimsSub").innerHTML =
        '🟢 확정 ' + verifiedClaims.length + '건 · <span class="hide-in-verified">🗄 아카이브·충돌 ' + staleClaims.length + '건 별도 격리</span>';
      const claimHead = '<thead><tr><th>ID</th><th>등급</th><th>출처</th><th>대상</th><th>유형</th><th>내용</th><th>관측 시각</th><th>비고</th></tr></thead>';
      document.getElementById("claimsTable").innerHTML = claimHead + '<tbody>' + verifiedClaims.map(c =>
        '<tr><td><code>' + esc(c.claim_id) + '</code></td><td>' + gradeBadge(c.grade) + '</td><td>' + srcTag(c.source_badge) + '</td>' +
        '<td><b>' + esc(NODE_MAP[c.subject] ? maskHandleStr(c.subject) : c.subject) + '</b></td>' +
        '<td><code>' + esc(c.predicate) + '</code></td><td>' + esc(NODE_MAP[c.object] ? maskHandleStr(c.object) : c.object) + '</td>' +
        '<td>' + (c.observed_at ? esc(c.observed_at) : '—') + '</td><td style="color:var(--quiet)">' + maskInlineHandles(esc(c.note)) + '</td></tr>'
      ).join("") + '</tbody>';

      const archivePanel = document.getElementById("archivePanel");
      archivePanel.innerHTML = '<div style="overflow-x:auto;"><table class="stat-table">' + claimHead + '<tbody>' + staleClaims.map(c =>
        '<tr><td><code>' + esc(c.claim_id) + '</code></td><td>' + gradeBadge("stale") + '</td><td>' + srcTag("🗄 아카이브") + '</td>' +
        '<td><b>' + esc(c.subject) + '</b></td><td><code>' + esc(c.predicate) + '</code></td><td>' + esc(c.object) + '</td>' +
        '<td>' + (c.observed_at ? esc(c.observed_at) : '—') + '</td><td style="color:var(--quiet)">' + esc(c.note) + '</td></tr>'
      ).join("") + '</tbody></table></div>';

      // Outlier hub table
      const actNodes = NODES.filter(n => n.group !== "major");
      const actSet = new Set(actNodes.map(n => n.id));
      const edgeSource = verifiedOnly ? ACTIVE_EDGES.filter(e => e.verifiedFrom !== "unknown") : ACTIVE_EDGES;
      const actEdges = edgeSource.filter(e => actSet.has(e.a) && actSet.has(e.b));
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
            let badge = { cls: "g-u", text: "군집 내 일방 허브" };
            if (n.rel === "mutual") {
              if (cov >= 60 && betw[u] >= 0.5) badge = { cls: "g-i", text: "🟡 단일 별 진입 허브" };
              else if (cov >= 50 && betw[u] < 0.5) badge = { cls: "g-i", text: "🟡 고밀도망 맞팔 씨앗" };
              else badge = { cls: "g-i", text: "🟡 다중 허브 거점" };
            }
            outliers.push({ n, grp, deg: deg[u], m: mCnt[u], d: dCnt[u], spoke, cov, betw: betw[u], zg, za, badge });
          }
        });
      });
      outliers.sort((a, b) => b.zg - a.zg);

      const oTbl = document.getElementById("outlierHubTable");
      oTbl.innerHTML = '<thead><tr><th>순위</th><th>아이디</th><th>소속 군집</th><th>관계</th><th class="num">연결선(맞/단)</th><th class="num">단독 매달림</th><th class="num">1-hop</th><th class="num">매개중심성</th><th class="num">Z(군집/전체)</th><th>패턴 배지</th></tr></thead><tbody>' +
        outliers.map((r, i) => {
          const g = GROUP_MAP[r.grp];
          const badgeCell = verifiedOnly ? '<span class="badge g-v">🟢 확정 수치</span>' : '<span class="badge ' + r.badge.cls + '">' + r.badge.text + '</span>';
          return '<tr class="hub-row" data-id="' + esc(r.n.id) + '" style="cursor:pointer;"><td>' + (i + 1) + '</td><td><b>' + esc(maskHandleStr(r.n.id)) + '</b></td>' +
            '<td style="color:' + g.color + ';font-weight:600;">' + esc(g.label) + '</td><td>' + (REL_KR[r.n.rel] || r.n.rel) + '</td>' +
            '<td class="num">' + r.deg + ' (' + r.m + '/' + r.d + ')</td><td class="num">' + r.spoke + '</td><td class="num">' + r.cov.toFixed(1) + '%</td>' +
            '<td class="num">' + r.betw.toFixed(3) + '</td><td class="num">' + (r.zg >= 0 ? "+" : "") + r.zg.toFixed(2) + ' / ' + (r.za >= 0 ? "+" : "") + r.za.toFixed(2) + '</td>' +
            '<td>' + badgeCell + '</td></tr>';
        }).join("") + '</tbody>';

      oTbl.querySelectorAll(".hub-row").forEach(tr => {
        tr.onclick = () => {
          activeGroup = "all"; searchQuery = ""; hideMajor = false;
          document.getElementById("searchInput").value = "";
          document.getElementById("toggleMajorBtn").classList.remove("active");
          syncGroupChips();
          selectedId = tr.dataset.id; activeTab = "graph";
          container.querySelectorAll(".mode-tab").forEach(b => b.classList.toggle("active", b.dataset.tab === "graph"));
          container.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === "tab-graph"));
          renderGraph(); showNodeDetail(selectedId, "graphDetail");
          document.getElementById("graphWrap").scrollIntoView({ behavior: "smooth", block: "center" });
        };
      });
    }

    document.getElementById("archiveToggleBtn").addEventListener("click", e => {
      const p = document.getElementById("archivePanel");
      const open = p.style.display === "none";
      p.style.display = open ? "block" : "none";
      e.target.classList.toggle("active", open);
      e.target.textContent = "🗄 아카이브·충돌 로그 " + (open ? "숨기기" : "보기");
    });

    // TAB 4: TIMELINE & SCATTER
    let scatterXMode = "group";
    document.getElementById("scatterModeChips").addEventListener("click", e => {
      const b = e.target.closest(".chip");
      if (!b) return;
      container.querySelectorAll("#scatterModeChips .chip").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      scatterXMode = b.dataset.xmode;
      renderScatter();
    });

    function hashJ(s, seed) {
      let h = seed;
      for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997;
      return (h / 997) - 0.5;
    }

    function evLabel(ev) {
      const short = String(ev.timestamp || "").slice(5);
      const ba = String(ev.before_after || "").replace(/->/g, "→");
      const th = ev.target_handle ? String(ev.target_handle).split("->").map(x => maskHandleStr(x.trim())).join("→") : "";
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

    function renderScatter() {
      const svg = document.getElementById("scatterSvg");
      const W = 980, H = 500, padL = 228, padR = 26, plotW = W - padL - padR;
      const sepY = 268, unkTop = 286, unkBot = 452;
      const evs = EVENTS.slice();
      const topY = 46, botY = 250, step = evs.length > 1 ? (botY - topY) / (evs.length - 1) : 0;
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
      ACTIVE_EDGES.forEach(e => { degMap.set(e.a, (degMap.get(e.a) || 0) + 1); degMap.set(e.b, (degMap.get(e.b) || 0) + 1); });
      const xCats = scatterXMode === "group" ? GROUPS.map(g => g.label) : ["0", "1", "2", "3", "4", "5+"];
      const colW = plotW / xCats.length;

      let out = '<text x="' + (padL - 8) + '" y="22" text-anchor="end" font-size="10.5" font-weight="700" fill="#A7F3D0">🟢 확정 타임라인 (' + evs.length + '건)</text>';
      evs.forEach((ev, i) => {
        out += '<line x1="' + padL + '" y1="' + evY[i] + '" x2="' + (W - padR) + '" y2="' + evY[i] + '" stroke="rgba(255,255,255,0.10)"/>';
        const lc = ev.source_type === "user_report" ? "#BFDBFE" : "#A9B0BC";
        out += '<text x="' + (padL - 8) + '" y="' + (evY[i] + 3.5) + '" text-anchor="end" font-size="10.5" fill="' + lc + '">' + esc(evLabel(ev)) + '</text>';
      });
      out += '<g class="g-unknown"><line x1="' + padL + '" y1="' + sepY + '" x2="' + (W - padR) + '" y2="' + sepY + '" stroke="rgba(255,255,255,0.35)" stroke-dasharray="6,4"/>' +
        '<text x="' + (padL - 8) + '" y="' + ((unkTop + unkBot) / 2) + '" text-anchor="end" font-size="12" font-weight="700" fill="#A9B0BC">⚪ 시각 미확인</text></g>';
      xCats.forEach((cat, i) => {
        out += '<text x="' + (padL + colW * (i + 0.5)) + '" y="' + (H - 14) + '" text-anchor="middle" font-size="11" font-weight="600" fill="#E5E7EB">' + esc(cat) + '</text>';
      });
      NODES.forEach(n => {
        const deg = degMap.get(n.id) || 0;
        const colIdx = scatterXMode === "group" ? GROUPS.findIndex(g => g.key === n.group) : (deg >= 5 ? 5 : deg);
        const cx = padL + colW * (colIdx + 0.5) + hashJ(n.id, 17) * (colW * 0.65);
        let ty = null;
        if (n.confirmedTime && tsY[n.confirmedTime] != null) ty = tsY[n.confirmedTime];
        else if (handleY[n.id] != null) ty = handleY[n.id];
        const g = GROUP_MAP[n.group];
        if (ty != null) {
          out += '<circle class="sc-dot" data-id="' + esc(n.id) + '" cx="' + cx + '" cy="' + ty + '" r="7.5" fill="' + g.color + '" stroke="' + (n.rel === "mutual" ? "#fff" : "rgba(255,255,255,0.25)") + '" stroke-width="1.8" style="cursor:pointer"/>';
          out += '<text x="' + cx + '" y="' + (ty - 11) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FDE68A">' + esc(maskHandleStr(n.id)) + '</text>';
        } else {
          const cy = unkTop + 14 + (hashJ(n.id, 53) + 0.5) * (unkBot - unkTop - 28);
          out += '<circle class="sc-dot u-dot g-unknown" data-id="' + esc(n.id) + '" cx="' + cx + '" cy="' + cy + '" r="' + (4.5 + Math.min(deg, 8) * 0.5) + '" fill="' + g.color + '" fill-opacity="0.72" stroke="rgba(255,255,255,0.25)" stroke-width="1" style="cursor:pointer"/>';
        }
      });
      svg.innerHTML = out;
      svg.querySelectorAll(".sc-dot").forEach(el => { el.onclick = () => showNodeDetail(el.dataset.id, "scatterDetail"); });
    }

    function refreshActiveTab() {
      if (activeTab === "graph") { renderGraph(); if (selectedId) showNodeDetail(selectedId, "graphDetail"); else resetDetail("graphDetail", GRAPH_DETAIL_DEFAULT); }
      if (activeTab === "radial") { renderRadial(); if (selectedId) showNodeDetail(selectedId, "radialDetail"); else resetDetail("radialDetail", RADIAL_DETAIL_DEFAULT); }
      if (activeTab === "compare") renderCompare();
      if (activeTab === "timeline") renderScatter();
    }

    renderGraph();

    return {
      updateOptions: function (nextOpts) {
        if (nextOpts.verifiedOnly !== undefined) verifiedOnly = Boolean(nextOpts.verifiedOnly);
        if (nextOpts.maskHandles !== undefined) maskHandles = Boolean(nextOpts.maskHandles);
        refreshActiveTab();
      },
      cleanup: function () { ac.abort(); }
    };
  }

  window.ExpertView = { mountExpertView };
})();
