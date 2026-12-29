import { download } from "./core.js";
const { zipSync, unzipSync, strToU8, strFromU8 } = fflate;
const sheets = [
  [
    "企业信息",
    "公司名称",
    "联系方式",
    "E-mail",
    "所属行业",
    "联系地址",
    "联系人姓名",
    "公司简称",
    "业务介绍",
  ],
  ["产品信息", "产品名称", "产品描述", "参数描述"],
  ["行业案例", "案例名称", "案例描述"],
  ["新闻资讯", "文章名称", "文章正文", "文章日期"],
];
const keys = [
  "company",
  "phone",
  "email",
  "industry",
  "address",
  "contact",
  "short",
  "desc",
];
function workbook(sheets) {
  const rel =
      "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    ns = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  const relations = (rows) =>
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rows.map(([type, target], i) => `<Relationship Id="r${i}" Type="${rel}/${type}" Target="${target}"/>`).join("")}</Relationships>`;
  let files = {
    "[Content_Types].xml": `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${["workbook", ...sheets].map((_, i) => `<Override PartName="/xl/${i ? "worksheets/sheet" + i : "workbook"}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.${i ? "worksheet" : "sheet"}.main+xml"/>`).join("")}</Types>`,
    "_rels/.rels": relations([["officeDocument", "xl/workbook.xml"]]),
    "xl/workbook.xml": `<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets>${sheets.map(([name], i) => `<sheet name="${name}" sheetId="${i + 1}" r:id="r${i}"/>`).join("")}</sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": relations(
      sheets.map((_, i) => [
        "worksheet",
        "worksheets/sheet" + (i + 1) + ".xml",
      ]),
    ),
  };
  return { files, ns, relations };
}
function write(files, name) {
  download(
    name,
    zipSync(
      Object.fromEntries(
        Object.entries(files).map(([k, v]) => [k, strToU8(v)]),
      ),
    ),
  );
}
export function template() {
  const { files, ns } = workbook(sheets);
  sheets.forEach(
    (row, i) =>
      (files["xl/worksheets/sheet" + (i + 1) + ".xml"] =
        `<worksheet xmlns="${ns}"><cols><col min="1" max="8" width="26" customWidth="1"/></cols><sheetData><row r="1">${row
          .slice(1)
          .map(
            (x, j) =>
              `<c r="${String.fromCharCode(65 + j)}1" t="inlineStr"><is><t>${x}</t></is></c>`,
          )
          .join("")}</row></sheetData></worksheet>`),
  );
  write(files, "官网知识库模板.xlsx");
}
// Task values are written as literal strings, including leading formula characters.
export function taskSheet(headers, rows) {
  const { files, ns } = workbook([["语料收集表"]]);
  const xml = (v) =>
    String(v ?? "")
      .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "")
      .slice(0, 32767)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  const last = String.fromCharCode(64 + headers.length);
  const rel =
    "http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles";
  files["[Content_Types].xml"] = files["[Content_Types].xml"].replace(
    "</Types>",
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
  );
  files["xl/_rels/workbook.xml.rels"] = files[
    "xl/_rels/workbook.xml.rels"
  ].replace(
    "</Relationships>",
    `<Relationship Id="r1" Type="${rel}" Target="styles.xml"/></Relationships>`,
  );
  files["xl/styles.xml"] =
    `<styleSheet xmlns="${ns}"><fonts count="2"><font><sz val="11"/><name val="微软雅黑"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="微软雅黑"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2259BF"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE5F4FF"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4">${[0, 2, 0, 3].map((fill, i) => `<xf numFmtId="${i === 3 ? 49 : 0}" fontId="${i === 1 ? 1 : 0}" fillId="${fill}" borderId="0" xfId="0" applyAlignment="1" applyFill="1"><alignment vertical="center" wrapText="1"/></xf>`).join("")}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  files["xl/worksheets/sheet1.xml"] =
    `<worksheet xmlns="${ns}"><sheetViews><sheetView workbookViewId="0"><pane xSplit="2" ySplit="1" topLeftCell="C2" activePane="bottomRight" state="frozen"/></sheetView></sheetViews><cols>${headers.map(([, width], j) => `<col min="${j + 1}" max="${j + 1}" width="${width}" customWidth="1"/>`).join("")}</cols><sheetData>${[headers.map(([name]) => name), ...rows].map((row, i) => `<row r="${i + 1}" ht="${i ? 70 : 32}" customHeight="1">${row.map((value, j) => `<c r="${String.fromCharCode(65 + j)}${i + 1}" s="${!i ? 1 : headers[j][2] ? 3 : 2}" t="inlineStr"><is><t xml:space="preserve">${xml(value)}</t></is></c>`).join("")}</row>`).join("")}</sheetData><autoFilter ref="A1:${last}${rows.length + 1}"/></worksheet>`;
  write(files, "GEO-语料收集表.xlsx");
}
export async function importFile(f, readTasks = false) {
  const taskRows = [];
  if (f.size > 16000000) throw Error("请选择 16 MB 以内的文档");
  const ext = f.name.split(".").pop().toLowerCase(),
    data = {};
  function table([headers = [], ...rows]) {
    const get = (r, s) => r[headers.indexOf(s)]?.trim() || "";
    rows.forEach((r) => {
      sheets[0].slice(1).forEach((h, i) => {
        if (get(r, h)) data[keys[i]] = get(r, h);
      });
      for (let i = 1; i < 4; i++) {
        const [, title, body, other] = sheets[i],
          name = get(r, title);
        if (name)
          (data[["", "products", "cases", "news"][i]] ??= []).push({
            name,
            body: get(r, body),
            params: get(r, other),
            day: i === 3 ? get(r, other) : "",
            status: i === 3 ? "已保存" : "有效",
            source: "Excel 导入",
          });
      }
    });
  }
  let text = "";
  if (["xlsx", "docx", "pptx"].includes(ext)) {
    let total = 0;
    const zip = unzipSync(new Uint8Array(await f.arrayBuffer()), {
      filter: (e) => {
        if (
          !/^(xl\/(worksheets\/sheet\d+|sharedStrings)|word\/document|ppt\/slides\/slide\d+)\.xml$/.test(
            e.name,
          )
        )
          return false;
        total += e.originalSize;
        if (total > 32000000) throw Error("文档解压后过大");
        return true;
      },
    });
    const xml = (key) =>
      new DOMParser().parseFromString(strFromU8(zip[key]), "application/xml");
    const all = (el, tag) => Array.from(el.getElementsByTagNameNS("*", tag));
    const shared = zip["xl/sharedStrings.xml"]
      ? all(xml("xl/sharedStrings.xml"), "si").map((e) => e.textContent)
      : [];
    for (const key of Object.keys(zip).sort((a, b) =>
      a.localeCompare(b, "en", { numeric: true }),
    )) {
      const doc = xml(key);
      if (key.includes("worksheets"))
        (readTasks ? (rows) => taskRows.push(rows) : table)(
          all(doc, "row").map((row) => {
            let cells = [];
            for (const c of all(row, "c")) {
              const ref = c.getAttribute("r");
              if (ref && !/^[A-Z]\d+$/.test(ref)) continue;
              const col = ref?.charCodeAt(0) - 65;
              if (readTasks && all(c, "f").length)
                throw Error("请粘贴纯文本内容后再导入，不支持公式");
              cells[Number.isFinite(col) ? col : cells.length] =
                c.getAttribute("t") === "s"
                  ? shared[+c.textContent]
                  : c.textContent;
            }
            return cells;
          }),
        );
      else if (ext !== "xlsx")
        text +=
          all(doc, "p")
            .map((p) =>
              all(p, "t")
                .map((t) => t.textContent)
                .join(""),
            )
            .join("\n") + "\n";
    }
  } else if (ext === "csv")
    table((await f.text()).split(/\r?\n/).map((x) => x.split(",")));
  else if (["txt", "html"].includes(ext))
    text = (await f.text()).replace(/<[^>]+>/g, " ");
  else throw Error("请选择 XLSX、DOCX、PPTX、CSV、HTML 或 TXT 文件");
  if (readTasks) return taskRows;
  if (text.trim()) {
    for (const line of text.split("\n")) {
      const [key, ...value] = line.split(/[:：]/);
      const i = sheets[0].indexOf(key.trim());
      if (i > 0 && value.length) data[keys[i - 1]] = value.join(":").trim();
    }
    data.desc ||= text.trim().slice(0, 4000);
  }
  if (!Object.keys(data).length)
    throw Error("未识别到内容，请按 Excel 模板填写");
  return data;
}
