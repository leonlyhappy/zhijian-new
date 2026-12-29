import {
  $,
  actions as A,
  btn,
  close,
  esc,
  footer,
  forms,
  ic,
  modal,
  toast,
} from "../core.js";
import { geo, commit } from "../geo-state.js";
import { assess, states } from "./requirements.js";
import { taskSheet, importFile } from "../office.js";

const headers = [
  ["产品或适用范围", 23],
  ["语料名称", 30],
  ["补充内容", 46, true],
  ["信息来源", 28, true],
  ["状态", 13],
  ["优先级", 12],
  ["所需字段", 45],
  ["补充原因", 35],
  ["影响追问链数", 15],
  ["关联链编号", 26],
  ["影响问题数", 14],
  ["关联问题", 56],
  ["任务编号", 40],
];
A.evExport = () => {
  const g = geo(),
    questions = new Map(g.questions.map((q) => [q.id, q.text]));
  const gaps = assess(g).tasks.filter(
    (r) => r.state === "missing" || r.state === "review",
  );
  if (!gaps.length) return toast("暂无待补充或待核实的语料");
  taskSheet(
    headers,
    gaps.map(({ f, ids, routes, critical, state }) => [
      f.product || "企业通用",
      f.title,
      "",
      "",
      states[state],
      critical ? "优先补充" : "支持材料",
      f.requirement.fields,
      f.requirement.why,
      routes.length,
      routes.join("、"),
      ids.length,
      ids.map((id) => questions.get(id)).join("\n"),
      f.id,
    ]),
  );
  toast("已导出 " + gaps.length + " 项任务，请填写浅蓝色列");
};
A.evImport = () =>
  modal(
    "批量导入语料",
    `<form id="evRead"><p>请在本站导出的收集表中填写「补充内容」和「信息来源」，保留任务编号。空行会跳过，未填写来源时沿用文件名。</p>
<label class="gf-drop">上传已填写的 Excel 收集表<input name="sheet" type="file" required accept=".xlsx"></label>
<p>导入后先核实内容及公开权限。已有内容冲突时，将新值保留为候选，原值不变。</p>${footer("预览导入", btn("evExport", ic("download") + "下载收集表", "link"))}</form>`,
    "gf-dialog",
  );

function preview(g, books, file) {
  const rows = [],
    known = new Map(assess(g).tasks.map(({ f }) => [f.id, f]));
  let recognized = false;
  for (const [head = [], ...body] of books) {
    if (
      !["任务编号", "补充内容", "信息来源", "语料名称", "产品或适用范围"].every(
        (h) => head.includes(h),
      )
    )
      continue;
    recognized = true;
    body.forEach((line, i) => {
      const read = (h) => String(line[head.indexOf(h)] ?? "").trim();
      const value = read("补充内容");
      if (!value) return;
      const id = read("任务编号"),
        source = read("信息来源") || file.name;
      const f = known.get(id),
        title = read("语料名称");
      const error = !f
        ? "任务不存在或已移出本站"
        : title !== f.title ||
            read("产品或适用范围") !== (f.product || "企业通用")
          ? "名称或产品不匹配"
          : value.length > 24000
            ? "内容超过 24000 字"
            : f.value === value && f.source === source
              ? "相同记录"
              : f.previous
                ? "请先处理上次冲突"
                : "";
      rows.push({
        id,
        title,
        value,
        source,
        error,
        conflict: !!f?.value,
        line: i + 2,
        old: f && JSON.stringify(f),
      });
    });
  }
  if (!recognized)
    throw Error("未识别到语料收集表，请使用本站导出的 XLSX 模板");
  if (!rows.length)
    throw Error("没有填写补充内容，请在收集表的浅蓝色列填写后重试");
  const seen = new Map();
  for (const row of rows) {
    if (row.error) continue;
    const first = seen.get(row.id);
    if (first) row.error = first.error = "任务编号重复，请合并后重试";
    else seen.set(row.id, row);
  }
  return rows;
}
forms.evRead = async ({ sheet }, form) => {
  const g = geo(),
    submit = form.querySelector(".primary");
  if (!sheet?.name?.toLowerCase().endsWith(".xlsx"))
    return toast("请选择 XLSX 文件");
  submit.disabled = true;
  try {
    const rows = preview(g, await importFile(sheet, true), sheet);
    if (!form.isConnected || !$("#modal").open || geo() !== g) return;
    const valid = rows.filter((r) => !r.error),
      conflicts = valid.filter((r) => r.conflict);
    modal(
      "确认批量导入",
      `<form id="evApply"><p>共 ${rows.length} 行，新增 ${valid.length - conflicts.length} 项，冲突 ${conflicts.length} 项，跳过 ${rows.length - valid.length} 行。仅导入可匹配的任务，全部先列为待核实。</p>
  <div class="ev-preview">${rows.map((r) => `<section><b>第 ${r.line} 行 · ${esc(r.title)}</b><small>${esc(r.error ? "跳过 · " + r.error : r.conflict ? "冲突 · 保留已有内容" : "新增 · 待核实")}</small>${r.conflict && !r.error ? `<p>原值　${esc(JSON.parse(r.old).value)}</p>` : ""}<p>${esc(r.value)}</p><small>${esc(r.source)}</small></section>`).join("")}</div>
  ${valid.length ? footer("确认导入 " + valid.length + " 项") : btn("evImport", "重新选择文件", "primary")}</form>`,
      "gf-dialog",
    );
    $("#evApply").pending = valid;
  } catch (e) {
    if (form.isConnected) toast(e.message || "文件读取失败");
  } finally {
    submit.disabled = false;
  }
};
forms.evApply = (_, form) => {
  const g = geo(),
    rows = form.pending,
    byId = new Map(g.facts.map((f) => [f.id, f]));
  if (!rows?.length) return;
  if (rows.some((r) => JSON.stringify(byId.get(r.id)) !== r.old))
    return toast("语料已变化，请重新上传核对");
  for (const { id, source, value, conflict } of rows) {
    const f = byId.get(id);
    if (conflict) f.previous = { value, source, label: "Excel 候选内容" };
    else Object.assign(f, { value, source });
    Object.assign(f, { status: "review", public: false, edited: true });
  }
  close();
  commit("批量导入 " + rows.length + " 项语料，待核实");
  toast("已导入 " + rows.length + " 项，核实并授权后可用于官网");
};
