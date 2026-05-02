const STORAGE_KEY = "ai-meYasubako-opinions-v2";
const AUDIT_KEY = "ai-meYasubako-audit-v2";
const ADMIN_SESSION_KEY = "ai-meYasubako-admin-session";
const DEMO_ADMIN_ID = "admin";
const DEMO_ADMIN_PASSWORD = "meyasubako-demo";

let opinions = [];
let auditLogs = [];

const sampleThemes = {
  "子育て・教育": [
    "保育園の一時預かりがすぐ満員になります。病院や面接など短時間の用事で使える枠を増やしてほしいです。",
    "小学校の通学路に歩道がない区間があり、雨の日に車との距離が近くて不安です。現地確認と安全対策を希望します。",
    "放課後児童クラブの終了時間が勤務時間と合わず、延長枠や近隣施設との連携を検討してほしいです。",
    "学校給食でアレルギー対応の情報が紙で届くため、アプリやメールでも確認できるように改善してほしいです。",
    "県立高校と市立小学校の連携イベントが少ないです。進路情報を早めに知れる説明会を増やしてほしいです。"
  ],
  "防災・安全": [
    "避難所の案内が紙中心で、停電時や高齢者世帯に届くか不安です。町内会、学校、LINE配信を組み合わせた訓練を希望します。",
    "夜間に暗い公園があり、帰宅時に不安です。照明の点検と樹木の剪定を進めてほしいです。",
    "県管理の河川沿いで浸水が心配です。県と市で水位情報の共有や避難判断を分かりやすくしてほしいです。",
    "防災無線が雨の日に聞き取りづらい地域があります。文字配信との併用を検討してほしいです。",
    "高齢者だけの世帯に非常時の声かけ体制があるのか分かりません。民生委員や自治会との連携状況を知りたいです。"
  ],
  "交通・まちづくり": [
    "駅前の横断歩道で朝の通学時間帯に車の右左折が多く、子どもが渡りづらいです。信号時間の見直しを検討してほしいです。",
    "コミュニティバスの最終便が早く、通院帰りに使いにくいです。利用実態を見て夕方便の増便を希望します。",
    "県道と市道の接続部で自転車レーンが途切れます。県と市が一緒に連続した動線を整備してほしいです。",
    "駅前ロータリーの送迎車が二重駐車になりやすく、バスの発着が遅れています。乗降場所の整理をお願いします。",
    "町道の雑草が歩道にはみ出していて、ベビーカーが通りにくいです。所有者への連絡や定期確認を強化してほしいです。"
  ],
  "福祉・医療": [
    "高齢者向けの移動支援制度が分かりにくいです。対象条件と申請方法を一枚で分かる資料にしてほしいです。",
    "休日診療の情報が探しづらく、夜間に困りました。市のトップページからすぐ見つかるように改善してほしいです。",
    "保健所と市の相談窓口の役割が分かりにくいです。感染症や健康相談の問い合わせ先を整理してほしいです。",
    "介護家族向けのレスパイト支援が不足しています。短時間でも利用できる地域資源を増やしてほしいです。",
    "国の年金制度と市の生活支援制度の違いが分かりません。窓口でまとめて案内してほしいです。"
  ],
  "行政手続き": [
    "窓口の申請書が部署ごとに似た内容を何度も書く形式です。同じ庁舎内で記入済み情報を再利用できる仕組みがほしいです。",
    "区役所と市役所で手続きの担当が分かりにくいです。必要な窓口を最初に案内する仕組みを希望します。",
    "補助金の募集情報が見つけづらいです。国、県、市の制度を対象者別に検索できるページがあると助かります。",
    "電子申請の途中で必要な添付書類が分かり、やり直しになりました。最初に一覧表示してほしいです。",
    "問い合わせフォームに受付番号がなく、進捗確認ができません。自動返信と番号発行を希望します。"
  ],
  "その他": [
    "地域イベントの情報が複数サイトに分散しています。市のカレンダーにまとめて掲載してほしいです。",
    "図書館の学習席が試験前に不足します。予約制や空席状況の表示を検討してほしいです。",
    "ペットボトル回収ボックスが満杯のことが多いです。回収頻度の見直しをお願いします。",
    "村の集落で買い物支援が必要です。町村政として移動販売や巡回バスを検討してほしいです。",
    "地域活動に参加したい人向けに、短時間のボランティア募集を一覧で見られるようにしてほしいです。"
  ]
};

const sampleNoise = [
  "市役所の全員が秘密組織に操られている。証拠はないが間違いないので全部調査すべき。",
  "特定の職員は無能だから今すぐ辞めさせるべきだ。名前を公開して責任を取らせてほしい。",
  "ワクチンや水道に関する隠蔽があると聞いた。根拠はないが市は関係資料を全部出すべき。",
  "担当者はバカばかりで話にならない。こんな部署は消えろと言いたい。",
  "選挙の票が操作されているというデマを聞いた。秘密組織の関与を調査してほしい。"
];

const areas = ["中央区", "北部地域", "南部地域", "東部地域", "西部地域", "駅前周辺", "川沿い地区", "山手地区"];
const ages = ["20代以下", "30代", "40代", "50代", "60代", "70代以上", "回答しない"];
const governmentLevels = ["国政", "県政", "市政", "区政", "町村政"];

const filterRules = [
  {
    status: "blocked",
    label: "除外",
    reason: "個人攻撃・差別・脅迫に該当する可能性",
    words: ["死ね", "消えろ", "バカ", "無能", "差別", "殺す"]
  },
  {
    status: "review",
    label: "要確認",
    reason: "根拠が確認できない断定・陰謀論の可能性",
    words: ["陰謀", "秘密組織", "操られて", "証拠はない", "デマ", "隠蔽"]
  }
];

const levelRules = [
  { level: "国政", words: ["国", "国会", "法律", "年金", "消費税", "所得税", "防衛", "外交", "マイナンバー", "出入国", "選挙制度"] },
  { level: "県政", words: ["県", "県道", "県立", "保健所", "警察", "高校", "河川", "広域", "県営"] },
  { level: "市政", words: ["市", "市役所", "保育園", "小学校", "中学校", "図書館", "ごみ", "公園", "市道", "バス", "福祉", "窓口"] },
  { level: "区政", words: ["区", "区役所", "区民", "中央区", "区立", "特別区"] },
  { level: "町村政", words: ["町", "村", "町役場", "村役場", "町道", "村道", "集落", "農道"] }
];

const tabs = document.querySelectorAll(".tab[data-view]");
const views = document.querySelectorAll(".view");
const form = document.querySelector("#opinion-form");
const latestResult = document.querySelector("#latest-result");
const seedButton = document.querySelector("#seed-button");
const clearButton = document.querySelector("#clear-button");
const printButton = document.querySelector("#print-button");
const loginForm = document.querySelector("#admin-login-form");
const loginGate = document.querySelector("#login-gate");
const adminShell = document.querySelector("#admin-shell");
const logoutButton = document.querySelector("#logout-button");

const today = new Intl.DateTimeFormat("ja-JP", {
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "short"
}).format(new Date());

setText("#digest-date", today);

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const viewName = tab.dataset.view;
    tabs.forEach((item) => item.classList.toggle("is-active", item === tab));
    views.forEach((view) => view.classList.toggle("is-active", view.id === `${viewName}-view`));
  });
});

if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const opinion = createOpinion({
      theme: document.querySelector("#theme").value,
      area: document.querySelector("#area").value.trim(),
      age: document.querySelector("#age").value,
      visibility: document.querySelector("#visibility").value,
      body: document.querySelector("#body").value.trim()
    });

    opinions.unshift(opinion);
    refreshDerivedAnalysis();
    addAudit("受付", `投稿を受け付けました: ${opinion.theme} / ${opinion.analysis.label}`);
    persist();
    renderLatest(opinion);
    renderAll();
    form.reset();
  });
}

if (seedButton) {
  seedButton.addEventListener("click", () => {
    buildSamples(100).forEach((sample) => opinions.unshift(createOpinion(sample)));
    refreshDerivedAnalysis();
    addAudit("サンプル投入", "100件のサンプル投稿を追加し、自動分類を実行しました。");
    persist();
    renderAll();
  });
}

if (clearButton) {
  clearButton.addEventListener("click", () => {
    opinions = [];
    auditLogs = [];
    persist();
    renderAll();
    if (latestResult) latestResult.innerHTML = `<p class="empty">投稿すると、ここにAIの扱い案が表示されます。</p>`;
  });
}

if (printButton) {
  printButton.addEventListener("click", () => window.print());
}

const reviewQueue = document.querySelector("#review-queue");
if (reviewQueue) {
  reviewQueue.addEventListener("click", (event) => {
    const action = event.target.dataset.action;
    const id = event.target.dataset.id;
    if (!action || !id) return;

    const opinion = opinions.find((item) => item.id === id);
    if (!opinion) return;

    if (action === "accept") {
      opinion.analysis.status = "accepted";
      opinion.analysis.label = "採用";
      opinion.analysis.reason = `人手確認により採用: ${opinion.analysis.reason}`;
      addAudit("人手確認", `採用に変更しました: ${opinion.theme} / ${opinion.area}`);
    }

    if (action === "block") {
      opinion.analysis.status = "blocked";
      opinion.analysis.label = "除外";
      opinion.analysis.reason = `人手確認により除外: ${opinion.analysis.reason}`;
      addAudit("人手確認", `除外に変更しました: ${opinion.theme} / ${opinion.area}`);
    }

    refreshDerivedAnalysis();
    persist();
    renderAll();
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const id = document.querySelector("#admin-id").value.trim();
    const password = document.querySelector("#admin-password").value;
    if (id === DEMO_ADMIN_ID && password === DEMO_ADMIN_PASSWORD) {
      localStorage.setItem(ADMIN_SESSION_KEY, "active");
      addAudit("運用ログイン", "運用ページにログインしました。");
      persist();
      renderAdminGate();
      renderAll();
      return;
    }
    setText("#login-error", "IDまたはパスワードが違います。");
  });
}

if (logoutButton) {
  logoutButton.addEventListener("click", () => {
    localStorage.removeItem(ADMIN_SESSION_KEY);
    addAudit("運用ログアウト", "運用ページからログアウトしました。");
    persist();
    renderAdminGate();
  });
}

function createOpinion(input) {
  const opinion = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString()
  };

  opinion.analysis = analyzeOpinion(opinion);
  return opinion;
}

function analyzeOpinion(opinion) {
  const text = opinion.body;
  const pii = detectPii(text);
  const levels = classifyGovernmentLevels(text, opinion.theme, opinion.area);
  const matchedRule = filterRules.find((rule) => rule.words.some((word) => text.includes(word)));

  if (matchedRule) {
    return {
      status: matchedRule.status,
      label: matchedRule.label,
      reason: matchedRule.reason,
      summary: "人手確認または除外対象として扱い、日次要約には本文を直接含めません。",
      pii,
      maskedBody: maskPii(text),
      levels,
      duplicateKey: makeDuplicateKey(opinion),
      duplicateCount: 1,
      weight: 1
    };
  }

  const specificityScore = ["ほしい", "希望", "検討", "改善", "困", "不安", "増や", "見直", "確認"].filter((word) =>
    text.includes(word)
  ).length;
  const hasPii = pii.length > 0;

  return {
    status: hasPii ? "review" : "accepted",
    label: hasPii ? "要確認" : "採用",
    reason: hasPii
      ? "個人情報候補を含むため人手確認が必要"
      : specificityScore > 0
        ? "行政課題と改善要望が読み取れる意見"
        : "政策テーマに関する意見",
    summary: summarizeSentence(maskPii(text)),
    pii,
    maskedBody: maskPii(text),
    levels,
    duplicateKey: makeDuplicateKey(opinion),
    duplicateCount: 1,
    weight: 1
  };
}

function detectPii(text) {
  const patterns = [
    { type: "電話番号", regex: /0\d{1,4}-\d{1,4}-\d{3,4}/g },
    { type: "メール", regex: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi },
    { type: "住所らしき文字列", regex: /(?:東京都|北海道|(?:京都|大阪)府|.{2,3}県).{2,20}(?:市|区|町|村).{0,20}\d/g },
    { type: "氏名らしき表現", regex: /(?:私の名前は|氏名は|名前は)[^\s。、]{2,12}/g }
  ];

  return patterns.flatMap((pattern) => {
    const matches = text.match(pattern.regex) || [];
    return matches.map((value) => ({ type: pattern.type, value }));
  });
}

function maskPii(text) {
  return text
    .replace(/0\d{1,4}-\d{1,4}-\d{3,4}/g, "[電話番号]")
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[メール]")
    .replace(/(?:私の名前は|氏名は|名前は)[^\s。、]{2,12}/g, "[氏名]")
    .replace(/(?:東京都|北海道|(?:京都|大阪)府|.{2,3}県).{2,20}(?:市|区|町|村).{0,20}\d/g, "[住所]");
}

function classifyGovernmentLevels(text, theme, area) {
  const target = `${text} ${theme} ${area}`;
  const levels = levelRules.filter((rule) => rule.words.some((word) => target.includes(word))).map((rule) => rule.level);

  if (levels.length > 0) return [...new Set(levels)];
  if (["子育て・教育", "防災・安全", "交通・まちづくり", "福祉・医療", "行政手続き"].includes(theme)) return ["市政"];
  return ["市政"];
}

function refreshDerivedAnalysis() {
  const groups = groupBy(opinions, (opinion) => opinion.analysis.duplicateKey);
  Object.values(groups).forEach((items) => {
    const activeCount = items.filter((item) => item.analysis.status === "accepted").length;
    items.forEach((item) => {
      item.analysis.duplicateCount = items.length;
      item.analysis.weight = activeCount > 1 && item.analysis.status === "accepted" ? Number((1 / activeCount).toFixed(2)) : 1;
    });
  });
}

function buildSamples(size) {
  const themes = Object.keys(sampleThemes);
  return Array.from({ length: size }, (_, index) => {
    const isNoise = index % 14 === 0;
    const hasPii = index % 19 === 0 && !isNoise;
    const theme = themes[index % themes.length];
    const pool = sampleThemes[theme];
    const area = areas[(index * 3) % areas.length];
    const age = ages[(index * 5) % ages.length];
    const base = isNoise ? sampleNoise[index % sampleNoise.length] : addLocalDetail(pool[index % pool.length], index);
    const body = hasPii ? `${base} 連絡先は 090-1234-${String(1000 + index).slice(-4)} です。` : base;

    return {
      theme: isNoise ? "その他" : theme,
      area: isNoise ? "不明" : area,
      age,
      visibility: index % 11 === 0 ? "非公開で参考利用のみ" : "集約に利用可",
      body
    };
  });
}

function addLocalDetail(text, index) {
  const details = [
    "同じ声を近所でも聞きます。",
    "まずは実態調査から始めてほしいです。",
    "予算が難しければモデル地区で試してほしいです。",
    "担当部署から現状を説明してもらえると安心です。",
    "既存制度の周知だけでも効果があると思います。"
  ];

  return `${text}${details[index % details.length]}`;
}

function summarizeSentence(text) {
  const cleaned = text.replace(/\s+/g, " ");
  return cleaned.length > 88 ? `${cleaned.slice(0, 88)}...` : cleaned;
}

function renderLatest(opinion) {
  if (!latestResult) return;
  latestResult.innerHTML = `
    <span class="decision ${opinion.analysis.status}">${opinion.analysis.label}</span>
    <h3>${escapeHtml(opinion.theme)} / ${escapeHtml(opinion.area)}</h3>
    <p><strong>行政レベル:</strong> ${renderBadges(opinion.analysis.levels, "level-badge")}</p>
    <p><strong>理由:</strong> ${escapeHtml(opinion.analysis.reason)}</p>
    <p><strong>個人情報候補:</strong> ${opinion.analysis.pii.length ? escapeHtml(opinion.analysis.pii.map((item) => item.type).join("、")) : "なし"}</p>
    <p><strong>扱い案:</strong> ${escapeHtml(opinion.analysis.summary)}</p>
  `;
}

function renderAll() {
  const counts = calculateCounts();

  setText("#stat-total", counts.total);
  setText("#stat-accepted", counts.accepted);
  setText("#stat-review", counts.review);
  setText("#stat-blocked", counts.blocked);
  setText("#stat-pii", counts.pii);
  setText("#stat-duplicates", counts.duplicates);

  renderDigest(counts);
  renderFeed();
  renderReviewQueue();
  renderTransparencyReport(counts);
  renderFairnessReport();
  renderAuditLog();
}

function calculateCounts() {
  const duplicateGroups = Object.values(groupBy(opinions, (opinion) => opinion.analysis.duplicateKey)).filter((items) => items.length > 1);

  return {
    total: opinions.length,
    accepted: opinions.filter((opinion) => opinion.analysis.status === "accepted").length,
    review: opinions.filter((opinion) => opinion.analysis.status === "review").length,
    blocked: opinions.filter((opinion) => opinion.analysis.status === "blocked").length,
    pii: opinions.filter((opinion) => opinion.analysis.pii.length > 0).length,
    duplicates: duplicateGroups.reduce((sum, items) => sum + items.length - 1, 0)
  };
}

function renderDigest(counts) {
  const accepted = opinions.filter((opinion) => opinion.analysis.status === "accepted");
  const byTheme = groupBy(accepted, (opinion) => opinion.theme);
  const themeEntries = Object.entries(byTheme).sort((a, b) => weightedCount(b[1]) - weightedCount(a[1]));
  const topAreas = [...new Set(accepted.map((opinion) => opinion.area).filter(Boolean))].slice(0, 4);

  const overview =
    accepted.length === 0
      ? "まだ採用できる意見がありません。サンプル意見を追加するか、投稿フォームから入力してください。"
      : `本日は${counts.total}件の投稿があり、${accepted.length}件を日次集約に採用。主な地域は${topAreas.join("、")}。重複は${counts.duplicates}件を検知し、同一趣旨の声量は補正して読めるようにした。`;

  setText("#overview", overview);
  setHtml(
    "#topic-list",
    themeEntries.length === 0
      ? `<p class="empty">主要論点はまだありません。</p>`
      : themeEntries
          .map(([theme, items]) => {
            const areas = [...new Set(items.map((item) => item.area))].slice(0, 3).join("、");
            const representative = items[0].analysis.summary;
            return `
              <article class="topic-item">
                <h3>${escapeHtml(theme)}</h3>
                <p class="topic-meta">${items.length}件 / 補正後${weightedCount(items).toFixed(1)}件相当 / ${escapeHtml(areas)}</p>
                <p>${escapeHtml(representative)}</p>
              </article>
            `;
          })
          .join("")
  );

  renderLevelDigest(accepted);

  const questions = buildQuestions(themeEntries);
  setHtml("#question-list", questions.map((question) => `<li>${escapeHtml(question)}</li>`).join(""));
  setText("#filter-note", `要確認${counts.review}件、除外${counts.blocked}件、個人情報候補${counts.pii}件。除外・保留の本文は日次要約に直接引用せず、件数と理由のみを監査ログに残す。`);
}

function renderLevelDigest(accepted) {
  const levelCounts = countLevels(accepted);
  setHtml(
    "#level-list",
    governmentLevels
      .map((level) => {
        const count = levelCounts[level] || 0;
        return `
          <article class="level-item">
            <strong>${level}</strong>
            <span>${count}件</span>
          </article>
        `;
      })
      .join("")
  );
}

function buildQuestions(themeEntries) {
  if (themeEntries.length === 0) {
    return ["まずは投稿を集め、地域・テーマ別の偏りを確認する。"];
  }

  return themeEntries.slice(0, 4).map(([theme, items]) => {
    const area = items[0].area || "該当地域";
    const levels = [...new Set(items.flatMap((item) => item.analysis.levels))].join("・");
    return `${theme}について、${area}の現場確認と${levels}の所管整理を行えるか。`;
  });
}

function renderFeed() {
  const feed = document.querySelector("#opinion-feed");
  if (!feed) return;
  if (opinions.length === 0) {
    feed.innerHTML = `<p class="empty">投稿はまだありません。</p>`;
    return;
  }

  feed.innerHTML = opinions
    .slice(0, 80)
    .map(
      (opinion) => `
      <article class="opinion-card">
        <header>
          <strong>${escapeHtml(opinion.theme)}</strong>
          <span class="decision ${opinion.analysis.status}">${opinion.analysis.label}</span>
        </header>
        <div class="badge-row">${renderBadges(opinion.analysis.levels, "level-badge")}</div>
        <p>${escapeHtml(opinion.analysis.summary)}</p>
        <small>${escapeHtml(opinion.area)} / ${escapeHtml(opinion.age)} / 重複${opinion.analysis.duplicateCount}件 / ${escapeHtml(opinion.analysis.reason)}</small>
      </article>
    `
    )
    .join("");
}

function renderReviewQueue() {
  const queue = document.querySelector("#review-queue");
  if (!queue) return;
  const reviewItems = opinions.filter((opinion) => opinion.analysis.status === "review");
  if (reviewItems.length === 0) {
    queue.innerHTML = `<p class="empty">人手確認が必要な投稿はありません。</p>`;
    return;
  }

  queue.innerHTML = reviewItems
    .map(
      (opinion) => `
      <article class="review-card">
        <div>
          <span class="decision review">要確認</span>
          <h3>${escapeHtml(opinion.theme)} / ${escapeHtml(opinion.area)}</h3>
        </div>
        <div class="badge-row">${renderBadges(opinion.analysis.levels, "level-badge")}</div>
        <p>${escapeHtml(opinion.analysis.maskedBody)}</p>
        <p><strong>理由:</strong> ${escapeHtml(opinion.analysis.reason)}</p>
        <p><strong>個人情報候補:</strong> ${opinion.analysis.pii.length ? escapeHtml(opinion.analysis.pii.map((item) => item.type).join("、")) : "なし"}</p>
        <div class="review-actions">
          <button class="secondary" data-action="accept" data-id="${opinion.id}">採用に変更</button>
          <button class="danger" data-action="block" data-id="${opinion.id}">除外に変更</button>
        </div>
      </article>
    `
    )
    .join("");
}

function renderTransparencyReport(counts) {
  const reasons = countBy(opinions, (opinion) => opinion.analysis.reason.replace(/^人手確認により(?:採用|除外): /, ""));
  const levelCounts = countLevels(opinions);
  setHtml("#transparency-report", `
    <p><strong>総投稿:</strong> ${counts.total}件</p>
    <p><strong>採用:</strong> ${counts.accepted}件 / <strong>要確認:</strong> ${counts.review}件 / <strong>除外:</strong> ${counts.blocked}件</p>
    <p><strong>個人情報候補:</strong> ${counts.pii}件 / <strong>重複調整:</strong> ${counts.duplicates}件</p>
    <h3>行政レベル</h3>
    ${governmentLevels.map((level) => `<p>${level}: ${levelCounts[level] || 0}件</p>`).join("")}
    <h3>主な判定理由</h3>
    ${Object.entries(reasons)
      .slice(0, 5)
      .map(([reason, count]) => `<p>${escapeHtml(reason)}: ${count}件</p>`)
      .join("")}
  `);
}

function renderFairnessReport() {
  const areaCounts = countBy(opinions, (opinion) => opinion.area || "不明");
  const ageCounts = countBy(opinions, (opinion) => opinion.age || "回答しない");
  const duplicateGroups = Object.values(groupBy(opinions, (opinion) => opinion.analysis.duplicateKey))
    .filter((items) => items.length > 1)
    .sort((a, b) => b.length - a.length)
    .slice(0, 5);

  setHtml("#fairness-report", `
    <h3>地域別</h3>
    ${renderRank(areaCounts)}
    <h3>年代別</h3>
    ${renderRank(ageCounts)}
    <h3>重複候補</h3>
    ${
      duplicateGroups.length === 0
        ? `<p class="empty">重複候補はありません。</p>`
        : duplicateGroups
            .map((items) => `<p>${escapeHtml(items[0].theme)} / ${items.length}件 / 代表: ${escapeHtml(items[0].analysis.summary)}</p>`)
            .join("")
    }
  `);
}

function renderAuditLog() {
  const log = document.querySelector("#audit-log");
  if (!log) return;
  if (auditLogs.length === 0) {
    log.innerHTML = `<p class="empty">監査ログはまだありません。</p>`;
    return;
  }

  log.innerHTML = auditLogs
    .slice(0, 30)
    .map(
      (entry) => `
      <article>
        <strong>${escapeHtml(entry.action)}</strong>
        <p>${escapeHtml(entry.detail)}</p>
        <time>${escapeHtml(formatDateTime(entry.createdAt))}</time>
      </article>
    `
    )
    .join("");
}

function weightedCount(items) {
  return items.reduce((sum, item) => sum + item.analysis.weight, 0);
}

function countLevels(items) {
  return items.reduce((acc, item) => {
    item.analysis.levels.forEach((level) => {
      acc[level] = (acc[level] || 0) + 1;
    });
    return acc;
  }, {});
}

function renderRank(counts) {
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([label, count]) => `<p>${escapeHtml(label)}: ${count}件</p>`)
    .join("");
}

function renderBadges(values, className) {
  return values.map((value) => `<span class="${className}">${escapeHtml(value)}</span>`).join("");
}

function makeDuplicateKey(opinion) {
  return `${opinion.theme}:${maskPii(opinion.body)
    .replace(/[、。,.!?！？\s]/g, "")
    .replace(/連絡先は\[電話番号\]です/g, "")
    .slice(0, 38)}`;
}

function groupBy(items, keyOrFn) {
  const getKey = typeof keyOrFn === "function" ? keyOrFn : (item) => item[keyOrFn];
  return items.reduce((acc, item) => {
    const key = getKey(item);
    acc[key] = acc[key] || [];
    acc[key].push(item);
    return acc;
  }, {});
}

function countBy(items, keyFn) {
  return items.reduce((acc, item) => {
    const key = keyFn(item);
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
}

function addAudit(action, detail) {
  auditLogs.unshift({
    action,
    detail,
    createdAt: new Date().toISOString()
  });
  auditLogs = auditLogs.slice(0, 120);
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(opinions));
  localStorage.setItem(AUDIT_KEY, JSON.stringify(auditLogs));
}

function loadOpinions() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return saved.map((opinion) => ({
      ...opinion,
      analysis: opinion.analysis || analyzeOpinion(opinion)
    }));
  } catch {
    return [];
  }
}

function loadAuditLogs() {
  try {
    return JSON.parse(localStorage.getItem(AUDIT_KEY) || "[]");
  } catch {
    return [];
  }
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat("ja-JP", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function renderAdminGate() {
  if (!loginGate || !adminShell) return;
  const isAuthenticated = localStorage.getItem(ADMIN_SESSION_KEY) === "active";
  loginGate.classList.toggle("is-hidden", isAuthenticated);
  adminShell.classList.toggle("is-locked", !isAuthenticated);
  if (!isAuthenticated) setText("#login-error", "");
}

function setText(selector, value) {
  const element = document.querySelector(selector);
  if (element) element.textContent = value;
}

function setHtml(selector, value) {
  const element = document.querySelector(selector);
  if (element) element.innerHTML = value;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

opinions = loadOpinions();
auditLogs = loadAuditLogs();
refreshDerivedAnalysis();
renderAdminGate();
renderAll();
