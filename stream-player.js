"use strict";

(() => {
  let active = null;
  let warming = null;
  let warmTimer = 0;
  const warmed = new Set();

  function task() {
    return { requests: new Set(), delays: new Map(), cancelled: false };
  }

  function abortTask(job) {
    job.cancelled = true;
    job.requests.forEach(request => request.abort());
    job.delays.forEach((resolve, timer) => { clearTimeout(timer); resolve(); });
    job.delays.clear();
  }

  async function verifiedResource(url, job, progress, refresh = false) {
    const absolute = new URL(url, location.href);
    const resource = window.STREAM_RESOURCES?.[absolute.href]
      || window.STREAM_RESOURCES?.[decodeURIComponent(absolute.pathname).replace(/^\//, "") + absolute.search];
    if (!resource) throw Object.assign(new Error("Unknown media resource"), { retryable: false });
    const read = async bypass => {
      const buffer = await requestVideoPart(resource, job, progress, bypass);
      if (job.cancelled) throw new DOMException("Aborted", "AbortError");
      const valid = buffer.byteLength === resource.bytes && (!crypto.subtle || await sha256Hex(buffer) === resource.sha256);
      if (job.cancelled) throw new DOMException("Aborted", "AbortError");
      return valid ? buffer : null;
    };
    const buffer = await read(refresh);
    if (buffer) return buffer;
    // 校验失败只刷新当前资源，不丢弃已经缓存的其他视频片段。
    const retry = await read(true);
    if (!retry) throw Object.assign(new Error("Media verification failed"), { retryable: false });
    return retry;
  }

  class VerifiedLoader {
    constructor() {
      this.context = null;
      this.stats = {
        aborted: false, loaded: 0, retry: 0, total: 0, chunkCount: 0, bwEstimate: 0,
        loading: { start: 0, first: 0, end: 0 }, parsing: { start: 0, end: 0 }, buffering: { start: 0, first: 0, end: 0 }
      };
      this.job = task();
      this.finished = false;
      this.timer = 0;
    }

    load(context, config, callbacks) {
      this.context = context;
      this.callbacks = callbacks;
      const stats = this.stats;
      stats.loading.start = performance.now();
      const policy = config.loadPolicy;
      const arm = milliseconds => {
        clearTimeout(this.timer);
        if (!Number.isFinite(milliseconds) || milliseconds <= 0) return;
        this.timer = setTimeout(() => {
          if (this.finished) return;
          this.finished = true;
          abortTask(this.job);
          callbacks.onTimeout(stats, context, null);
        }, milliseconds);
      };
      arm(policy?.maxTimeToFirstByteMs || config.timeout || 45000);
      const progress = loaded => {
        if (this.finished || this.job.cancelled) return;
        if (!stats.loading.first && loaded > 0) {
          stats.loading.first = performance.now();
          arm(Math.max(1, (policy?.maxLoadTimeMs || 90000) - (stats.loading.first - stats.loading.start)));
        }
        stats.loaded = loaded;
      };
      verifiedResource(context.url, this.job, progress).then(buffer => {
        if (this.finished || this.job.cancelled) return;
        this.finished = true;
        clearTimeout(this.timer);
        stats.loading.first ||= performance.now();
        stats.loading.end = performance.now();
        stats.loaded = stats.total = buffer.byteLength;
        stats.bwEstimate = buffer.byteLength * 8000 / Math.max(1, stats.loading.end - stats.loading.first);
        const data = context.responseType === "arraybuffer" ? buffer : new TextDecoder().decode(buffer);
        callbacks.onProgress?.(stats, context, data, null);
        callbacks.onSuccess({ url: context.url, code: 200, data }, stats, context, null);
      }).catch(error => {
        if (this.finished || this.job.cancelled) return;
        this.finished = true;
        clearTimeout(this.timer);
        callbacks.onError({ code: error.retryable === false ? 404 : 0, text: "Media load failed" }, context, null, stats);
      });
    }

    abort() {
      if (this.finished) return;
      this.finished = true;
      this.stats.aborted = true;
      clearTimeout(this.timer);
      abortTask(this.job);
      this.callbacks?.onAbort?.(this.stats, this.context, null);
    }

    destroy() {
      this.abort();
      this.context = this.callbacks = null;
    }

    getCacheAge() { return null; }
    getResponseHeader() { return null; }
  }

  function stop(video) {
    if (!active || (video && active.video !== video)) return;
    const previous = active;
    active = null;
    clearTimeout(previous.waitTimer);
    previous.events.forEach(([name, listener]) => previous.video.removeEventListener(name, listener));
    previous.hls.destroy();
  }

  function cancelPrefetch() {
    clearTimeout(warmTimer);
    if (warming) abortTask(warming.job);
    warming = null;
  }

  function supported(path) {
    return Boolean(window.Hls?.isSupported() && window.STREAM_FILES?.[path]);
  }

  function start(video, path, callbacks) {
    if (!supported(path)) return false;
    stop();
    cancelPrefetch();
    const file = window.STREAM_FILES[path];
    const retry = { maxNumRetry: 2, retryDelayMs: 500, maxRetryDelayMs: 2000 };
    const policy = { maxTimeToFirstByteMs: 15000, maxLoadTimeMs: 90000, timeoutRetry: retry, errorRetry: retry };
    const hls = new Hls({
      loader: VerifiedLoader, enableWorker: false, lowLatencyMode: false,
      maxBufferLength: 10, maxMaxBufferLength: 20, maxBufferSize: 8 * 1024 * 1024, backBufferLength: 20,
      manifestLoadPolicy: { default: policy }, playlistLoadPolicy: { default: policy }, fragLoadPolicy: { default: policy }
    });
    const state = { video, hls, events: [], ready: false, waitTimer: 0 };
    active = state;
    video.dataset.playback = "hls";
    const on = (name, listener) => {
      state.events.push([name, listener]);
      video.addEventListener(name, listener);
    };
    const ready = () => {
      if (active !== state) return;
      clearTimeout(state.waitTimer);
      state.ready = true;
      callbacks.ready();
    };
    const waiting = () => {
      clearTimeout(state.waitTimer);
      state.waitTimer = setTimeout(() => {
        if (active === state && !video.paused && video.readyState < 3) callbacks.waiting();
      }, 180);
    };
    on("loadeddata", ready);
    on("playing", ready);
    on("seeked", () => { if (video.readyState >= 2) ready(); });
    on("waiting", waiting);
    on("seeking", waiting);
    on("pause", () => { if (state.ready) callbacks.ready(); });
    hls.on(Hls.Events.MEDIA_ATTACHED, () => { if (active === state) hls.loadSource(file.playlist); });
    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      if (active === state) video.play().catch(() => {});
    });
    hls.on(Hls.Events.ERROR, (_, data) => {
      if (active !== state || !data.fatal) return;
      stop(video);
      callbacks.failure();
    });
    hls.attachMedia(video);
    return true;
  }

  function prefetch(path) {
    const connection = navigator.connection;
    if (active || !supported(path) || warmed.has(path) || connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || "")) return;
    clearTimeout(warmTimer);
    warmTimer = setTimeout(async () => {
      if (active || warmed.has(path)) return;
      cancelPrefetch();
      const state = { path, job: task() };
      warming = state;
      try {
        // 仅预取初始化和首片，避免浏览页面时下载整条视频。
        for (const url of window.STREAM_FILES[path].firstResources || []) {
          await verifiedResource(url, state.job, () => {});
        }
        if (!state.job.cancelled) warmed.add(path);
      } catch (_) {
      } finally {
        if (warming === state) warming = null;
      }
    }, 220);
  }

  window.ShowcaseStreaming = { supported, start, stop, prefetch, cancelPrefetch };
})();
