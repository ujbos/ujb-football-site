(() => {
  "use strict";
  const CHATGPT_URL = "https://chatgpt.com/";
  const CLAUDE_URL = "https://claude.ai/new";
  const style = document.createElement("style");
  style.textContent = `
    #ujbAiFab{position:fixed;right:18px;bottom:20px;z-index:900;background:#d7b65c;color:#171717;border:2px solid #f1d98e;border-radius:999px;padding:13px 18px;font-weight:800;box-shadow:0 5px 20px #0008;display:none}
    #ujbAiOverlay{position:fixed;inset:0;z-index:1100;background:#000b;display:none;align-items:center;justify-content:center;padding:14px}
    #ujbAiPanel{width:min(560px,100%);max-height:90vh;overflow:auto;background:#202126;border:1px solid #c6a34a;border-radius:16px;padding:20px;color:#fff;box-shadow:0 12px 40px #0009}
    #ujbAiPanel h2{margin:0 0 8px;color:#e0bd62}
    #ujbAiPanel p{color:#c9c9c9;line-height:1.55}
    #ujbAiPanel label{display:block;margin:13px 0 6px;color:#f0d47c;font-weight:700}
    #ujbAiPanel select,#ujbAiPanel textarea{width:100%;padding:12px;border-radius:8px;border:1px solid #777;background:#111;color:#fff;font:inherit}
    #ujbAiPanel textarea{min-height:130px;resize:vertical}
    #ujbAiPanel .ujbAiActions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
    #ujbAiPanel .ujbAiActions button{flex:1;min-width:120px;padding:12px;border-radius:8px;border:0;font-weight:700;background:#c6a34a;color:#171717}
    #ujbAiPanel .ujbAiActions button.secondary{background:#45464c;color:#fff}
    #ujbAiStatus{min-height:22px;color:#f3d77f;font-size:13px}
    @media(max-width:520px){#ujbAiFab{right:12px;bottom:12px;padding:12px 15px}#ujbAiPanel{padding:16px}}
  `;
  document.head.append(style);

  const fab = document.createElement("button");
  fab.id = "ujbAiFab";
  fab.type = "button";
  fab.textContent = "✨ AI 비서";
  fab.setAttribute("aria-label", "개인 AI 비서 열기");
  document.body.append(fab);

  const overlay = document.createElement("div");
  overlay.id = "ujbAiOverlay";
  overlay.innerHTML = `
    <section id="ujbAiPanel" role="dialog" aria-modal="true" aria-labelledby="ujbAiTitle">
      <h2 id="ujbAiTitle">✨ 개인 AI 비서</h2>
      <p>개인이 이용하는 ChatGPT 또는 Claude에 모임 업무 요청문을 전달합니다. AI가 만든 결과는 직접 확인한 뒤 홈페이지에 반영하세요.</p>
      <label for="ujbAiModule">도움받을 업무</label>
      <select id="ujbAiModule">
        <option>전체 홈페이지 사용 안내</option><option>회원 관리</option><option>회비 관리</option><option>재정 관리</option><option>출석 관리</option><option>아침식사 참석</option><option>일정 및 경기</option><option>공지사항</option><option>사진첩</option><option>자료실</option>
      </select>
      <label for="ujbAiTask">AI에게 요청할 내용</label>
      <textarea id="ujbAiTask" placeholder="예: 이번 달 회비 미납자 안내문을 작성해 줘."></textarea>
      <p style="font-size:12px">개인정보 보호를 위해 PIN, 비밀번호, 인증토큰, 전체 전화번호·계좌번호 등 민감한 정보는 입력하거나 AI에 붙여넣지 마세요. 이 기능은 AI에 요청문을 전달할 뿐, 홈페이지 데이터를 직접 변경하지 않습니다.</p>
      <div class="ujbAiActions">
        <button type="button" id="ujbAiChatgpt">ChatGPT 열기</button>
        <button type="button" id="ujbAiClaude">Claude 열기</button>
        <button type="button" class="secondary" id="ujbAiCopy">요청문 복사</button>
        <button type="button" class="secondary" id="ujbAiClose">닫기</button>
      </div>
      <div id="ujbAiStatus" role="status" aria-live="polite"></div>
    </section>`;
  document.body.append(overlay);

  const task = overlay.querySelector("#ujbAiTask");
  const moduleSelect = overlay.querySelector("#ujbAiModule");
  const status = overlay.querySelector("#ujbAiStatus");

  function makePrompt() {
    const member = (() => { try { return JSON.parse(localStorage.getItem("ujb_member") || "{}"); } catch (_) { return {}; } })();
    const role = String(member.position || member.role || "회원");
    const request = task.value.trim();
    return [
      "당신은 의정부고등학교 축구동우회 통합관리 홈페이지를 사용하는 회원을 돕는 AI 업무 도우미입니다.",
      "사용자는 기존 홈페이지를 직접 조작할 수 있으며, 당신은 홈페이지 데이터베이스에 직접 접속하거나 변경할 수 없습니다.",
      "업무 영역: " + moduleSelect.value,
      "사용자 권한 표시: " + role + " (실제 권한은 홈페이지가 판단하므로 권한을 우회하는 방법을 제안하지 마세요.)",
      "요청 사항: " + (request || "이 업무를 어떻게 처리하면 좋을지 안내해 주세요."),
      "답변은 한국어로, 고령 사용자도 이해하기 쉽게 단계별로 작성하세요.",
      "회원·재정·출석 정보는 사용자가 제공한 내용만 사용하고 사실을 만들어내지 마세요.",
      "수정·삭제·금액 변경 등 중요한 작업은 변경 전 확인 문구와 변경 내용을 명확히 제시하세요.",
      "실제 홈페이지에 적용할 때는 사용자가 내용을 검토하고 직접 입력하도록 안내하세요.",
      "PIN, 비밀번호, 인증토큰, 전체 전화번호, 계좌번호 등 민감정보를 요구하지 마세요."
    ].join("\n\n");
  }

  function openAI(url) {
    const prompt = makePrompt();
    if (!task.value.trim()) { status.textContent = "AI에게 요청할 내용을 먼저 입력해 주세요."; task.focus(); return; }
    // Open synchronously during the user click so mobile browsers do not block the popup.
    const aiWindow = window.open(url, "_blank");
    if (aiWindow) aiWindow.opener = null;
    try {
      navigator.clipboard.writeText(prompt).then(() => {
        status.textContent = "요청문을 복사했습니다. 열린 AI 대화창에 붙여넣어 주세요.";
      }).catch(() => {
        status.textContent = "AI 창을 열었습니다. 요청문 복사는 '요청문 복사' 버튼을 이용해 주세요.";
      });
    } catch (_) {
      status.textContent = "AI 창을 열었습니다. 요청문 복사는 '요청문 복사' 버튼을 이용해 주세요.";
    }
    if (!aiWindow) status.textContent = "팝업이 차단되었습니다. 브라우저에서 팝업을 허용하거나 '요청문 복사'를 이용해 주세요.";
  }
  fab.addEventListener("click", () => { overlay.style.display = "flex"; status.textContent = ""; task.focus(); });
  overlay.querySelector("#ujbAiClose").addEventListener("click", () => { overlay.style.display = "none"; });
  overlay.addEventListener("click", e => { if (e.target === overlay) overlay.style.display = "none"; });
  overlay.querySelector("#ujbAiCopy").addEventListener("click", async () => {
    if (!task.value.trim()) { status.textContent = "AI에게 요청할 내용을 먼저 입력해 주세요."; task.focus(); return; }
    try { await navigator.clipboard.writeText(makePrompt()); status.textContent = "요청문을 복사했습니다. 원하는 AI 앱에 붙여넣어 주세요."; }
    catch (_) { task.value = makePrompt(); task.select(); status.textContent = "자동 복사가 제한되어 요청문을 선택했습니다. 복사해 주세요."; }
  });
  overlay.querySelector("#ujbAiChatgpt").addEventListener("click", () => openAI(CHATGPT_URL));
  overlay.querySelector("#ujbAiClaude").addEventListener("click", () => openAI(CLAUDE_URL));

  function syncVisibility() {
    const home = document.getElementById("homeBox");
    const loggedIn = !!localStorage.getItem("ujb_token");
    fab.style.display = loggedIn && home && !home.classList.contains("hidden") ? "block" : "none";
  }
  const home = document.getElementById("homeBox");
  if (home) new MutationObserver(syncVisibility).observe(home, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("storage", syncVisibility);
  syncVisibility();
})();
