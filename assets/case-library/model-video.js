(() => {
  "use strict";
  const path = "assets/videos/design-model-file.mp4";
  const base = new URL("../../", document.baseURI);
  const dialog = document.createElement("dialog");
  dialog.className = "model-video-dialog";
  dialog.setAttribute("aria-label", "生成模型文件视频");
  dialog.innerHTML = `
    <div class="model-video-stage">
      <button class="model-video-close" type="button" aria-label="关闭视频">×</button>
      <video controls playsinline preload="metadata"></video>
      <div class="model-video-status" role="status">
        <span>正在加载生成模型文件视频…</span>
        <progress max="100" value="0"></progress>
        <button type="button" hidden>重新加载</button>
      </div>
    </div>`;
  const style = document.createElement("style");
  style.textContent = `
    .model-video-dialog { position:fixed; inset:0; width:100%; height:100%; max-width:none; max-height:none; margin:0; padding:0; border:0; background:#080b10; color:#fff; }
    .model-video-dialog::backdrop { background:#080b10; }
    .model-video-stage { width:100%; height:100%; display:grid; place-items:center; position:relative; }
    .model-video-stage video { width:100%; height:100%; max-height:none; object-fit:contain; }
    .model-video-close { position:absolute; z-index:2; top:18px; right:18px; width:44px; height:44px; display:grid; place-items:center; border:1px solid #ffffff55; border-radius:50%; background:#17212cdd; color:white; font:28px/1 Arial,sans-serif; cursor:pointer; }
    .model-video-close:hover { background:#344454; }
    .model-video-status { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; background:#080b10; font:15px/1.5 sans-serif; }
    .model-video-status[hidden], .model-video-status [hidden] { display:none; }
    .model-video-status progress { width:min(260px,75vw); accent-color:#80d8ef; }
    .model-video-status button { border:1px solid #ffffff55; border-radius:8px; background:#17212c; color:white; padding:8px 16px; cursor:pointer; }
  `;
  document.head.append(style);
  document.body.append(dialog);
  const video = dialog.querySelector("video");
  const status = dialog.querySelector(".model-video-status");
  const message = status.querySelector("span");
  const progress = status.querySelector("progress");
  const retry = status.querySelector("button");
  let controller, objectUrl, opener, isPoster;
  const closeButton = dialog.querySelector(".model-video-close");
  async function load() {
    controller?.abort();
    const request = new AbortController();
    controller = request;
    status.hidden = false;
    retry.hidden = true;
    progress.hidden = false;
    progress.value = 0;
    message.textContent = "正在加载视频…";
    try {
      if (isPoster) {
        video.src = new URL("assets/videos/design-poster-psd.mp4", base).href;
        status.hidden = true;
        video.play().catch(() => {});
        return;
      }
      const file = window.VIDEO_FILES?.[path];
      if (!file) throw new Error("视频清单不可用");
      let received = 0;
      const parts = await Promise.all(file.parts.map(async part => {
        const response = await fetch(new URL(part.path, base), {signal:request.signal});
        if (!response.ok) throw new Error("视频加载失败");
        const buffer = await response.arrayBuffer();
        if (buffer.byteLength !== part.bytes) throw new Error("视频片段不完整");
        received += buffer.byteLength;
        if (controller === request) progress.value = received / file.bytes * 100;
        return buffer;
      }));
      if (request.signal.aborted || !dialog.open) return;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = URL.createObjectURL(new Blob(parts, {type:"video/mp4"}));
      video.src = objectUrl;
      status.hidden = true;
      video.play().catch(() => {});
    } catch (error) {
      if (request.signal.aborted || controller !== request) return;
      message.textContent = "视频加载失败，请重试。";
      progress.hidden = true;
      retry.hidden = false;
    }
  }
  function open(button) {
    if (dialog.open) return;
    opener = button;
    isPoster = button.id === "making-video";
    dialog.setAttribute("aria-label", isPoster ? "海报设计与 PSD 导出" : "生成模型文件视频");
    document.querySelectorAll("video,audio").forEach(media => media.pause());
    dialog.showModal();
    closeButton.focus();
    load();
  }
  closeButton.addEventListener("click", () => dialog.close());
  retry.addEventListener("click", load);
  video.addEventListener("error", () => {
    if (!dialog.open || !video.getAttribute("src")) return;
    status.hidden = false;
    message.textContent = "视频无法播放，请重试。";
    progress.hidden = true;
    retry.hidden = false;
  });
  dialog.addEventListener("close", () => {
    controller?.abort();
    video.pause();
    video.removeAttribute("src");
    video.load();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
    opener?.focus({preventScroll:true});
  });
  const modelButton = document.getElementById("model-demo");
  modelButton.addEventListener("click", () => open(modelButton));
  const button = document.getElementById("christmas-layers")?.shadowRoot?.getElementById("making-video");
  if (button) {
    button.disabled = false;
    button.removeAttribute("aria-description");
    button.title = "播放海报设计与 PSD 导出视频";
    button.addEventListener("click", () => open(button));
  }
})();
