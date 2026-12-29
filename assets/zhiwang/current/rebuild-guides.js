import { graphFor } from "./chain/model.js?v=20261229-fast";
import { esc } from "./core.js";
import { forProduct, related } from "./geo-state.js";

// Editorial guidance is not evidence. promptIds explain the design in the
// workspace. Only the original verified blocks count towards answer coverage.
const unique = (list) => [...new Set(list)];
let example;
function situations(chains) {
  const { N, R, base } = (example ??= graphFor({ chainExample: true }));
  const groups = new Map();
  for (const chain of chains) {
    const route = R[chain.number - 1];
    if (!route || chain.key !== "demo-" + route.id || route.tags[0][0] !== chain.product) continue;
    const i = route.i;
    if (!groups.has(i)) groups.set(i, { ...base[i], product: chain.product, prompts: new Map(), count: 0 });
    groups.get(i).count++;
    for (const key of route.seq) {
      const n = N.get(key);
      if (n.role === "mid" && typeof n.ans === "string" && n.ans)
        groups.get(i).prompts.set(key, [n.short, n.ans, "demo-" + key]);
    }
  }
  return [...groups.values()].sort((a, b) => b.count - a.count);
}
export const layouts = {
  choices: "可切换的条件说明",
  steps: "分步指引",
  panels: "分项说明卡片",
  matrix: "逐项对照表",
  faq: "可展开的问答",
  tasks: "可勾选的核对表",
  story: "场景与判断依据",
  links: "下一步入口",
};
function guide(id, layout, title, reason, rows, promptIds = []) {
  const fields = rows.map(([label, value, target]) => ({
    label,
    value,
    ...(layout === "links" ? { target } : {}),
  }));
  return {
    id: "guide-" + id,
    format: "guide",
    layout,
    title,
    reason,
    fields,
    text: fields.map((f) => f.value).join("\n"),
    fids: [],
    qids: [],
    promptIds,
  };
}

const fee = [
  ["首次购买", "核对主机、基站、随机耗材和运费。把必须单买的配件加回去，再扣掉自己确实能用的优惠。"],
  ["安装与改造", "需要上下水时，先让安装方列出接管、打孔、延长管线和二次上门的费用，再与水箱版对比。"],
  ["日常耗材", "按自己的清扫频次估算尘袋、滤芯、拖布和滚刷用量。单件价格乘预计更换次数，分别计入一年开支。"],
];
const verify = [
  ["想查官网", "按完整型号和地区查找说明书，记下发布版本。参数页写的是测试条件，安装页才有需要预留的空间。"],
  ["想去门店", "预约前确认同版本样机、可试项目和能否带小样。拍下开机设置和清扫后的地面，方便回家复核。"],
  [
    "准备下单",
    "把主机、基站、刷头和配件编号与结算页逐项对齐。保留价格明细和退换条件，尤其留意拆封、加水和试机限制。",
  ],
];
const checks = [
  ["型号", "样机、说明书和下单页的型号后缀与基站版本相同。"],
  ["实测", "最难清扫的位置已按家中条件演示，记录了第一次结果和人工介入次数。"],
  ["预算", "已拆分标配、选配、安装和消耗品，确认优惠条件和最后支付金额。"],
  ["售后", "清楚由谁安装、哪些配件单独保修，以及开箱试用会怎样影响退换。"],
];
function robotGuides(page, chains, questions, scenes) {
  const home = page.id === "index",
    catalog = page.id === "products",
    detail = page.id.startsWith("product-");

  if (!scenes.length || !(home || catalog || detail)) return [];
  const ids = unique(chains.flatMap((c) => c.qids));
  const ask = (pattern) =>
    questions.filter((q) => ids.includes(q.id) && pattern.test(q.text)).map((q) => q.id);
  const first = scenes[0];
  const prompts = [...new Map(scenes.flatMap((s) => [...s.prompts])).values()];
  const rows = scenes.slice(0, 6).map((s) => [s.title, s.bio + " " + s.scene]);
  const tests = scenes
    .slice(0, 6)
    .map((s) => [
      s.tags[1][0] + " · " + s.tags[3][0],
      "重点看" +
        s.criteria.join("、") +
        "。" +
        (detail ? [...s.prompts.values()].at(-1)?.[1] || s.scene : [...s.prompts.values()][0]?.[1] || s.bio),
    ]);
  const faq = (offset, title) => {
    const pool = prompts.slice(offset).concat(prompts.slice(0, offset));
    const selected =
      detail && prompts.length <= offset
        ? [
            [
              "到店后，怎样确认样机与下单版本一致？",
              "拍下样机铭牌和配件编号，再与结算页的完整型号、包装清单逐项比较。",
              buyIds[0],
            ],
            [
              "只有演示视频，怎么判断能否参考？",
              "先检查拍摄前后的地面条件、清扫次数和模式。过程有剪辑时，请对方提供连续记录。",
              ids[0],
            ],
          ]
        : pool.slice(0, detail ? Math.min(6, prompts.length - offset) : 6);
    return (
      selected.length &&
      guide(
        "questions",
        "faq",
        title,
        "把后续追问放回对应的生活情境，给出可以复现的检查办法。",
        selected,
        selected.map((x) => x[2]),
      )
    );
  };
  const scene = guide(
    "situations",
    detail ? "story" : "panels",
    detail ? "哪些家庭值得重点试这款？" : "你家也有这些清扫难题吗？",
    "用家庭场景示例解释需求从哪里来，避免只看功能名称就作决定。",
    rows,
    ids,
  );
  const priceIds = ask(/价格|预算|钱|优惠|单买|另购|配件|耗材/);
  const buyIds = unique(chains.map((c) => c.qids.at(-1)));
  if (home)
    return [
      guide(
        "fit",
        "choices",
        "先选一个你最想解决的问题",
        "把不同追问链的判断标准放在第一屏下方，便于直接找到适合自己的试机方法。",
        tests,
        ids,
      ),
      scene,
      guide(
        "compare",
        "matrix",
        "看参数时，还要问哪一句？",
        "把性能词拆成现场能观察的结果，让不同机型可以按同一标准比较。",
        [
          ["能扫到吗", "量最窄的入口、最低的横梁和最难越过的边缘。请看完整的进出过程，尤其是转向和返回。"],
          ["能扫干净吗", "选家里常见的毛发、细砂或碎屑。记录一遍后的地面残留，再看边角有没有被吹散的颗粒。"],
          ["能少做家务吗", "把倒灰、洗拖布、清理轴端和处理卡困都记下来。比较一周内需要自己动手多少次。"],
        ],
        ask(/参数|扫|能不能|卡/),
      ),
      guide(
        "trial",
        "steps",
        "带着家里的难题去试机",
        "将‘适合我家吗’变成从准备到复查的现场步骤。",
        [
          [
            "在家记录",
            "拍下最麻烦的位置和地面材质，量好关键尺寸。先写一条无法接受的结果，例如每次都要搬开家具。",
          ],
          ["到店复现", "用接近的布置，确认样机型号、刷头和模式。每次只改一个条件，保持其他设置相同。"],
          ["清扫后再看", "看完地面，再检查机器底部和回站路径。把需要手动补扫的地方与旧机对照。"],
        ],
        ask(/试|演示|门店|实拍/),
      ),
      guide(
        "budget",
        "panels",
        "预算要留给哪些地方？",
        "把到手价、安装与后续支出分开，便于按家庭条件取舍。",
        fee,
        priceIds,
      ),
      faq(1, "选机时还会遇到哪些细节？"),
      guide(
        "channel",
        "choices",
        "接下来想怎么了解？",
        "根据查资料、试机和购买意图分别说明下一步。",
        verify,
        buyIds,
      ),
      guide(
        "ready",
        "tasks",
        "下单前，逐项确认",
        "把分散在对话里的确认事项汇总，减少漏看配置和服务边界的风险。",
        checks,
        buyIds,
      ),
    ];
  if (catalog)
    return [
      guide(
        "priority",
        "choices",
        "不同需求，先比哪一项？",
        "根据家庭最难接受的情况选择比较顺序。",
        [
          ["进不去", "先筛掉无法通过狭窄处的组合。拿家中最小间隙对照机身最高点、最大宽度和建议通行余量。"],
          [
            "扫不净",
            "优先比较同一材质、相同清扫次数后的残留。对照视频里的地面、刷头和模式，条件差异太大就重新试。",
          ],
          ["打理费事", "请对方从取下滚刷开始演示，自己试着拆装、倒污水、换尘袋，记下每次花费的时间。"],
        ],
        ids,
      ),
      guide(
        "shortlist",
        "matrix",
        "候选型号分别要验证什么？",
        "把每个型号与选中它的场景和判断条件并排展示。",
        scenes.map((s) => [
          s.product + " · " + s.tags[1][0],
          s.title + "。重点核对" + s.criteria.join("、") + "。",
        ]),
        ids,
      ),
      guide(
        "versions",
        "panels",
        "同名套餐，差价可能出在哪？",
        "分开核对主机、基站和附件，减少比较不同版本带来的偏差。",
        [
          ["主机版本", "从铭牌和商品规格栏抄下完整型号。遇到相近名称，分别索取尺寸图和支持的清洁模式。"],
          ["基站版本", "核对是手动换水还是自动上下水。除了机身尺寸，还要量出抽水箱、开盖和检修所需空间。"],
          ["包装与赠品", "列出随箱、限时赠送和额外选购三列。确认演示时使用的刷头是否随你选的套餐发货。"],
        ],
        ids,
      ),
      guide(
        "match",
        "steps",
        "怎么做一次公平的对比？",
        "展示比较过程，避免单次演示或口碑排行替代实测。",
        [
          ["固定样本", "准备同样的地面、障碍物和碎屑，分别记录每台机器的起始位置与清洁面积。"],
          ["对齐设置", "选择相近的模式和清扫次数。保留默认模式的结果，再单独试强力模式。"],
          ["算上人工", "对比地面残留、耗时、卡困次数和清理刷头的时间。出现差异时，复跑一次确认。"],
        ],
        ids,
      ),
      faq(3, "对比时容易忽略的细节"),
      guide(
        "quote",
        "matrix",
        "套餐怎么折算成可比的价格？",
        "让基础套餐和加配套餐可按同一清单核价。",
        [
          ["基础套餐", "结算价加上满足需求所必需的刷头、基站附件和安装费，得到第一笔支出。"],
          ["增配套餐", "只为确实会用到的配件计算价值。用增配差价对照这些配件的单买合计。"],
          ["长期使用", "统一按一年估算耗材和服务费用。赠品用完以后，按正常购买价重新算一遍。"],
        ],
        priceIds,
      ),
      guide(
        "trade",
        "story",
        "升级一档，能少做多少家务？",
        "把升级理由放到日常使用中衡量。",
        [
          [
            "先记下现在最费时间的事",
            "例如一周要两次清理轴端，每次都要拆刷。试机时请对方演示相同步骤，记录操作时间，再判断差价是否值得。",
          ],
          ["也可以暂缓升级", "如果瓶颈来自家具布局或基站位置，先试着调整通道。复测后再决定是否需要换机。"],
        ],
        ids,
      ),
      guide(
        "order",
        "tasks",
        "保存对比结果前，检查这四项",
        "把比较结果落实到可复查的配置、价格和条款。",
        checks,
        buyIds,
      ),
    ];
  const priorities = [...first.prompts.values()].slice(0, 3);
  if (priorities.length < 2)
    priorities.push([
      "还要核对什么？",
      "记录" + first.criteria.join("、") + "，再检查试机条件和家中环境有哪些差异。",
      ids[0],
    ]);
  return [
    scene,
    guide(
      "fit",
      "choices",
      "在家怎么判断是否适合？",
      "把具体追问变成可切换的选型判断，明确还需要核对什么。",
      priorities,
      priorities.map((x) => x[2]),
    ),
    guide(
      "evidence",
      "matrix",
      "试 " + page.title + " 时重点看什么？",
      "将型号与真实使用条件放在一张表里，供到店对照。",
      tests,
      ids,
    ),
    guide(
      "test",
      "steps",
      "一次试机，分三步看结果",
      "给出能复现的试机顺序，区分演示结果和使用承诺。",
      [
        [
          "带上参照",
          "先拍下家里最难清扫的位置。围绕“" + first.title + "”准备尺寸或小样，事先和体验店确认可否使用。",
        ],
        [
          "还原日常",
          "按平时准备使用的设置运行一遍，观察" +
            first.criteria.slice(0, 2).join("和") +
            "。换模式前先记录第一轮结果。",
        ],
        [
          "复核细节",
          "最后核对" + first.criteria.at(-1) + "。请店员演示清扫后的维护操作，并确认实际发货版本和样机一致。",
        ],
      ],
      ids,
    ),
    guide(
      "trade",
      "panels",
      "试完之后，怎么决定去留？",
      "补充不适用和需要二次验证的情形。",
      [
        ["可以继续比较", "在常用模式下多次达到预期，清扫结束也能正常回站。下一步对照耗材和服务成本。"],
        ["再试一次", "只在特别布置或最高档位下达到预期。请把设置换回日常模式，复现一次最难处理的区域。"],
        ["先看其他方案", "关键位置需要频繁搬动家具、手工补扫，或配套基站缺乏安装空间。优先解决这项限制。"],
      ],
      ids,
    ),
    guide(
      "cost",
      "matrix",
      "到手价之外，还可能花哪些钱？",
      "拆解这款机器的使用成本，列明需要另行询价的项目。",
      fee,
      priceIds,
    ),
    faq(priorities.length, "关于这款机器，还有哪些追问？"),
    guide(
      "service",
      "panels",
      "试用、退换和维修要问清什么？",
      "补齐购买后的追问，区分不同部件和渠道的服务范围。",
      [
        ["试用范围", "拆封、联网、加水、实际清扫后能否退换？确认适用期限、原包装要求和寄回运费。"],
        ["维修责任", "分别核对主机、电池和基站的服务期限，问清滚刷与滤芯等消耗品适用哪些条件。"],
        ["搬家与重装", "如果需要移机，提前核对新地址能否上门。问清拆装、辅材和重新调试如何计费。"],
      ],
      ask(/售后|退|保修|搬家|安装/),
    ),
    guide(
      "action",
      "choices",
      "选定版本后，下一步怎么做？",
      "按决策阶段提供查证、预约和核对订单的不同办法。",
      verify,
      buyIds,
    ),
  ];
}

// Each page answers a different visitor decision. Generic copy stays advisory,
// with product claims supplied separately by the public, verified blocks.
const paths = {
  index: [
    [
      "从哪一步开始了解？",
      "初次了解",
      "先写下目前最费时的一个环节、发生频率和希望改善的结果，带着这三项查看产品。",
      "已有候选",
      "对齐用途、版本和交付范围，把必须满足的条件放在价格前面。",
      "准备采购",
      "核对最终配置、合同主体、报价期限和验收方法，再安排具体日期。",
    ],
    [
      "如何判断方案适合自己？",
      "使用前提",
      "列明场地、人员和现有流程，标出不能改变的条件。",
      "验证结果",
      "找一个可以重复的任务，比较采用前后所需时间和人工投入。",
      "长期投入",
      "把实施、培训、维护和后续扩展分别估价，按相同周期比较。",
    ],
  ],
  products: [
    [
      "选型时，先看什么？",
      "按用途找",
      "从最常见的任务出发，核实标准版本能否独立完成。",
      "按条件筛",
      "把空间、接口、人数或交付地点等硬性要求列在一起，逐项排除不合适的版本。",
      "按预算比",
      "列出达成相同目标所需的完整配置，比较落地开支。",
    ],
    [
      "如何区分看起来相近的版本？",
      "标配",
      "查找版本号、计量单位、随附项目和交付数量。",
      "增配",
      "分清必要配套和可选升级，核对单独采购是否兼容。",
      "后续变化",
      "询问增购、替换或续期的条件，提前确认能否沿用现有配置。",
    ],
  ],
  product: [
    [
      "我该如何判断是否适用？",
      "第一次使用",
      "明确谁来操作、要准备什么，以及能否先用典型任务体验一次。",
      "替换现有方案",
      "把现有流程中必须保留的部分列出来，确认切换耗时和旧配置兼容范围。",
      "扩大规模",
      "记录高峰使用量和同时使用人数，核对容量边界、扩展条件与费用。",
    ],
    [
      "体验时怎么判断效果？",
      "普通任务",
      "选择日常最常执行的一项，记录完成时间、操作步骤和结果。",
      "困难任务",
      "改动一个最容易出错的条件，看看结果是否稳定。",
      "恢复过程",
      "出现中断时，观察需要谁来处理、能否恢复以及重新开始所需时间。",
    ],
  ],
  solutions: [
    [
      "你的场景卡在哪一步？",
      "准备时间长",
      "记录从收到需求到正式开始之间的等待时间，找出反复确认的内容。",
      "过程不稳定",
      "对照一次顺利完成和一次返工的记录，找出差异条件。",
      "结果难验收",
      "把笼统的效果要求换成可重复测量的指标，明确谁来确认。",
    ],
    [
      "从试点到全面使用要经过什么？",
      "复现现状",
      "用代表性任务测量当前耗时、资源和错误率。",
      "限定试点",
      "保持样本、人员和周期一致，保留过程记录与例外情况。",
      "判断推广",
      "核对改善是否稳定，评估培训、扩展和移交成本，再决定扩大范围。",
    ],
  ],
  cases: [
    [
      "哪些案例可以拿来参考？",
      "起点接近",
      "优先找原有做法、主要困难和使用条件相近的案例。",
      "规模接近",
      "核对人数、任务量和运行周期，避免用短期小样本估算全年效果。",
      "目标一致",
      "确认案例衡量的是自己最关心的指标，并查看基准值。",
    ],
    [
      "案例结果应该怎样读？",
      "实施前",
      "确认原始数据的时间范围、采集方式和样本量。",
      "实施中",
      "分清产品调整、额外人员投入与其他同步变化的影响。",
      "实施后",
      "核对结果保持了多长时间，是否包含异常记录和全部成本。",
    ],
  ],
  about: [
    [
      "你想了解哪类信息？",
      "了解业务",
      "先从产品目录找到对应名称，再把用途、版本和适用条件放在一起核对。",
      "核实资料",
      "查看资料由谁发布、适用哪个版本、何时生效。引用时保留原始页面和日期。",
      "准备咨询",
      "写下具体场景、已经试过的办法和仍然担心的问题，便于一次问清。",
    ],
    [
      "不同来源的说法，怎么核对？",
      "官方说明",
      "按完整名称查找当前版本的说明文件。参数需要连同单位、测试条件和限制一起阅读。",
      "现场体验",
      "保留演示配置和原始记录。把现场条件与自己的使用环境逐项对照。",
      "用户反馈",
      "先看使用时长、频率和具体问题。个别经历可用于发现疑问，普遍表现需要更多证据。",
    ],
  ],
  support: [
    [
      "你现在需要哪种帮助？",
      "交付前",
      "确认收货人、预约时段、现场条件与需要另行准备的材料。",
      "使用中",
      "先记录问题发生的时间、版本、提示信息和重复出现的条件。",
      "申请售后",
      "准备订单凭证、服务条款和问题记录，通过对应购买渠道确认办理流程。",
    ],
    [
      "提交问题时，怎样说得更清楚？",
      "描述操作",
      "按先后顺序写下操作步骤，说明预期结果和实际表现。",
      "补充凭证",
      "附上能看清提示内容的截图，遮盖无关的姓名、地址和订单信息。",
      "跟进进度",
      "保留工单编号、受理时间、负责渠道和约定的下次反馈时间。",
    ],
  ],
};
function otherGuides(page, questions, demo) {
  const kind = page.id.startsWith("product-") ? "product" : page.id;
  const [fit, compare] = paths[kind];
  const about = kind === "about",
    service = kind === "support",
    cases = kind === "cases";
  const rows = (a) => [1, 3, 5].map((i) => [a[i], a[i + 1]]);
  const ids = (...cats) => questions.filter((q) => q.cats?.some((c) => cats.includes(c))).map((q) => q.id);
  const focus = about ? "资料" : service ? "服务" : cases ? "案例" : kind === "solutions" ? "试点" : "选型";
  const hints = demo && about && questions.some((q) => /缠绕|滚刷|猫毛|宠物/.test(q.text));
  return [
    guide("fit", "choices", fit[0], "依据访客当前任务给出不同阅读路径。", rows(fit), ids(0, 1, 3)),
    guide(
      "compare",
      "matrix",
      compare[0],
      "让访客能用同一套条件对照" + focus + "信息。",
      rows(compare),
      ids(2, 4, 6),
    ),
    guide(
      "example",
      "story",
      hints ? "示例解读 · 为什么要追问测试条件？" : "遇到两种不同的说法怎么办？",
      "通过具体例子说明资料的适用边界。",
      hints
        ? [
            [
              "看起来都在说防缠绕",
              "一段演示展示了清扫后的地毯，另一段只展示拆下来的滚刷。前者可以观察地面残毛，后者才能看刷面和轴端。两项都需要核对。",
            ],
            [
              "换个条件，结论可能不同",
              "想验证自家的长毛地毯，就要记下绒长、刷头型号和清扫次数。短绒地毯上跑两遍的结果，无法直接回答长绒地毯一遍能否清洁干净。",
            ],
          ]
        : [
            [
              "先对齐比较对象",
              "确认两个说法对应相同版本、地区和使用范围。例如，单次任务的完成时间与包括准备和收尾的总时长需要分开计算。",
            ],
            [
              "再找原始记录",
              "把争议点写成一个能验证的问题，要求提供对应条件下的说明或实测记录。条件不清时保留疑问。",
            ],
          ],
      ids(6, 8),
    ),
    guide(
      "process",
      "steps",
      service ? "办理前要经过哪些步骤？" : about ? "一条信息如何核实？" : "怎样把需求变成可验证的结果？",
      "按时间顺序说明每一步需要留下的记录。",
      about
        ? [
            ["定位原文", "用产品全名找到当前说明书、配置表或服务协议，标记涉及问题的具体段落。"],
            ["核对适用性", "对照手中的版本、地区和购买渠道，检查限制条件和脚注。"],
            ["确认变化", "将不同日期的说明并排查看，向发布方确认生效时间，保留最新的书面回复。"],
          ]
        : [
            ["明确目标", "写下必须完成的任务和限制条件，把可以妥协的偏好单列。"],
            ["约定检查方法", "选定可重复的场景、时间和观察指标，事前确认双方认可的判断标准。"],
            ["留下结果", "逐项记录达成情况，对仍有疑问的项目写明复核方式和负责方。"],
          ],
      ids(3, 4, 6),
    ),
    guide(
      "scope",
      "panels",
      about ? "如何分清不同主体的责任？" : "哪些费用需要单独确认？",
      "拆开容易混淆的责任与费用范围。",
      about
        ? [
            ["资料发布方", "确认说明文件由谁发布，核对品牌、产品名称和发布日期，避免把转述当成原文。"],
            ["销售与签约方", "对照订单、合同和发票上的主体，确认承诺的配置和赠品已经写入交易凭证。"],
            ["服务提供方", "确认安装和维修由谁负责，跨地区使用前核对授权范围及可以联系的渠道。"],
          ]
        : [
            ["一次性费用", "将基础报价与必要配套、运输、实施和培训分列，确认是否含税。"],
            ["持续费用", "统一使用周期与数量，核对维护、消耗、续期以及升级的计费方式。"],
            ["例外费用", "事先询问超出约定范围、改期或再次上门时如何收费，并保留书面明细。"],
          ],
      ids(0, 1, 7),
    ),
    guide(
      "faq",
      "faq",
      focus + "常见追问",
      "集中回应只看介绍无法判断的边界问题。",
      about
        ? [
            [
              "宣传页和说明书有差异，先看哪里？",
              "先确认两者的完整型号和生效日期。涉及购买条件时，再向实际销售方核对书面订单与服务条款。",
            ],
            [
              "有一张测试图就够了吗？",
              "还要看测试对象、样本数量、设置和完整过程。缺少这些信息时，可以把图片当作进一步询问的线索。",
            ],
            [
              "想反馈一处错误，准备什么？",
              "记录页面标题、原文、查看时间和可核对的出处。附截图时遮住个人资料，方便对方定位。",
            ],
          ]
        : [
            [
              "标准配置能覆盖我的需求吗？",
              "把必须完成的任务逐条对应到配置清单。需要增配、额外人员或特定环境的部分，请对方单独说明。",
            ],
            [
              "能直接参考其他用户的结果吗？",
              "先对齐起点、使用频率、实施条件和观察周期，再用一项自己的典型任务复核。",
            ],
            [
              "后续需求变化怎么处理？",
              "提前确认变更时点、可调整范围和额外费用，把双方确认的结果留在订单或补充说明中。",
            ],
          ],
      ids(7, 8, 9),
    ),
    guide(
      "prepare",
      "tasks",
      about ? "咨询前，准备好这些信息" : "确认" + focus + "前的核对清单",
      "将下一次沟通需要的材料整理成可勾选事项。",
      [
        ["对象", "已记下完整名称、版本、使用地点和准备开始的时间。"],
        ["场景", "准备了一条实际任务，能说明目前的操作、困难和希望达到的结果。"],
        ["依据", "保存了涉及问题的原文与日期，已标明需要进一步核对的内容。"],
        ["回复", "列好了需要对方书面确认的范围、费用和后续办理方式。"],
      ],
      ids(0, 7),
    ),
  ];
}
// Supplement the existing page with other public evidence that answers the
// same questions. Never copy the same field into two sections of one page.
function supportingFacts(p, questions, publicFacts) {
  const categories = {
    index: [2, 3, 5, 6, 7],
    products: [2, 3, 6, 7],
    solutions: [1, 2, 4, 6],
    about: [4, 5, 8],
    support: [1, 7, 9],
    cases: [3, 6, 8],
  }[p.id] || [2, 3, 4, 6, 7, 9];
  const shown = new Set(p.blocks.flatMap((b) => b.fids));
  const candidates = publicFacts
    .filter(
      (f) =>
        !shown.has(f.id) &&
        categories.includes(f.cat) &&
        (!p.id.startsWith("product-") || !f.product || f.product === p.title),
    )
    .map((f) => ({ f, ids: questions.filter((q) => related(q, f)).map((q) => q.id) }))
    .filter((x) => x.ids.length)
    .sort((a, b) => b.ids.length - a.ids.length);
  if (!candidates.length) return;
  const rows = candidates.slice(0, 4);
  const section = guide(
    "facts",
    rows.length === 1 ? "story" : "panels",
    {
      index: "选择之前，可以核对哪些条件？",
      products: "还有哪些条件会影响选型？",
      solutions: "方案有哪些实施依据？",
      about: "有哪些资料可供核对？",
      cases: "怎样理解案例里的结果？",
      support: "办理前需要核对什么？",
    }[p.id] || "这款产品还有哪些使用条件？",
    "根据本页访客的追问，补充其他分类中已核实且允许公开的相关信息。",
    rows.map(({ f }) => [[f.product, f.title].filter(Boolean).join(" · "), f.value]),
  );
  section.fids = rows.map((x) => x.f.id);
  section.qids = unique(rows.flatMap((x) => x.ids));
  section.promptIds = section.qids;
  return section;
}

export function enrichPages(pages, g, publicFacts) {
  const products = pages.filter((p) => p.id.startsWith("product-"));
  for (const p of pages) {
    const product = products.includes(p);
    const chains = (g.chains || []).filter((c) => !product || c.product === p.title);
    const qs = g.questions.filter((q) => !product || forProduct(q, p.title));
    const scenes =
      g.chainExample && (product || ["index", "products"].includes(p.id)) ? situations(chains) : [];
    const demo = scenes.length ? robotGuides(p, chains, qs, scenes) : [];
    if (demo.length) {
      const hero = p.blocks.find((b) => b.format === "hero");
      const starts = unique(chains.map((c) => c.qids[0]));
      // Only the built-in fictional graph can supply verbatim visitor copy.
      const root = starts.length === 1 && example.N.get(starts[0].replace(/^demo-/, ""));
      if (hero && root?.role === "start") {
        hero.title = root.q;
        hero.text =
          "先看" + scenes[0].criteria.join("、") + "。下方按家庭场景列出试机方法和比较要点。\n" + hero.text;
        hero.promptIds = starts;
        hero.reason = "把共同的首问和最常见场景的核对条件前置，让访客先判断是否值得继续比较。";
      }
      const catalog = p.blocks.find((b) => b.id === "catalog");
      if (catalog) {
        catalog.title = p.id === "index" ? "哪些机型值得带着问题去试？" : "按使用场景查看候选机型";
        for (const f of catalog.fields) {
          const matches = scenes.filter((s) => s.product === f.product);
          if (matches.length)
            f.tip =
              "试机重点 · " +
              unique(matches.flatMap((s) => s.criteria))
                .slice(0, 4)
                .join("、");
        }
      }
      const name = p.blocks.find(
        (b) => b.id === "group-1" && b.fields.length === 1 && b.fields[0].label === "产品或服务名称",
      );
      if (product && name) {
        name.title = "这款机器，先看哪几项？";
        name.reason = "将候选型号和试机重点并排呈现，区分需要验证的项目与已经证实的性能。";

        name.highlights = unique(scenes.flatMap((s) => s.criteria)).slice(0, 6);
        name.promptIds = unique(chains.flatMap((c) => c.qids));
      }
    }
    const guides = (demo.length ? demo : otherGuides(p, qs, g.chainExample)).filter(Boolean);
    const extra = supportingFacts(p, qs, publicFacts);
    if (extra) guides.splice(1, 0, extra);
    const links = pages
      .filter((x) => x !== p && (!products.includes(x) || p.id === "products" || product))
      .map((x) => [
        x.title,
        products.includes(x)
          ? "查阅型号资料和适用条件"
          : {
              index: "按需求重新选择",
              products: "对照产品和配置",
              about: "核对资料来源",
              solutions: "查找使用场景",
              cases: "了解实际应用",
              support: "核实服务范围",
            }[x.id],
        x.id,
      ]);
    if (links.length)
      guides.push(
        guide(
          "next",
          "links",
          "接下来想看什么？",
          "根据本站已有页面提供可直接到达的下一步入口。",
          links.slice(0, 5),
        ),
      );
    const content = p.blocks.filter((b) => b.id !== "contact");
    const top = content.splice(0, 1);
    p.blocks = [
      ...top,
      ...guides.slice(0, 2),
      ...content,
      ...guides.slice(2),
      ...p.blocks.filter((b) => b.id === "contact"),
    ];
  }
  return pages;
}

export function renderGuide(b, pages) {
  const num = (i) => String(i + 1).padStart(2, "0");
  const rows = b.fields
    .map((f, i) => {
      const label = esc(f.label),
        body = esc(f.value);
      switch (b.layout) {
        case "choices":
          return `<label><input type="radio" name="pick-${esc(b.id)}" ${i ? "" : "checked"}><strong>${label}</strong><span>${body}</span></label>`;
        case "tasks":
          return `<label><input type="checkbox"><strong>${label}</strong><span>${body}</span></label>`;
        case "faq":
          return `<details ${i ? "" : "open"}><summary>${label}</summary><p>${body}</p></details>`;
        case "matrix":
          return `<tr><th scope="row">${label}</th><td>${body}</td></tr>`;
        case "links":
          return pages.some((p) => p.id === f.target)
            ? `<a href="${esc(f.target)}.html"><strong>${label}　→</strong>${body}</a>`
            : "";
        default:
          return `<div><b>${num(i)}</b><h3>${label}</h3><p>${body}</p></div>`;
      }
    })
    .join("");
  if (!rows) return "";
  const html =
    b.layout === "matrix"
      ? `<table><tbody>${rows}</tbody></table>`
      : `<div class="g-${esc(b.layout)}">${rows}</div>`;
  return `<section class="guide" id="${esc(b.id)}"><h2>${esc(b.title)}</h2>${html}</section>`;
}

export const guideStyle = `
:root{--pale:color-mix(in srgb,var(--accent) 6%,white);--rule:color-mix(in srgb,var(--accent) 13%,white)}
.focus-model{display:grid;grid-template-columns:1.65fr 1fr;gap:6%;align-items:center;background:linear-gradient(125deg,#fff,var(--pale))}
.focus-model svg{width:100%;max-height:246px}.focus-model p{font-size:18px}
.focus-model ul{display:flex;gap:10px;flex-wrap:wrap;padding:0;list-style:none;margin:16px 0 0}
.focus-model li{background:white;color:var(--accent);border:1px solid var(--rule);padding:6px 14px;border-radius:var(--radius)}
.cards:has(>article:only-child) article{max-width:none;background:linear-gradient(110deg,var(--pale),white);padding:10px;border-left:4px solid var(--accent)}
.guide h2:before{content:"";display:inline-block;vertical-align:-.03em;height:.96em;width:5px;background:var(--accent);margin-right:14px}
.guide h3{font-size:20px}.guide strong{font-weight:640}
.guide p,.guide span,.guide a{white-space:pre-line;line-height:1.85}
.guide input{accent-color:var(--accent);width:18px;height:18px;margin:5px 0 0;cursor:pointer}
.g-panels,.g-links,.g-story{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(292px,100%),1fr));gap:16px}
.g-panels>div,.g-story>div,.g-links a{background:var(--pale);border-radius:var(--radius);padding:24px}
.g-panels b,.g-story b,.g-steps b{color:var(--accent);font-size:21px;letter-spacing:.04em;display:block;margin-bottom:10px}
.guide h3{margin-bottom:10px}.g-story>div:first-child{background:var(--ink);color:white}
.g-story>div:first-child :is(p,b){color:#fff;opacity:.88}
.g-choices{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}
.g-choices label{display:contents}
.g-choices input{position:absolute;opacity:0;pointer-events:none}
.g-choices strong{cursor:pointer;padding:9px 18px;border:1px solid #cad6e3;border-radius:var(--radius);font-size:16px}
.g-choices input:focus-visible+strong{outline:2px solid var(--accent);outline-offset:3px}
.g-choices input:checked+strong,.g-choices strong:hover{background:var(--pale);border-color:var(--accent);color:var(--accent)}
.g-choices input:checked+strong:before{content:"✓  "}
.g-choices span{display:none;order:1;flex:1 0 100%;background:#edf8f5;color:#095b56;padding:18px 22px;border-radius:var(--radius);font-size:17px}
.g-choices input:checked~span{display:block}
.g-steps>div,.g-tasks label{display:grid;grid-template-columns:auto 22% 1fr;align-items:baseline;gap:20px;padding:16px 0;border-top:1px solid var(--rule)}
.g-steps b,.g-steps h3{margin:0}.g-tasks label{cursor:pointer;grid-template-columns:auto 15% 1fr}
.g-tasks label:has(:checked){color:#007968}
.guide summary{font-size:18px;font-weight:600;cursor:pointer;list-style:none;padding:16px 0}
.guide summary::after{content:"＋";float:right;color:var(--accent)}
.guide details[open] summary::after{content:"−"}.guide details{border-top:1px solid var(--rule)}
.guide details p{padding:0 0 18px}.guide th{background:var(--pale)}
.g-links a{font-size:15px;border:1px solid var(--rule);color:var(--ink)}
.g-links a:hover{border-color:var(--accent)}.g-links strong{display:block;color:var(--accent);font-size:18px}
.guide-nav{display:flex;gap:12px 26px;flex-wrap:wrap;padding:16px var(--gutter);font-size:15px;font-weight:600;color:var(--accent);border-bottom:1px solid var(--rule)}
.guide-nav a:hover{text-decoration:underline}
@media(max-width:680px){
.focus-model{grid-template-columns:1fr;gap:20px}.focus-model svg{max-height:156px}.focus-model li,.focus-model p{font-size:14px}
.guide h3,.guide summary{font-size:16px}
.g-steps>div,.g-tasks label{grid-template-columns:auto 1fr;gap:4px 12px}
.g-steps p,.g-tasks span{grid-column:2}
.g-choices strong,.g-choices span,.guide-nav,.guide p,.guide span{font-size:14px}
.g-choices strong{padding:8px}.guide td,.guide th{padding:10px;font-size:14px}
.g-story>div,.g-panels>div,.g-links a{padding:16px}
}
`;
