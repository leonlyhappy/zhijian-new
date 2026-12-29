// Stand-alone function, also embedded in static and React exports.
export function navigateSite(multiple, editing) {
  const units = [...document.querySelectorAll(".unit")];
  const back = document.createElement("button");
  back.textContent = "← 返回首页";
  back.className = "return-home";
  document.querySelector("header").after(back);
  function show(key) {
    const target = units.find((x) => x.id === key);
    const detail = multiple && !!target && key !== "home";
    document.body.classList.toggle("inner-page", detail);
    back.hidden = !detail;
    units.forEach(
      (x) =>
        (x.hidden = detail ? x !== target : x.hasAttribute("data-detail-only")),
    );
    document.querySelector("nav").classList.remove("show");
    document
      .querySelectorAll("nav a")
      .forEach((x) =>
        x.classList.toggle(
          "current",
          x.hash === "#" + (detail ? key.split("-")[0] : "home"),
        ),
      );
    if (detail || !target || key === "home") scrollTo(0, 0);
    else target.scrollIntoView({ behavior: "smooth" });
    window.dispatchEvent(new Event("sectionchange"));
  }
  const navigate = (key) => {
    document.body.dataset.section = key;
    show(key);
  };
  window.openSection = navigate;
  back.onclick = () => navigate("home");
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    if (editing || a.hash) e.preventDefault();
    if (!editing && a.hash) {
      if (a.hash === "#inquiry")
        return document
          .getElementById("inquiry")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      navigate(a.hash.slice(1));
    }
  });
  document.querySelectorAll(".cta").forEach((a) => {
    if (!document.getElementById(a.hash.slice(1))) a.hidden = true;
  });
  const tabs = document.querySelectorAll(".questions [role=tab]");
  tabs.forEach((tab) =>
    tab.addEventListener("click", () => {
      for (const button of tabs) {
        const active = button === tab;
        button.setAttribute("aria-selected", String(active));
        document.getElementById(button.getAttribute("aria-controls")).hidden =
          !active;
      }
      tab.scrollIntoView({ block: "nearest", inline: "nearest" });
    }),
  );
  navigate("home");
}
