(() => {
  "use strict";
  const path = "assets/videos/design-model-file.mp4";
  const base = new URL("../../", document.baseURI);
  const dialog = document.createElement("dialog");
  dialog.className = "model-video-dialog";
  dialog.setAttribute("aria-labelledby", "case-video-title");
  dialog.innerHTML = `
    <div class="model-video-frame">
      <header class="model-video-header">
        <h2 id="case-video-title"></h2>
        <button class="model-video-close" type="button" aria-label="关闭视频"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      </header>
    <div class="model-video-stage">
      <video playsinline preload="metadata"></video>
      <button class="model-video-toggle" type="button" aria-label="播放视频" hidden></button>
      <div class="model-video-status" role="status">
        <span>正在加载视频…</span>
        <progress max="100" value="0"></progress>
        <button type="button" hidden>重新加载</button>
      </div>
    </div>
      <div class="model-video-controls" hidden>
        <label class="model-video-track">
          <input type="range" min="0" max="1000" value="0" aria-label="播放进度" disabled>
        </label>
        <div class="model-video-toolbar">
          <span class="model-video-time">0:00 / 0:00</span>
          <div class="model-video-actions">
            <button type="button" class="model-video-mute" aria-label="静音"></button>
            <button type="button" class="model-video-fullscreen" aria-label="进入全屏" title="进入全屏" aria-pressed="false" hidden>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="fullscreen-expand" d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/><path class="fullscreen-collapse" d="M9 4v5H4m11-5v5h5M4 15h5v5m11-5h-5v5"/></svg>
            </button>
          </div>
        </div>
      </div>
    </div>`;
  const style = document.createElement("style");
  style.textContent = `
    .model-video-dialog { --video-aspect:1.777778; position:fixed; inset:0; width:min(100% - 24px,1000px,calc((100dvh - 164px) * var(--video-aspect) + 2px)); max-width:none; max-height:calc(100dvh - 24px); margin:auto; padding:0; overflow:hidden; border:1px solid #8edbff55; border-radius:16px; background:#0e1d2e; color:#fff; box-shadow:0 24px 80px #0009; }
    .model-video-dialog::backdrop { background:#040b15b8; backdrop-filter:blur(5px); }
    .model-video-frame { display:flex; flex-direction:column; position:relative; max-height:calc(100dvh - 26px); }
    .model-video-frame:fullscreen { width:100vw; height:100dvh; max-height:none; background:#000; }
    .model-video-header { display:flex; flex:none; align-items:center; justify-content:space-between; gap:12px; min-height:56px; padding:8px 14px 8px 18px; background:#0e1d2e; border-bottom:1px solid #8edbff29; }
    .model-video-header h2 { min-width:0; margin:0; color:#edf5ff; font-size:clamp(14px,2vw,18px); line-height:1.4; letter-spacing:normal; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .model-video-stage { width:100%; aspect-ratio:var(--video-aspect); display:grid; place-items:center; position:relative; flex:1 1 auto; min-height:0; background:#080b10; }
    .model-video-frame:fullscreen .model-video-stage { flex:1; aspect-ratio:auto; }
    .model-video-frame:fullscreen .model-video-header { position:absolute; z-index:3; top:0; right:0; border:0; background:transparent; }
    .model-video-frame:fullscreen .model-video-header h2 { display:none; }
    .model-video-stage video { position:absolute; inset:0; width:100%; height:100%; min-width:0; min-height:0; max-height:none; object-fit:contain; }
    .model-video-dialog [hidden] { display:none; }
    .model-video-dialog button { position:static; inset:auto; font:inherit; }
    .model-video-dialog .model-video-close { width:38px; height:38px; display:grid; flex:none; place-items:center; padding:0; border:1px solid #ffffff32; border-radius:50%; background:#ffffff0b; color:white; font:24px/1 Arial,sans-serif; cursor:pointer; }
    .model-video-close:hover { background:#344454; }
    .model-video-close svg { width:20px; height:20px; }
    .model-video-status { position:absolute; z-index:1; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; background:#080b10; font:15px/1.5 sans-serif; }
    .model-video-status progress { width:min(260px,75vw); accent-color:#80d8ef; }
    .model-video-status button { border:1px solid #ffffff55; border-radius:8px; background:#17212c; color:white; padding:8px 16px; cursor:pointer; }
    .model-video-toggle,.model-video-actions button { display:grid; place-items:center; padding:0; color:#fff; cursor:pointer; }
    .model-video-dialog .model-video-toggle { position:absolute; inset:50% auto auto 50%; transform:translate(-50%,-50%); width:62px; height:62px; border-radius:50%; border:1px solid #ffffff85; background:#14283cbb; opacity:0; pointer-events:none; transition:opacity .22s; }
    .model-video-toggle:hover,.model-video-toggle:focus-visible,.model-video-stage:hover .model-video-toggle,.model-video-stage.is-paused .model-video-toggle { opacity:1; pointer-events:auto; }
    .model-video-controls { flex:none; z-index:2; padding:6px 16px 0; background:#0e1d2e; border-top:1px solid #8edbff29; }
    .model-video-frame:fullscreen .model-video-controls { position:absolute; inset:auto 0 0; border:0; padding:14px 24px max(10px,env(safe-area-inset-bottom)); background:linear-gradient(transparent,#080b10e8 75%); }
    .model-video-track { display:flex; align-items:center; min-height:20px; }
    .model-video-track input { width:100%; margin:0; height:5px; appearance:none; border-radius:999px; background:linear-gradient(90deg,#82ddff var(--progress,0%),#ffffff55 var(--progress,0%)); cursor:pointer; }
    .model-video-track input:disabled { opacity:.65; cursor:default; }
    .model-video-track input::-webkit-slider-thumb { appearance:none; width:14px; height:14px; border-radius:50%; background:#a6eaff; }
    .model-video-track input::-moz-range-thumb { width:14px; height:14px; border:0; border-radius:50%; background:#a6eaff; }
    .model-video-toolbar { display:flex; align-items:center; justify-content:space-between; font-size:13px; font-variant-numeric:tabular-nums; }
    .model-video-actions { display:flex; gap:6px; }
    .model-video-actions button { width:44px; height:44px; border:0; border-radius:6px; background:none; }
    .model-video-fullscreen[aria-pressed=true] .fullscreen-expand,.model-video-fullscreen[aria-pressed=false] .fullscreen-collapse { display:none; }
    .model-video-toggle svg { width:30px; height:30px; }
    .model-video-actions svg { width:22px; height:22px; }
    .model-video-frame :focus-visible { outline:2px solid #a7e7ff; outline-offset:2px; }
    @media(prefers-reduced-motion:reduce) { .model-video-toggle { transition:none; } }
  `;
  document.head.append(style);
  document.body.append(dialog);
  const video = dialog.querySelector("video");
  const frame = dialog.querySelector(".model-video-frame");
  const title = dialog.querySelector("#case-video-title");
  const fullscreen = dialog.querySelector(".model-video-fullscreen");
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
  let controller, objectUrl, opener, isPoster, previousUrl;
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
  function activeFullscreen() {
    return document.fullscreenElement || document.webkitFullscreenElement;
  }
  function updateFullscreen() {
    const active = activeFullscreen() === frame;
    const label = active ? "退出全屏" : "进入全屏";
    fullscreen.hidden = !(
      (document.fullscreenEnabled && frame.requestFullscreen) ||
      (document.webkitFullscreenEnabled && frame.webkitRequestFullscreen) ||
      (video.webkitSupportsFullscreen && video.webkitEnterFullscreen)
    );
    fullscreen.title = label;
    fullscreen.setAttribute("aria-label", label);
    fullscreen.setAttribute("aria-pressed", String(active));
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
    const url = new URL(location.href);
    url.searchParams.delete("video");
    url.hash = isPoster ? "christmas-case" : "gearbox-case";
    previousUrl = url.href;
    url.searchParams.set("video", isPoster ? "design-poster-psd" : "design-model-file");
    history.replaceState(history.state, "", url);
    title.textContent = isPoster ? "海报设计与 PSD 导出" : "生成模型文件";
    dialog.style.removeProperty("--video-aspect");
    updateFullscreen();
    document.querySelectorAll("video,audio").forEach(media => media.pause());
    dialog.showModal();
    closeButton.focus();
    load();
  }
  closeButton.addEventListener("click", () => dialog.close());
  fullscreen.addEventListener("click", async () => {
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    const enter = document.fullscreenEnabled ? frame.requestFullscreen :
      document.webkitFullscreenEnabled ? frame.webkitRequestFullscreen : null;
    try {
      if (activeFullscreen() === frame) await exit?.call(document);
      else if (enter) await enter.call(frame);
      else if (video.webkitSupportsFullscreen) video.webkitEnterFullscreen();
    } catch (_) {}
  });
  for (const event of ["fullscreenchange", "webkitfullscreenchange"]) {
    document.addEventListener(event, updateFullscreen);
  }
  function fitVideoWindow() {
    if (!dialog.open || !video.videoWidth || !video.videoHeight) return;
    dialog.style.setProperty("--video-aspect", video.videoWidth / video.videoHeight);
  }
  video.addEventListener("loadedmetadata", fitVideoWindow);
  video.addEventListener("resize", fitVideoWindow);
  video.addEventListener("loadedmetadata", updateFullscreen);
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
    history.replaceState(history.state, "", previousUrl);
    if (activeFullscreen() === frame) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      Promise.resolve(exit?.call(document)).catch(() => {});
    }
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
  const sharedVideo = new URLSearchParams(location.search).get("video");
  if (sharedVideo === "design-model-file") open(modelButton);
  if (sharedVideo === "design-poster-psd" && button) open(button);

  const safetyPlayer = document.querySelector("#safety-video video");
  function locateSafetyVideo() {
    const url = new URL(location.href);
    url.hash = "safety-video";
    history.replaceState(history.state, "", url);
  }
  safetyPlayer.addEventListener("pointerdown", locateSafetyVideo);
  safetyPlayer.addEventListener("focus", locateSafetyVideo);
})();
