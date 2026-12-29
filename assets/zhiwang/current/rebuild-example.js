// Isolated, read-only course example. No course data enters a site's plan or export.
import { esc } from "./core.js";

const brand =
  '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 6Q8 3 2 4V19Q8 18 12 21Q16 18 22 19V4Q16 3 12 6V21"/></svg>澄页英语';
// Use only the supplied reference photos as illustrations. All text and controls are HTML.
const photo = (box) =>
  `<svg viewBox="${box}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="assets/current/ielts-reference.png" width="2176" height="4602"/></svg>`;
const old = [
  [
    "cover",
    "雅思 6.5 分强化班",
    '<p>小班精讲，四科突破</p><a href="#form">立即咨询 →</a>',
  ],
  [
    "info",
    "课程信息",
    rows([
      ["班型", "精品小班"],
      ["授课方式", "在线直播"],
      ["课程周期", "8 周"],
      ["课程内容", "听力、阅读、写作、口语"],
      ["课程费用", "咨询课程顾问"],
    ]),
  ],
  [
    "outline",
    "课程大纲",
    [
      ["听力", "题型分析与听力训练"],
      ["阅读", "长难句解析与定位技巧"],
      ["写作", "大小作文结构与表达"],
      ["口语", "常见话题与口语练习"],
    ]
      .map(([a, b]) => `<details><summary>${a}</summary>${b}</details>`)
      .join(""),
  ],
  [
    "features",
    "课程特色",
    '<div class="classroom">' +
      photo("110 1922 603 357") +
      "</div>" +
      tiles([
        ["小班教学", "关注每位学员"],
        ["精细批改", "专业写作指导"],
        ["口语陪练", "提升表达能力"],
        ["全程督学", "跟进学习进度"],
      ]),
  ],
  ["teachers", "师资团队", teachers()],
  [
    "scores",
    "学员风采",
    '<div class="scores"><b>7.5<small>张同学</small></b><b>7.0<small>李同学</small></b><b>6.5<small>陈同学</small></b></div><p>“老师上课讲得很仔细，课后答疑也很及时。感谢老师一路陪伴！”</p>',
  ],
  [
    "form",
    "免费领取备考资料",
    '<p>留下联系方式，课程顾问将与您联系。</p><input placeholder="姓名" disabled><input placeholder="手机号码" disabled><button disabled>提交信息，领取资料</button><small>原版示意，不采集个人信息。</small>',
  ],
].map(([id, title, html]) => ({ id, title, html }));

function rows(items) {
  return (
    "<dl>" +
    items.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("") +
    "</dl>"
  );
}
function tiles(items) {
  return (
    '<div class="tiles">' +
    items.map(([a, b]) => `<div><b>${a}</b><p>${b}</p></div>`).join("") +
    "</div>"
  );
}
function teachers() {
  return (
    '<div class="teachers"><div><i>' +
    photo("111 2660 97 96") +
    "</i><b>林老师 · 写作</b><small>8 年教龄，主讲论证和改写</small></div><div><i>" +
    photo("111 2805 97 95") +
    "</i><b>周老师 · 口语</b><small>6 年教龄，主讲追问和纠音</small></div></div>"
  );
}
function choice(label, options, selected, multi = false) {
  return `<div class="choice" data-multi="${multi}"><b>${label}</b>${options.map((o, i) => `<button aria-pressed="${selected.includes(i)}">${o}</button>`).join("")}</div>`;
}
const changes = [
  [
    "cover",
    "雅思 6.5 分强化班",
    "cover",
    "首屏与开班条件",
    "只写小班精讲，学员还得找顾问问价。把基础、班额、时间和总价放进首屏，先判断能不能报名。",
    "开班通知、班额与收费表",
    '<p>8 周直播 · 每班最多 8 人 · 每周 3 次课<br>3 月 2 日开班 · 周二和周四晚、周六上午</p><div class="price">¥9,800 <a href="#fit">测测适不适合我 →</a></div>',
  ],
  [
    "fit",
    "我现在 5.5 分，能跟上吗？",
    "",
    "入班自测",
    "把“适合谁”变成三项可选条件，按分数、备考周期和弱项给建议。基础和时间不匹配时，先提示替代方案。",
    "入班测评与分班建议",
    choice("当前分数", ["4.5 及以下", "5.0", "5.5", "6.0 及以上"], [2]) +
      choice("备考时间", ["4 周内", "8 周", "12 周以上"], [1]) +
      choice("薄弱科目", ["听力", "阅读", "写作", "口语"], [2, 3], true) +
      '<output aria-live="polite"></output>',
  ],
  [
    "plan",
    "只有 8 周，怎么安排复习？",
    "outline",
    "每两周的学习安排",
    "把按科目折叠的大纲改成时间表。上班族可以顺着周次核对任务、反馈和上课时间。",
    "强化班课表",
    rows([
      ["第 1–2 周", "入班测评，拿到四科诊断与练习清单"],
      ["第 3–4 周", "练作文分段和口语追问，按批注重写"],
      ["第 5–6 周", "完成限时套题，按失分原因调整训练"],
      ["第 7–8 周", "复测薄弱项，整理错题和考前计划"],
    ]) + '<p class="note">周二、周四 19:30–21:00，周六 09:30–11:30。</p>',
  ],
  [
    "service",
    "作文谁来改？口语能单独练吗？",
    "features",
    "服务标准",
    "把“小班教学、精细批改”改写成四份可核对的服务承诺，用卡片并排展示频次、老师和反馈时限。",
    "教学服务清单第 2–4 条",
    tiles([
      ["作文精批 · 每周 2 篇", "林老师逐句批注，48 小时内反馈"],
      ["口语陪练 · 每周 1 次", "周老师陪练 20 分钟，附纠音建议"],
      ["全真模考 · 每两周 1 次", "共 4 次，提供分项分析"],
      ["学习跟进 · 每周 1 份", "助教整理进度和下周训练重点"],
    ]),
  ],
  [
    "compare",
    "强化班和一对一，哪个更适合我？",
    "",
    "班型横向对比",
    "把基础、人数、周期和费用放到同一张表，突出当前班型，让学员自己核对差异。",
    "班型与价格表",
    "<table><thead><tr><th>比较项</th><th>基础班</th><th>强化班</th><th>一对一</th></tr></thead><tbody>" +
      [
        ["当前基础", "4.0–4.5 分", "5.0–5.5 分", "按测评结果"],
        ["班额", "最多 15 人", "最多 8 人", "1 人"],
        ["周期", "12 周", "8 周", "按需排课"],
        ["费用", "¥6,800", "¥9,800", "¥580 / 课时"],
      ]
        .map(
          (r) => "<tr>" + r.map((t) => "<td>" + t + "</td>").join("") + "</tr>",
        )
        .join("") +
      '</tbody></table><p class="note">每周上课时间不固定，可以考虑一对一。</p>',
  ],
  [
    "teachers",
    "谁来教？课堂上怎么练？",
    "teachers",
    "师资与课堂示范",
    "教师介绍下增加一段可展开的课堂示范。学员能看到老师如何追问和纠正表达。",
    "教师介绍、口语课示范",
    teachers() +
      "<details><summary>口语示范 · 只答了一句话，怎样展开理由？</summary><p>试着把“我喜欢晚上学习”补成三句。先说原因，再举一个下班后复习的例子，最后解释这个习惯怎样帮你集中注意力。</p></details>",
  ],
  [
    "case",
    "有没有和我基础相似的在职学员？",
    "scores",
    "同起点学员案例",
    "删除只列最终成绩的高分榜。用一个完整案例讲清起点、投入和结果，避免把个人成绩当成提分承诺。",
    "陈同学模拟学习档案",
    "<article>陈同学 · 在职备考 <strong>5.5 → 6.5 分</strong><p>每周学习约 12 小时。前 4 周重写批改过的作文，后 4 周增加口语模拟。写作从 5.0 到 6.0，口语从 5.5 到 6.5。</p></article><small>模拟个案，个人成绩不代表普遍效果。</small>",
  ],
  [
    "fees",
    "9,800 元都包含什么？",
    "",
    "费用明细",
    "把“咨询课程顾问”改为总价、已含服务和可选加购三部分。学员能算清要付多少钱。",
    "学费与加购清单",
    "<strong>¥9,800 / 期</strong>" +
      rows([
        ["已含费用", "24 次直播、教材、16 篇作文精批、8 次口语陪练、4 次模考"],
        ["另行付费", "额外口语陪练，每次 20 分钟 120 元"],
        ["优惠条件", "老学员续报减 300 元，不与其他优惠同享"],
      ]),
  ],
  [
    "rules",
    "临时加班能补课吗？不合适能退吗？",
    "",
    "缺课与退费规则",
    "将缺课、转班、退款条件前置到报名按钮之前，逐条给出限制和条款出处。",
    "学员服务协议第 5–7 条",
    rows([
      [
        "缺课与回放",
        "直播结束后 24 小时内提供回放，结课后保留 30 天。可参加每周答疑，不另补一对一直播。",
      ],
      ["转班与延期", "开课前至少 3 天申请，可免费转到有余位的下一期一次。"],
      [
        "退费规则",
        "开课前可全额退款。开课后按合同扣除已上课程与已用的单项服务费用，退还余额。",
      ],
    ]),
  ],
  [
    "next",
    "还没决定？先选你最想了解的。",
    "form",
    "下一步入口",
    "取消必须留电话的表单，按测评、课表、费用、试听拆分操作。访客可以先解决顾虑。",
    "咨询流程与试听安排",
    '<div class="actions"><a href="#fit">测一下水平</a><a href="#plan">查看课表</a><a href="#fees">核对费用</a><a href="#teachers">体验课堂 →</a></div>',
  ],
].map(([id, title, from, label, why, source, html]) => ({
  id,
  title,
  from,
  label,
  why,
  source,
  html,
}));
const pick = (items, ids) =>
  ids.map((id) => items.find((item) => item.id === id));
export const coursePages = [
  { id: "course", title: "雅思 6.5 分强化班", before: old, blocks: changes },
  ...[
    ["classes", "班型对比", ["info"], ["fit", "compare", "fees"]],
    ["team", "师资团队", ["teachers", "features"], ["teachers", "service"]],
    ["stories", "学员案例", ["scores"], ["case", "plan"]],
    ["terms", "服务规则", ["info", "form"], ["service", "fees", "rules"]],
  ].map(([id, title, a, b]) => ({
    id,
    title,
    before: pick(old, a),
    blocks: pick(changes, b),
  })),
];
export function courseHTML(p, before) {
  const sections = before ? p.before : p.blocks;
  const nav = coursePages
    .map(
      (x) =>
        `<a href="${x.id}.html" ${x === p ? 'aria-current="page"' : ""}>${x.id === "course" ? "雅思课程" : x.title}</a>`,
    )
    .join("");
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>${esc(p.title)}</title>
    <link rel="stylesheet" href="current/rebuild-example.css">
    <body class="${before ? "old" : "new"}"><header><b>${brand}</b><nav>${nav}</nav></header>
    ${p.id !== "course" ? `<h1 class="heading">${p.title}</h1>` : ""}
    ${sections
      .map(({ id, title, html }) =>
        id === "cover"
          ? `<section class="hero" id="cover"><div class="photo">${photo("461 491 290 394")}</div><div><small>${before ? "IELTS PREPARATION" : "雅思 5.0–5.5 分学员适用"}</small><h1>${title}</h1>${html}</div></section>`
          : `<section id="${id}"><h2>${title}</h2>${html}${before ? "" : "<small>依据 · " + changes.find((x) => x.id === id).source + "</small>"}</section>`,
      )
      .join("")}
    <footer>澄页英语　·　虚构课程，价格与案例均为示例</footer></body></html>`;
}
export function bindCourse(doc) {
  const result = doc.querySelector("output");
  if (!result) return;
  const groups = [...doc.querySelectorAll(".choice")];
  const update = () => {
    const [level, weeks, weak] = groups.map((g) =>
      [...g.querySelectorAll("[aria-pressed=true]")].map((b) => b.textContent),
    );
    const advice = level[0].startsWith("4.5")
      ? "建议先看基础班，巩固词汇和语法。"
      : weeks[0] === "4 周内"
        ? "剩余时间短于完整的 8 周课程，建议先做单项诊断。"
        : level[0].startsWith("6.0") || weak.length === 1
          ? "可以先做单项测评，再比较一对一课程。"
          : "建议试听强化班，每周预留 10–15 小时。";
    result.textContent =
      advice + (weak.length ? "优先练习" + weak.join("、") + "。" : "");
  };
  groups.forEach(
    (g) =>
      (g.onclick = (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        const pressed = b.ariaPressed === "true";
        if (g.dataset.multi === "false")
          g.querySelectorAll("button").forEach(
            (x) => (x.ariaPressed = "false"),
          );
        b.ariaPressed = String(g.dataset.multi === "false" || !pressed);
        update();
      }),
  );
  update();
}
