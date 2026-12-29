import { geo, v, steps, go, covered } from "./geo-state.js";
import { btn, ic, esc, ui, actions as A, toast } from "./core.js";
import { findQuestions } from "./geo-search.js?v=20261227-results";
import { hasModel } from "./geo-provider.js";

const prompts = [
  "现在优先做什么？",
  "哪些问题未覆盖？",
  "导入新资料",
  "修改当前板块",
  "检查技术文件",
  "查看媒体投放计划",
];
export function drawer() {
  if (!v.assistant) return btn("gzBot", ic("spark") + "AI 助手", "gz-assist");
  const g = geo();
  const label = [
    steps[v.step],
    v.step === 3
      ? g.pages.find((p) => p.id === v.grPage)?.title
      : "",
  ]
    .filter(Boolean)
    .join(" / ");
  return `<aside class="gz-drawer" aria-label="AI 助手"><div class="gz-line"><h3>${ic("spark")} AI 优化助手</h3>${btn("gzBot", ic("close"), "quiet", 'aria-label="收起助手"')}</div>
  <p>${esc(g.profile.short || g.profile.company)} · ${esc(label)}</p>
  <div class="gz-chatlog" aria-live="polite"><section>可以问我哪些资料还没补齐，或输入目标问题查看它关联的页面和选题。</section>
  ${g.chat.map((r, i) => `<section class="${r.from ? "gz-from" : ""}">${esc(r.text)}${r.action ? btn("gzRun:" + i, esc(r.label) + " " + ic("arrow"), "link") : ""}</section>`).join("")}</div>
  <div class="gz-prompts">${[...new Set([v.step, 0, 2])].map((i) => btn("gzPrompt:" + i, prompts[i], "mini")).join("")}</div>
  <form id="gzChat"><input required autocomplete="off" name="message" placeholder="向助手提问或提出修改" maxlength="500" aria-label="向助手提问">${'<button class="primary" aria-label="发送">' + ic("send") + "</button>"}</form>
  ${hasModel ? '<label class="gz-choice"><input type="checkbox" name="model" form="gzChat">本次将问题、当前环节和统计数量发给模型</label>' : "<small>本地演示，按当前官网数据和预设规则回答。</small>"}</aside>`;
}
A.gzBot = () => {
  v.assistant = !v.assistant;
  ui.render();
  document.querySelector("#gzChat input")?.focus();
};
A.gzPrompt = (i) => {
  document.querySelector("#gzChat input").value = prompts[i];
  document.getElementById("gzChat").requestSubmit();
};
A.gzRun = (i) => {
  const r = geo().chat[i];
  if (!r?.action) return;
  const [action, ...params] = r.action.split(":");
  if (innerWidth < 880) {
    v.assistant = false;
    ui.render();
  }
  if (action === "editTitle") {
    v.grRunning = false;
    v.grPage = params[0];
    go(3);
    return A.grEdit(params[1], r.payload);
  }
  if (action === "adjustMedia") return A.gmOpen(params[0]);
  if (action === "filterMedia") {
    v.gmPage = v.gmQuery = "";
    v.gmChannel = params[0];
    v.gmProduct = v.gmStage = "";
    return go(5);
  }
  if (action === "singlePage") {
    A.gUpdate();
    document
      .querySelectorAll("#grUpdate [name=pageIds]")
      .forEach((el) => (el.checked = el.value === params[0]));
    return;
  }
  if (A[action]) A[action](...params);
  else toast("请重新选择操作");
};
export function answers(input, top) {
  const g = geo(),
    p = g.pages.find((p) => p.id === v.grPage) || g.pages[0];
  const out = (text, action, label, payload) => ({
    text,
    action,
    label,
    payload,
  });
  const exact = g.questions.find(
    (q) => q.text.replace(/[?？]$/, "") === input.replace(/[?？]$/, ""),
  );
  if (exact)
    return out(
      "已找到「" + exact.text + "」，可查看该问题的证据、页面和媒体选题。",
      "gQuestion:" + exact.id,
      "查看问题详情",
    );
  if (/优先|建议|先做|待办|下一步/.test(input))
    return out(top.title + "。" + top.desc, top.action, top.label);
  if (
    /追问链|支线|选链/.test(input) ||
    (g.chainExample &&
      /新增问题|添加问题|增加关键词|新增产品|客群|业务信息/.test(input))
  )
    return out(
      "已选 " +
        (g.chains?.length || 0) +
        " 条追问链。可按产品、客群、场景或转化意图筛选，在画布中查看完整对话并选入清单。",
      "gTab:1",
      "打开追问链",
    );
  if (/新增产品|新产品|客群|业务信息|生成关键词/.test(input))
    return out(
      "可以核对产品与客群，修改后重新生成问题。",
      "gqEditProfile",
      "编辑业务信息",
    );
  if (!g.questions.length)
    return out(
      "请先确认业务资料，再选入追问链，系统会按选中的问题整理所需证据。",
      "gTab:1",
      "确认资料",
    );
  if (/上传|导入|新资料|新材料/.test(input))
    return out(
      "可从文档、网页或粘贴内容提取语料。核实后可查看关联页面，再决定更新范围。",
      "gfImport",
      "导入资料",
    );
  if (/未覆盖|没覆盖|覆盖率/.test(input))
    return out(
      "共 " +
        g.questions.length +
        " 个问题，" +
        g.questions.filter((q) => !covered(q)).length +
        " 个未关联到当前方案的板块。",
      "gzSearch:gaps",
      "查看问题",
    );
  if (/缺|补充|语料|资料|核实/.test(input)) {
    const review = /核实/.test(input),
      items = g.facts.filter(
        (f) =>
          (!g.chains || f.requirement) &&
          f.status === (review ? "review" : "missing"),
      );
    return out(
      "有 " +
        items.length +
        " 项" +
        (review ? "待核实" : "待补充") +
        "。" +
        [...new Set(items.map((f) => f.title))].slice(0, 4).join("、"),
      "gfFilter:" + (review ? "review" : "missing"),
      "查看语料",
    );
  }
  if (/新增问题|添加问题|增加关键词/.test(input))
    return out("在画布上选择问题和决策链，再添加到目标关键词。", "gTab:1", "打开目标关键词");
  if (p) {
    if (/模板|风格/.test(input))
      return out("可在现有模板中选择官网风格。", "grTemplates", "选择模板");
    const page = g.pages.find((item) => input.includes(item.title)) || p;
    if (/更新|重新生成/.test(input) && /页|案例/.test(input)) {
      const target = /案例/.test(input)
        ? g.pages.find((x) => x.id === "cases")
        : page;
      if (target)
        return out(
          "将仅预选「" + target.title + "」，可在生成前复核范围。",
          "singlePage:" + target.id,
          "选择页面",
        );
    }
    if (/更新官网|优化官网/.test(input))
      return out("查看受影响的页面并选择更新范围。", "gUpdate", "查看更新");
    if (/板块|标题|改成|改为/.test(input) && !/媒体|选题/.test(input)) {
      const b =
        page.blocks.find((x) => input.includes(x.title)) ||
        page.blocks.find((x) => x.id === v.grBlock) ||
        page.blocks[0];
      const title = input.match(
        /标题.*?(?:改成|改为|换成)[「“]?(.+?)[」”]?$/,
      )?.[1];
      return out(
        "将在「" + page.title + "」的「" + b.title + "」中预览修改。",
        "editTitle:" + page.id + ":" + b.id,
        "编辑板块",
        title || "",
      );
    }
    if (/代码|技术检查|技术文件|抓取/.test(input))
      return out(
        "可查看各页静态检查、结构化数据和技术文件。通过平台发布时会同步更新。",
        "gTab:4",
        "技术检查",
      );
    if (/媒体|选题|渠道|发文/.test(input)) {
      const channel = [
        "行业垂直|垂直媒体|专业测评|技术社区",
        "AI *平台|生态媒体|豆包|千问|元宝|文心|Kimi|纳米",
        "问答|自媒体|社区",
        "财经|科技|商业媒体",
        "客户|合作伙伴|协会|学会",
        "权威媒体|央媒",
        "地方媒体|本地媒体",
        "门户媒体|综合门户",
      ].findIndex((r) => new RegExp(r).test(input));
      if (channel >= 0)
        return out(
          "筛选对应类型的选题，不影响其他媒体策略。",
          "filterMedia:" + channel,
          "查看匹配选题",
        );
      const t = g.strategy?.find(
        (t) => input.includes(t.product) || t.id === v.topic,
      );
      if (t && /改成|调整为|改为/.test(input))
        return out(
          "查看「" + t.title + "」的写作重点和官网依据。",
          "adjustMedia:" + t.id,
          "预览选题",
          input.split(/改成|调整为|改为/).pop(),
        );
      return out(
        "根据目标问题和可公开的官网依据，查看各媒体的建议篇数和选题。",
        "gTab:5",
        "查看媒体策略",
      );
    }
  }
  const q = findQuestions(input)[0];
  if (q)
    return out(
      "匹配到「" + q.text + "」。可继续查看证据缺口、承接页面和相关选题。",
      "gQuestion:" + q.id,
      "查看问题详情",
    );
  return out(
    "这条指令暂时无法直接处理。你可以搜索目标问题、查看缺失语料或调整当前板块。",
    "gzSearch",
    "全局搜索",
  );
}
