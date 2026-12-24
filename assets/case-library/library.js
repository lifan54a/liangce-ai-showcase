(() => {
  const input = document.querySelector("#query");
  const topics = document.querySelector("#topics");
  const matches = document.querySelector("#matches");
  const links = [...document.querySelectorAll("#chapter-nav a")];
  const sections = links.map(link => document.querySelector(link.hash));
  const featured = [
    ["分层海报", "christmas-case", "客户询盘", "inquiries"],
    ["订单问数", "case5", "财务结账", "finance"],
    ["客户开发", "client", "报价投标", "bid"],
    ["BOM 变更", "bom", "三维建模", "gearbox-case"],
    ["订单审核", "case1", "生产排期", "production-flow"],
    ["备料预测", "case2", "扫码入库", "inbound"],
    ["品检报告", "inspection", "客诉分析", "complaints"],
    ["管道监测", "safety", "预警视频", "safety-video"]
  ];
  const entries = [];
  function jump(label, id) {
    const anchor = document.createElement("a");
    anchor.href = "#" + id;
    anchor.textContent = label;
    return anchor;
  }
  const stages = [...document.querySelectorAll("#s2 .stage")];
  const tabs = [...document.querySelectorAll("#s2 .route button")];
  const sample = document.querySelector("#s2 .sample");
  tabs.forEach((tab, index) => tab.addEventListener("click", () => {
    sample.hidden = index !== 3;
  }));
  document.querySelectorAll("#case4 .step").forEach((step, i) => {
    step.id = ["inspection", "complaints", "faults"][i];
  });
  sections.forEach((section, index) => {
    const category = links[index].textContent.trim();
    const group = document.createElement("div");
    const title = links[index].cloneNode(true);
    title.className = "topic-title";
    const [first, id, second, next] = featured[index];
    const pair = document.createElement("div");
    pair.append(jump(first, id), jump(second, next));
    group.append(title, pair);
    topics.append(group);
    const headings = section.querySelectorAll(".case-body h2, .case-body h3, .workflow-row h4, .safety-video h2");
    headings.forEach((heading, number) => {
      if (heading.closest(".workflow") && heading.tagName === "H3" && !heading.closest("#christmas-case")) return;
      const container = heading.closest(".workflow-row, .stage, .step, #gearbox-case, #christmas-case, .safety-video") || heading;
      if (!container.id) container.id = section.id + "-item-" + number;
      let text = container.textContent;
      if (container === heading) {
        for (let node = heading.nextElementSibling; node && !node.matches("h2,h3,.workflow,.timeline,.route,.step,article"); node = node.nextElementSibling) {
          text += node.textContent;
        }
      }
      entries.push({category, title:heading.textContent.trim(), id:container.id, text:(category + text).toLowerCase()});
    });
  });
  function refreshExamples() {
    const keywords = ["海报", "报价", "BOM", "文案", "订单", "建模", "库存", "客诉", "询盘", "入库", "投标", "预警", "排期", "合同"];
    const pool = keywords.filter(word => entries.some(item => item.text.includes(word.toLowerCase())));
    const chosen = [];
    while (pool.length && chosen.length < 3) {
      chosen.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    }
    if (chosen.length) input.placeholder = "搜索案例，如" + chosen.join("、");
  }
  refreshExamples();
  function selectSupply(hash) {
    const index = stages.findIndex(stage => "#" + stage.id === hash);
    if (index >= 0) tabs[index].click();
    else if (hash === "#case2" && !document.activeElement?.hasAttribute("data-supply-step")) tabs[0].click();
  }
  topics.addEventListener("click", event => {
    if (event.target.closest('a[href="#case2"]')) tabs[0].click();
  });
  matches.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (link) selectSupply(link.hash);
  });
  function search() {
    const words = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    topics.hidden = words.length > 0;
    matches.hidden = !topics.hidden;
    matches.replaceChildren();
    if (!words.length) return;
    for (const item of entries) {
      if (!words.every(word => item.text.includes(word))) continue;
      const anchor = jump(item.title, item.id);
      const tag = document.createElement("span");
      tag.textContent = item.category;
      anchor.prepend(tag);
      matches.append(anchor);
    }
    if (!matches.childElementCount) matches.textContent = "未找到相关案例，请换个关键词。";
  }
  input.addEventListener("input", search);
  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.isComposing) matches.querySelector("a")?.click();
  });
  function highlight() {
    const selected = sections.findLastIndex(node => node.getBoundingClientRect().top <= innerHeight * .3);
    links.forEach((link, i) => link.classList.toggle("active", i === selected));
  }
  window.addEventListener("scroll", highlight, {passive:true});
  window.addEventListener("hashchange", () => {
    if (location.hash !== "#case2") selectSupply(location.hash);
    if (location.hash === "#s0") { input.value = ""; refreshExamples(); search(); }
  });
  selectSupply(location.hash);
  highlight();
})();
