(function () {
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function mountSimpleView(container, data, opts) {
    const onSwitchToExpert = opts && opts.onSwitchToExpert;
    const nodes = data.nodes || [];
    const acc = (data.meta && data.meta.account) || {};
    const copy = (data.copy && data.copy.simple) || {};
    const targetHandle = (data.copy && data.copy.targetHandle) || acc.handle || "계정";
    const observedAt = acc.observed_at || "";

    const totalMutual = nodes.filter(n => n.rel === "mutual").length;
    const totalFollowing = nodes.filter(n => n.rel === "mutual" || n.rel === "following_only").length;
    const totalFollowers = nodes.filter(n => n.rel === "mutual" || n.rel === "follower_only").length;
    const bubbles = copy.bubbles || [];
    let selectedKey = bubbles.length ? bubbles[0].key : "";

    const verifiedHtml = (copy.verifiedList || []).map(item => "<li>" + item + "</li>").join("");
    const scenarioHtml = (copy.scenarios || []).map(sc =>
      '<div class="scenario-card"><div class="scenario-title">' + esc(sc.title) + '</div><div>' + esc(sc.body) + '</div></div>'
    ).join("");
    const unknownHtml = (copy.unknownList || []).map(item => "<li>" + esc(item) + "</li>").join("");
    const checkHtml = (copy.checklist || []).map(ch =>
      '<label class="check-item">' +
        '<input type="checkbox" />' +
        '<span class="check-text"><strong>' + esc(ch.title) + '</strong><span>' + esc(ch.desc) + '</span></span>' +
      '</label>'
    ).join("");

    container.innerHTML =
      '<div class="simple-wrap">' +
        '<section class="simple-card simple-hero">' +
          '<div class="hero-badge">' + esc(copy.heroBadge || "") + '</div>' +
          '<p class="hero-lead">' + esc(copy.heroLead || "") + '</p>' +
          '<div class="hero-meta-grid">' +
            '<div class="hero-meta-item"><span class="hero-meta-label">계정 가입</span><span class="hero-meta-val">' + esc(acc.join_date || "-") + '</span></div>' +
            '<div class="hero-meta-item"><span class="hero-meta-label">게시물 · 아이디 변경</span><span class="hero-meta-val">' + esc(acc.posts ?? 0) + '개 · ' + esc(acc.username_changes ?? 0) + '회</span></div>' +
            '<div class="hero-meta-item"><span class="hero-meta-label">팔로워 · 팔로잉</span><span class="hero-meta-val">' + totalFollowers + ' · ' + totalFollowing + '</span></div>' +
            '<div class="hero-meta-item"><span class="hero-meta-label">마지막 확인</span><span class="hero-meta-val">' + esc(observedAt.slice(5)) + '</span></div>' +
          '</div>' +
        '</section>' +

        '<section class="simple-card">' +
          '<h2>🫧 한눈에 보는 관계 지도</h2>' +
          '<p class="simple-sub">이 계정 안에 서로 성격이 다른 4개의 큰 덩어리가 섞여 있어. 궁금한 원을 눌러 보면 쉬운 설명이 나와.</p>' +
          '<div class="bubble-stage">' +
            '<svg id="simpleBubbleSvg" viewBox="0 0 640 360" role="img" aria-label="4개 그룹 요약 지도"></svg>' +
          '</div>' +
          '<div class="bubble-detail" id="simpleBubbleDetail"></div>' +
          '<p class="bubble-other-note">' + esc(copy.otherNote || "") + '</p>' +
        '</section>' +

        '<section class="simple-card">' +
          '<h2>📋 확실한 사실과 추측 나눠 보기</h2>' +
          '<p class="simple-sub">확인된 사실과 추측을 섞지 않고 세 칸으로 깔끔하게 나눠 두었어.</p>' +
          '<div class="tier-group">' +
            '<div class="tier-box t-verified open">' +
              '<button type="button" class="tier-head" aria-expanded="true"><span>🟢 확실한 사실 (관측·직접 확인)</span><span class="tier-chevron">▾</span></button>' +
              '<div class="tier-body"><ul class="simple-list">' + verifiedHtml + '</ul></div>' +
            '</div>' +
            '<div class="tier-box t-inferred open">' +
              '<button type="button" class="tier-head" aria-expanded="true"><span>🟡 가장 그럴듯한 가능성 2가지 (추측)</span><span class="tier-chevron">▾</span></button>' +
              '<div class="tier-body">' + scenarioHtml + '<div class="scenario-low">' + (copy.scenarioLow || "") + '</div></div>' +
            '</div>' +
            '<div class="tier-box t-unknown">' +
              '<button type="button" class="tier-head" aria-expanded="false"><span>⚪ 아직 알 수 없는 부분 (한계)</span><span class="tier-chevron">▾</span></button>' +
              '<div class="tier-body"><ul class="simple-list">' + unknownHtml + '</ul></div>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<section class="simple-card">' +
          '<h2>✅ 지금 해두면 좋은 3가지</h2>' +
          '<p class="simple-sub">더 캐묻기보다 깔끔하게 정리하고 지나가는 게 제일 속 편해.</p>' +
          '<div class="checklist" id="simpleChecklist">' + checkHtml + '</div>' +
        '</section>' +

        '<footer class="simple-footer">' +
          '<button type="button" id="gotoExpertBtn" class="simple-switch-cta">🔬 전체 ' + nodes.length + '명 관계도·상세 분석 보기 (전문가 모드)</button>' +
          '<p class="simple-privacy-note">이 페이지는 검색엔진에 노출되지 않으며, 복호화된 내용은 브라우저 탭을 닫으면 즉시 사라집니다.</p>' +
        '</footer>' +
      '</div>';

    const svg = container.querySelector("#simpleBubbleSvg");
    const detailBox = container.querySelector("#simpleBubbleDetail");

    function renderBubbles() {
      const cx = 320, cy = 186;
      let out = "";
      bubbles.forEach(b => {
        const isSel = b.key === selectedKey;
        out += '<line x1="' + cx + '" y1="' + cy + '" x2="' + b.cx + '" y2="' + b.cy + '" ' +
          'stroke="' + (isSel ? b.stroke : "#CBD5E1") + '" ' +
          'stroke-width="' + (isSel ? "3" : "2") + '" ' +
          'stroke-dasharray="' + (isSel ? "" : "5,5") + '" />';
      });
      out += '<text x="320" y="64" text-anchor="middle" font-size="11" fill="#64748B" font-weight="600">4개 덩어리끼리 확인된 교차선 0개</text>';
      out += '<circle cx="' + cx + '" cy="' + cy + '" r="38" fill="#1E293B" stroke="#FFFFFF" stroke-width="3" />' +
        '<text x="' + cx + '" y="' + (cy - 2) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="#FFFFFF">' + esc(targetHandle) + '</text>' +
        '<text x="' + cx + '" y="' + (cy + 14) + '" text-anchor="middle" font-size="10" fill="#CBD5E1">맞팔 ' + totalMutual + ' · 총 ' + nodes.length + '</text>';

      bubbles.forEach(b => {
        const isSel = b.key === selectedKey;
        out += '<g class="bubble-node" data-bkey="' + esc(b.key) + '" tabindex="0" role="button" aria-label="' + esc(b.label) + ' ' + b.count + '명">' +
          (isSel ? '<circle cx="' + b.cx + '" cy="' + b.cy + '" r="' + (b.r + 6) + '" fill="none" stroke="' + b.stroke + '" stroke-width="2.5" stroke-opacity="0.45" />' : '') +
          '<circle cx="' + b.cx + '" cy="' + b.cy + '" r="' + b.r + '" fill="' + b.fill + '" stroke="' + b.stroke + '" stroke-width="' + (isSel ? "3" : "1.8") + '" />' +
          '<text x="' + b.cx + '" y="' + (b.cy - 4) + '" text-anchor="middle" font-size="13" font-weight="800" fill="' + b.text + '">' + esc(b.label) + '</text>' +
          '<text x="' + b.cx + '" y="' + (b.cy + 14) + '" text-anchor="middle" font-size="12" font-weight="700" fill="' + b.text + '">' + b.count + '명 (맞팔 ' + b.mutual + ')</text>' +
        '</g>';
      });

      svg.innerHTML = out;
      const cur = bubbles.find(b => b.key === selectedKey) || bubbles[0];
      if (cur) {
        detailBox.innerHTML =
          '<div class="bubble-detail-head">' +
            '<span class="bubble-detail-title">' + esc(cur.label) + ' (' + cur.count + '명 · 맞팔 ' + cur.mutual + '명)</span>' +
            '<span class="bubble-detail-stat">' + esc(cur.badge) + '</span>' +
          '</div>' +
          '<div>' + esc(cur.desc) + '</div>';
      }
    }

    svg.addEventListener("click", e => {
      const g = e.target.closest(".bubble-node");
      if (!g) return;
      selectedKey = g.dataset.bkey;
      renderBubbles();
    });
    svg.addEventListener("keydown", e => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const g = e.target.closest(".bubble-node");
      if (!g) return;
      e.preventDefault();
      selectedKey = g.dataset.bkey;
      renderBubbles();
    });
    renderBubbles();

    container.querySelectorAll(".tier-head").forEach(btn => {
      btn.addEventListener("click", () => {
        const box = btn.closest(".tier-box");
        const open = box.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });

    container.querySelectorAll("#simpleChecklist input[type='checkbox']").forEach(cb => {
      cb.addEventListener("change", () => {
        cb.closest(".check-item").classList.toggle("checked", cb.checked);
      });
    });

    container.querySelector("#gotoExpertBtn").addEventListener("click", () => {
      if (onSwitchToExpert) onSwitchToExpert();
    });

    return { cleanup: function () {} };
  }

  window.SimpleView = { mountSimpleView };
})();
