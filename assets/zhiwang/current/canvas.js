import {
  $,
  actions as A,
  changes,
  model as m,
  ui as u,
  esc,
  ic,
  btn,
  asset,
  modal,
  close,
  toast,
  fileData,
} from "./core.js";

let selected;
export function bindCanvas(frame, c, helpers, mark) {
  const w = frame.contentWindow,
    d = w.document;
  const styles = d.createElement("style");
  styles.textContent = `[data-picked]{outline:2px solid #3977ec!important;outline-offset:4px;border-radius:5px;cursor:text} [data-picked]:focus{outline:2px solid #3977ec!important}
 .zw-tools{position:fixed;z-index:2147483645;display:flex;align-items:center;gap:6px;padding:6px;background:#131a2bf5;color:#fff;box-shadow:0 5px 16px #0c153044;border-radius:12px;max-width:calc(100vw - 12px);overflow:auto}
 .zw-tools button{display:inline-flex;width:auto;align-items:center;gap:4px;font:500 12px/18px system-ui;white-space:nowrap;color:white;background:#ffffff24;border:1px solid #ffffff15;border-radius:9px;margin:0;padding:4px 9px;cursor:pointer}
 .zw-tools button:hover{background:#457fda}.zw-tools button:first-child{background:linear-gradient(110deg,#396acd,#54afdf)}
 .zw-tools.remove{padding:2px;border-radius:8px}.zw-tools.remove button{background:none;color:#ffdddd;border:0;padding:5px 13px}
 .zw-tools.remove button:hover{background:#732b3b}
 .zw-tools svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2}
 `;
  d.head.append(styles);
  let current;
  function clear() {
    if (current) {
      current.removeAttribute("data-picked");
      current.removeAttribute("contenteditable");
    }
    current = null;
    d.querySelectorAll(".zw-tools").forEach((el) => el.remove());
  }
  function position() {
    if (!current) return;
    if (!current.isConnected) return clear();
    const r = current.getBoundingClientRect();
    for (const bar of d.querySelectorAll(".zw-tools")) {
      const del = bar.classList.contains("remove");
      bar.style.visibility =
        r.bottom < 0 || r.top > w.innerHeight ? "hidden" : "visible";
      bar.style.left =
        Math.max(
          5,
          Math.min(
            w.innerWidth - bar.offsetWidth - 5,
            del ? r.left + (r.width - bar.offsetWidth) / 2 : r.left + 8,
          ),
        ) + "px";
      bar.style.top =
        Math.max(
          5,
          Math.min(
            w.innerHeight - bar.offsetHeight - 6,
            del
              ? r.top > 43
                ? r.top - bar.offsetHeight - 9
                : r.bottom + 8
              : r.top + 8,
          ),
        ) + "px";
    }
  }
  function toolbar(remove) {
    const bar = d.createElement("div");
    bar.className = "zw-tools" + (remove ? " remove" : "");
    const options = remove
      ? [["删除", "删除元素", "delete"]]
      : [
          ["AI生成", "AI 生成并替换当前图片", "generate"],
          ["AI优化", "AI 优化当前图片", "optimize"],
          ["知识库图片", "从知识库选择图片并替换当前图片", "library"],
          ["本地上传", "本地上传并替换当前图片", "upload"],
        ];
    for (const [label, title, action] of options) {
      const b = d.createElement("button");
      b.type = "button";
      b.title = title;
      b.setAttribute("aria-label", title);
      b.textContent = label;
      if (remove) {
        const svg = document.querySelector("#i-trash")?.innerHTML;
        b.innerHTML = `<svg viewBox="0 0 24 24">${svg}</svg>删除`;
      }
      b.onmousedown = (e) => e.preventDefault();
      b.onclick = () => {
        if (action === "delete") {
          selected.patch({ hidden: true });
          clear();
          helpers.update();
          return;
        }
        if (action === "upload") return upload();
        if (action === "library") return A.pickImage();
        if (action === "optimize") return A.localOptimize();
        A.localGenerate();
      };
      bar.append(b);
    }
    d.body.append(bar);
  }
  function choose(node, picture) {
    clear();
    current = node;
    const key = helpers.keyFor(node),
      path = helpers.route();
    const patch = (value) => {
      const page = ((c.changes ??= {})[path] ??= {});
      page[key] = { ...page[key], ...value };
      mark();
    };
    const r = node.getBoundingClientRect();
    selected = {
      node,
      patch,
      update: helpers.update,
      ratio: r.width / Math.max(r.height, 1),
      src: picture
        ? node.currentSrc ||
          w
            .getComputedStyle(node)
            .backgroundImage.match(/url\(["']?([^"')]+)/)?.[1]
        : "",
    };
    node.dataset.picked = "";
    toolbar(true);
    if (picture) toolbar(false);
    else {
      node.contentEditable = "plaintext-only";
      node.focus({ preventScroll: true });
    }
    position();
  }
  w.addEventListener(
    "click",
    (e) => {
      if (e.target.closest(".zw-tools")) return;
      const el = e.target.closest(
        "img,[data-text],h1,h2,h3,h4,h5,h6,p,li,span,b,strong,em,small,summary,a,button,dt,dd,label,blockquote,figcaption,div,section",
      );
      if (
        !el ||
        el.closest(
          'form,button.menu,.return-home,.questions [role=tab],button[aria-label*="菜单"],button[aria-label*="导航"]',
        ) ||
        el.querySelector("input,textarea,select")
      ) {
        clear();
        return;
      }
      if (el.closest("a,button")) e.preventDefault();
      e.stopImmediatePropagation();
      if (el === current) return;
      const picture =
        el.localName === "img" ||
        w.getComputedStyle(el).backgroundImage.includes("url(");
      if (
        !picture &&
        (!el.textContent.trim() ||
          el.querySelector(
            "img,article,div,p,h1,h2,h3,li,button,svg,a,section",
          ))
      ) {
        clear();
        return;
      }
      choose(el, picture);
    },
    true,
  );
  d.addEventListener("input", (e) => {
    if (e.target === current) {
      selected.patch({ text: current.innerText });
      position();
    }
  });
  d.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      clear();
      helpers.update();
    }
  });
  w.addEventListener("scroll", position, true);
  w.addEventListener("resize", position);
  w.addEventListener("hashchange", clear);
  d.addEventListener("submit", (e) => e.preventDefault(), true);
}
function upload() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/jpeg,image/png,image/webp";
  input.onchange = async () => {
    const f = input.files[0];
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size > 10 * 1024 * 1024)
      return toast("请选择 10 MB 以内的 JPG、PNG 或 WebP 图片");
    startCrop(await fileData(f));
  };
  input.click();
}
const images = () => {
  const k = m.kb;
  return [
    ...new Set(
      [
        k.logo,
        ...k.photos,
        ...[...k.products, ...k.cases, ...k.news, ...k.awards].flatMap((x) => [
          x.img,
          ...(x.photos || []),
        ]),
      ].filter(Boolean),
    ),
  ];
};
A.pickImage = () => {
  const rows = images();
  modal(
    ic("image") + " 选择知识库图片",
    `<div class="picker">${rows.length ? rows.map((src, i) => `<label><input name="chooseImage" type="radio" value="${i}"><img src="${esc(src)}" alt="知识库图片 ${i + 1}"></label>`).join("") : '<div class="empty"><b>知识库中暂无可用图片</b><p>请先在官网知识库上传或采集图片。</p></div>'}</div><footer>${btn("close", "取消")}${btn("cropImage", "下一步：裁剪", "primary", "disabled")}</footer>`,
    "large pictureModal",
    "从官网知识库中选择 1 张图片，下一步进入裁剪，确认后只替换当前点选位置。",
  );
};
changes.chooseImage = () => {
  $("[data-act=cropImage]").disabled = false;
};
A.cropImage = () => startCrop(images()[+$("[name=chooseImage]:checked").value]);
const localMedia = [
  "hero-home",
  "industry-manufacturing",
  "workflow",
  "workspace",
];
A.localGenerate = () =>
  modal(
    "AI 生成",
    `<div class="picker">${localMedia.map((name, i) => btn("useMaterial:" + i, `<img src="${asset + name}.jpg" alt="本地配图 ${i + 1}">`)).join("")}</div><footer>${btn("close", "取消")}</footer>`,
    "large pictureModal",
    "本地演示未连接 AI 服务。可从已有素材中选择配图并裁剪，不消耗额度。",
  );
A.useMaterial = (i) => startCrop(asset + localMedia[i] + ".jpg");
A.localOptimize = () => startCrop(selected.src, true);
async function startCrop(src, optimize = false) {
  if (!src) return toast("请先选择一张图片");
  const img = new Image();
  img.src = src;
  try {
    await img.decode();
  } catch {
    return toast("图片加载失败，请重新选择");
  }
  const ratio = Math.max(0.2, Math.min(6, selected.ratio));
  modal(
    optimize ? "AI 优化" : "裁剪图片",
    `<div class="cropArea"><canvas aria-label="裁剪预览"></canvas></div><label>缩放 <input name="zoom" type="range" min="1" max="4" step=".01" value="1"></label>${optimize ? '<label>亮度<input name="light" type="range" min="60" max="160" value="106"></label><label>对比度<input name="contrast" type="range" min="50" max="160" value="110"></label>' : ""}<footer>${btn("resetCrop", "重置", "push")}${btn("close", "取消")}${btn("applyCrop", "确认替换", "primary")}</footer>`,
    "medium pictureModal",
    optimize
      ? "本地演示使用亮度与对比度调整，未调用 AI。"
      : "拖动图片调整位置，缩放裁剪区域。只替换当前选中的图片。",
  );
  const canvas = $(".cropArea canvas"),
    ctx = canvas.getContext("2d");
  canvas.width = Math.round(Math.min(1600, 1600 * ratio));
  canvas.height = Math.round(canvas.width / ratio);
  let x = 0,
    y = 0,
    drag;
  function draw() {
    const scale =
      Math.max(canvas.width / img.width, canvas.height / img.height) *
      Number($("[name=zoom]").value);
    const width = img.width * scale,
      height = img.height * scale;
    const dx = (width - canvas.width) / 2,
      dy = (height - canvas.height) / 2;
    x = Math.max(-dx, Math.min(dx, x));
    y = Math.max(-dy, Math.min(dy, y));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.filter = optimize
      ? `brightness(${$("[name=light]").value}%) contrast(${$("[name=contrast]").value}%)`
      : "none";
    ctx.drawImage(img, x - dx, y - dy, width, height);
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, x, y];
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    const scale = canvas.width / canvas.clientWidth;
    x = drag[2] + (e.clientX - drag[0]) * scale;
    y = drag[3] + (e.clientY - drag[1]) * scale;
    draw();
  };
  canvas.onlostpointercapture = () => (drag = null);
  const ranges = [...document.querySelectorAll("#modal input[type=range]")];
  for (const el of ranges) el.oninput = draw;
  A.resetCrop = () => {
    x = y = 0;
    ranges.forEach((el) => (el.value = el.name === "zoom" ? 1 : 100));
    draw();
  };
  draw();
}
A.applyCrop = () => {
  const image = $(".cropArea canvas").toDataURL("image/webp", 0.92);
  selected.patch({ image });
  selected.src = image;
  selected.update();
  close();
  toast("已替换当前图片，请保存官网");
};
