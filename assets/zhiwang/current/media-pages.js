// Use the same file names as the reconstruction, sitemap and CSV export.
export const pageAddress = (origin, page) => origin + page.id + ".html";

function normalize(value) {
  try {
    value = decodeURIComponent(value);
  } catch {
    /* Allow partially typed URLs. */
  }
  return value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split(/[?#]/)[0]
    .replace(/\/$/, "");
}

export function pageDirectory(g, origin) {
  const nodes = new Map(
    g.pages.map((page) => {
      const url = pageAddress(origin, page);
      const aliases = [page.title, url, page.url, page.path, page.id === "index" ? origin : ""];
      return [page.id, { page, url, keys: aliases.filter(Boolean).map(normalize), children: [], count: 0 }];
    }),
  );
  for (const topic of g.strategy) {
    const node = nodes.get(topic.page);
    if (node) node.count++;
  }
  const roots = [];
  for (const [id, node] of nodes) {
    const parentId =
      node.page.parentId ??
      (id.includes("/") ? id.slice(0, id.lastIndexOf("/")) : id.startsWith("product-") ? "products" : null);
    let parent = nodes.get(parentId);
    // An imported parent cycle must never hide the affected pages.
    for (let ancestor = parent; ancestor; ancestor = ancestor.parent) {
      if (ancestor === node) {
        parent = null;
        break;
      }
    }
    if (parent) {
      node.parent = parent;
      parent.children.push(node);
    } else roots.push(node);
  }
  return { roots, nodes, domain: normalize(origin) };
}

export function findPages(directory, input) {
  const term = normalize(input);
  if (input.trim() === "/" || term === directory.domain)
    return [...directory.nodes.values()].filter((n) => n.page.id === "index");
  return [...directory.nodes.values()].filter((n) => n.keys.some((key) => key.includes(term)));
}
