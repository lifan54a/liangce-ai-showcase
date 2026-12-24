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
      <video playsinline preload="metadata"></video>
      <button class="model-video-toggle" type="button" aria-label="播放视频" hidden></button>
      <div class="model-video-controls" hidden>
        <label class="model-video-track">
          <input type="range" min="0" max="1000" value="0" aria-label="播放进度" disabled>
        </label>
        <div class="model-video-toolbar">
          <span class="model-video-time">0:00 / 0:00</span>
          <button type="button" class="model-video-mute" aria-label="静音"></button>
        </div>
      </div>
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
    .model-video-stage video { width:100%; height:100%; min-width:0; min-height:0; max-height:none; object-fit:contain; }
    .model-video-stage [hidden] { display:none !important; }
    .model-video-close { position:absolute; z-index:2; top:18px; right:18px; width:44px; height:44px; display:grid; place-items:center; border:1px solid #ffffff55; border-radius:50%; background:#17212cdd; color:white; font:28px/1 Arial,sans-serif; cursor:pointer; }
    .model-video-close:hover { background:#344454; }
    .model-video-status { position:absolute; z-index:1; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; background:#080b10; font:15px/1.5 sans-serif; }
    .model-video-status progress { width:min(260px,75vw); accent-color:#80d8ef; }
    .model-video-status button { border:1px solid #ffffff55; border-radius:8px; background:#17212c; color:white; padding:8px 16px; cursor:pointer; }
    .model-video-toggle,.model-video-mute { display:grid; place-items:center; padding:0; color:#fff; cursor:pointer; }
    .model-video-toggle { position:absolute; inset:50% auto auto 50%; transform:translate(-50%,-50%); width:62px; height:62px; border-radius:50%; border:1px solid #ffffff85; background:#14283cbb; opacity:0; pointer-events:none; transition:opacity .22s; }
    .model-video-toggle:hover,.model-video-toggle:focus-visible,.model-video-stage:hover .model-video-toggle,.model-video-stage.is-paused .model-video-toggle { opacity:1; pointer-events:auto; }
    .model-video-controls { position:absolute; inset:auto 0 0; padding:14px clamp(14px,3vw,32px) max(10px,env(safe-area-inset-bottom)); background:linear-gradient(transparent,#080b10e8 75%); }
    .model-video-track { display:flex; align-items:center; min-height:32px; }
    .model-video-track input { width:100%; margin:0; height:5px; appearance:none; border-radius:999px; background:linear-gradient(90deg,#82ddff var(--progress,0%),#ffffff55 var(--progress,0%)); cursor:pointer; }
    .model-video-track input:disabled { opacity:.65; cursor:default; }
    .model-video-track input::-webkit-slider-thumb { appearance:none; width:14px; height:14px; border-radius:50%; background:#a6eaff; }
    .model-video-track input::-moz-range-thumb { width:14px; height:14px; border:0; border-radius:50%; background:#a6eaff; }
    .model-video-toolbar { display:flex; align-items:center; justify-content:space-between; font-size:13px; font-variant-numeric:tabular-nums; }
    .model-video-mute { width:38px; height:34px; border:0; border-radius:6px; background:none; }
    .model-video-toggle svg { width:30px; height:30px; }
    .model-video-mute svg { width:21px; height:21px; }
    .model-video-stage :focus-visible { outline:2px solid #a7e7ff; outline-offset:4px; }
    @media(prefers-reduced-motion:reduce) { .model-video-toggle { transition:none; } }
  `;
  document.head.append(style);
  document.body.append(dialog);
  const video = dialog.querySelector("video");
  const stage = dialog.querySelector(".model-video-stage");
  const toggle = dialog.querySelector(".model-video-toggle");
  const controls = dialog.querySelector(".model-video-controls");
  const seek = controls.querySelector("input");
  const time = controls.querySelector(".model-video-time");
  const mute = controls.querySelector(".model-video-mute");
  const status = dialog.querySelector(".model-video-status");
  const message = status.querySelector("span");
  const progress = status.querySelector("progress");
  const retry = status.querySelector("button");
  let controller, objectUrl, opener, isPoster;
  const closeButton = dialog.querySelector(".model-video-close");
  const icons = {
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
    pause: '<path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    volume: '<path d="M3 9h4l5-4v14l-5-4H3zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    muted: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6" fill="none" stroke="currentColor" stroke-width="1.8"/>'
  };
  function setIcon(button, icon, label) {
    if (button.getAttribute("aria-label") === label && button.firstChild) return;
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[icon]}</svg>`;
    button.setAttribute("aria-label", label);
  }
  function formatTime(value) {
    const seconds = Number.isFinite(value) ? Math.floor(value) : 0;
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  }
  function updateControls() {
    const canSeek = Number.isFinite(video.duration) && video.duration > 0;
    const fraction = canSeek ? Math.min(1, video.currentTime / video.duration) : 0;
    seek.disabled = !canSeek;
    seek.value = String(Math.round(fraction * 1000));
    seek.style.setProperty("--progress", `${fraction * 100}%`);
    time.textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;
    seek.setAttribute("aria-valuetext", time.textContent);
    const silent = video.muted || video.volume === 0;
    setIcon(mute, silent ? "muted" : "volume", silent ? "开启声音" : "静音");
    setIcon(toggle, video.paused ? "play" : "pause", video.paused ? "播放视频" : "暂停视频");
    stage.classList.toggle("is-paused", video.paused);
  }
  function setPlayingUI(ready) {
    controls.hidden = toggle.hidden = !ready;
    status.hidden = ready;
    updateControls();
  }
  function togglePlayback() {
    if (controls.hidden) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }
  function startVideo(src) {
    video.src = src;
    setPlayingUI(true);
    video.play().catch(() => {});
  }
  async function load() {
    controller?.abort();
    const request = new AbortController();
    controller = request;
    setPlayingUI(false);
    retry.hidden = true;
    progress.hidden = false;
    progress.value = 0;
    message.textContent = "正在加载视频…";
    try {
      if (isPoster) {
        startVideo(new URL("assets/videos/design-poster-psd.mp4", base).href);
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
      startVideo(objectUrl);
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
  toggle.addEventListener("click", togglePlayback);
  video.addEventListener("click", togglePlayback);
  mute.addEventListener("click", () => {
    if (video.volume === 0) video.volume = 1;
    else video.muted = !video.muted;
  });
  seek.addEventListener("input", () => {
    if (!seek.disabled) video.currentTime = Number(seek.value) / 1000 * video.duration;
  });
  for (const event of ["loadedmetadata", "durationchange", "timeupdate", "seeking", "seeked", "play", "pause", "ended", "volumechange", "emptied"]) {
    video.addEventListener(event, updateControls);
  }
  video.addEventListener("error", () => {
    if (!dialog.open || !video.getAttribute("src")) return;
    setPlayingUI(false);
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
