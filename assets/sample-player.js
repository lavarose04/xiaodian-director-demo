/* One active local sample; late play promises cannot restart a discarded card. */
(function (root) {
  class SamplePreviewController {
    constructor(onState = () => {}) {
      this.onState = onState;
      this.videos = new Map();
      this.activeId = null;
      this.version = 0;
    }
    stopVideo(video) {
      video.pause();
      video.muted = true;
      try { video.currentTime = 0; } catch {}
    }
    stop() {
      this.version++;
      for (const video of this.videos.values()) this.stopVideo(video);
      this.activeId = null;
    }
    bind(entries) {
      this.stop();
      this.videos = new Map(entries);
    }
    async select(id, autoplay = true) {
      const version = ++this.version;
      this.activeId = id;
      for (const [otherId, video] of this.videos) {
        if (otherId !== id) this.stopVideo(video);
      }
      const video = this.videos.get(id);
      if (!video) return this.onState({ id, playing: false, muted: true, unavailable: true });
      video.muted = true;
      this.onState({ id, playing: false, muted: true });
      if (!autoplay) return;
      try {
        await video.play();
        if (version !== this.version) {
          if (id !== this.activeId || video !== this.videos.get(id)) this.stopVideo(video);
          return;
        }
        this.onState({ id, playing: !video.paused, muted: video.muted });
      } catch {
        if (version === this.version) this.onState({ id, playing: false, muted: true });
      }
    }
    async toggleMute() {
      const id = this.activeId, version = this.version;
      const video = this.videos.get(id);
      if (!video) return;
      video.muted = !video.muted;
      try { if (video.paused) await video.play(); } catch { video.muted = true; }
      if (version !== this.version) {
        if (id !== this.activeId || video !== this.videos.get(id)) this.stopVideo(video);
        return;
      }
      if (version === this.version) this.onState({ id, playing: !video.paused, muted: video.muted });
    }
  }
  root.SamplePreviewController = SamplePreviewController;
  if (typeof module !== 'undefined') module.exports = SamplePreviewController;
})(globalThis);
