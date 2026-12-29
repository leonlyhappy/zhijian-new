// Runs in both the preview document and exported templates. Keep this function self-contained.
export function decorate(w, data) {
  const d = w.document;
  const keyFor = (el) => {
    if (el.dataset.text && !el.closest("[data-slot-id]"))
      return "field:" + el.dataset.text;
    const path = [];
    for (let node = el; node && node !== d.body; node = node.parentElement) {
      if (node.dataset.slotId) {
        path.unshift("slot:" + node.dataset.slotId);
        break;
      }
      const position = Array.from(node.parentElement?.children || []).indexOf(
        node,
      );
      path.unshift(node.localName + ":" + position);
    }
    return path.join("/");
  };
  const route = () => {
    let hash = w.location.hash.slice(1);
    if (/^%2f/i.test(hash))
      try {
        hash = decodeURIComponent(hash);
      } catch {}
    return hash.split("#")[0] || "/";
  };
  function replaceCompany(root) {
    const walker = d.createTreeWalker(root, 4);
    const edits = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (
        n.parentElement.closest(
          "script,style,[data-slot-id],[contenteditable],.zw-tools,[data-custom]",
        )
      )
        continue;
      if (
        n.nodeValue.includes(data.sample) &&
        !(data.brand.includes(data.sample) && n.nodeValue.includes(data.brand))
      )
        edits.push(n);
    }
    edits.forEach(
      (n) =>
        (n.nodeValue = n.nodeValue.replaceAll(data.sample, () => data.brand)),
    );
  }
  function contactLinks() {
    for (const el of d.querySelectorAll(
      "header [aria-label],footer [aria-label]",
    )) {
      const name = el.getAttribute("aria-label");
      if (name.includes(data.sample))
        el.setAttribute(
          "aria-label",
          name.replaceAll(data.sample, () => data.brand),
        );
    }
    for (const el of d.querySelectorAll('a[href^="tel:"],a[href^="mailto:"]')) {
      const tel = el.protocol === "tel:";
      const value = tel ? data.phone : data.email;
      if (!value) continue;
      el.href = el.protocol + value;
      for (const node of el.childNodes) {
        if (node.nodeType === 3 && (tel ? /\d{3}/ : /@/).test(node.nodeValue))
          node.nodeValue = value;
      }
    }
  }
  function feature(main, rows, key, title) {
    if (!rows?.length || main.querySelector('[data-slot-id="' + key + '"]'))
      return;
    const s = d.createElement("section");
    s.dataset.slotId = key;
    s.style.cssText =
      "padding:40px max(6%, (100% - 1140px)/2);background:white;color:#18263a";
    const h = d.createElement("h2");
    h.textContent = title;
    h.style.marginBottom = "20px";
    s.append(h);
    for (const [j, x] of rows.entries()) {
      const box = d.createElement("details");
      box.dataset.slotId = key + j;
      box.style.cssText =
        "padding:18px 0;border-bottom:1px solid #ddd;overflow-wrap:anywhere";
      const a = d.createElement("summary");
      a.style.cssText = "font-weight:600;cursor:pointer";
      a.textContent = x.name || title;
      box.append(a);
      if (x.img) {
        const img = d.createElement("img");
        img.src = x.img;
        img.alt = x.name;
        img.style.maxWidth = "min(100%,480px)";
        box.append(img);
      }
      const b = d.createElement("div");
      b.style.paddingBlock = "16px";
      if (key === "news") b.innerHTML = x.body;
      else b.textContent = [x.body, x.params].filter(Boolean).join(" · ");
      box.append(b);
      s.append(box);
    }
    const start = main.querySelector("h1");
    const first = [...main.children].find((el) => el.contains(start));
    if (first && first !== main.lastElementChild) first.after(s);
    else main.append(s);
  }
  const done = new WeakMap();
  function update() {
    const path = route();
    const main = d.querySelector("main");
    const root = main?.querySelector("h1") || main?.firstElementChild;
    if (data.native && root && done.get(root) !== path) {
      done.set(root, path);
      replaceCompany(d.body);
      contactLinks();
      if (path === "/") {
        const title = main.querySelector("h1");
        if (title && data.headline) title.textContent = data.headline;
        if (data.hero) {
          const hero = main.querySelector("img");
          if (hero) hero.src = data.hero;
        }
      }
      if (data.logo)
        for (const logo of d.querySelectorAll(
          "header img[class*=logo],header .brand img",
        ))
          logo.src = data.logo;
      if (/^\/(news|resources|articles)\/?([?#].*)?$/.test(path))
        feature(main, data.news, "news", "新闻资讯");
      if (
        /^\/(products|services|solutions|rooms|vehicles|courses|collections|kindergarten)\/?([?#].*)?$/.test(
          path,
        )
      )
        feature(main, data.products, "products", "产品与服务");
      if (/^\/(cases|gallery)\/?$/.test(path))
        feature(main, data.cases, "cases", "行业案例");
      if (/^\/(about|contact|story|brand\/story)\/?$/.test(path))
        feature(
          main,
          [{ name: data.brand, body: data.desc, params: data.contact }],
          "about",
          "企业信息",
        );
    }
    const patches = data.changes?.[path];
    if (!patches) return;
    for (const [key, p] of Object.entries(patches)) {
      let node = d.body;
      if (key.startsWith("field:"))
        node = Array.from(d.querySelectorAll("[data-text]")).find(
          (x) => x.dataset.text === key.slice(6),
        );
      else
        for (const part of key.split("/")) {
          const [tag, n] = part.split(":");
          if (tag === "slot")
            node = d.querySelector('[data-slot-id="' + n + '"]');
          else {
            node = node?.children[+n];
            if (node?.localName !== tag) {
              node = null;
              break;
            }
          }
        }
      if (!node || node.isContentEditable) continue;
      if (p.hidden) {
        node.style.setProperty("display", "none", "important");
        continue;
      }
      if (p.text != null && node.textContent !== p.text) {
        node.textContent = p.text;
        node.style.whiteSpace = "pre-line";
        node.dataset.custom = "true";
      }
      if (p.image) {
        if (node.localName === "img") {
          if (node.getAttribute("src") !== p.image) {
            node
              .closest("picture")
              ?.querySelectorAll("source")
              .forEach((source) => source.removeAttribute("srcset"));
            node.removeAttribute("srcset");
            node.src = p.image;
          }
        } else node.style.backgroundImage = "url(" + p.image + ")";
      }
    }
  }
  let timer = 0;
  const later = () => {
    if (!timer)
      timer = w.requestAnimationFrame(() => {
        timer = 0;
        update();
      });
  };
  new w.MutationObserver(later).observe(d.body, {
    childList: true,
    subtree: true,
  });
  w.addEventListener("hashchange", later);
  w.addEventListener("popstate", later);
  update();
  return { keyFor, route, update };
}
