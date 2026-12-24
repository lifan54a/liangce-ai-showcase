"use strict";

const cases = [
  { id: "design-poster-psd", category: "design", title: "生成海报并导出 PSD 文件", description: "以圣诞促销海报为例，展示从需求生成画面、导出分层 PSD，到在 Photoshop 中独立调整图层和修改文字的过程。", poster: "assets/posters/design-poster-psd.jpg", videoPath: "assets/videos/design-poster-psd.mp4" },
  { id: "design-model-file", category: "design", title: "生成模型文件", description: "以齿轮组参考图为例，展示从识别参考图、构建空间点云到生成三维模型的过程，生成的文件可在 Blender 中打开并继续编辑。", poster: "assets/posters/design-model-file.jpg", videoPath: "assets/videos/design-model-file.mp4" },
  { id: "aigc-production", type: "interactive", category: "aigc", title: "AIGC 内容生产", description: "拖动对比模特编辑效果，体验商品图延展、短视频与五种语言配音。", poster: "assets/aigc/hero.webp" },
  { id: "ai-video-creation", type: "interactive", category: "aigc", title: "AI 视频创作", description: "查看 3 条完整成片与 10 条 AI 开头素材，了解四类创意能力和制作方式。", poster: "assets/ai-video/posters/hunjan.jpg?v=5b8e12c6", href: "#ai-video-lab", posterAlt: "美妆产品混剪成片封面", badge: "作品与能力", action: "查看作品", medium: "成片 · 素材 · 制作说明" },
  {"id": "group-monitor", "category": "private", "title": "AI 自动监控私域群聊", "description": "识别群里的商品咨询和购买需求，自动回复客户。", "poster": "assets/posters/group-monitor.jpg"},
  {"id": "private-orders", "category": "private", "title": "AI 自动整理私域订单和账单", "description": "从群消息中提取订单，整理账单并发回群聊。", "poster": "assets/posters/private-orders.jpg"},
  {"id": "campaign-review", "category": "private", "title": "AI 驱动私域活动运营与复盘", "description": "统计活动效果，生成复盘海报并发到群里。", "poster": "assets/posters/campaign-review.jpg"},
  {"id": "customer-ledger", "category": "private", "title": "AI 生成客户档案及跟单台账", "description": "把沟通记录填入客户档案，将跟进事项转为待办提醒。", "poster": "assets/posters/customer-ledger.jpg"},
  {"id": "market-insights", "category": "private", "title": "AI 追踪市场情报与商机研判", "description": "跟踪竞品上新、定价和促销活动，推送市场动态。", "poster": "assets/posters/market-insights.jpg"},
  {"id": "channel-collaboration", "category": "private", "title": "AI 打通多渠道资源共享与任务协同", "description": "把多个群的消息和任务汇总到同一工作台。", "poster": "assets/posters/channel-collaboration.jpg"},
  {"id": "business-dashboard", "category": "private", "title": "AI 企业经营决策驾驶舱", "description": "汇总订单、销售和客户数据，查看经营变化。", "poster": "assets/posters/business-dashboard.jpg"},
  {"id": "stock-alerts", "category": "private", "title": "AI 实时库存同步预警", "description": "同步库存数量，低于安全库存时提醒补货。", "poster": "assets/posters/stock-alerts.jpg"},
  {"id": "group-archive", "category": "private", "title": "AI 智能整理私域群聊资料", "description": "归集群聊中的文件，按主题分类，方便查找。", "poster": "assets/posters/group-archive.jpg"},
    {"id": "enterprise-knowledge", "category": "private", "title": "AI 沉淀企业制度与业务经验", "description": "从企业知识库查询入职流程、报销规则和社群活动方案。", "poster": "assets/posters/enterprise-knowledge.jpg"},
  {"id": "store-daily-sales", "category": "ecommerce", "title": "店铺日销表数据自动采集与补齐", "description": "采集店铺日销数据，核对并补齐缺失记录。"},
  {"id": "store-performance", "category": "ecommerce", "title": "店铺综合运营分析", "description": "汇总店铺运营数据，展示综合分析过程。"},
  {"id": "competitor-reviews", "category": "ecommerce", "title": "竞品与评价抓取分析", "description": "采集竞品信息和商品评价，整理分析结果。"},
  {"id": "inventory-report-push", "category": "ecommerce", "title": "库存报表数据自动采集与推送", "description": "自动采集库存报表数据，展示报表推送流程。"},
  {"id": "inventory-dashboard", "category": "ecommerce", "title": "库存管理与看板展示", "description": "集中查看库存数据，展示管理看板。"},
  {"id": "product-image-upload", "category": "ecommerce", "title": "自动上传商品图", "description": "展示天猫国际商品图片的自动上传流程。"},
  {"id": "douyin-creator-block", "category": "ecommerce", "title": "抖店异常达人拉黑", "description": "展示抖店异常达人的拉黑处理流程。", "poster": "assets/posters/douyin-creator-block.jpg?v=4f1278eb"},
  {"id": "ai-commerce-video", "category": "ecommerce", "title": "AI 生成带货视频", "description": "展示使用 AI 生成带货视频的操作流程。", "poster": "assets/posters/ai-commerce-video.jpg?v=6183fda8"},
  {"id": "ad-spend-analysis", "category": "ecommerce", "title": "投流自动分析", "description": "展示投流数据的自动分析与决策流程。", "poster": "assets/posters/ad-spend-analysis.jpg?v=088a9a34"},
  {"id": "monthly-expense-analysis", "category": "finance", "title": "月度公司全体费用分析", "description": "汇总公司月度费用数据，展示整体费用分析。", "poster": "assets/posters/monthly-expense-analysis.jpg?v=ca3db08d"},
  {"id": "transfer-approval", "category": "finance", "title": "吉客云批量审批 · 调拨单", "description": "展示在吉客云核对并批量审批调拨单的流程。", "poster": "assets/posters/transfer-approval.jpg?v=57b829d3"},
  {"id": "inventory-impairment", "category": "finance", "title": "金蝶批量记账 · 存货贬值入账", "description": "展示在金蝶处理存货贬值和批量入账的流程。", "poster": "assets/posters/inventory-impairment.jpg?v=447bd989"},
  {"id": "kingdee-returns", "category": "finance", "title": "金蝶批量建单 · 销售退货单", "description": "根据业务数据，在金蝶批量创建销售退货单。", "poster": "assets/posters/kingdee-returns.jpg?v=9036e7ee"},
  {"id": "purchase-approval", "category": "finance", "title": "自动审批采购订单付款申请", "description": "展示采购订单付款申请的核对与审批流程。", "poster": "assets/posters/purchase-approval.jpg?v=8bca2577"},
  {"id": "policy-risk", "category": "legal", "title": "公司政策风险推送", "description": "整理政策合规资讯与相关风险，形成风险推送。", "poster": "assets/posters/policy-risk.jpg?v=d3dbd925"},
  {"id": "contract-review", "category": "legal", "title": "合同审查与修改", "description": "审查合同条款，整理修改建议并生成修订稿。", "poster": "assets/posters/contract-review.jpg?v=613cea66"},
  {"id": "qualification-files", "category": "legal", "title": "自动获取资质文件", "description": "按业务需求定位并获取公司资质文件。", "poster": "assets/posters/qualification-files.jpg?v=a6146473"},
  {"id": "collection-letter", "category": "legal", "title": "自动起草催款通知函", "description": "根据欠款信息自动生成催款通知函草稿。", "poster": "assets/posters/collection-letter.jpg?v=013f2c62"},
  {"id": "contract-drafting", "category": "legal", "title": "自动起草合同", "description": "根据业务要求自动生成可编辑的合同草稿。", "poster": "assets/posters/contract-drafting.jpg?v=3eda99b5"},
  { id: "community-replies", category: "operations", title: "社群运营自动回复", description: "依据知识库，回复商品、尺码、促销和售后等群聊问题。", poster: "assets/posters/community-replies.jpg?v=3fef3338" },
  { id: "hr-workbuddy", category: "hr", title: "AI 招聘助手", description: "展示岗位配置、筛选规则设置、候选人管理与招聘沟通流程。", poster: "assets/posters/hr-workbuddy.jpg?v=37de3be7" }
];
const categoryLabels = { design: "设计", private: "私域运营", ecommerce: "电商运营", legal: "法务", finance: "财务 / ERP", operations: "社群运营", hr: "人事", aigc: "AIGC 创意" };
const aiVideoWorks = [{"id":"ai-video-hunjan","sourceId":"hunjan","title":"混剪成片","kind":"film","label":"混剪投流","category":"aigc","description":"开头保留真人实拍原声，中段串联产品与试色画面，并合成配音与字幕。","duration":44.907007,"poster":"assets/ai-video/posters/hunjan.jpg?v=5b8e12c6","videoPath":"assets/ai-video/videos/hunjan.mp4"},{"id":"ai-video-aipian","sourceId":"aipian","title":"带货成片","kind":"film","label":"带货种草","category":"aigc","description":"以痛点开场、闺蜜安利、盘面展示和妆效收尾组织叙事，字幕已合成。","duration":30.08,"poster":"assets/ai-video/posters/aipian.jpg?v=3231572b","videoPath":"assets/ai-video/videos/aipian.mp4"},{"id":"ai-video-guanggao","sourceId":"guanggao","title":"产品成片","kind":"film","label":"产品展示","category":"aigc","description":"在窗边自然光场景中，交替呈现模特特写与产品盘面，搭配纯音乐。","duration":15.071995,"poster":"assets/ai-video/posters/guanggao.jpg?v=7647ed49","videoPath":"assets/ai-video/videos/guanggao.mp4"},{"id":"ai-video-kt01","sourceId":"kt01","title":"云上猫咪 · 彩虹","kind":"idea","label":"创意脑洞","category":"aigc","description":"AI 开头素材 · 创意脑洞 · 云上猫咪 · 彩虹","duration":15.071995,"poster":"assets/ai-video/posters/kt01.jpg?v=77679aca","videoPath":"assets/ai-video/videos/kt01.mp4"},{"id":"ai-video-kt02","sourceId":"kt02","title":"老爷爷举盘 · 彩虹","kind":"idea","label":"创意脑洞","category":"aigc","description":"AI 开头素材 · 创意脑洞 · 老爷爷举盘 · 彩虹","duration":15.071995,"poster":"assets/ai-video/posters/kt02.jpg?v=f2956ed5","videoPath":"assets/ai-video/videos/kt02.mp4"},{"id":"ai-video-kt03","sourceId":"kt03","title":"三花猫 · 液体腮红","kind":"scene","label":"场景带货","category":"aigc","description":"AI 开头素材 · 场景带货 · 三花猫 · 液体腮红","duration":15.071995,"poster":"assets/ai-video/posters/kt03.jpg?v=555ecf93","videoPath":"assets/ai-video/videos/kt03.mp4"},{"id":"ai-video-kt04","sourceId":"kt04","title":"水粉腮红 · 剧情反转","kind":"scene","label":"场景带货","category":"aigc","description":"AI 开头素材 · 场景带货 · 水粉腮红 · 剧情反转","duration":20.066667,"poster":"assets/ai-video/posters/kt04.jpg?v=aa984907","videoPath":"assets/ai-video/videos/kt04.mp4"},{"id":"ai-video-kt05","sourceId":"kt05","title":"化妆间后台","kind":"scene","label":"场景带货","category":"aigc","description":"AI 开头素材 · 场景带货 · 化妆间后台","duration":15.071995,"poster":"assets/ai-video/posters/kt05.jpg?v=c25bc508","videoPath":"assets/ai-video/videos/kt05.mp4"},{"id":"ai-video-kt06","sourceId":"kt06","title":"韩风双人对话","kind":"scene","label":"场景带货","category":"aigc","description":"AI 开头素材 · 场景带货 · 韩风双人对话","duration":20.066667,"poster":"assets/ai-video/posters/kt06.jpg?v=9151c574","videoPath":"assets/ai-video/videos/kt06.mp4"},{"id":"ai-video-kt07","sourceId":"kt07","title":"这个脸，我化不了","kind":"plot","label":"反差剧情","category":"aigc","description":"AI 开头素材 · 反差剧情 · 这个脸，我化不了","duration":15.071995,"poster":"assets/ai-video/posters/kt07.jpg?v=2a9268f2","videoPath":"assets/ai-video/videos/kt07.mp4"},{"id":"ai-video-kt08","sourceId":"kt08","title":"产品抛接 · 韩模","kind":"product","label":"产品特写","category":"aigc","description":"AI 开头素材 · 产品特写 · 产品抛接 · 韩模","duration":7.071995,"poster":"assets/ai-video/posters/kt08.jpg?v=2aaebf98","videoPath":"assets/ai-video/videos/kt08.mp4"},{"id":"ai-video-kt09","sourceId":"kt09","title":"眼影当腮红 · 血色","kind":"plot","label":"反差剧情","category":"aigc","description":"AI 开头素材 · 反差剧情 · 眼影当腮红 · 血色","duration":14.837007,"poster":"assets/ai-video/posters/kt09.jpg?v=bf9d063c","videoPath":"assets/ai-video/videos/kt09.mp4"},{"id":"ai-video-kt10","sourceId":"kt10","title":"这盘，扔了 · 反差","kind":"plot","label":"反差剧情","category":"aigc","description":"AI 开头素材 · 反差剧情 · 这盘，扔了 · 反差","duration":20.066667,"poster":"assets/ai-video/posters/kt10.jpg?v=f5ccd7cc","videoPath":"assets/ai-video/videos/kt10.mp4"}];
const slideTitles = ["让AI融入企业","创始人背景","依然品牌运营集团","从 IT 部到 AI 部","WAIC 2026 成果展示","依然 × 良策官方授权","走进腾讯与行业社区","行业分享与客户现场","本体论与目的论","重复工作交给 AI","企业AI分阶段落地","社群运营自动回复","私域活动统计与复盘","市场情报与商机研判","私域群聊资料归档","私域订单与账单核对","企业经营决策驾驶舱","实时库存同步与预警","企业制度与经验问答","更多案例实录","多元行业场景","核心团队与交付","合作方式","合作邀请与联系方式"];

function slideAssetPath(page) {
  const number = String(page).padStart(2, "0");
  return `assets/slides-sharp/slide-${number}.png?v=sharp-1`;
}
const grid = document.querySelector("#case-grid");
const creativeGrid = document.querySelector("#creative-entry-grid");
const caseDisplayTitles = {
  "store-daily-sales": "店铺日销数据采集", "store-performance": "店铺运营综合分析",
  "competitor-reviews": "竞品与评价分析", "inventory-report-push": "库存报表采集与推送",
  "inventory-dashboard": "库存管理看板", "product-image-upload": "商品图片自动上传",
  "douyin-creator-block": "抖店异常达人拉黑", "ai-commerce-video": "AI 生成带货视频",
  "ad-spend-analysis": "投流数据自动分析", "monthly-expense-analysis": "月度费用分析",
  "transfer-approval": "吉客云调拨单审批", "inventory-impairment": "金蝶存货贬值入账",
  "kingdee-returns": "金蝶销售退货建单", "purchase-approval": "采购付款申请审批",
  "policy-risk": "公司政策风险推送", "contract-review": "合同审查与修改",
  "qualification-files": "自动获取资质文件", "collection-letter": "催款通知函起草",
  "contract-drafting": "合同起草", "community-replies": "社群消息自动回复",
  "hr-workbuddy": "AI 招聘助手"
};
const videoDialog = document.querySelector("#video-dialog");
const deckDialog = document.querySelector("#deck-dialog");
const player = document.querySelector("#case-player");
let currentSlide = 0;
let videoOpener;
let deckOpener;
const deckPresentation = document.querySelector("#deck-presentation");
const deckContent = document.querySelector("#deck-slide-content");
const slideStage = document.querySelector("#deck-slide-stage");
const slideCanvas = document.querySelector("#slide-canvas");
const slideHotspots = document.querySelector("#slide-hotspots");
const deckFullscreenButton = document.querySelector("#deck-fullscreen");
const deckVideoOverlay = document.querySelector("#deck-video-overlay");
const deckPlayer = document.querySelector("#deck-player");
const videoPresentation = document.querySelector("#video-presentation");
const videoFullscreenButton = document.querySelector("#video-fullscreen");
let deckVideoOpener;
let activeVideo = null;
let videoRequest = null;
let videoBlobCache = null;
let videoPartCache = null;
let downloadRequest = null;
const videoLoadStates = new Map([...document.querySelectorAll("[data-video-loader]")].map(root => [root.dataset.videoLoader, {
  root, message: root.querySelector("p"), progress: root.querySelector("progress"), retry: root.querySelector("[data-video-retry]")
}]));

function videoIsOpen(video) {
  if (video.closest(".slide-motion-video")) return deckDialog.open && video.isConnected;
  return video === player ? videoDialog.open : deckDialog.open && !deckVideoOverlay.hidden;
}

function showVideoLoad(video, message, percent = null, failed = false) {
  const state = videoLoadStates.get(video.id);
  state.root.hidden = false;
  state.root.setAttribute("aria-busy", String(!failed));
  state.message.textContent = message;
  state.retry.hidden = !failed;
  state.progress.hidden = failed;
  if (percent === null) state.progress.removeAttribute("value");
  else state.progress.value = percent;
}

function hideVideoLoad(video) {
  const state = videoLoadStates.get(video.id);
  state.root.hidden = true;
  state.root.setAttribute("aria-busy", "false");
}

function cancelVideoLoad(video) {
  window.ShowcaseStreaming?.stop(video);
  cancelOriginalDownload(video);
  if (!videoRequest || (video && videoRequest.video !== video)) return;
  const request = videoRequest;
  videoRequest = null;
  request.requests.forEach(xhr => xhr.abort());
  request.delays.forEach((resolve, timer) => {
    clearTimeout(timer);
    resolve();
  });
  request.delays.clear();
  hideVideoLoad(request.video);
}

function setVideoDownload(video, url) {
  const download = document.querySelector(video === player ? "#video-download" : "#deck-video-download");
  const canPrepare = Boolean(window.STREAM_FILES?.[video.dataset.source] && window.VIDEO_FILES?.[video.dataset.source]);
  download.hidden = !url && !canPrepare;
  if (url) download.href = url;
  else if (canPrepare) download.href = "#";
  else download.removeAttribute("href");
}

function cancelOriginalDownload(video) {
  if (!downloadRequest || (video && downloadRequest.video !== video)) return;
  const request = downloadRequest;
  downloadRequest = null;
  request.requests.forEach(xhr => xhr.abort());
  request.delays.forEach((resolve, timer) => { clearTimeout(timer); resolve(); });
  request.delays.clear();
  request.link.textContent = "下载视频 ↓";
  request.link.removeAttribute("aria-busy");
}

function showVideoFailure(video) {
  const canDownload = video.hasAttribute("src");
  const message = canDownload ? "视频暂时无法播放，请重新加载或下载视频。" : "视频暂时无法加载，请重新加载。";
  showVideoLoad(video, message, null, true);
  if (video === deckPlayer && canDownload) {
    document.querySelector("#deck-video-message").textContent = "可下载视频到本地观看。";
    document.querySelector("#deck-video-feedback").hidden = false;
  }
}

function startPreparedVideo(video, url) {
  if (!videoIsOpen(video)) return;
  hideVideoLoad(video);
  setVideoDownload(video, url);
  video.src = url;
  video.load();
  video.focus({ preventScroll: true });
  video.play().catch(() => {});
}

async function sha256Hex(buffer) {
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}

// 素材统一从本站加载，不再跨站请求外部媒体源。
const mediaOrigins = new Set();
const mediaBridges = new Map();

function getMediaBridge(origin) {
  if (mediaBridges.has(origin)) return mediaBridges.get(origin);
  const ready = new Promise((resolve, reject) => {
    const frame = document.createElement("iframe");
    frame.hidden = true;
    frame.title = "视频素材";
    frame.tabIndex = -1;
    const fail = () => {
      clearTimeout(timer);
      frame.remove();
      mediaBridges.delete(origin);
      reject(new Error("Media connection failed"));
    };
    const timer = setTimeout(fail, 25000);
    frame.addEventListener("error", fail, { once: true });
    frame.addEventListener("load", () => {
      clearTimeout(timer);
      resolve(frame);
    }, { once: true });
    frame.src = `${origin}/`;
    document.body.append(frame);
  });
  mediaBridges.set(origin, ready);
  return ready;
}

function requestMediaBridgePart(origin, part, task, onProgress, refresh) {
  return new Promise((resolve, reject) => {
    let port, timer, finished = false;
    const cleanup = () => {
      finished = true;
      clearTimeout(timer);
      task.requests.delete(request);
      port?.close();
    };
    const fail = (retryable = true) => {
      if (finished) return;
      port?.postMessage({ type: "abort" });
      cleanup();
      reject(Object.assign(new Error("Video part request failed"), { retryable }));
    };
    const request = { abort: () => fail() };
    const watchProgress = () => {
      clearTimeout(timer);
      timer = setTimeout(() => fail(), 45000);
    };
    task.requests.add(request);
    watchProgress();
    getMediaBridge(origin).then(frame => {
      if (finished) return;
      const channel = new MessageChannel();
      port = channel.port1;
      port.onmessage = ({ data }) => {
        if (finished) return;
        if (data?.type === "progress" && Number.isFinite(data.loaded) && data.loaded >= 0) {
          watchProgress();
          onProgress(Math.min(data.loaded, part.bytes));
        } else if (data?.type === "complete") {
          if (!(data.buffer instanceof ArrayBuffer) || data.buffer.byteLength !== part.bytes) return fail();
          cleanup();
          resolve(data.buffer);
        } else if (data?.type === "error") {
          fail(data.status === 0 || data.status === 408 || data.status === 429 || data.status >= 500);
        }
      };
      port.onmessageerror = () => fail();
      // 独立素材空间仅向本展示墙返回白名单分段，主播放器继续校验并重组。
      frame.contentWindow.postMessage({ kind: "video-part", path: new URL(part.path).pathname.slice(1), refresh }, origin, [channel.port2]);
    }).catch(() => fail());
  });
}

function requestVideoPart(part, task, onProgress, refresh) {
  const origin = new URL(part.path, location.href).origin;
  if (mediaOrigins.has(origin)) {
    return requestMediaBridgePart(origin, part, task, onProgress, refresh);
  }
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    task.requests.add(xhr);
    const url = new URL(part.path, location.href);
    if (refresh) url.searchParams.set("media-retry", String(Date.now()));
    xhr.open("GET", url.href, true);
    xhr.responseType = "arraybuffer";
    let stallTimer;
    const watchProgress = () => {
      clearTimeout(stallTimer);
      stallTimer = setTimeout(() => xhr.abort(), 45000);
    };
    const fail = (retryable = true) => reject(Object.assign(new Error("Video part request failed"), { retryable }));
    xhr.onprogress = event => {
      watchProgress();
      onProgress(Math.min(event.loaded, part.bytes));
    };
    xhr.onload = () => {
      if (xhr.status !== 200) {
        fail(xhr.status === 0 || xhr.status === 408 || xhr.status === 429 || xhr.status >= 500);
      } else if (xhr.response?.byteLength !== part.bytes) {
        fail();
      } else {
        resolve(xhr.response);
      }
    };
    xhr.onerror = xhr.ontimeout = xhr.onabort = () => fail();
    xhr.onloadend = () => {
      clearTimeout(stallTimer);
      task.requests.delete(xhr);
    };
    watchProgress();
    xhr.send();
  });
}

function waitForVideoRetry(task, delay) {
  return new Promise(resolve => {
    const timer = setTimeout(() => {
      task.delays.delete(timer);
      resolve();
    }, delay);
    task.delays.set(timer, resolve);
  });
}

async function assembleOriginalVideo(path, task, progress, isCurrent, refresh = false) {
  if (!refresh && videoBlobCache?.path === path) return videoBlobCache.url;
  const file = window.VIDEO_FILES?.[path];
  if (!file) throw new Error("Unknown video");
  if (videoPartCache?.file !== file) videoPartCache = { file, buffers: Array(file.parts.length).fill(null) };
  const { buffers } = videoPartCache;
  const pending = file.parts.map((_, index) => index).filter(index => !buffers[index]);
  const loaded = new Map();
  let completed = buffers.reduce((sum, buffer) => sum + (buffer?.byteLength || 0), 0);
  let next = 0;
  const updateProgress = () => progress(Math.min(100, (completed + [...loaded.values()].reduce((sum, bytes) => sum + bytes, 0)) / file.bytes * 100));
  const loadParts = async () => {
    while (isCurrent() && next < pending.length) {
      const index = pending[next++];
      const part = file.parts[index];
      for (let attempt = 1; isCurrent(); attempt++) {
        try {
          const buffer = await requestVideoPart(part, task, bytes => {
            if (!isCurrent()) return;
            loaded.set(index, bytes);
            updateProgress();
          }, refresh || attempt > 1);
          if (!isCurrent()) return;
          const valid = !crypto.subtle || await sha256Hex(buffer) === part.sha256;
          if (!isCurrent()) return;
          if (!valid) throw new Error("Video part verification failed");
          buffers[index] = buffer;
          completed += buffer.byteLength;
          loaded.delete(index);
          updateProgress();
          break;
        } catch (error) {
          if (!isCurrent()) return;
          loaded.delete(index);
          if (error.retryable === false || attempt === 3) throw error;
          await waitForVideoRetry(task, attempt * 750);
        }
      }
    }
  };
  updateProgress();
  await Promise.all([loadParts(), loadParts()]);
  if (!isCurrent()) throw new DOMException("Aborted", "AbortError");
  const blob = new Blob(buffers, { type: "video/mp4" });
  if (blob.size !== file.bytes) throw new Error("Incomplete video");
  if (videoBlobCache) URL.revokeObjectURL(videoBlobCache.url);
  videoBlobCache = { path, url: URL.createObjectURL(blob) };
  videoPartCache = null;
  return videoBlobCache.url;
}

async function loadPlayableVideo(video, path, refresh = false, compatibility = false) {
  window.ShowcaseStreaming?.cancelPrefetch();
  cancelVideoLoad();
  activeVideo = video;
  video.dataset.source = path;
  video.dataset.playback = "preparing";
  video.pause();
  video.removeAttribute("src");
  setVideoDownload(video);
  video.load();
  video.focus({ preventScroll: true });
  document.querySelector(video === player ? "#video-error" : "#deck-video-feedback").hidden = true;
  if (location.protocol === "file:") {
    video.dataset.playback = "file";
    startPreparedVideo(video, path);
    return;
  }
  if (path === "assets/videos/design-poster-psd.mp4") {
    video.dataset.playback = "file";
    startPreparedVideo(video, path);
    return;
  }
  const ownsVideo = () => videoIsOpen(video) && video.dataset.source === path && activeVideo === video;
  if (!compatibility && window.ShowcaseStreaming?.supported(path)) {
    showVideoLoad(video, "正在准备播放…");
    try {
      if (window.ShowcaseStreaming.start(video, path, {
        ready: () => { if (ownsVideo()) hideVideoLoad(video); },
        waiting: () => { if (ownsVideo()) showVideoLoad(video, "正在缓冲…"); },
        failure: () => { if (ownsVideo()) loadPlayableVideo(video, path, refresh, true); }
      })) return;
    } catch (_) {
      window.ShowcaseStreaming.stop(video);
    }
  }
  video.dataset.playback = "file";
  const task = { video, requests: new Set(), delays: new Map() };
  videoRequest = task;
  const isCurrent = () => videoRequest === task && ownsVideo();
  showVideoLoad(video, "正在加载视频…");
  try {
    const url = await assembleOriginalVideo(path, task, percent => {
      if (isCurrent()) showVideoLoad(video, `正在加载视频… ${Math.floor(percent)}%`, percent);
    }, isCurrent, refresh);
    if (!isCurrent()) return;
    videoRequest = null;
    startPreparedVideo(video, url);
  } catch (_) {
    if (!isCurrent()) return;
    cancelVideoLoad(video);
    showVideoFailure(video);
  }
}

for (const video of [player, deckPlayer]) {
  const link = document.querySelector(video === player ? "#video-download" : "#deck-video-download");
  link.addEventListener("click", async event => {
    const path = video.dataset.source;
    if (video.dataset.playback !== "hls" || link.href.startsWith("blob:")) return;
    event.preventDefault();
    if (downloadRequest || !videoIsOpen(video)) return;
    const task = { video, path, link, requests: new Set(), delays: new Map() };
    downloadRequest = task;
    link.setAttribute("aria-busy", "true");
    const isCurrent = () => downloadRequest === task && videoIsOpen(video) && video.dataset.source === path;
    try {
      // 下载按需装配原文件，保持当前流播画面和播放进度。
      const url = await assembleOriginalVideo(path, task, percent => {
        if (isCurrent()) link.textContent = `准备下载 ${Math.floor(percent)}%`;
      }, isCurrent);
      if (!isCurrent()) return;
      downloadRequest = null;
      link.removeAttribute("aria-busy");
      link.textContent = "下载视频 ↓";
      setVideoDownload(video, url);
      link.click();
    } catch (_) {
      if (!isCurrent()) return;
      cancelOriginalDownload(video);
      link.textContent = "重试下载 ↓";
    }
  });
}

for (const [id, state] of videoLoadStates) {
  state.retry.addEventListener("click", () => {
    const video = document.getElementById(id);
    if (videoIsOpen(video)) loadPlayableVideo(video, video.dataset.source, true);
  });
}

function handleVideoSpace(event) {
  if ((event.code !== "Space" && event.key !== " ") || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const video = videoDialog.open ? player : deckDialog.open && !deckVideoOverlay.hidden ? deckPlayer : null;
  if (!video || video.readyState < 1 || !video.getAttribute("src")) return;
  const target = event.target;
  if (target instanceof Element && (target.isContentEditable || target.closest("input:not([type='range']),textarea,select,[role='textbox']"))) return;
  // 同时拦截按下与松开，避免按钮或原生进度条再次触发默认操作。
  event.preventDefault();
  event.stopImmediatePropagation();
  if (event.type !== "keydown" || event.repeat) return;
  if (video.paused) video.play().catch(() => {});
  else video.pause();
}
window.addEventListener("keydown", handleVideoSpace, true);
window.addEventListener("keyup", handleVideoSpace, true);

for (const video of [player, deckPlayer]) {
  video.addEventListener("seeked", () => requestAnimationFrame(() => {
    if (!videoIsOpen(video) || document.activeElement !== video) return;
    // 原生进度条会吞掉空格事件；跳转结束后恢复播放器焦点。
    video.blur();
    video.focus({ preventScroll: true });
  }));
}

window.addEventListener("pagehide", event => {
  cancelVideoLoad();
  window.ShowcaseStreaming?.cancelPrefetch();
  document.querySelectorAll("video").forEach(video => video.pause());
  if (!event.persisted) videoPartCache = null;
  if (!event.persisted && videoBlobCache) {
    URL.revokeObjectURL(videoBlobCache.url);
    videoBlobCache = null;
  }
});
window.addEventListener("pageshow", event => {
  if (event.persisted && activeVideo && videoIsOpen(activeVideo) && !activeVideo.getAttribute("src") && activeVideo.dataset.source) {
    loadPlayableVideo(activeVideo, activeVideo.dataset.source);
  }
});

// V12 第 12–19 页按原稿中的视频位置播放对应案例。
const slideVideos = {
  12: [{ id: "group-monitor", left: 14.5677, top: 22.3378, width: 70.8646, height: 70.8661 }],
  13: [{ id: "campaign-review", left: 14.5703, top: 22.2431, width: 70.8661, height: 70.8661 }],
  14: [{ id: "market-insights", left: 14.5703, top: 22.2431, width: 70.8661, height: 70.8661 }],
  15: [{ id: "group-archive", left: 14.5703, top: 22.2431, width: 70.8661, height: 70.8661 }],
  16: [{ id: "private-orders", left: 14.5703, top: 22.2431, width: 70.8661, height: 70.8661 }],
  17: [{ id: "business-dashboard", left: 14.5703, top: 22.2431, width: 70.8661, height: 70.8661 }],
  18: [{ id: "stock-alerts", left: 14.5703, top: 22.2431, width: 70.8661, height: 70.8661 }],
  19: [{ id: "enterprise-knowledge", left: 14.5703, top: 22.2431, width: 70.8661, height: 70.8661 }]
};

// 坐标为 V12 中的百分比，二维码与预览图保持透明，便于扫码。
const slideLinks = {
  20: [
    {"label": "打开完整案例视频库", "href": "https://lifan54a.github.io/liangce-ai-showcase/", "left": 56.5625, "top": 89.7222, "width": 35.9375, "height": 5.0}
  ],
  24: [
    {"label": "发邮件给良策 AI", "href": "mailto:simon@stillgroup.net", "left": 5.05, "top": 76.55, "width": 16.0, "height": 3.4}
  ]
};

function currentFullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement;
}

function updateFullscreenButton() {
  const active = currentFullscreenElement();
  const inDeck = deckPresentation.classList.contains("is-presenting");
  deckFullscreenButton.hidden = false;
  deckFullscreenButton.textContent = inDeck ? "退出全屏" : "进入全屏";
  deckFullscreenButton.setAttribute("aria-pressed", String(Boolean(inDeck)));
}

async function exitOwnedFullscreen(host) {
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  if (!exit) return;
  // 视频原生全屏可能叠在演示宿主之上，关闭演示时一并退出。
  for (let level = 0; level < 2; level++) {
    const active = currentFullscreenElement();
    if (!active || (active !== host && !host.contains(active))) return;
    try { await exit.call(document); } catch (_) { return; }
  }
}

function exitDeckFullscreen() {
  hideSlideControls();
  deckPresentation.classList.remove("is-presenting");
  updateFullscreenButton();
  requestAnimationFrame(resizeSlideCanvas);
  return exitOwnedFullscreen(deckPresentation);
}

function updateVideoFullscreenButton() {
  const active = currentFullscreenElement();
  const inVideo = active === videoPresentation || (active && videoPresentation.contains(active));
  videoFullscreenButton.hidden = !videoPresentation.requestFullscreen && !videoPresentation.webkitRequestFullscreen;
  videoFullscreenButton.textContent = inVideo ? "退出全屏" : "进入全屏";
  videoFullscreenButton.setAttribute("aria-pressed", String(Boolean(inVideo)));
}

function enterVideoFullscreen() {
  const request = videoPresentation.requestFullscreen || videoPresentation.webkitRequestFullscreen;
  if (!request || currentFullscreenElement() === videoPresentation) return;
  try {
    Promise.resolve(request.call(videoPresentation)).then(() => {
      if (!videoDialog.open) exitOwnedFullscreen(videoPresentation);
      else player.focus({ preventScroll: true });
    }).catch(() => {});
  } catch (_) {}
}

let videoControlsTimer;
let videoWasFullscreen = false;
function revealVideoControls() {
  videoPresentation.classList.add("video-controls-visible");
  clearTimeout(videoControlsTimer);
  videoControlsTimer = setTimeout(() => videoPresentation.classList.remove("video-controls-visible"), 2400);
}
videoPresentation.addEventListener("pointermove", revealVideoControls);
videoPresentation.addEventListener("pointerdown", revealVideoControls);
videoPresentation.addEventListener("keydown", revealVideoControls);
for (const name of ["fullscreenchange", "webkitfullscreenchange"]) {
  document.addEventListener(name, () => {
    const owned = currentFullscreenElement() === videoPresentation;
    if (videoWasFullscreen && !owned && videoDialog.open) videoDialog.close();
    videoWasFullscreen = owned;
  });
}
videoDialog.addEventListener("close", () => { clearTimeout(videoControlsTimer); videoPresentation.classList.remove("video-controls-visible"); });
const centerToggle = document.querySelector("#video-center-toggle");
const videoSeek = document.querySelector("#video-seek");
const videoMute = document.querySelector("#video-mute");
const videoTime = document.querySelector("#video-time");
const controlIcons = {
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  volume: '<path d="M3 9h4l5-4v14l-5-4H3zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  muted: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
};
const controlSvg = path => '<svg viewBox="0 0 24 24" aria-hidden="true">' + path + '</svg>';
function updateCustomVideoControls() {
  centerToggle.innerHTML = controlSvg(player.paused ? controlIcons.play : controlIcons.pause);
  centerToggle.setAttribute("aria-label", player.paused ? "播放视频" : "暂停视频");
  videoPresentation.classList.toggle("video-is-paused", player.paused);
  videoMute.innerHTML = controlSvg(player.muted || !player.volume ? controlIcons.muted : controlIcons.volume);
  videoMute.setAttribute("aria-label", player.muted || !player.volume ? "开启声音" : "静音");
  const canSeek = Number.isFinite(player.duration) && player.duration > 0;
  const progress = canSeek ? Math.min(1, player.currentTime / player.duration) : 0;
  videoSeek.disabled = !canSeek;
  videoSeek.value = String(Math.round(progress * 1000));
  videoSeek.style.setProperty("--progress", (progress * 100) + "%");
  const time = value => { const n = Math.floor(Number.isFinite(value) ? value : 0); return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0"); };
  videoTime.textContent = time(player.currentTime) + " / " + time(player.duration);
  videoSeek.setAttribute("aria-valuetext", videoTime.textContent);
}
centerToggle.addEventListener("click", () => {
  if (player.paused) { if (player.ended) player.currentTime = 0; player.play().catch(() => {}); }
  else player.pause();
  revealVideoControls();
});
videoMute.addEventListener("click", () => { player.muted = !player.muted; if (!player.volume) player.volume = 1; updateCustomVideoControls(); });
videoSeek.addEventListener("input", () => {
  if (!videoSeek.disabled) player.currentTime = Number(videoSeek.value) / 1000 * player.duration;
  updateCustomVideoControls();
});
for (const event of ["play", "pause", "ended", "timeupdate", "seeking", "seeked", "loadedmetadata", "durationchange", "volumechange", "emptied"]) player.addEventListener(event, updateCustomVideoControls);
player.addEventListener("click", () => { if (player.paused) player.play().catch(() => {}); else player.pause(); });
updateCustomVideoControls();
videoFullscreenButton.addEventListener("click", () => {
  if (currentFullscreenElement()) exitOwnedFullscreen(videoPresentation);
  else enterVideoFullscreen();
});
updateVideoFullscreenButton();

function enterDeckFullscreen() {
  closeSlideOverview(false);
  hideSlideControls();
  deckPresentation.classList.add("is-presenting");
  updateFullscreenButton();
  requestAnimationFrame(resizeSlideCanvas);
  const request = deckPresentation.requestFullscreen || deckPresentation.webkitRequestFullscreen;
  if (!request || currentFullscreenElement() === deckPresentation) return;
  // 必须直接在点击事件中请求；不支持或被拒绝时仍保留铺满窗口的演示。
  try {
    Promise.resolve(request.call(deckPresentation)).then(() => {
      if (!deckDialog.open) exitDeckFullscreen();
    }).catch(() => {});
  } catch (_) {}
}

function resizeSlideCanvas() {
  const ratio = window.SLIDE_ASPECT_RATIO || 16 / 9;
  slideCanvas.style.setProperty("--slide-ratio", String(ratio));
  overview.style.setProperty("--slide-ratio", String(ratio));
  const width = Math.min(slideStage.clientWidth, slideStage.clientHeight * ratio);
  if (width <= 0) return;
  slideCanvas.style.width = `${width}px`;
  slideCanvas.style.height = `${width / ratio}px`;
}

new ResizeObserver(resizeSlideCanvas).observe(slideStage);
slideCanvas.tabIndex = -1;

function closeDeckVideo(restoreFocus = true) {
  if (deckVideoOverlay.hidden) return;
  cancelVideoLoad(deckPlayer);
  hideVideoLoad(deckPlayer);
  if (activeVideo === deckPlayer) activeVideo = null;
  deckVideoOverlay.hidden = true;
  deckContent.inert = false;
  deckPlayer.pause();
  if (currentFullscreenElement() === deckPlayer) {
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (exit) Promise.resolve(exit.call(document)).catch(() => {});
  }
  if (deckPlayer.webkitDisplayingFullscreen && deckPlayer.webkitExitFullscreen) {
    try { deckPlayer.webkitExitFullscreen(); } catch (_) {}
  }
  deckPlayer.removeAttribute("src");
  deckPlayer.load();
  if (restoreFocus && deckDialog.open) deckVideoOpener?.focus({ preventScroll: true });
}

function openDeckVideo(item, opener) {
  deckVideoOpener = opener;
  document.querySelector("#deck-video-title").textContent = item.title;
  document.querySelector("#deck-video-feedback").hidden = true;
  deckPlayer.poster = item.poster || `assets/posters/${item.id}.jpg`;
  const path = `assets/videos/${item.id}.mp4`;
  document.querySelector("#deck-video-download").download = `${item.title}.mp4`;
  deckVideoOverlay.hidden = false;
  deckContent.inert = true;
  deckPlayer.focus({ preventScroll: true });
  enterDeckFullscreen();
  loadPlayableVideo(deckPlayer, path);
}

const slideMotionLayer = document.createElement("div");
slideMotionLayer.className = "slide-motion-layer";
document.querySelector("#slide-canvas").insertBefore(slideMotionLayer, slideHotspots);
const reducedSlideMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function clearSlideMotion() {
  for (const video of slideMotionLayer.querySelectorAll("video")) {
    video.pause();
    video.removeAttribute("src");
    video.load();
  }
  for (const layer of slideMotionLayer.children) {
    for (const animation of layer.getAnimations()) animation.cancel();
  }
  slideMotionLayer.replaceChildren();
}

function renderSlideMotion(page, image, fullPath) {
  clearSlideMotion();
  const motion = window.SLIDE_MOTION?.[page];
  if (!motion || !deckDialog.open) return;
  const asset = file => `assets/slide-motion/${file}`;
  const place = (element, box) => {
    Object.assign(element.style, {
      left: `${box.x * 100}%`, top: `${box.y * 100}%`,
      width: `${box.w * 100}%`, height: `${box.h * 100}%`
    });
    slideMotionLayer.append(element);
  };
  if (reducedSlideMotion.matches && (motion.layers || motion.gifs)) return;
  if (motion.base) {
    image.onerror = () => {
      image.onerror = null;
      clearSlideMotion();
      image.src = fullPath;
    };
    image.src = asset(motion.base) + "?v=1";
  }
  if (motion.layers) {
    const layers = [];
    for (const box of motion.layers) {
      const layer = document.createElement("img");
      layer.alt = "";
      layer.src = asset(box.file);
      if (!reducedSlideMotion.matches) layer.style.visibility = "hidden";
      place(layer, box);
      layers.push({ layer, box });
    }
    if (!reducedSlideMotion.matches) {
      Promise.all(layers.map(({ layer }) => layer.decode().catch(() => {}))).then(() => {
        const animations = [];
        for (const { layer, box } of layers) {
          if (layer.parentNode !== slideMotionLayer) continue;
          layer.style.visibility = "visible";
          const frames = box.filter.startsWith("wipe")
            ? [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }]
            : [{ opacity: 0 }, { opacity: 1 }];
          const animation = layer.animate(frames, { delay: box.delay, duration: box.duration, fill: "both", easing: "ease-out" });
          animations.push(animation.finished.catch(() => {}));
        }
        Promise.all(animations).then(() => {
          if (currentSlide + 1 !== page || !deckDialog.open || !layers[0]?.layer.isConnected) return;
          const finish = () => {
            if (currentSlide + 1 === page && image.getAttribute("src") === fullPath) clearSlideMotion();
          };
          image.addEventListener("load", finish, { once: true });
          image.src = fullPath;
        });
      });
    }
  }
  if (motion.gifs && !reducedSlideMotion.matches) {
    for (const box of motion.gifs) {
      const layer = document.createElement("img");
      layer.alt = "";
      layer.src = asset(box.file);
      place(layer, box);
    }
  }
  if (motion.video) {
    const frame = document.createElement("div");
    frame.className = "slide-motion-video";
    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.setAttribute("aria-label", slideTitles[page - 1] + "视频");
    if (motion.video.poster) video.poster = asset(motion.video.poster);
    const play = document.createElement("button");
    play.type = "button";
    play.className = "slide-motion-play";
    play.setAttribute("aria-label", "播放" + slideTitles[page - 1] + "视频");
    play.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
    const message = document.createElement("span");
    message.className = "slide-motion-error";
    message.hidden = true;
    const sound = document.createElement("button");
    sound.type = "button";
    sound.className = "slide-motion-sound";
    sound.textContent = "开启声音";
    sound.hidden = true;
    sound.addEventListener("click", () => { video.muted = false; sound.hidden = true; });
    const startVideo = async () => {
      frame.dataset.playback = "requested";
      try { await video.play(); frame.dataset.playback = "playing"; } catch (error) {
        frame.dataset.playback = error.name;
        if (error.name === "NotAllowedError") {
          video.muted = true;
          try { await video.play(); frame.dataset.playback = "playing-muted"; return; } catch (mutedError) { error = mutedError; frame.dataset.playback = error.name; }
        }
        if (error.name !== "AbortError") {
          console.warn("Slide video playback:", error.name, error.message);
          play.hidden = false;
        }
      }
    };
    let usingFallback = false;
    video.addEventListener("error", () => {
      if (motion.video.fallback && !usingFallback) {
        usingFallback = true;
        video.src = asset(motion.video.fallback);
        startVideo();
      } else {
        message.textContent = "视频无法播放，请下载原始 PPT 查看。";
        message.hidden = false;
        play.hidden = true;
      }
    });
    video.addEventListener("play", () => { play.hidden = true; message.hidden = true; sound.hidden = !video.muted; });
    video.addEventListener("volumechange", () => { sound.hidden = !video.muted || video.paused; });
    video.addEventListener("pause", () => { sound.hidden = true; if (!video.error) play.hidden = false; });
    play.addEventListener("click", startVideo);
    frame.append(video, play, sound, message);
    place(frame, motion.video);
    video.src = asset(motion.video.file);
    if (!reducedSlideMotion.matches) startVideo();
  }
}

function renderSlideHotspots() {
  slideHotspots.replaceChildren();
  const videos = window.SLIDE_MOTION?.[currentSlide + 1]?.video ? [] : slideVideos[currentSlide + 1] || [];
  const links = slideLinks[currentSlide + 1] || [];
  for (const video of videos) {
    const item = cases.find(item => item.id === video.id);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "slide-video-hotspot";
    button.dataset.videoId = video.id;
    button.style.left = `${video.left}%`;
    button.style.top = `${video.top}%`;
    button.style.width = `${video.width}%`;
    button.style.height = `${video.height}%`;
    button.setAttribute("aria-label", `全屏播放${item.title}，时长${formatDuration(window.MEDIA_DATA[item.id].duration)}`);
    // 原图已含播放图标，避免在图文上叠加第二个图标。
    button.addEventListener("click", () => openDeckVideo(item, button));
    slideHotspots.append(button);
  }
  for (const link of links) {
    const anchor = document.createElement("a");
    anchor.className = "slide-link-hotspot";
    if (link.image) anchor.classList.add("slide-image-link");
    anchor.href = link.href;
    anchor.title = link.label;
    anchor.style.left = `${link.left}%`;
    anchor.style.top = `${link.top + link.height / 2}%`;
    anchor.style.width = `${link.width}%`;
    anchor.style.height = `${link.height}%`;
    if (link.href.startsWith("https://")) {
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      anchor.setAttribute("aria-label", `${link.label}（在新标签页打开）`);
    } else {
      anchor.setAttribute("aria-label", link.label);
    }
    slideHotspots.append(anchor);
  }
  document.querySelector("#slide-media-note").hidden = true;
}

document.querySelector("#deck-video-back").addEventListener("click", () => closeDeckVideo());
deckPlayer.addEventListener("ended", () => closeDeckVideo());
deckPlayer.addEventListener("webkitendfullscreen", () => closeDeckVideo());
deckPlayer.addEventListener("error", () => {
  if (deckVideoOverlay.hidden) return;
  if (deckPlayer.dataset.playback !== "hls") showVideoFailure(deckPlayer);
});
deckFullscreenButton.addEventListener("click", () => {
  if (currentFullscreenElement()) exitDeckFullscreen();
  else enterDeckFullscreen();
});
for (const name of ["fullscreenchange", "webkitfullscreenchange"]) {
  document.addEventListener(name, () => {
    if (!currentFullscreenElement() && deckPresentation.dataset.nativeFullscreen === "true") {
      delete deckPresentation.dataset.nativeFullscreen;
      deckPresentation.classList.remove("is-presenting");
    } else if (currentFullscreenElement() === deckPresentation) {
      deckPresentation.dataset.nativeFullscreen = "true";
    }
    updateFullscreenButton();
    updateVideoFullscreenButton();
    resizeSlideCanvas();
    if (!currentFullscreenElement() && !deckVideoOverlay.hidden) closeDeckVideo();
  });
}
updateFullscreenButton();

function formatDuration(seconds) {
  const duration = Math.floor(seconds);
  return `${Math.floor(duration / 60)}:${String(duration % 60).padStart(2, "0")}`;
}

for (const item of cases) {
  const interactive = item.type === "interactive";
  const metadata = window.MEDIA_DATA[item.id];
  const card = document.createElement("article");
  card.className = interactive ? "case-card creative-entry" : "case-card";
  card.dataset.caseId = item.id;
  card.dataset.category = item.category;
  const button = document.createElement(interactive ? "a" : "button");
  button.className = "case-open";
  button.title = item.title;
  if (interactive) {
    button.href = item.href || "#aigc";
    button.setAttribute("aria-label", `查看${item.title}的案例效果`);
  } else {
    button.type = "button";
    button.setAttribute("aria-label", `播放${item.title}，时长${formatDuration(metadata.duration)}`);
  }
  const cover = document.createElement("div");
  cover.className = "case-cover";
  const thumbnail = document.createElement("img");
  thumbnail.src = item.poster || `assets/posters/${item.id}.jpg`;
  thumbnail.alt = item.posterAlt || (interactive ? "AIGC 时尚品牌视觉案例" : `${item.title}视频画面`);
  thumbnail.loading = "lazy";
  thumbnail.width = 1280;
  thumbnail.height = 720;
  const playIcon = document.createElement("span");
  playIcon.className = interactive ? "play-icon interactive-icon" : "play-icon";
  playIcon.setAttribute("aria-hidden", "true");
  const duration = document.createElement("span");
  duration.className = "duration";
  duration.textContent = interactive ? (item.id === "ai-video-creation" ? "作品合集" : "交互体验") : formatDuration(metadata.duration);
  cover.append(thumbnail, playIcon, duration);
  const body = document.createElement("div");
  body.className = "case-body";
  const category = document.createElement("p");
  category.className = "case-category";
  category.textContent = interactive ? "创意体验" : categoryLabels[item.category];
  const title = document.createElement("h3");
  title.textContent = caseDisplayTitles[item.id] || item.title;
  const description = document.createElement("p");
  description.className = "case-description";
  description.textContent = item.description;
  const footer = document.createElement("div");
  footer.className = "card-footer";
  const action = document.createElement("span");
  action.textContent = interactive ? "进入体验" : "播放视频";
  const medium = document.createElement("span");
  medium.textContent = item.id === "ai-video-creation" ? "3 条成片 · 10 条素材" : "图像 · 视频 · 配音";
  body.append(category, title, description);
  if (interactive) { footer.append(action, medium); body.append(footer); }
  button.append(cover, body);
  if (!interactive) {
    button.addEventListener("click", () => openVideo(item, button));
    bindVideoPrefetch(button, item.videoPath || `assets/videos/${item.id}.mp4`);
  }
  card.append(button);
  (interactive ? creativeGrid : grid).append(card);
}


for (const item of aiVideoWorks) {
  const card = document.createElement("article");
  card.className = "ai-video-card";
  card.dataset.aiVideoKind = item.kind;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "ai-video-open";
  button.dataset.aiVideoWork = item.id;
  button.setAttribute("aria-label", `全屏播放${item.title}，时长${formatDuration(item.duration)}`);
  const cover = document.createElement("div");
  cover.className = "ai-video-cover";
  const image = document.createElement("img");
  image.src = item.poster;
  image.alt = `${item.title}视频封面`;
  image.width = 360;
  image.height = 640;
  image.loading = "lazy";
  const play = document.createElement("span");
  play.className = "play-icon";
  play.setAttribute("aria-hidden", "true");
  const duration = document.createElement("span");
  duration.className = "duration";
  duration.textContent = formatDuration(item.duration);
  cover.append(image, play, duration);
  const body = document.createElement("div");
  body.className = "ai-video-body";
  const label = document.createElement("span");
  label.className = "ai-video-kind";
  label.textContent = item.label;
  const title = document.createElement("h4");
  title.textContent = item.title;
  body.append(label, title);
  if (item.kind === "film") {
    const description = document.createElement("p");
    description.textContent = item.description;
    body.append(description);
  }
  const specs = document.createElement("div");
  specs.className = "ai-video-specs";
  const size = document.createElement("span");
  size.textContent = "9:16 竖版";
  specs.append(size);
  body.append(specs);
  button.append(cover, body);
  button.addEventListener("click", () => openVideo(item, button));
  bindVideoPrefetch(button, item.videoPath);
  card.append(button);
  document.querySelector(item.kind === "film" ? "#ai-video-films" : "#ai-video-clips").append(card);
}

document.querySelectorAll("[data-ai-video-filter]").forEach(button => {
  button.addEventListener("click", () => {
    const selected = button.dataset.aiVideoFilter;
    let count = 0;
    document.querySelectorAll("#ai-video-clips .ai-video-card").forEach(card => {
      card.hidden = selected !== "all" && card.dataset.aiVideoKind !== selected;
      if (!card.hidden) count++;
    });
    document.querySelectorAll("[data-ai-video-filter]").forEach(filter => {
      filter.setAttribute("aria-pressed", String(filter === button));
    });
    document.querySelector("#ai-video-count").textContent = `${count} 条开头素材`;
  });
});

const caseSearch = document.querySelector("#case-search");
const caseSearchClear = document.querySelector("#case-search-clear");
const caseExpand = document.querySelector("#case-expand");
const casePreviewLimit = 8;
const originalCaseCards = Array.from(grid.children);
const remainingCaseCards = originalCaseCards.slice();
const randomPreviewCards = [];
// 每次打开只抽取一次，展开、收起和返回全部时保持同一组视频。
while (randomPreviewCards.length < casePreviewLimit && remainingCaseCards.length) {
  const index = Math.floor(Math.random() * remainingCaseCards.length);
  randomPreviewCards.push(remainingCaseCards.splice(index, 1)[0]);
}
const allCaseCards = [...randomPreviewCards, ...remainingCaseCards];
let displayedCaseCards = originalCaseCards;
const businessCases = cases.filter(item => item.type !== "interactive");
const normalizeCaseText = value => value.normalize("NFKC").toLowerCase();
const caseSearchText = new Map(businessCases.map(item => [item.id, normalizeCaseText([
  item.title, caseDisplayTitles[item.id] || "", item.description, categoryLabels[item.category]
].join(" "))]));
let selectedCaseFilter = "all";
let allCasesExpanded = false;

function updateCaseCatalog() {
  const terms = normalizeCaseText(caseSearch.value.trim()).split(/\s+/).filter(Boolean);
  const caseCards = selectedCaseFilter === "all" && !terms.length ? allCaseCards : originalCaseCards;
  if (caseCards !== displayedCaseCards) {
    grid.append(...caseCards);
    displayedCaseCards = caseCards;
  }
  const previewOnly = selectedCaseFilter === "all" && !terms.length && !allCasesExpanded;
  let count = 0;
  for (const card of grid.children) {
    const categoryMatches = selectedCaseFilter === "all" || card.dataset.category === selectedCaseFilter;
    const textMatches = terms.every(term => caseSearchText.get(card.dataset.caseId).includes(term));
    const matches = categoryMatches && textMatches;
    if (matches) count++;
    card.hidden = !matches || (previewOnly && count > casePreviewLimit);
  }
  document.querySelectorAll("[data-filter]").forEach(filter => {
    const active = filter.dataset.filter === selectedCaseFilter;
    filter.classList.toggle("active", active);
    filter.setAttribute("aria-pressed", String(active));
  });
  document.querySelector("#case-count").textContent = terms.length ? `找到 ${count} 条视频` :
    selectedCaseFilter === "all" ? (previewOnly ? `展示 ${Math.min(count, casePreviewLimit)} / 全部 ${count} 条视频` : `全部 ${count} 条视频`) :
      `${categoryLabels[selectedCaseFilter]} · ${count} 条视频`;
  document.querySelector("#case-empty").hidden = count > 0;
  caseSearchClear.hidden = !caseSearch.value;
  caseExpand.parentElement.hidden = selectedCaseFilter !== "all" || terms.length > 0 || count <= casePreviewLimit;
  caseExpand.textContent = allCasesExpanded ? "收起视频" : `查看全部 ${count} 条视频`;
  caseExpand.setAttribute("aria-expanded", String(allCasesExpanded));
}

document.querySelectorAll("[data-filter]").forEach(button => {
  button.addEventListener("click", () => {
    selectedCaseFilter = button.dataset.filter;
    allCasesExpanded = false;
    updateCaseCatalog();
  });
});
caseSearch.addEventListener("input", () => {
  allCasesExpanded = false;
  updateCaseCatalog();
});
caseSearchClear.addEventListener("click", () => {
  caseSearch.value = "";
  allCasesExpanded = false;
  updateCaseCatalog();
  caseSearch.focus({ preventScroll: true });
});
document.querySelector("#case-reset").addEventListener("click", () => {
  caseSearch.value = "";
  selectedCaseFilter = "all";
  allCasesExpanded = true;
  updateCaseCatalog();
  document.querySelector('[data-filter="all"]').focus({ preventScroll: true });
});
caseExpand.addEventListener("click", () => {
  allCasesExpanded = !allCasesExpanded;
  updateCaseCatalog();
  // 展开后将焦点移到新显示的首条视频，避免跳过新增内容。
  const target = allCasesExpanded ? grid.children[casePreviewLimit].querySelector(".case-open") : caseExpand;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "center", behavior: "instant" });
});
updateCaseCatalog();

function bindVideoPrefetch(button, path) {
  button.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse") window.ShowcaseStreaming?.prefetch(path);
  });
  button.addEventListener("focusin", () => window.ShowcaseStreaming?.prefetch(path));
}

function openVideo(item, opener) {
  videoOpener = opener;
  document.querySelector("#video-title").textContent = item.title;
  document.querySelector("#video-category").textContent = categoryLabels[item.category];
  document.querySelector("#video-description").textContent = item.description;
  document.querySelector("#video-error").hidden = true;
  player.poster = item.poster || `assets/posters/${item.id}.jpg`;
  const path = item.videoPath || `assets/videos/${item.id}.mp4`;
  const download = document.querySelector("#video-download");
  download.download = `${item.title}.mp4`;
  videoDialog.showModal();
  document.body.classList.add("dialog-open");
  document.querySelectorAll("video,audio").forEach(media => media.pause());
  enterVideoFullscreen();
  loadPlayableVideo(player, path);
}

document.querySelectorAll("[data-aigc-reel]").forEach(button => {
  const key = button.dataset.aigcReel;
  bindVideoPrefetch(button, `assets/aigc/video/reel_${key}.mp4`);
  const title = key === "c" ? "AIGC 竖版成片" : `AIGC 短视频 ${key.toUpperCase()}`;
  button.addEventListener("click", () => openVideo({
    id: `aigc-reel-${key}`, title, category: "aigc", description: "AIGC 内容生产案例 · 9:16 竖版短视频。",
    videoPath: `assets/aigc/video/reel_${key}.mp4`, poster: `assets/aigc/video/poster_${key}.jpg`
  }, button));
});

player.addEventListener("error", () => {
  if (videoDialog.open && player.dataset.playback !== "hls") showVideoFailure(player);
});
document.querySelector("[data-close-video]").addEventListener("click", () => videoDialog.close());
videoDialog.addEventListener("close", () => {
  cancelVideoLoad(player);
  hideVideoLoad(player);
  if (activeVideo === player) activeVideo = null;
  player.pause();
  player.removeAttribute("src");
  player.load();
  document.body.classList.remove("dialog-open");
  const opener = videoOpener;
  exitOwnedFullscreen(videoPresentation).then(() => requestAnimationFrame(() => {
    if (!videoDialog.open) opener?.focus({ preventScroll: true });
  }));
});

const pageCount = document.querySelector("#slide-page-count");
const overview = document.querySelector("#slide-overview");
const overviewToggle = document.querySelector("#slide-overview-toggle");
const overviewClose = document.querySelector("#slide-overview-close");
const thumbnails = document.querySelector("#slide-thumbnails");
slideTitles.forEach((title, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "slide-thumb";
  button.setAttribute("aria-label", `第${index + 1}页：${title}`);
  const thumbnail = document.createElement("img");
  thumbnail.src = slideAssetPath(index + 1);
  thumbnail.alt = "";
  thumbnail.loading = "lazy";
  thumbnail.width = 160;
  thumbnail.height = 90;
  const number = document.createElement("span");
  number.textContent = String(index + 1);
  button.append(thumbnail, number);
  button.addEventListener("click", () => { showSlide(index); closeSlideOverview(); });
  thumbnails.append(button);
});

const nextSlideImage = new Image();
nextSlideImage.decoding = "async";
nextSlideImage.fetchPriority = "low";

function showSlide(index, scrollThumbnail = true) {
  closeDeckVideo(false);
  currentSlide = Math.max(0, Math.min(slideTitles.length - 1, index));
  const image = document.querySelector("#slide-image");
  const previewPath = slideAssetPath(currentSlide + 1);
  const fullPath = slideAssetPath(currentSlide + 1, true);
  image.onerror = () => {
    image.onerror = null;
    image.alt = "页面加载失败，请下载原始 PPT 查看";
  };
  image.onload = () => {
    if (!deckDialog.open || image.getAttribute("src") !== fullPath || currentSlide >= slideTitles.length - 1) return;
    nextSlideImage.src = slideAssetPath(currentSlide + 2, true);
  };
  // 仅打开演示时加载4K无损主图；首页与缩略图继续使用轻量预览。
  image.src = deckDialog.open ? fullPath : previewPath;
  renderSlideMotion(currentSlide + 1, image, fullPath);
  image.alt = `公司介绍第${currentSlide + 1}页：${slideTitles[currentSlide]}`;
  document.querySelector("#slide-title").textContent = slideTitles[currentSlide];
  renderSlideHotspots();
  pageCount.textContent = "第 " + (currentSlide + 1) + " / " + slideTitles.length + " 页";
  document.querySelector("#previous-slide").disabled = currentSlide === 0;
  document.querySelector("#next-slide").disabled = currentSlide === slideTitles.length - 1;
  [...thumbnails.children].forEach((thumbnail, i) => {
    thumbnail.classList.toggle("active", i === currentSlide);
    if (i === currentSlide) thumbnail.setAttribute("aria-current", "page");
    else thumbnail.removeAttribute("aria-current");
  });
  if (scrollThumbnail && !overview.hidden) thumbnails.children[currentSlide].scrollIntoView({ block: "nearest", inline: "nearest" });
  resizeSlideCanvas();
}

document.querySelectorAll("[data-open-deck]").forEach(button => {
  button.addEventListener("click", () => {
    deckOpener = button;
    deckDialog.showModal();
    document.body.classList.add("dialog-open");
    document.querySelectorAll("video,audio").forEach(media => media.pause());
    showSlide(currentSlide, false);
    enterDeckFullscreen();
    requestAnimationFrame(() => {
      resizeSlideCanvas();
      thumbnails.children[currentSlide].scrollIntoView({ block: "nearest", inline: "nearest" });
      slideCanvas.focus({ preventScroll: true });
    });
  });
});
document.querySelectorAll("[data-close-deck]").forEach(button => button.addEventListener("click", () => deckDialog.close()));
deckDialog.addEventListener("close", () => {
  closeDeckVideo(false);
  clearSlideMotion();
  document.body.classList.remove("dialog-open");
  const opener = deckOpener;
  // 全屏退出会再次调整浏览器焦点，待退出完成再恢复入口。
  exitDeckFullscreen().then(() => requestAnimationFrame(() => {
    if (!deckDialog.open) opener?.focus({ preventScroll: true });
  }));
});
deckDialog.addEventListener("cancel", event => {
  if (deckVideoOverlay.hidden) return;
  event.preventDefault();
  closeDeckVideo();
});
document.querySelector("#previous-slide").addEventListener("click", () => showSlide(currentSlide - 1));
document.querySelector("#next-slide").addEventListener("click", () => showSlide(currentSlide + 1));
document.querySelector("#slide-exit-fullscreen").addEventListener("click", () => exitDeckFullscreen());
let slideControlsTimer;
let slideSwipe = null;
let lastHorizontalWheel = 0;
let lastWheelEvent = 0;
let wheelDistance = 0;
function showSlideControls() {
  if (!deckPresentation.classList.contains("is-presenting")) return;
  slideStage.classList.add("controls-visible");
  clearTimeout(slideControlsTimer);
  slideControlsTimer = setTimeout(() => slideStage.classList.remove("controls-visible"), 1800);
}
function hideSlideControls() {
  clearTimeout(slideControlsTimer);
  slideStage.classList.remove("controls-visible");
}
slideStage.addEventListener("pointermove", event => {
  if (event.pointerType === "mouse") showSlideControls();
});
slideStage.addEventListener("pointerleave", hideSlideControls);
slideStage.addEventListener("dragstart", event => {
  if (deckPresentation.classList.contains("is-presenting")) event.preventDefault();
});
slideStage.addEventListener("pointerdown", event => {
  if (!deckPresentation.classList.contains("is-presenting") || !event.isPrimary || event.button !== 0) return;
  if (event.target.closest("button,a,input,select,video")) return;
  if (event.pointerType === "touch") showSlideControls();
  slideSwipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
  slideStage.setPointerCapture(event.pointerId);
  if (event.pointerType === "mouse") event.preventDefault();
});
slideStage.addEventListener("pointerup", event => {
  if (slideSwipe?.id !== event.pointerId) return;
  const dx = event.clientX - slideSwipe.x;
  const dy = event.clientY - slideSwipe.y;
  slideSwipe = null;
  if (slideStage.hasPointerCapture(event.pointerId)) slideStage.releasePointerCapture(event.pointerId);
  if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    showSlide(currentSlide + (dx < 0 ? 1 : -1));
    hideSlideControls();
  } else if (event.pointerType === "touch" && Math.abs(dx) < 12 && Math.abs(dy) < 12) {
    showSlideControls();
  }
});
for (const name of ["pointercancel", "lostpointercapture"]) {
  slideStage.addEventListener(name, event => {
    if (slideSwipe?.id === event.pointerId) slideSwipe = null;
  });
}
slideStage.addEventListener("wheel", event => {
  if (!deckPresentation.classList.contains("is-presenting") || event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
  event.preventDefault();
  const now = Date.now();
  if (now - lastWheelEvent > 180) wheelDistance = 0;
  lastWheelEvent = now;
  if (now - lastHorizontalWheel < 700) return;
  wheelDistance += event.deltaX * (event.deltaMode === 1 ? 16 : 1);
  if (Math.abs(wheelDistance) >= 65) {
    showSlide(currentSlide + (wheelDistance > 0 ? 1 : -1));
    wheelDistance = 0;
    lastHorizontalWheel = now;
    hideSlideControls();
  }
}, { passive: false });

function closeSlideOverview(restoreFocus = true) {
  if (overview.hidden) return;
  overview.hidden = true;
  overviewToggle.setAttribute("aria-expanded", "false");
  if (restoreFocus) overviewToggle.focus({ preventScroll: true });
}
overviewToggle.addEventListener("click", () => {
  if (!overview.hidden) { closeSlideOverview(); return; }
  overview.hidden = false;
  overviewToggle.setAttribute("aria-expanded", "true");
  const current = thumbnails.children[currentSlide];
  current.focus({ preventScroll: true });
  thumbnails.scrollTop = Math.max(0, current.offsetTop - thumbnails.offsetTop - thumbnails.clientHeight / 2);
});
overviewClose.addEventListener("click", () => closeSlideOverview());
overview.addEventListener("keydown", event => {
  if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeSlideOverview(); return; }
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
  const buttons = [...thumbnails.children];
  const index = buttons.indexOf(document.activeElement);
  if (index < 0) return;
  const firstTop = buttons[0].offsetTop;
  const columns = Math.max(1, buttons.filter(b => b.offsetTop === firstTop).length);
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[event.key];
  event.preventDefault(); event.stopPropagation();
  buttons[Math.max(0, Math.min(buttons.length - 1, index + step))].focus();
});
document.addEventListener("pointerdown", event => {
  if (!overview.hidden && !overview.contains(event.target) && !overviewToggle.contains(event.target)) closeSlideOverview(false);
});

deckDialog.addEventListener("keydown", event => {
  if (event.key === "Escape" && !overview.hidden) {
    event.preventDefault(); closeSlideOverview(); return;
  }
  if (event.key === "Escape" && !currentFullscreenElement() && deckPresentation.classList.contains("is-presenting") && deckVideoOverlay.hidden) {
    event.preventDefault();
    exitDeckFullscreen();
    return;
  }
  if (!deckVideoOverlay.hidden || event.defaultPrevented || event.target.closest("select,input,textarea,video,audio,[contenteditable='true']")) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showSlide(currentSlide + (event.key === "ArrowRight" ? 1 : -1));
  }
});
for (const dialog of [videoDialog, deckDialog]) {
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}
showSlide(0, false);

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const precisePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const tiltTargets = [...document.querySelectorAll("[data-tilt], .case-card")];

function resetTilt(target) {
  target.style.removeProperty("--tilt-x");
  target.style.removeProperty("--tilt-y");
  target.style.removeProperty("--light-x");
  target.style.removeProperty("--light-y");
}

// 鼠标坐标按动画帧更新；触屏、弹窗和减少动态模式均停用倾斜。
for (const target of tiltTargets) {
  let frame = 0;
  let bounds;
  let pointerPosition;
  const reset = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    bounds = undefined;
    resetTilt(target);
  };
  target.addEventListener("pointerenter", () => {
    if (precisePointer.matches && !reducedMotion.matches) bounds = target.getBoundingClientRect();
  });
  target.addEventListener("pointermove", event => {
    if (!precisePointer.matches || reducedMotion.matches || document.querySelector("dialog[open]")) return;
    pointerPosition = { x: event.clientX, y: event.clientY };
    bounds ??= target.getBoundingClientRect();
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const x = Math.max(0, Math.min(1, (pointerPosition.x - bounds.left) / bounds.width));
      const y = Math.max(0, Math.min(1, (pointerPosition.y - bounds.top) / bounds.height));
      target.style.setProperty("--tilt-x", `${((0.5 - y) * 4).toFixed(2)}deg`);
      target.style.setProperty("--tilt-y", `${((x - 0.5) * 4).toFixed(2)}deg`);
      target.style.setProperty("--light-x", `${(x * 100).toFixed(1)}%`);
      target.style.setProperty("--light-y", `${(y * 100).toFixed(1)}%`);
    });
  });
  target.addEventListener("pointerleave", reset);
  target.addEventListener("pointercancel", reset);
  target.addEventListener("click", reset);
  reducedMotion.addEventListener("change", reset);
  precisePointer.addEventListener("change", reset);
}

if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-revealed");
      revealObserver.unobserve(entry.target);
    }
  }, { threshold: 0.08, rootMargin: "0px 0px 48px 0px" });
  document.querySelectorAll(".case-card, .section-heading, .company-copy, .company-preview").forEach(target => {
    target.classList.add("reveal-pending");
    revealObserver.observe(target);
  });
}

const PptFileDownload = {"name":"良策AI公司介绍V12.pptx","totalBytes":181453042,"parts":[{"path":"assets/documents/company-introduction-v12-0524f2eeda85-01.part","bytes":23068672,"sha256":"ca58306d321df2ace8b852d9dcc1e6f541f64467b08bb584fc30ef833e74508c"},{"path":"assets/documents/company-introduction-v12-0524f2eeda85-02.part","bytes":23068672,"sha256":"cba795bce527cc1cb97268507041d52cb4b11324263a2bac522e10a2603c3ec0"},{"path":"assets/documents/company-introduction-v12-0524f2eeda85-03.part","bytes":23068672,"sha256":"a38aeb14e4e7207c53475b7e7c960390ba75b362458edafb75a472fa310fc6ee"},{"path":"assets/documents/company-introduction-v12-0524f2eeda85-04.part","bytes":23068672,"sha256":"17d3eca2a477545a09702931011919d593fc553a150a356b6945c07a4398a42d"},{"path":"assets/documents/company-introduction-v12-0524f2eeda85-05.part","bytes":23068672,"sha256":"5525638215e3e9dea92db56d12901d237afd1933d36390e7f74c0dcbaa6bcba6"},{"path":"assets/documents/company-introduction-v12-0524f2eeda85-06.part","bytes":23068672,"sha256":"ecf96ba7dd4ccab0da53c0c9a5d4ad9ee88883c1431a837e844f04b08d1f8d61"},{"path":"assets/documents/company-introduction-v12-0524f2eeda85-07.part","bytes":23068672,"sha256":"35d6499f6523b5e44273b2b81e6c54721076cbd4e94f4328f93fb3d0e30e79b6"},{"path":"assets/documents/company-introduction-v12-0524f2eeda85-08.part","bytes":19972338,"sha256":"ac9d2b8515c2b686a025e6f9b2509971b61b1638083b8e7547c088911d4d58b5"}]};

// 页面预先提供常量 PptFileDownload：{ name, totalBytes, parts: [{ path, bytes, sha256 }] }。
(function () {
  "use strict";
  const file = PptFileDownload;
  const buttons = [...document.querySelectorAll("[data-download-ppt]")];
  const panels = [...document.querySelectorAll("[data-ppt-feedback]")].map(root => ({
    root, message: root.querySelector("[data-ppt-message]"),
    progress: root.querySelector("[data-ppt-progress]"),
    cancel: root.querySelector("[data-ppt-cancel]"), save: root.querySelector("[data-ppt-save]")
  }));
  let active = null;
  let cachedURL = "";
  function busy(value) {
    buttons.forEach(button => {
      button.disabled = value;
      button.setAttribute("aria-disabled", String(value));
    });
  }
  function show(state, message, url) {
    panels.forEach(panel => {
      panel.root.hidden = false;
      panel.root.setAttribute("aria-busy", String(state === "loading"));
      panel.message.textContent = message;
      panel.progress.hidden = panel.cancel.hidden = state !== "loading";
      panel.save.hidden = state !== "ready";
      if (state === "ready") {
        panel.save.href = url;
        panel.save.download = file.name;
      } else panel.save.removeAttribute("href");
    });
  }
  function progress(bytes) {
    panels.forEach(panel => {
      panel.progress.value = Math.min(100, bytes / file.totalBytes * 100);
      panel.progress.setAttribute("aria-label", "公司介绍PPT下载进度");
    });
  }
  function ready(url) {
    show("ready", "PPT已准备好，可点击保存。", url);
    // 保留真实保存链接，自动触发受浏览器限制时仍可手动保存。
    const dialog = document.querySelector("dialog[open]");
    const panel = panels.find(item => !dialog || dialog.contains(item.save)) || panels[0];
    try { panel.save.click(); } catch (_) {}
  }
  function request(part, completed, task) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      task.xhr = xhr;
      xhr.open("GET", part.path, true);
      xhr.responseType = "arraybuffer";
      xhr.timeout = 300000;
      xhr.onprogress = event => progress(completed + Math.min(event.loaded, part.bytes));
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300 && xhr.response?.byteLength === part.bytes)
          resolve(xhr.response);
        else reject(new Error("Download failed"));
      };
      xhr.onerror = xhr.ontimeout = xhr.onabort = () => reject(new Error("Download interrupted"));
      xhr.onloadend = () => { if (task.xhr === xhr) task.xhr = null; };
      xhr.send();
    });
  }
  async function prepare() {
    if (active) return;
    if (location.protocol === "file:") {
      ready(new URL(file.parts[0].path, document.baseURI).href);
      return;
    }
    if (cachedURL) { ready(cachedURL); return; }
    const task = { xhr: null, cancelled: false, buffers: [] };
    active = task;
    busy(true);
    show("loading", "正在准备PPT，请稍候。");
    progress(0);
    try {
      if (!file.parts.length || file.parts.reduce((sum, part) => sum + part.bytes, 0) !== file.totalBytes)
        throw new Error("Invalid download configuration");
      let completed = 0;
      for (const part of file.parts) {
        if (task.cancelled) throw new Error("Cancelled");
        const buffer = await request(part, completed, task);
        if (task.cancelled) throw new Error("Cancelled");
        const hash = await sha256Hex(buffer);
        if (task.cancelled) throw new Error("Cancelled");
        if (hash !== part.sha256.toLowerCase()) throw new Error("Download verification failed");
        task.buffers.push(buffer);
        completed += buffer.byteLength;
        progress(completed);
      }
      const blob = new Blob(task.buffers, { type: "application/vnd.openxmlformats-officedocument.presentationml.presentation" });
      if (blob.size !== file.totalBytes) throw new Error("Incomplete download");
      cachedURL = URL.createObjectURL(blob);
      ready(cachedURL);
    } catch (_) {
      if (task.xhr) task.xhr.abort();
      show("idle", task.cancelled ? "已取消，可重新下载。" : "下载未完成，请重试。");
    } finally {
      task.buffers.length = 0;
      task.xhr = null;
      active = null;
      busy(false);
    }
  }
  buttons.forEach(button => button.addEventListener("click", event => {
    event.preventDefault();
    prepare();
  }));
  panels.forEach(panel => panel.cancel.addEventListener("click", () => {
    if (!active) return;
    active.cancelled = true;
    if (active.xhr) active.xhr.abort();
  }));
  window.addEventListener("pagehide", event => {
    if (!event.persisted && cachedURL) URL.revokeObjectURL(cachedURL);
  });
}());


(function () {
  "use strict";
  const root = document.querySelector("#aigc");
  if (!root) return;
  const tabs = [...root.querySelectorAll("[data-aigc-tab]")];
  function selectTab(key, focus) {
    root.querySelectorAll("video,audio").forEach(media => media.pause());
    tabs.forEach(tab => {
      const selected = tab.dataset.aigcTab === key;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      root.querySelector(`#aigc-panel-${tab.dataset.aigcTab}`).hidden = !selected;
      if (selected && focus) tab.focus();
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab.dataset.aigcTab, false));
    tab.addEventListener("keydown", event => {
      const destinations = { ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1 };
      if (!(event.key in destinations)) return;
      event.preventDefault();
      selectTab(tabs[destinations[event.key]].dataset.aigcTab, true);
    });
  });
  const compare = root.querySelector("#aigc-compare");
  const handle = root.querySelector("#aigc-compare-handle");
  let compareValue = 50;
  let compareDrag = null;
  function updateCompare(value) {
    compareValue = Math.max(0, Math.min(100, Number(value)));
    const percent = Math.round(compareValue);
    compare.style.setProperty("--aigc-reveal", `${compareValue}%`);
    handle.setAttribute("aria-valuenow", String(percent));
    handle.setAttribute("aria-valuetext", `原图${percent}%，AI效果${100 - percent}%`);
  }
  handle.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || compareDrag) return;
    event.preventDefault();
    handle.focus({ preventScroll: true });
    // 从按下位置计算位移，抓住手柄边缘或在端点重新拖动时不会跳变。
    compareDrag = { pointerId: event.pointerId, x: event.clientX, value: compareValue };
    handle.setPointerCapture(event.pointerId);
    compare.classList.add("is-dragging");
  });
  handle.addEventListener("pointermove", event => {
    if (event.pointerId !== compareDrag?.pointerId) return;
    const width = compare.getBoundingClientRect().width;
    if (width > 0) updateCompare(compareDrag.value + (event.clientX - compareDrag.x) / width * 100);
  });
  function finishCompareDrag(event) {
    if (event.pointerId !== compareDrag?.pointerId) return;
    compareDrag = null;
    compare.classList.remove("is-dragging");
    if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId);
  }
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) handle.addEventListener(name, finishCompareDrag);
  handle.addEventListener("keydown", event => {
    const values = { ArrowLeft: compareValue - 1, ArrowDown: compareValue - 1,
      ArrowRight: compareValue + 1, ArrowUp: compareValue + 1,
      PageDown: compareValue - 10, PageUp: compareValue + 10, Home: 0, End: 100 };
    if (!(event.key in values)) return;
    event.preventDefault();
    updateCompare(values[event.key]);
  });
  root.querySelectorAll("[data-aigc-preset]").forEach(button => {
    button.addEventListener("click", () => updateCompare(button.dataset.aigcPreset));
  });
  const products = {
    original: { title: "原始商品图", description: "白底商品图，保留产品本身的真实信息。" },
    scene: { title: "AI场景化", description: "围绕商品扩展模特、空间与氛围场景。" },
    campaign: { title: "活动版本", description: "面向季节、活动与新品发布的商品视觉。" },
    formats: { title: "多尺寸输出", description: "展示16:9、1:1与9:16等营销素材尺寸。" }
  };
  const productButtons = [...root.querySelectorAll("[data-aigc-product]")];
  function selectProduct(key) {
    const product = products[key];
    if (!product) return;
    productButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.aigcProduct === key)));
    const image = root.querySelector("#aigc-product-image");
    image.src = `assets/aigc/product_${key}.webp`;
    image.alt = `${product.title}示例`;
    root.querySelector("#aigc-product-title").textContent = product.title;
    root.querySelector("#aigc-product-description").textContent = product.description;
  }
  productButtons.forEach(button => button.addEventListener("click", () => selectProduct(button.dataset.aigcProduct)));
  const audio = root.querySelector("#aigc-audio");
  const languages = { cn: "中文 · 简体", ko: "韩语 · 한국어", en: "英语 · English",
    ja: "日语 · 日本語", es: "西班牙语 · Español" };
  const languageButtons = [...root.querySelectorAll("[data-aigc-language]")];
  function selectLanguage(key) {
    if (!languages[key]) return;
    const resume = !audio.paused && !audio.ended;
    audio.pause();
    audio.src = `assets/aigc/voice/track-${key}.mp3`;
    audio.load();
    languageButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.aigcLanguage === key)));
    root.querySelector("#aigc-language-title").textContent = languages[key];
    if (resume) audio.play().catch(() => {});
  }
  languageButtons.forEach(button => button.addEventListener("click", () => selectLanguage(button.dataset.aigcLanguage)));
  // play不冒泡，使用捕获监听让案例视频与AIGC媒体互斥播放。
  document.addEventListener("play", event => {
    if (!event.target.matches("video,audio")) return;
    if (event.target.paused) return;
    if (event.target.matches("video") && !videoIsOpen(event.target)) {
      event.target.pause();
      return;
    }
    activeVideo = event.target.matches("video") ? event.target : null;
    document.querySelectorAll("video,audio").forEach(media => {
      if (media !== event.target) media.pause();
    });
  }, true);
  selectTab("compare", false);
  updateCompare(50);
  selectProduct("original");
  selectLanguage("cn");
}());
