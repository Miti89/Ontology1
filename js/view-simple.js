(function () {
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function mountSimpleView(container, data, opts) {
    const ac = new AbortController();
    const signal = ac.signal;
    const onSwitchToExpert = opts && opts.onSwitchToExpert;

    const nodes = data.nodes || [];
    const edges = data.edges || [];
    const acc = (data.meta && data.meta.account) || {};
    const copy = (data.copy && data.copy.simple) || {};
    const grpLabels = (data.copy && data.copy.groupLabels) || {};
    const targetHandle = (data.copy && data.copy.targetHandle) || acc.handle || "대상 계정";
    const observedAt = acc.observed_at || "";

    const totalMutual = nodes.filter(n => n.rel === "mutual").length;
    const totalFollowing = nodes.filter(n => n.rel === "mutual" || n.rel === "following_only").length;
    const totalFollowers = nodes.filter(n => n.rel === "mutual" || n.rel === "follower_only").length;

    const GROUPS = [
      { key: "sumin", label: grpLabels.sumin || "그룹A", color: "#3B82F6" },
      { key: "pohang_daegu", label: grpLabels.pohang_daegu || "그룹B", color: "#10B981" },
      { key: "yushin", label: grpLabels.yushin || "그룹C", color: "#F59E0B" },
      { key: "rescene", label: grpLabels.rescene || "그룹D", color: "#8B5CF6" },
      { key: "small", label: grpLabels.small || "소규모 묶음", color: "#EC4899" },
      { key: "isolated", label: grpLabels.isolated || "단독 계정", color: "#64748B" },
      { key: "major", label: grpLabels.major || "대형 매체", color: "#0EA5E9" },
    ].map(g => Object.assign({}, g, { count: nodes.filter(n => n.group === g.key).length }));
    const GROUP_MAP = Object.fromEntries(GROUPS.map(g => [g.key, g]));
    const NODE_MAP = Object.fromEntries(nodes.map(n => [n.id, n]));
    const REL_KR = { mutual: "맞팔", following_only: "일방 팔로잉", follower_only: "일방 팔로워" };

    function maskId(id) {
      const s = String(id || "");
      if (!s || s === targetHandle || s.includes("****")) return s;
      if (s.length <= 3) return s[0] + "**";
      const keep = Math.min(4, Math.max(2, Math.floor(s.length * 0.4)));
      return s.slice(0, keep) + "*".repeat(Math.min(6, s.length - keep));
    }

    const groupInfoList = copy.groups || [];
    let selectedInfoKey = groupInfoList.length ? groupInfoList[0].key : "sumin";
    let activeFilter = "all";
    let hideMajor = true;
    let searchQuery = "";
    let selectedNodeId = null;

    const verifiedHtml = (copy.verifiedList || []).map(item => "<li>" + item + "</li>").join("");
    const scenarioHtml = (copy.scenarios || []).map(sc =>
      '<div class="s-scenario">' +
        '<span class="s-scenario-rank">' + esc(sc.rank || "") + '</span>' +
        '<div class="s-scenario-title">' + esc(sc.title) + '</div>' +
        '<div>' + esc(sc.body) + '</div>' +
      '</div>'
    ).join("");
    const unknownHtml = (copy.unknownList || []).map(item => "<li>" + esc(item) + "</li>").join("");
    const checkHtml = (copy.checklist || []).map(ch =>
      '<label class="s-check">' +
        '<input type="checkbox" />' +
        '<span class="s-check-txt"><strong>' + esc(ch.title) + '</strong><span>' + esc(ch.desc) + '</span></span>' +
      '</label>'
    ).join("");

    container.innerHTML =
      '<div class="simple-wrap">' +

        '<section class="s-card s-hero">' +
          '<div class="s-status-pill"><span class="s-status-dot"></span><span>' + esc(copy.statusBadge || "") + '</span></div>' +
          '<h2 class="s-hero-title">' + esc(copy.heroTitle || "") + '</h2>' +
          '<p class="s-hero-lead">' + esc(copy.heroLead || "") + '</p>' +
          '<div class="s-kpi-grid">' +
            '<div class="s-kpi"><span class="s-kpi-label">계정 가입</span><span class="s-kpi-val">' + esc(acc.join_date || "-") + '</span></div>' +
            '<div class="s-kpi"><span class="s-kpi-label">게시물 · 아이디 변경</span><span class="s-kpi-val">' + esc(acc.posts ?? 0) + '개 · ' + esc(acc.username_changes ?? 0) + '회</span></div>' +
            '<div class="s-kpi"><span class="s-kpi-label">팔로워 · 팔로잉</span><span class="s-kpi-val">' + totalFollowers + ' · ' + totalFollowing + '</span></div>' +
            '<div class="s-kpi"><span class="s-kpi-label">기준 시점</span><span class="s-kpi-val">' + esc(observedAt.slice(5)) + '</span></div>' +
          '</div>' +
        '</section>' +

        '<section class="s-card">' +
          '<div class="s-card-head"><h2>관계 지도</h2></div>' +
          '<p class="s-sub">서로 성격이 다른 4개 주요 그룹이 한 계정 안에 분리되어 있습니다. 그룹 카드를 누르면 설명과 함께 해당 구간이 강조되며, 지도 속 점을 누르면 연결 관계가 표시됩니다.</p>' +

          '<div class="s-group-cards" id="simpleGroupCards"></div>' +
          '<div class="s-grp-explain" id="simpleGroupExplain"></div>' +

          '<div class="s-map-toolbar">' +
            '<div class="s-map-chips" id="simpleMapChips"></div>' +
            '<div class="s-map-search-row">' +
              '<input type="search" id="simpleMapSearch" class="s-search" placeholder="아이디 앞글자 검색..." />' +
              '<button type="button" id="simpleMajorBtn" class="s-chip active">대형 매체 숨김</button>' +
            '</div>' +
          '</div>' +

          '<div class="s-map-stage" id="simpleMapStage">' +
            '<svg id="simpleMapSvg" viewBox="0 0 1800 1200">' +
              '<g id="simpleMapVp">' +
                '<g id="simpleLabels"></g>' +
                '<g id="simpleEdges"></g>' +
                '<g id="simpleNodes"></g>' +
              '</g>' +
            '</svg>' +
            '<div class="s-zoom-bar">' +
              '<button type="button" class="s-zbtn" id="sZoomOut">−</button>' +
              '<button type="button" class="s-zbtn" id="sZoomIn">+</button>' +
              '<button type="button" class="s-zbtn" id="sZoomReset">전체</button>' +
            '</div>' +
          '</div>' +

          '<div class="s-map-legend">' +
            '<span>● 진한 테두리: 맞팔 (' + totalMutual + '명)</span>' +
            '<span>● 일반 점: 일방 팔로잉</span>' +
            '<span>★ 그룹 내 핵심 연결점</span>' +
            '<span>— 실선: 계정 간 관측 연결선</span>' +
          '</div>' +

          '<div class="s-node-card" id="simpleNodeCard">지도에서 원하는 점을 누르면 해당 계정의 그룹, 맞팔 여부, 연결된 계정 수가 표시됩니다.</div>' +
          '<p class="s-other-note">' + esc(copy.otherNote || "") + '</p>' +
        '</section>' +

        '<section class="s-card">' +
          '<h2>사실 · 가능성 · 한계 정리</h2>' +
          '<p class="s-sub">확인된 사실과 추정, 확인이 어려운 한계를 구분하여 정리한 내용입니다.</p>' +
          '<div class="s-tier-list">' +
            '<div class="s-tier t-v open">' +
              '<button type="button" class="s-tier-head" aria-expanded="true"><span>확실한 사실 (직접 관측 · 확인)</span><span class="s-tier-chevron">▾</span></button>' +
              '<div class="s-tier-body"><ul class="s-ul">' + verifiedHtml + '</ul></div>' +
            '</div>' +
            '<div class="s-tier t-i open">' +
              '<button type="button" class="s-tier-head" aria-expanded="true"><span>가장 유력한 가능성 2가지 (추정)</span><span class="s-tier-chevron">▾</span></button>' +
              '<div class="s-tier-body">' + scenarioHtml + '<div class="s-scenario-low">' + (copy.scenarioLow || "") + '</div></div>' +
            '</div>' +
            '<div class="s-tier t-u">' +
              '<button type="button" class="s-tier-head" aria-expanded="false"><span>확인이 어려운 부분 (관측 한계)</span><span class="s-tier-chevron">▾</span></button>' +
              '<div class="s-tier-body"><ul class="s-ul">' + unknownHtml + '</ul></div>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<section class="s-card">' +
          '<h2>권장 조치 체크리스트</h2>' +
          '<p class="s-sub">추가적인 신원 추궁보다는 아래 순서대로 계정 노출을 정리하는 편이 안전합니다.</p>' +
          '<div class="s-checklist" id="simpleChecklist">' + checkHtml + '</div>' +
        '</section>' +

        '<footer class="s-footer">' +
          '<button type="button" id="gotoExpertBtn" class="s-expert-cta">상세 통계 · 검증 대시보드 보기 (자세히 보기)</button>' +
          '<p class="s-privacy-note">본 페이지는 검색엔진에 노출되지 않으며, 복호화된 내용은 브라우저 탭을 닫으면 즉시 삭제됩니다.</p>' +
        '</footer>' +

      '</div>';

    const grpCardsEl = container.querySelector("#simpleGroupCards");
    const grpExplainEl = container.querySelector("#simpleGroupExplain");
    const chipsEl = container.querySelector("#simpleMapChips");
    const nodeCardEl = container.querySelector("#simpleNodeCard");
    const defaultNodeCardHtml = nodeCardEl.innerHTML;

    function renderGroupCards() {
      grpCardsEl.innerHTML = groupInfoList.map(g =>
        '<button type="button" class="s-grp-btn' + (selectedInfoKey === g.key ? ' active' : '') + '" data-gkey="' + esc(g.key) + '" style="--grp-color:' + g.color + '">' +
          '<div class="s-grp-top"><span class="s-grp-dot" style="background:' + g.color + '"></span><span>' + esc(g.label) + '</span></div>' +
          '<div class="s-grp-meta">' + g.count + '명 · 맞팔 ' + g.mutual + '명</div>' +
        '</button>'
      ).join("");

      const cur = groupInfoList.find(g => g.key === selectedInfoKey) || groupInfoList[0];
      if (cur) {
        grpExplainEl.innerHTML =
          '<div class="s-grp-explain-head">' +
            '<span class="s-grp-explain-title">' + esc(cur.label) + ' (' + cur.count + '명 · 맞팔 ' + cur.mutual + '명)</span>' +
            '<span class="s-grp-explain-tag">' + esc(cur.badge) + '</span>' +
          '</div>' +
          '<div>' + esc(cur.desc) + '</div>';
      }
    }

    function renderChips() {
      const chipGroups = GROUPS.filter(g => g.key !== "major");
      chipsEl.innerHTML =
        '<button type="button" class="s-chip' + (activeFilter === "all" ? " active" : "") + '" data-fgrp="all">전체</button>' +
        chipGroups.map(g =>
          '<button type="button" class="s-chip' + (activeFilter === g.key ? " active" : "") + '" data-fgrp="' + g.key + '">' +
            '<span class="s-grp-dot" style="background:' + g.color + ';width:7px;height:7px;"></span>' + esc(g.label) +
          '</button>'
        ).join("");
    }

    // Center-anchored Pan & Zoom
    let tx = 0, ty = 0, scale = 1;
    const vp = container.querySelector("#simpleMapVp");
    function applyTf() {
      vp.setAttribute("transform", "translate(" + (900 + tx) + "," + (600 + ty) + ") scale(" + scale + ") translate(-900,-600)");
    }
    function fitNodes(list) {
      if (!list.length || activeFilter === "all") { tx = 0; ty = 0; scale = 1; applyTf(); return; }
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      list.forEach(n => {
        if (n.x < minX) minX = n.x;
        if (n.x > maxX) maxX = n.x;
        if (n.y < minY) minY = n.y;
        if (n.y > maxY) maxY = n.y;
      });
      const bw = Math.max(240, maxX - minX + 180);
      const bh = Math.max(200, maxY - minY + 180);
      scale = Math.max(1.0, Math.min(2.4, Math.min(1800 / bw, 1200 / bh)));
      const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
      tx = (900 - cx) * scale;
      ty = (600 - cy) * scale;
      applyTf();
    }

    const stageEl = container.querySelector("#simpleMapStage");
    (function setupPanZoom() {
      const pointers = new Set();
      let panId = null, pinchDist = 0, downX = 0, downY = 0, lastX = 0, lastY = 0, moved = false, suppress = false;
      stageEl.addEventListener("pointerdown", e => {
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
        tx += (e.clientX - lastX) * 1.5;
        ty += (e.clientY - lastY) * 1.5;
        lastX = e.clientX; lastY = e.clientY;
        applyTf();
      }, { signal });
      const endP = e => { pointers.delete(e.pointerId); if (panId === e.pointerId) panId = null; };
      window.addEventListener("pointerup", endP, { signal });
      window.addEventListener("pointercancel", endP, { signal });
      stageEl.addEventListener("click", e => { if (!suppress) return; suppress = false; e.stopPropagation(); e.preventDefault(); }, true);
      stageEl.addEventListener("wheel", e => {
        e.preventDefault();
        scale = Math.max(0.55, Math.min(4.2, scale * (e.deltaY < 0 ? 1.12 : 0.89)));
        applyTf();
      }, { passive: false });
      stageEl.addEventListener("touchstart", e => {
        if (e.touches.length === 2) pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      }, { passive: true });
      stageEl.addEventListener("touchmove", e => {
        if (e.touches.length === 2 && pinchDist > 0) {
          const nd = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
          scale = Math.max(0.55, Math.min(4.2, scale * (nd / pinchDist)));
          pinchDist = nd; applyTf();
        }
      }, { passive: true });
      stageEl.addEventListener("touchend", e => { if (e.touches.length < 2) pinchDist = 0; }, { passive: true });
    })();

    container.querySelector("#sZoomIn").onclick = () => { scale = Math.min(4.2, scale * 1.25); applyTf(); };
    container.querySelector("#sZoomOut").onclick = () => { scale = Math.max(0.55, scale * 0.8); applyTf(); };
    container.querySelector("#sZoomReset").onclick = () => { tx = 0; ty = 0; scale = 1; applyTf(); };

    function isNodeVisible(n) {
      if (hideMajor && n.group === "major") return false;
      if (activeFilter !== "all" && n.group !== activeFilter) return false;
      if (searchQuery) {
        const hay = (maskId(n.id) + " " + n.id + " " + (n.name || "")).toLowerCase();
        if (!hay.includes(searchQuery)) return false;
      }
      return true;
    }

    function showSimpleNode(id) {
      const n = NODE_MAP[id];
      if (!n) { nodeCardEl.innerHTML = defaultNodeCardHtml; return; }
      const g = GROUP_MAP[n.group];
      const nbs = [];
      edges.forEach(e => {
        if (e.a === id) nbs.push(e.b);
        else if (e.b === id) nbs.push(e.a);
      });
      const statsTxt = n.scan === "unscanned"
        ? "프로필 세부 수치 미확인"
        : "게시물 " + esc(n.posts || "0") + " · 팔로워 " + esc(n.followers || "-") + " · 팔로우 " + esc(n.following || "-") + (n.vis === "private" ? " (비공개)" : "");
      const nbPreview = nbs.length
        ? nbs.slice(0, 8).map(x => esc(maskId(x))).join(", ") + (nbs.length > 8 ? " 외 " + (nbs.length - 8) + "명" : "")
        : "다른 계정과 확인된 연결선 없음";

      nodeCardEl.innerHTML =
        '<div class="s-node-card-top">' +
          '<span class="s-node-card-id">' + esc(maskId(n.id)) + (n.name ? ' <span style="font-weight:500;color:#64748B;">(' + esc(n.name) + ')</span>' : '') + '</span>' +
          '<div class="s-node-pills">' +
            '<span class="s-pill" style="background:' + g.color + '22;color:' + g.color + ';">' + esc(g.label) + '</span>' +
            '<span class="s-pill">' + esc(REL_KR[n.rel] || n.rel) + '</span>' +
          '</div>' +
        '</div>' +
        '<div style="margin-bottom:4px;color:#475569;">' + statsTxt + '</div>' +
        '<div><b>지도 내 연결 (' + nbs.length + '명):</b> ' + nbPreview + '</div>';
    }

    function renderSimpleMap() {
      const visList = nodes.filter(isNodeVisible);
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
      container.querySelector("#simpleLabels").innerHTML = lblDefs
        .filter(d => visGrps.has(d.k))
        .map(d => '<text x="' + d.x + '" y="' + d.y + '" class="s-cluster-lbl" text-anchor="middle">' + esc(GROUP_MAP[d.k].label) + ' (' + gc(d.k) + ')</text>')
        .join("");

      if (selectedNodeId && !visSet.has(selectedNodeId)) {
        selectedNodeId = null;
        nodeCardEl.innerHTML = defaultNodeCardHtml;
      }

      const hl = new Set();
      if (selectedNodeId) {
        hl.add(selectedNodeId);
        edges.forEach(e => {
          if (e.a === selectedNodeId) hl.add(e.b);
          if (e.b === selectedNodeId) hl.add(e.a);
        });
      }

      let eHtml = "";
      edges.forEach(e => {
        if (!visSet.has(e.a) || !visSet.has(e.b)) return;
        const na = NODE_MAP[e.a], nb = NODE_MAP[e.b];
        if (!na || !nb) return;
        const isHl = selectedNodeId && (e.a === selectedNodeId || e.b === selectedNodeId);
        const op = selectedNodeId && !isHl ? ' style="opacity:0.12"' : "";
        const cls = "s-edge" + (e.type === "mutual" ? " mutual" : "") + (isHl ? " hl" : "");
        eHtml += '<line x1="' + na.x + '" y1="' + na.y + '" x2="' + nb.x + '" y2="' + nb.y + '" class="' + cls + '"' + op + '/>';
      });
      container.querySelector("#simpleEdges").innerHTML = eHtml;

      let nHtml = "";
      visList.forEach(n => {
        const g = GROUP_MAP[n.group];
        const dim = selectedNodeId && !hl.has(n.id) ? 0.18 : 1;
        const r = n.isHub ? 13 : (n.rel === "mutual" ? 9 : 6.8);
        const stroke = n.rel === "mutual" ? "#0F172A" : (n.rel === "follower_only" ? "#EC4899" : "#FFFFFF");
        const sw = n.isHub ? 2.6 : (n.rel === "mutual" ? 2.0 : 1.4);
        const star = n.isHub ? '<text x="' + n.x + '" y="' + (n.y + 4) + '" text-anchor="middle" font-size="11" fill="#FFFFFF" font-weight="800">★</text>' : "";
        const selRing = selectedNodeId === n.id ? '<circle cx="' + n.x + '" cy="' + n.y + '" r="' + (r + 5) + '" fill="none" stroke="#2563EB" stroke-width="2.4"/>' : "";
        nHtml += '<g class="s-node" data-nid="' + esc(n.id) + '" style="cursor:pointer;opacity:' + dim + '">' +
          selRing +
          '<circle cx="' + n.x + '" cy="' + n.y + '" r="' + r + '" fill="' + g.color + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>' +
          star +
          '<text x="' + n.x + '" y="' + (n.y + r + 13) + '" text-anchor="middle" class="s-node-lbl">' + esc(maskId(n.id)) + '</text>' +
        '</g>';
      });
      if (!visList.length) {
        nHtml = '<text x="900" y="600" text-anchor="middle" font-size="22" font-weight="700" fill="#64748B">조건에 해당하는 계정이 없습니다.</text>';
      }
      container.querySelector("#simpleNodes").innerHTML = nHtml;
    }

    grpCardsEl.addEventListener("click", e => {
      const btn = e.target.closest(".s-grp-btn");
      if (!btn) return;
      const k = btn.dataset.gkey;
      selectedInfoKey = k;
      activeFilter = activeFilter === k ? "all" : k;
      renderGroupCards();
      renderChips();
      renderSimpleMap();
      fitNodes(nodes.filter(isNodeVisible));
    });

    chipsEl.addEventListener("click", e => {
      const b = e.target.closest(".s-chip");
      if (!b) return;
      activeFilter = b.dataset.fgrp;
      if (groupInfoList.some(g => g.key === activeFilter)) selectedInfoKey = activeFilter;
      renderGroupCards();
      renderChips();
      renderSimpleMap();
      fitNodes(nodes.filter(isNodeVisible));
    });

    container.querySelector("#simpleMajorBtn").addEventListener("click", e => {
      hideMajor = !hideMajor;
      e.target.classList.toggle("active", hideMajor);
      renderSimpleMap();
    });

    container.querySelector("#simpleMapSearch").addEventListener("input", e => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderSimpleMap();
    });

    container.querySelector("#simpleNodes").addEventListener("click", e => {
      const g = e.target.closest(".s-node");
      if (!g) return;
      e.stopPropagation();
      const id = g.dataset.nid;
      selectedNodeId = selectedNodeId === id ? null : id;
      renderSimpleMap();
      showSimpleNode(selectedNodeId);
    });

    container.querySelector("#simpleMapSvg").addEventListener("click", e => {
      if (e.target.closest && e.target.closest(".s-node")) return;
      if (!selectedNodeId) return;
      selectedNodeId = null;
      renderSimpleMap();
      nodeCardEl.innerHTML = defaultNodeCardHtml;
    });

    container.querySelectorAll(".s-tier-head").forEach(btn => {
      btn.addEventListener("click", () => {
        const box = btn.closest(".s-tier");
        const open = box.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });

    container.querySelectorAll("#simpleChecklist input[type='checkbox']").forEach(cb => {
      cb.addEventListener("change", () => cb.closest(".s-check").classList.toggle("checked", cb.checked));
    });

    container.querySelector("#gotoExpertBtn").addEventListener("click", () => {
      if (onSwitchToExpert) onSwitchToExpert();
    });

    renderGroupCards();
    renderChips();
    renderSimpleMap();
    applyTf();

    return { cleanup: function () { ac.abort(); } };
  }

  window.SimpleView = { mountSimpleView };
})();
