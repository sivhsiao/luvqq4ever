(function () {
  const cfg = window.ANNIVERSARY_CONFIG;
  if (!cfg) {
    console.error("找不到 ANNIVERSARY_CONFIG，請確認 config.js 已正確載入。");
    return;
  }

  const $ = (id) => document.getElementById(id);

  /* ==================== 1. HELPER: MEDIA OR PLACEHOLDER ==================== */
  const VIDEO_EXT_RE = /\.(mp4|mov|webm|m4v|ogg)(\?.*)?$/i;

  function isVideoSrc(src) {
    return VIDEO_EXT_RE.test(src);
  }

  function normalizeImages(image) {
    if (Array.isArray(image)) {
      return image.filter((src) => typeof src === "string" && src.trim() !== "");
    }
    if (typeof image === "string" && image.trim() !== "") {
      return [image.trim()];
    }
    return [];
  }

  function createMediaElement({
    image,
    title,
    mood = "gold",
    hint = "替換成你們的照片",
    initialIndex = 0,
    isLightbox = false,
    onIndexChange = null,
  }) {
    const wrapper = document.createDocumentFragment();
    const items = normalizeImages(image);

    const makePlaceholder = () => {
      const div = document.createElement("div");
      div.className = `photo-placeholder mood-${mood}`;
      div.innerHTML = `
        <span class="ph-icon" aria-hidden="true">✦</span>
        <span class="ph-title">${escapeHtml(title)}</span>
        <span class="ph-hint">${escapeHtml(hint)}</span>
      `;
      return div;
    };

    if (items.length === 0) {
      wrapper.appendChild(makePlaceholder());
      return wrapper;
    }

    let currentIndex = Math.max(0, Math.min(initialIndex, items.length - 1));
    let activeMediaEl = null;

    const mediaSlot = document.createElement("div");
    mediaSlot.style.width = "100%";
    mediaSlot.style.height = "100%";
    wrapper.appendChild(mediaSlot);

    const videoPill = document.createElement("span");
    videoPill.className = "video-pill hidden";
    videoPill.textContent = "▶ VIDEO";
    wrapper.appendChild(videoPill);

    const renderMediaAt = (src) => {
      if (activeMediaEl && activeMediaEl.tagName === "VIDEO") {
        activeMediaEl.pause();
      }
      mediaSlot.innerHTML = "";

      if (isVideoSrc(src)) {
        const video = document.createElement("video");
        video.src = src;
        video.playsInline = true;
        if (isLightbox) {
          video.controls = true;
          video.autoplay = true;
          video.preload = "auto";
          videoPill.classList.add("hidden");
        } else {
          video.muted = true;
          video.preload = "metadata";
          videoPill.classList.remove("hidden");
        }
        video.onerror = () => {
          mediaSlot.innerHTML = "";
          mediaSlot.appendChild(makePlaceholder());
        };
        activeMediaEl = video;
        mediaSlot.appendChild(video);
      } else {
        videoPill.classList.add("hidden");
        const img = document.createElement("img");
        img.src = src;
        img.alt = title;
        img.loading = "lazy";
        img.onerror = () => {
          mediaSlot.innerHTML = "";
          mediaSlot.appendChild(makePlaceholder());
        };
        activeMediaEl = img;
        mediaSlot.appendChild(img);
      }
    };

    if (items.length === 1) {
      renderMediaAt(items[0]);
      return wrapper;
    }

    const badge = document.createElement("span");
    badge.className = "photo-count-badge";

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "media-nav-btn prev";
    prevBtn.setAttribute("aria-label", "上一個媒體");
    prevBtn.textContent = "‹";

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "media-nav-btn next";
    nextBtn.setAttribute("aria-label", "下一個媒體");
    nextBtn.textContent = "›";

    let dots = [];
    let dotsWrap = null;
    if (items.length <= 8) {
      dotsWrap = document.createElement("div");
      dotsWrap.className = "media-dots";
      dots = items.map((_, idx) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "media-dot";
        dot.setAttribute("aria-label", `切換到第 ${idx + 1} 項`);
        dot.addEventListener("click", (e) => {
          e.stopPropagation();
          showIndex(idx);
        });
        dotsWrap.appendChild(dot);
        return dot;
      });
    }

    const showIndex = (idx) => {
      currentIndex = (idx + items.length) % items.length;
      renderMediaAt(items[currentIndex]);
      badge.textContent = `${currentIndex + 1} / ${items.length}`;
      dots.forEach((d, i) => d.classList.toggle("is-active", i === currentIndex));
      if (typeof onIndexChange === "function") {
        onIndexChange(currentIndex);
      }
    };

    prevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      showIndex(currentIndex - 1);
    });
    nextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      showIndex(currentIndex + 1);
    });

    showIndex(currentIndex);
    wrapper.append(badge, prevBtn, nextBtn);
    if (dotsWrap) wrapper.appendChild(dotsWrap);

    return wrapper;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ==================== 2. POPULATE HERO & META ==================== */
  document.title = cfg.meta.pageTitle || document.title;
  $("navFilmStock").textContent = cfg.meta.filmStock || "35MM · CH.II";
  $("heroChapterTag").textContent = cfg.meta.chapterTag || "";
  $("heroPartnerA").textContent = cfg.meta.partnerA || "";
  $("heroPartnerB").textContent = cfg.meta.partnerB || "";
  $("heroHeadline").textContent = cfg.meta.heroHeadline || "";
  $("heroSubtitle").textContent = cfg.meta.heroSubtitle || "";
  $("heroDateRange").textContent = cfg.meta.anniversaryLabel || "";
  $("enterBtnText").textContent = cfg.meta.enterButtonText || "開始放映";

  /* ==================== 3. OPTIONAL BGM (LOCAL MP3 + SECTION AUTO-SWITCH OR YOUTUBE) ==================== */
  const audio = $("bgmAudio");
  const musicBtn = $("musicToggle");
  const musicLabel = $("musicLabel");
  const ytMiniPlayer = $("ytMiniPlayer");
  const ytMiniTitle = $("ytMiniTitle");
  const ytMiniBody = $("ytMiniBody");
  const ytExternalLink = $("ytExternalLink");
  const ytMinimizeBtn = $("ytMinimizeBtn");
  const ytCloseBtn = $("ytCloseBtn");

  let isPlaying = false;
  let userManuallyPaused = false;
  let currentTrackSrc = "";
  let currentTrackTitle = (cfg.music && cfg.music.title) || "BGM";
  let fadeTimer = null;
  let pendingSectionTrack = null;

  const sectionTracks = (cfg.music && cfg.music.sectionTracks) || null;
  const hasLocalMusic = Boolean((cfg.music && cfg.music.src) || sectionTracks);
  const hasYouTubeMusic = Boolean(!hasLocalMusic && cfg.music && cfg.music.youtubeId);

  function fadeVolume(targetVol, durationMs, onDone) {
    if (fadeTimer) clearInterval(fadeTimer);
    const startVol = audio.volume;
    const steps = 16;
    const stepTime = Math.max(15, Math.floor(durationMs / steps));
    let step = 0;

    fadeTimer = setInterval(() => {
      step++;
      const ratio = step / steps;
      audio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * ratio));
      if (step >= steps) {
        clearInterval(fadeTimer);
        fadeTimer = null;
        audio.volume = targetVol;
        if (typeof onDone === "function") onDone();
      }
    }, stepTime);
  }

  function switchLocalTrack(track, autoPlayNow) {
    if (!track || !track.src) return;
    currentTrackTitle = track.title || currentTrackTitle;
    musicLabel.textContent = currentTrackTitle;

    if (currentTrackSrc === track.src) {
      if (autoPlayNow && audio.paused) {
        audio.volume = 0;
        audio
          .play()
          .then(() => {
            isPlaying = true;
            musicBtn.classList.add("playing");
            fadeVolume(1, 450);
          })
          .catch(() => {});
      }
      return;
    }

    const loadAndPlay = () => {
      currentTrackSrc = track.src;
      audio.src = track.src;
      audio.load();
      if (autoPlayNow) {
        audio.volume = 0;
        audio
          .play()
          .then(() => {
            isPlaying = true;
            musicBtn.classList.add("playing");
            fadeVolume(1, 500);
          })
          .catch(() => {});
      }
    };

    if (isPlaying && !audio.paused) {
      fadeVolume(0, 320, () => {
        audio.pause();
        loadAndPlay();
      });
    } else {
      loadAndPlay();
    }
  }

  function startYouTubePlayer() {
    if (!hasYouTubeMusic) return;
    const vid = cfg.music.youtubeId.trim();
    if (!ytMiniBody.querySelector("iframe")) {
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(vid)}?autoplay=1&loop=1&playlist=${encodeURIComponent(vid)}&rel=0`;
      iframe.title = cfg.music.title || "Background Music";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      ytMiniBody.appendChild(iframe);
    }
    ytMiniPlayer.classList.remove("hidden", "is-minimized");
    isPlaying = true;
    musicBtn.classList.add("playing");
  }

  function stopYouTubePlayer() {
    ytMiniBody.innerHTML = "";
    ytMiniPlayer.classList.add("hidden");
    ytMiniPlayer.classList.remove("is-minimized");
    isPlaying = false;
    musicBtn.classList.remove("playing");
  }

  if (hasLocalMusic) {
    const initialTrack =
      (sectionTracks && sectionTracks.hero) ||
      { src: cfg.music.src, title: cfg.music.title || "BGM" };
    currentTrackSrc = initialTrack.src;
    currentTrackTitle = initialTrack.title;
    audio.src = initialTrack.src;
    musicLabel.textContent = initialTrack.title;
    musicBtn.classList.remove("hidden");

    const playlist = (cfg.music && cfg.music.playlist) || [];
    const musicNextBtn = $("musicNextBtn");
    if (musicNextBtn && playlist.length > 1) {
      musicNextBtn.classList.remove("hidden");
      musicNextBtn.addEventListener("click", () => {
        const curIdx = playlist.findIndex((t) => t.src === currentTrackSrc);
        const nextTrack = playlist[(curIdx + 1) % playlist.length];
        pendingSectionTrack = nextTrack;
        switchLocalTrack(nextTrack, true);
      });
    }

    musicBtn.addEventListener("click", () => {
      if (isPlaying) {
        userManuallyPaused = true;
        isPlaying = false;
        musicBtn.classList.remove("playing");
        fadeVolume(0, 260, () => {
          audio.pause();
          audio.volume = 1;
        });
      } else {
        userManuallyPaused = false;
        const target = pendingSectionTrack || { src: currentTrackSrc, title: currentTrackTitle };
        switchLocalTrack(target, true);
      }
    });

    // Attempt immediate autoplay on load; if browser blocks it, unlock on the very first touch/click anywhere
    const tryAutoplayNow = () => {
      if (isPlaying || userManuallyPaused) return;
      const target = pendingSectionTrack || initialTrack;
      currentTrackSrc = target.src;
      currentTrackTitle = target.title;
      musicLabel.textContent = target.title;
      if (audio.src.indexOf(encodeURI(target.src)) === -1 && audio.getAttribute("src") !== target.src) {
        audio.src = target.src;
      }
      audio.volume = 0;
      audio
        .play()
        .then(() => {
          isPlaying = true;
          musicBtn.classList.add("playing");
          fadeVolume(1, 500);
          removeUnlockListeners();
        })
        .catch(() => {
          // Browser requires first user gesture; global listeners will trigger immediately on first touch/click
        });
    };

    const unlockEvents = ["pointerdown", "touchstart", "click", "keydown"];
    const removeUnlockListeners = () => {
      unlockEvents.forEach((evt) => document.removeEventListener(evt, tryAutoplayNow, true));
    };
    unlockEvents.forEach((evt) =>
      document.addEventListener(evt, tryAutoplayNow, { capture: true, passive: true })
    );

    tryAutoplayNow();
    window.addEventListener("load", tryAutoplayNow);

    // Observe sections to auto-switch soundtrack smoothly as user scrolls
    if (sectionTracks && "IntersectionObserver" in window) {
      const sectionIds = Object.keys(sectionTracks);
      const trackObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const track = sectionTracks[entry.target.id];
            if (!track) return;
            pendingSectionTrack = track;
            if (isPlaying) {
              switchLocalTrack(track, true);
            } else {
              musicLabel.textContent = track.title;
            }
          });
        },
        { rootMargin: "-38% 0px -38% 0px", threshold: 0 }
      );

      sectionIds.forEach((id) => {
        const el = $(id);
        if (el) trackObserver.observe(el);
      });
    }
  } else if (hasYouTubeMusic) {
    const titleText = cfg.music.title || "BGM";
    musicLabel.textContent = titleText;
    ytMiniTitle.textContent = `♪ ${titleText}`;
    ytExternalLink.href = `https://www.youtube.com/watch?v=${encodeURIComponent(cfg.music.youtubeId.trim())}`;
    musicBtn.classList.remove("hidden");

    musicBtn.addEventListener("click", () => {
      if (isPlaying) {
        stopYouTubePlayer();
      } else {
        startYouTubePlayer();
      }
    });

    ytMinimizeBtn.addEventListener("click", () => {
      ytMiniPlayer.classList.toggle("is-minimized");
      ytMinimizeBtn.textContent = ytMiniPlayer.classList.contains("is-minimized") ? "+" : "–";
    });

    ytCloseBtn.addEventListener("click", stopYouTubePlayer);
  }

  $("enterStoryBtn").addEventListener("click", () => {
    const counterEl = $("counter");
    if (counterEl) {
      counterEl.scrollIntoView({ behavior: "smooth" });
    }
    if (hasLocalMusic && !isPlaying) {
      const target =
        (sectionTracks && sectionTracks.counter) ||
        pendingSectionTrack ||
        { src: currentTrackSrc, title: currentTrackTitle };
      switchLocalTrack(target, true);
    } else if (hasYouTubeMusic && !isPlaying) {
      startYouTubePlayer();
    }
  });

  /* ==================== 4. LIVE LOVE COUNTER ==================== */
  const startDate = new Date(cfg.meta.startDate || "2024-12-04T00:00:00");

  function updateCounter() {
    const now = new Date();
    const diffMs = Math.max(0, now - startDate);
    const totalSeconds = Math.floor(diffMs / 1000);

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    $("countDays").textContent = String(days);
    $("countHours").textContent = String(hours).padStart(2, "0");
    $("countMinutes").textContent = String(minutes).padStart(2, "0");
    $("countSeconds").textContent = String(seconds).padStart(2, "0");
  }

  updateCounter();
  setInterval(updateCounter, 1000);

  /* ==================== 5. STATS GRID ==================== */
  const statsGrid = $("statsGrid");
  (cfg.stats || []).forEach((stat) => {
    const card = document.createElement("div");
    card.className = "stat-card";
    card.innerHTML = `
      <p class="stat-label mono">${escapeHtml(stat.label)}</p>
      <div class="stat-value-row">
        <span class="stat-value">${escapeHtml(stat.value)}</span>
        <span class="stat-unit">${escapeHtml(stat.unit)}</span>
      </div>
      <p class="stat-note">${escapeHtml(stat.note)}</p>
    `;
    statsGrid.appendChild(card);
  });

  /* ==================== 6. LIGHTBOX MODAL ==================== */
  const lightbox = $("lightbox");
  const lightboxMedia = $("lightboxMedia");
  const lightboxMeta = $("lightboxMeta");
  const lightboxTitle = $("lightboxTitle");
  const lightboxStory = $("lightboxStory");

  function openLightbox({ image, mood, meta, title, story, initialIndex = 0 }) {
    lightboxMedia.innerHTML = "";
    lightboxMedia.appendChild(
      createMediaElement({
        image,
        title,
        mood,
        hint: "在 config.js 填入照片路徑即可顯示",
        initialIndex,
        isLightbox: true,
      })
    );
    lightboxMeta.textContent = meta || "";
    lightboxTitle.textContent = title || "";
    lightboxStory.textContent = story || "";
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    lightboxMedia.querySelectorAll("video").forEach((v) => v.pause());
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
  }

  $("lightboxClose").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") {
      closeLightbox();
    } else if (e.key === "ArrowLeft") {
      const prev = lightboxMedia.querySelector(".media-nav-btn.prev");
      if (prev) prev.click();
    } else if (e.key === "ArrowRight") {
      const next = lightboxMedia.querySelector(".media-nav-btn.next");
      if (next) next.click();
    }
  });

  /* ==================== 7. 35MM FILMSTRIP REEL ==================== */
  const filmstripTrack = $("filmstripTrack");
  (cfg.filmstrip || []).forEach((item) => {
    const frame = document.createElement("article");
    frame.className = "film-frame";

    const header = document.createElement("div");
    header.className = "film-frame-header mono";
    header.innerHTML = `<span>${escapeHtml(item.frame)}</span><span>${escapeHtml(item.date)}</span>`;

    let activePhotoIdx = 0;
    const photoBox = document.createElement("div");
    photoBox.className = "film-photo-box";
    photoBox.appendChild(
      createMediaElement({
        image: item.image,
        title: item.caption,
        mood: item.mood,
        hint: `FRAME ${item.frame} · 放入照片`,
        onIndexChange: (idx) => {
          activePhotoIdx = idx;
        },
      })
    );

    const caption = document.createElement("p");
    caption.className = "film-caption";
    caption.textContent = item.caption;

    frame.append(header, photoBox, caption);
    frame.addEventListener("click", () => {
      openLightbox({
        image: item.image,
        mood: item.mood,
        meta: `35MM FRAME ${item.frame} · ${item.date}`,
        title: item.caption,
        story: "點擊背景或右上角即可回到我們的兩周年放映廳。",
        initialIndex: activePhotoIdx,
      });
    });

    filmstripTrack.appendChild(frame);
  });

  // Mouse drag-to-scroll for filmstrip on desktop
  let isDraggingStrip = false;
  let dragStartX = 0;
  let dragScrollLeft = 0;

  filmstripTrack.addEventListener("mousedown", (e) => {
    isDraggingStrip = true;
    dragStartX = e.pageX - filmstripTrack.offsetLeft;
    dragScrollLeft = filmstripTrack.scrollLeft;
  });
  window.addEventListener("mouseup", () => {
    isDraggingStrip = false;
  });
  filmstripTrack.addEventListener("mousemove", (e) => {
    if (!isDraggingStrip) return;
    e.preventDefault();
    const x = e.pageX - filmstripTrack.offsetLeft;
    filmstripTrack.scrollLeft = dragScrollLeft - (x - dragStartX) * 1.3;
  });

  /* ==================== 8. POLAROID TIMELINE ==================== */
  const timelineContainer = $("timelineContainer");
  (cfg.timeline || []).forEach((item) => {
    const row = document.createElement("article");
    row.className = "timeline-item reveal";

    const node = document.createElement("div");
    node.className = "timeline-node";
    node.setAttribute("aria-hidden", "true");

    const polaroidCol = document.createElement("div");
    polaroidCol.className = "timeline-polaroid-col";

    const polaroidCard = document.createElement("div");
    polaroidCard.className = "polaroid-card";

    const polaroidPhoto = document.createElement("div");
    polaroidPhoto.className = "polaroid-photo";
    polaroidPhoto.appendChild(
      createMediaElement({
        image: item.image,
        title: item.location || item.title,
        mood: item.mood,
        hint: `${item.scene} · 放入照片`,
      })
    );

    const stamp = document.createElement("span");
    stamp.className = "date-stamp";
    stamp.textContent = item.dateStamp || "";
    polaroidPhoto.appendChild(stamp);

    const chin = document.createElement("p");
    chin.className = "polaroid-chin";
    chin.textContent = item.location || item.displayDate;

    polaroidCard.append(polaroidPhoto, chin);
    polaroidCard.addEventListener("click", () => {
      openLightbox({
        image: item.image,
        mood: item.mood,
        meta: `${item.scene} · ${item.displayDate} · ${item.location || ""}`,
        title: item.title,
        story: item.story,
      });
    });

    polaroidCol.appendChild(polaroidCard);

    const textCol = document.createElement("div");
    textCol.className = "timeline-text-col";
    textCol.innerHTML = `
      <p class="timeline-scene mono">${escapeHtml(item.scene)}</p>
      <p class="timeline-date">${escapeHtml(item.displayDate)}</p>
      <h3 class="timeline-title">${escapeHtml(item.title)}</h3>
      <p class="timeline-story">${escapeHtml(item.story)}</p>
    `;

    row.append(polaroidCol, node, textCol);
    timelineContainer.appendChild(row);
  });

  /* ==================== 9. WAX-SEALED LOVE LETTER ==================== */
  const letterCfg = cfg.letter || {};
  $("letterEyebrow").textContent = letterCfg.sectionEyebrow || "";
  $("letterSectionTitle").textContent = letterCfg.sectionTitle || "";
  $("envelopeHint").textContent = letterCfg.envelopeHint || "點擊火漆印章拆開信封";
  $("letterSalutation").textContent = letterCfg.salutation || "";
  $("letterClosing").textContent = letterCfg.closing || "";
  $("letterSignature").textContent = letterCfg.signature || "";
  $("letterPs").textContent = letterCfg.postscript || "";

  const letterBody = $("letterBody");
  (letterCfg.paragraphs || []).forEach((para) => {
    const p = document.createElement("p");
    p.textContent = para;
    letterBody.appendChild(p);
  });

  const envelopeStage = $("envelopeStage");
  const envelopeCard = $("envelopeCard");
  const letterPaper = $("letterPaper");

  const openLetter = () => {
    envelopeStage.classList.add("is-open");
    letterPaper.setAttribute("aria-hidden", "false");
    if (typeof launchGrandCelebration === "function") {
      launchGrandCelebration();
    }
  };

  envelopeCard.addEventListener("click", openLetter);
  envelopeCard.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openLetter();
    }
  });

  $("refoldBtn").addEventListener("click", () => {
    envelopeStage.classList.remove("is-open");
    letterPaper.setAttribute("aria-hidden", "true");
  });

  /* ==================== 10. POST-CREDITS SURPRISE PLAYGROUND ==================== */
  const surpriseCfg = cfg.surprise || {};
  $("surpriseEyebrow").textContent = surpriseCfg.sectionEyebrow || "";
  $("surpriseTitle").textContent = surpriseCfg.sectionTitle || "";
  $("surpriseSubtitle").textContent = surpriseCfg.subtitle || "";

  // --- (A) Web Audio Scratch & Chime Synthesizer ---
  let audioCtx = null;
  let sfxEnabled = true;
  let lastScratchSoundAt = 0;

  function getAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playScratchSound() {
    if (!sfxEnabled) return;
    const nowMs = performance.now();
    if (nowMs - lastScratchSoundAt < 45) return;
    lastScratchSoundAt = nowMs;

    const ctx = getAudioCtx();
    if (!ctx) return;

    const dur = 0.05;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1900 + Math.random() * 900;
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.065, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  function playWinChime() {
    if (!sfxEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.09;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.09, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.58);
    });
  }

  const sfxToggleBtn = $("sfxToggleBtn");
  sfxToggleBtn.addEventListener("click", () => {
    sfxEnabled = !sfxEnabled;
    sfxToggleBtn.setAttribute("aria-pressed", String(sfxEnabled));
    sfxToggleBtn.textContent = sfxEnabled ? "🔊 刮卡音效：開" : "🔇 刮卡音效：關";
  });

  // --- (B) Full-Screen Fireworks & Golden Hearts Celebration ---
  const celebrationCanvas = $("celebrationCanvas");
  const celebCtx = celebrationCanvas.getContext("2d");
  let celebAnimId = null;

  function launchGrandCelebration() {
    if (celebAnimId) cancelAnimationFrame(celebAnimId);
    const w = (celebrationCanvas.width = window.innerWidth);
    const h = (celebrationCanvas.height = window.innerHeight);

    const sparks = [];
    const burstCenters = [
      { x: w * 0.25, y: h * 0.32 },
      { x: w * 0.5, y: h * 0.24 },
      { x: w * 0.75, y: h * 0.34 },
    ];

    burstCenters.forEach((center, bIdx) => {
      for (let i = 0; i < 36; i++) {
        const angle = (Math.PI * 2 * i) / 36 + Math.random() * 0.2;
        const speed = 2.5 + Math.random() * 5.2;
        sparks.push({
          type: "spark",
          delay: bIdx * 10,
          x: center.x,
          y: center.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2 + Math.random() * 3,
          alpha: 1,
          color: Math.random() > 0.35 ? "#f3dc9d" : "#ff9b54",
        });
      }
    });

    for (let i = 0; i < 28; i++) {
      sparks.push({
        type: "heart",
        delay: Math.floor(Math.random() * 35),
        x: Math.random() * w,
        y: -20 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 1.8 + Math.random() * 2.4,
        size: 14 + Math.random() * 14,
        alpha: 0.95,
        symbol: Math.random() > 0.3 ? "♥" : "✦",
        color: Math.random() > 0.4 ? "#ecd08b" : "#e88b94",
      });
    }

    let frame = 0;
    function render() {
      frame++;
      celebCtx.clearRect(0, 0, w, h);
      let alive = false;

      sparks.forEach((p) => {
        if (frame < p.delay) {
          alive = true;
          return;
        }
        if (p.alpha <= 0) return;
        alive = true;

        p.x += p.vx;
        p.y += p.vy;
        if (p.type === "spark") {
          p.vy += 0.085;
          p.vx *= 0.985;
          p.alpha -= 0.013;
          celebCtx.globalAlpha = Math.max(0, p.alpha);
          celebCtx.fillStyle = p.color;
          celebCtx.beginPath();
          celebCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          celebCtx.fill();
        } else {
          p.x += Math.sin(frame * 0.05 + p.size) * 0.5;
          if (p.y > h * 0.78) p.alpha -= 0.025;
          celebCtx.globalAlpha = Math.max(0, p.alpha);
          celebCtx.fillStyle = p.color;
          celebCtx.font = `${p.size}px serif`;
          celebCtx.fillText(p.symbol, p.x, p.y);
        }
      });

      celebCtx.globalAlpha = 1;
      if (alive && frame < 230) {
        celebAnimId = requestAnimationFrame(render);
      } else {
        celebCtx.clearRect(0, 0, w, h);
        celebAnimId = null;
      }
    }

    playWinChime();
    celebAnimId = requestAnimationFrame(render);
  }

  // --- (C) Reusable Scratch Foil Controller ---
  function attachScratchLayer(canvas, { theme = "gold", label = "刮開", subLabel = "", brush = 28, threshold = 0.45, onReveal }) {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    let isDrawing = false;
    let isCleared = false;
    let lastPt = null;
    let moves = 0;

    function paint() {
      const parent = canvas.parentElement;
      const rect = parent.getBoundingClientRect();
      const w = Math.max(110, Math.floor(rect.width));
      const h = Math.max(110, Math.floor(rect.height));
      canvas.width = w;
      canvas.height = h;
      isCleared = false;
      canvas.classList.remove("is-cleared");

      ctx.globalCompositeOperation = "source-over";
      if (theme === "darkroom") {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#1c0b0b");
        grad.addColorStop(0.5, "#2b1010");
        grad.addColorStop(1, "#120707");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = "rgba(230, 138, 124, 0.25)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(14, 14, w - 28, h - 28);

        ctx.fillStyle = "#f2b8ad";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = '600 18px "Noto Serif TC", serif';
        ctx.fillText(label, w / 2, h / 2 - 12);
        if (subLabel) {
          ctx.font = '400 11px "JetBrains Mono", monospace';
          ctx.fillStyle = "rgba(242, 184, 173, 0.72)";
          ctx.fillText(subLabel, w / 2, h / 2 + 16);
        }
      } else {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#b98f3a");
        grad.addColorStop(0.3, "#ecd08b");
        grad.addColorStop(0.55, "#c69c46");
        grad.addColorStop(0.8, "#f3dc9d");
        grad.addColorStop(1, "#9b7429");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
        ctx.lineWidth = 1;
        for (let i = -h; i < w + h; i += 12) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i - h * 0.5, h);
          ctx.stroke();
        }

        ctx.strokeStyle = "rgba(58, 41, 12, 0.3)";
        ctx.lineWidth = 1;
        ctx.strokeRect(8, 8, w - 16, h - 16);

        ctx.fillStyle = "#3a290c";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const fontSize = w < 180 ? 14 : 17;
        ctx.font = `600 ${fontSize}px "Noto Serif TC", serif`;
        ctx.fillText(label, w / 2, subLabel ? h / 2 - 10 : h / 2);
        if (subLabel) {
          ctx.font = '500 10px "JetBrains Mono", monospace';
          ctx.fillStyle = "rgba(58, 41, 12, 0.72)";
          ctx.fillText(subLabel, w / 2, h / 2 + 14);
        }
      }
    }

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * canvas.width,
        y: ((e.clientY - rect.top) / rect.height) * canvas.height,
      };
    }

    function checkCleared() {
      if (isCleared) return;
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      let total = 0;
      for (let i = 3; i < data.length; i += 32) {
        total++;
        if (data[i] < 128) cleared++;
      }
      if (total > 0 && cleared / total >= threshold) {
        reveal();
      }
    }

    function reveal() {
      if (isCleared) return;
      isCleared = true;
      canvas.classList.add("is-cleared");
      if (typeof onReveal === "function") onReveal();
    }

    function scratch(pt) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = brush;
      ctx.beginPath();
      if (lastPt) {
        ctx.moveTo(lastPt.x, lastPt.y);
        ctx.lineTo(pt.x, pt.y);
      } else {
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
      }
      ctx.stroke();
      lastPt = pt;
      playScratchSound();
      moves++;
      if (moves % 7 === 0) checkCleared();
    }

    canvas.addEventListener("pointerdown", (e) => {
      if (isCleared) return;
      isDrawing = true;
      lastPt = null;
      canvas.setPointerCapture(e.pointerId);
      scratch(getPos(e));
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!isDrawing || isCleared) return;
      scratch(getPos(e));
    });
    const stop = () => {
      if (isDrawing && !isCleared) checkCleared();
      isDrawing = false;
      lastPt = null;
    };
    canvas.addEventListener("pointerup", stop);
    canvas.addEventListener("pointercancel", stop);

    return { paint, reveal, isCleared: () => isCleared };
  }

  // --- (D) Downloadable VIP Ticket / Coupon PNG Exporter ---
  function downloadCardAsPng({ filename, tag, title, lines, footer }) {
    const c = document.createElement("canvas");
    c.width = 920;
    c.height = 520;
    const g = c.getContext("2d");

    const bg = g.createLinearGradient(0, 0, 920, 520);
    bg.addColorStop(0, "#1c1711");
    bg.addColorStop(1, "#0d0b09");
    g.fillStyle = bg;
    g.fillRect(0, 0, 920, 520);

    // Double gold borders
    g.strokeStyle = "#d4af37";
    g.lineWidth = 3;
    g.strokeRect(24, 24, 872, 472);
    g.strokeStyle = "rgba(212, 175, 55, 0.35)";
    g.lineWidth = 1;
    g.strokeRect(36, 36, 848, 448);

    // Header
    g.fillStyle = "#d4af37";
    g.font = '500 18px "JetBrains Mono", monospace';
    g.fillText(tag || "VIP PASS · 2ND ANNIVERSARY", 64, 88);

    const coupleLabel = `${cfg.meta.partnerA || ""} & ${cfg.meta.partnerB || ""}`;
    g.textAlign = "right";
    g.fillStyle = "#bfb5a4";
    g.fillText(coupleLabel, 856, 88);
    g.textAlign = "left";

    // Divider
    g.strokeStyle = "rgba(212, 175, 55, 0.35)";
    g.beginPath();
    g.moveTo(64, 112);
    g.lineTo(856, 112);
    g.stroke();

    // Title
    g.fillStyle = "#ecd08b";
    g.font = '700 34px "Noto Serif TC", serif';
    g.fillText(title || "", 64, 178);

    // Details lines
    g.fillStyle = "#f5efe4";
    g.font = '400 22px "Noto Sans TC", sans-serif';
    let y = 242;
    (lines || []).forEach((line) => {
      g.fillText(line, 64, y);
      y += 44;
    });

    // Footer
    g.strokeStyle = "rgba(212, 175, 55, 0.25)";
    g.beginPath();
    g.moveTo(64, 418);
    g.lineTo(856, 418);
    g.stroke();

    g.fillStyle = "#bfb5a4";
    g.font = '400 18px "Noto Sans TC", sans-serif';
    g.fillText(footer || "憑此票根可隨時兌換 · 兩周年快樂", 64, 458);

    const link = document.createElement("a");
    link.download = filename || "two-year-anniversary-ticket.png";
    link.href = c.toDataURL("image/png");
    link.click();
  }

  // --- (E) Stage 0: Quiz Gate ---
  const quizGate = $("quizGate");
  const playground = $("surprisePlayground");
  const quizCfg = surpriseCfg.quiz || {};
  const questions = quizCfg.questions || [];
  let quizIndex = 0;

  let bingoInitialized = false;
  let couponsInitialized = false;
  let darkroomInitialized = false;

  function unlockPlayground() {
    quizGate.classList.add("hidden");
    playground.classList.remove("hidden");
    playWinChime();
    requestAnimationFrame(() => {
      initBingo();
    });
  }

  function renderQuizQuestion() {
    if (questions.length === 0) {
      unlockPlayground();
      return;
    }
    const q = questions[quizIndex];
    $("quizProgress").textContent = `QUESTION ${quizIndex + 1} / ${questions.length}`;
    $("quizTitle").textContent = quizCfg.title || "默契小考驗";
    $("quizQuestion").textContent = q.question;
    $("quizFeedback").textContent = "";

    const optionsWrap = $("quizOptions");
    optionsWrap.innerHTML = "";
    (q.options || []).forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-option-btn";
      btn.textContent = opt;
      btn.addEventListener("click", () => {
        if (idx === q.answerIndex) {
          btn.classList.add("is-correct");
          $("quizFeedback").textContent = "答對了！✨";
          setTimeout(() => {
            quizIndex++;
            if (quizIndex < questions.length) {
              renderQuizQuestion();
            } else {
              unlockPlayground();
            }
          }, 550);
        } else {
          btn.classList.remove("is-wrong");
          void btn.offsetWidth;
          btn.classList.add("is-wrong");
          $("quizFeedback").textContent = q.wrongHint || "差一點點，再試一次～";
        }
      });
      optionsWrap.appendChild(btn);
    });
  }

  $("skipQuizBtn").addEventListener("click", unlockPlayground);
  renderQuizQuestion();

  // --- (F) Tabs Switching ---
  const tabs = document.querySelectorAll(".surprise-tab");
  const panels = document.querySelectorAll(".tab-panel");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      panels.forEach((p) => {
        p.classList.toggle("is-active", p.id === `panel-${target}`);
      });

      requestAnimationFrame(() => {
        if (target === "bingo" && !bingoInitialized) initBingo();
        if (target === "coupons" && !couponsInitialized) initCoupons();
        if (target === "darkroom" && !darkroomInitialized) initDarkroom();
      });
    });
  });

  // --- (G) TAB 1: 3x3 Bingo Jackpot ---
  const bingoCfg = surpriseCfg.bingo || {};
  $("bingoRuleText").textContent = bingoCfg.ruleText || "";
  $("ticketTag").textContent = bingoCfg.ticketTag || "";
  $("ticketHeadline").textContent = bingoCfg.revealTitle || "";
  $("ticketNote").textContent = bingoCfg.revealNote || "";

  const ticketDetails = $("ticketDetails");
  (bingoCfg.revealDetails || []).forEach((d) => {
    const row = document.createElement("div");
    row.className = "ticket-detail-row";
    row.innerHTML = `
      <span class="ticket-detail-label">${escapeHtml(d.label)}</span>
      <span class="ticket-detail-value">${escapeHtml(d.value)}</span>
    `;
    ticketDetails.appendChild(row);
  });

  let bingoControllers = [];
  let bingoWon = false;

  function checkBingoWin() {
    if (bingoWon) return;
    const cells = bingoCfg.cells || [];
    const winIndices = cells
      .map((c, idx) => (c.win ? idx : -1))
      .filter((idx) => idx >= 0);

    const allWinCleared =
      winIndices.length > 0 &&
      winIndices.every((idx) => bingoControllers[idx] && bingoControllers[idx].isCleared());

    if (allWinCleared) {
      bingoWon = true;
      const cellEls = $("bingoGrid").querySelectorAll(".bingo-cell");
      winIndices.forEach((idx) => cellEls[idx] && cellEls[idx].classList.add("is-win-lit"));
      $("jackpotBanner").classList.remove("hidden");
      launchGrandCelebration();
    }
  }

  function initBingo() {
    if (bingoInitialized) return;
    bingoInitialized = true;
    const grid = $("bingoGrid");
    grid.innerHTML = "";
    bingoControllers = [];
    bingoWon = false;

    (bingoCfg.cells || []).forEach((cell, idx) => {
      const box = document.createElement("div");
      box.className = "bingo-cell";
      box.innerHTML = `
        <div class="bingo-underlay">
          <span class="bingo-icon">${escapeHtml(cell.icon)}</span>
          <span class="bingo-label">${escapeHtml(cell.label)}</span>
        </div>
        <canvas class="scratch-canvas" aria-label="賓果格 ${idx + 1}"></canvas>
      `;
      grid.appendChild(box);
      const canvas = box.querySelector("canvas");
      const ctrl = attachScratchLayer(canvas, {
        theme: "gold",
        label: `0${idx + 1}`,
        subLabel: "SCRATCH",
        brush: 30,
        threshold: 0.42,
        onReveal: checkBingoWin,
      });
      ctrl.paint();
      bingoControllers.push(ctrl);
    });
  }

  $("revealAllBingoBtn").addEventListener("click", () => {
    bingoControllers.forEach((c) => c.reveal());
  });

  $("resetBingoBtn").addEventListener("click", () => {
    bingoWon = false;
    $("jackpotBanner").classList.add("hidden");
    $("bingoGrid")
      .querySelectorAll(".bingo-cell")
      .forEach((el) => el.classList.remove("is-win-lit"));
    bingoControllers.forEach((c) => c.paint());
  });

  $("downloadJackpotBtn").addEventListener("click", () => {
    downloadCardAsPng({
      filename: "two-year-vip-jackpot.png",
      tag: bingoCfg.ticketTag,
      title: bingoCfg.revealTitle,
      lines: (bingoCfg.revealDetails || []).map((d) => `${d.label}：${d.value}`),
      footer: bingoCfg.revealNote,
    });
  });

  // --- (H) TAB 2: Blind-Box Coupons ---
  function initCoupons() {
    if (couponsInitialized) return;
    couponsInitialized = true;
    const grid = $("couponsGrid");
    grid.innerHTML = "";

    (surpriseCfg.coupons || []).forEach((coupon, idx) => {
      const card = document.createElement("div");
      card.className = "coupon-card";
      card.innerHTML = `
        <div class="coupon-underlay">
          <div>
            <div class="coupon-top mono">
              <span>${escapeHtml(coupon.code)}</span>
              <span>${escapeHtml(coupon.tag)}</span>
            </div>
            <h4 class="coupon-title">${escapeHtml(coupon.title)}</h4>
            <p class="coupon-desc">${escapeHtml(coupon.desc)}</p>
          </div>
          <div class="coupon-footer">
            <span class="coupon-valid">${escapeHtml(coupon.valid)}</span>
            <button class="coupon-save-btn" type="button">⬇ 存圖</button>
          </div>
        </div>
        <canvas class="scratch-canvas" aria-label="盲盒兌換券 ${idx + 1}"></canvas>
      `;
      grid.appendChild(card);

      card.querySelector(".coupon-save-btn").addEventListener("click", () => {
        downloadCardAsPng({
          filename: `anniversary-coupon-0${idx + 1}.png`,
          tag: `${coupon.code} · ${coupon.tag}`,
          title: coupon.title,
          lines: [coupon.desc],
          footer: coupon.valid,
        });
      });

      const canvas = card.querySelector("canvas");
      const ctrl = attachScratchLayer(canvas, {
        theme: "gold",
        label: `✦ 盲盒兌換券 #${idx + 1} ✦`,
        subLabel: "SCRATCH TO UNLOCK",
        brush: 36,
        threshold: 0.42,
        onReveal: () => playWinChime(),
      });
      ctrl.paint();
    });
  }

  // --- (I) TAB 3: Darkroom Photo Developer ---
  const darkroomCfg = surpriseCfg.darkroom || {};
  $("darkroomEyebrow").textContent = darkroomCfg.eyebrow || "DARKROOM DEVELOPER · 35MM";
  $("darkroomHint").textContent = darkroomCfg.hint || "";
  $("darkroomCaption").textContent = darkroomCfg.caption || "";

  let darkroomCtrl = null;
  function initDarkroom() {
    if (darkroomInitialized) return;
    darkroomInitialized = true;
    const wrap = $("darkroomPhotoWrap");
    wrap.innerHTML = "";
    wrap.appendChild(
      createMediaElement({
        image: darkroomCfg.image,
        title: darkroomCfg.secretCode || "SECRET PHOTO",
        mood: "sunset",
        hint: "在 config.js 的 darkroom.image 放入秘密照片",
      })
    );

    const canvas = $("darkroomCanvas");
    darkroomCtrl = attachScratchLayer(canvas, {
      theme: "darkroom",
      label: "✦ 塗抹暗房顯影液洗出秘密底片 ✦",
      subLabel: darkroomCfg.secretCode || "35MM DARKROOM",
      brush: 44,
      threshold: 0.45,
      onReveal: () => {
        $("darkroomCaption").classList.remove("hidden");
        $("developAllBtn").classList.add("hidden");
        $("resetDarkroomBtn").classList.remove("hidden");
        launchGrandCelebration();
      },
    });
    darkroomCtrl.paint();
  }

  $("developAllBtn").addEventListener("click", () => {
    if (darkroomCtrl) darkroomCtrl.reveal();
  });

  $("resetDarkroomBtn").addEventListener("click", () => {
    $("darkroomCaption").classList.add("hidden");
    $("developAllBtn").classList.remove("hidden");
    $("resetDarkroomBtn").classList.add("hidden");
    if (darkroomCtrl) darkroomCtrl.paint();
  });

  /* ==================== 11. FOOTER ==================== */
  $("footerQuote").textContent = (cfg.footer && cfg.footer.quote) || "";
  $("footerCredit").textContent = (cfg.footer && cfg.footer.credit) || "";

  /* ==================== 12. SCROLL REVEAL ==================== */
  const revealTargets = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  }

  /* ==================== 13. CINEMA PROGRESS BAR, AMBIENT GOLD DUST & CLICK SPARKLES ==================== */
  const scrollProgressEl = $("scrollProgress");
  if (scrollProgressEl) {
    const updateScrollProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      scrollProgressEl.style.width = `${pct}%`;
    };
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    updateScrollProgress();
  }

  const ambientCanvas = $("ambientCanvas");
  if (ambientCanvas) {
    const actx = ambientCanvas.getContext("2d");
    let aw = 0;
    let ah = 0;

    function resizeAmbient() {
      aw = ambientCanvas.width = window.innerWidth;
      ah = ambientCanvas.height = window.innerHeight;
    }
    resizeAmbient();
    window.addEventListener("resize", resizeAmbient);

    // Floating cinema dust motes & soft warm bokeh
    const dustCount = Math.min(48, Math.max(24, Math.floor(window.innerWidth / 28)));
    const dust = Array.from({ length: dustCount }, () => ({
      x: Math.random() * aw,
      y: Math.random() * ah,
      r: Math.random() * 2.4 + 0.7,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.15 - Math.random() * 0.35,
      alpha: 0.14 + Math.random() * 0.32,
      twinkle: Math.random() * Math.PI * 2,
      isBokeh: Math.random() > 0.84,
    }));

    // Interactive cursor trail & click bursts
    const bursts = [];
    let lastTrailAt = 0;

    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        const now = performance.now();
        if (now - lastTrailAt < 34) return;
        lastTrailAt = now;
        if (bursts.length < 140) {
          bursts.push({
            x: e.clientX + (Math.random() - 0.5) * 8,
            y: e.clientY + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 0.6,
            vy: -0.4 - Math.random() * 0.6,
            size: 1.5 + Math.random() * 2.2,
            alpha: 0.75,
            decay: 0.025,
            symbol: Math.random() > 0.75 ? "✦" : null,
            color: Math.random() > 0.4 ? "#f3dc9d" : "#d4af37",
          });
        }
      },
      { passive: true }
    );

    window.addEventListener(
      "pointerdown",
      (e) => {
        const count = 12;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + Math.random() * 0.35;
          const speed = 1.4 + Math.random() * 3.2;
          bursts.push({
            x: e.clientX,
            y: e.clientY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.8,
            size: 8 + Math.random() * 7,
            alpha: 0.95,
            decay: 0.022,
            symbol: i % 3 === 0 ? "♥" : "✦",
            color: i % 3 === 0 ? "#e88b94" : "#f3dc9d",
          });
        }
      },
      { passive: true }
    );

    function animateAmbient() {
      actx.clearRect(0, 0, aw, ah);

      // Draw ambient gold dust & soft bokeh
      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        d.x += d.vx;
        d.y += d.vy;
        d.twinkle += 0.02;
        if (d.y < -20) {
          d.y = ah + 20;
          d.x = Math.random() * aw;
        }
        if (d.x < -20) d.x = aw + 20;
        if (d.x > aw + 20) d.x = -20;

        const a = d.alpha * (0.65 + 0.35 * Math.sin(d.twinkle));
        if (d.isBokeh) {
          const r = d.r * 9;
          const g = actx.createRadialGradient(d.x, d.y, 0, d.x, d.y, r);
          g.addColorStop(0, `rgba(236, 208, 139, ${a * 0.45})`);
          g.addColorStop(1, "rgba(236, 208, 139, 0)");
          actx.fillStyle = g;
          actx.beginPath();
          actx.arc(d.x, d.y, r, 0, Math.PI * 2);
          actx.fill();
        } else {
          actx.globalAlpha = a;
          actx.fillStyle = "#ecd08b";
          actx.beginPath();
          actx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          actx.fill();
        }
      }

      // Draw cursor trail & click bursts
      for (let i = bursts.length - 1; i >= 0; i--) {
        const p = bursts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.alpha -= p.decay;
        if (p.alpha <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        actx.globalAlpha = p.alpha;
        actx.fillStyle = p.color;
        if (p.symbol) {
          actx.font = `${p.size}px serif`;
          actx.fillText(p.symbol, p.x, p.y);
        } else {
          actx.beginPath();
          actx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          actx.fill();
        }
      }

      actx.globalAlpha = 1;
      requestAnimationFrame(animateAmbient);
    }

    requestAnimationFrame(animateAmbient);
  }

  /* ==================== 14. 35MM COUNTDOWN INTRO, FUN DOCK & 3D CARD TILT ==================== */
  // (A) Classic 35mm Cinema Countdown Intro (3 -> 2 -> 1 -> Fade Out)
  const cinemaIntro = $("cinemaIntro");
  const countdownNum = $("countdownNum");
  if (cinemaIntro && countdownNum) {
    let introClosed = false;
    const closeIntro = () => {
      if (introClosed) return;
      introClosed = true;
      cinemaIntro.classList.add("is-done");
    };

    const seq = ["3", "2", "1", "II"];
    let step = 0;
    const timer = setInterval(() => {
      step++;
      if (step < seq.length) {
        countdownNum.textContent = seq[step];
      } else {
        clearInterval(timer);
        closeIntro();
      }
    }, 520);

    cinemaIntro.addEventListener("click", () => {
      clearInterval(timer);
      closeIntro();
    });
  }

  // (B) Floating Fun Dock: Fireworks & Love Note Bubbles
  const fireworksBtn = $("fireworksBtn");
  if (fireworksBtn) {
    fireworksBtn.addEventListener("click", () => {
      launchGrandCelebration();
    });
  }

  const loveMessages = [
    "QQ寶兩周年快樂 ♥",
    "這兩年最幸運的事就是遇見妳 ✦",
    "下一站：曼谷自由行 ✈️",
    "999+ 次抱抱親親持續累積中 ♥",
    "有妳在的地方，去哪裡都像在度假",
    "永遠當妳的專屬司機與攝影師 📸",
    "730 天只是我們電影的前奏 🎬",
    "以後也要一起吃遍全世界美食 🍜",
    "妳是我最安心的靠岸 ♥",
    "三周年、五周年、十周年都要在一起 ✨",
  ];

  const loveBubbleBtn = $("loveBubbleBtn");
  const bubbleStage = $("bubbleStage");
  let lastMsgIdx = -1;

  function spawnLoveBubble() {
    if (!bubbleStage) return;
    let idx = Math.floor(Math.random() * loveMessages.length);
    if (idx === lastMsgIdx) idx = (idx + 1) % loveMessages.length;
    lastMsgIdx = idx;

    const el = document.createElement("div");
    el.className = "love-bubble";
    el.textContent = loveMessages[idx];
    const leftPct = 10 + Math.random() * 68;
    el.style.left = `${leftPct}%`;
    bubbleStage.appendChild(el);
    setTimeout(() => el.remove(), 5500);
  }

  if (loveBubbleBtn) {
    loveBubbleBtn.addEventListener("click", () => {
      spawnLoveBubble();
      playWinChime();
    });
  }

  // (C) 3D Magnetic Tilt + Champagne Glare on Cards (Desktop Pointer)
  function attach3DTilt(selector) {
    document.querySelectorAll(selector).forEach((card) => {
      if (card.dataset.tiltReady) return;
      card.dataset.tiltReady = "1";
      card.style.transformStyle = "preserve-3d";

      const glare = document.createElement("div");
      glare.className = "tilt-glare";
      card.appendChild(glare);

      card.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rotY = (px - 0.5) * 10;
        const rotX = (0.5 - py) * 10;
        card.style.transform = `perspective(750px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px) scale(1.015)`;
        glare.style.opacity = "1";
        glare.style.background = `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255, 244, 206, 0.24), transparent 62%)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
        glare.style.opacity = "0";
      });
    });
  }

  attach3DTilt(".polaroid-card, .film-frame, .envelope-card, .stat-card");

  /* ==================== 15. CHAPTER III: TIME CAPSULE, WISHLIST & SIGNATURE ==================== */
  const ch3Cfg = cfg.chapter3 || {};
  if ($("ch3Eyebrow")) $("ch3Eyebrow").textContent = ch3Cfg.sectionEyebrow || "";
  if ($("ch3Title")) $("ch3Title").textContent = ch3Cfg.sectionTitle || "";
  if ($("ch3Subtitle")) $("ch3Subtitle").textContent = ch3Cfg.subtitle || "";

  // (A) Time Capsule
  const capsuleInput = $("capsuleInput");
  const capsuleStatus = $("capsuleStatus");
  const CAPSULE_KEY = "anniv_year3_capsule_v1";

  if (capsuleInput) {
    if (ch3Cfg.capsulePlaceholder) capsuleInput.placeholder = ch3Cfg.capsulePlaceholder;
    try {
      const saved = localStorage.getItem(CAPSULE_KEY);
      if (saved) capsuleInput.value = saved;
    } catch {}
    capsuleInput.addEventListener("input", () => {
      try {
        localStorage.setItem(CAPSULE_KEY, capsuleInput.value);
      } catch {}
    });
  }

  function wrapCanvasText(ctx, text, x, startY, maxWidth, lineHeight, maxLines) {
    const paragraphs = String(text || "").split(/\r?\n/);
    let y = startY;
    let linesDrawn = 0;

    for (const para of paragraphs) {
      let line = "";
      for (const ch of para) {
        const test = line + ch;
        if (ctx.measureText(test).width > maxWidth && line !== "") {
          ctx.fillText(line, x, y);
          y += lineHeight;
          linesDrawn++;
          line = ch;
          if (linesDrawn >= maxLines) return;
        } else {
          line = test;
        }
      }
      if (line) {
        ctx.fillText(line, x, y);
        y += lineHeight;
        linesDrawn++;
        if (linesDrawn >= maxLines) return;
      }
    }
  }

  if ($("sealCapsuleBtn")) {
    $("sealCapsuleBtn").addEventListener("click", () => {
      const msg = (capsuleInput && capsuleInput.value.trim()) || "";
      if (!msg) {
        capsuleStatus.textContent = "先寫下至少一句給明年我們的話再封存喔 ✨";
        capsuleInput && capsuleInput.focus();
        return;
      }

      const c = document.createElement("canvas");
      c.width = 920;
      c.height = 580;
      const g = c.getContext("2d");

      const bg = g.createLinearGradient(0, 0, 920, 580);
      bg.addColorStop(0, "#1c1610");
      bg.addColorStop(1, "#0b0907");
      g.fillStyle = bg;
      g.fillRect(0, 0, 920, 580);

      g.strokeStyle = "#d4af37";
      g.lineWidth = 3;
      g.strokeRect(24, 24, 872, 532);
      g.strokeStyle = "rgba(212, 175, 55, 0.35)";
      g.lineWidth = 1;
      g.strokeRect(36, 36, 848, 508);

      g.fillStyle = "#d4af37";
      g.font = '500 18px "JetBrains Mono", monospace';
      g.fillText("TIME CAPSULE · OPEN ON 2027.12.06", 64, 86);

      g.textAlign = "right";
      g.fillStyle = "#bfb5a4";
      g.fillText(`${cfg.meta.partnerA || ""} & ${cfg.meta.partnerB || ""}`, 856, 86);
      g.textAlign = "left";

      g.fillStyle = "#ecd08b";
      g.font = '700 30px "Noto Serif TC", serif';
      g.fillText("寫給三周年的我們 ✦", 64, 146);

      g.fillStyle = "#f5efe4";
      g.font = '400 22px "Noto Sans TC", sans-serif';
      wrapCanvasText(g, msg, 64, 206, 792, 38, 7);

      g.strokeStyle = "rgba(212, 175, 55, 0.25)";
      g.beginPath();
      g.moveTo(64, 488);
      g.lineTo(856, 488);
      g.stroke();

      g.fillStyle = "#bfb5a4";
      g.font = '400 16px "JetBrains Mono", monospace';
      g.fillText("SEALED ON 2026.12.06 · CHAPTER II → CHAPTER III", 64, 524);

      const link = document.createElement("a");
      link.download = "time-capsule-2027.png";
      link.href = c.toDataURL("image/png");
      link.click();

      capsuleStatus.textContent = "✦ 已封存並下載時光膠囊卡！明年 2027/12/6 一起打開看";
      launchGrandCelebration();
    });
  }

  // (B) Year-3 Interactive Wishlist
  const wishListEl = $("wishList");
  const wishCountLabel = $("wishCountLabel");
  const WISH_KEY = "anniv_year3_wishlist_v1";

  let wishes = (ch3Cfg.wishlist || []).map((text) => ({ text, done: false }));
  try {
    const savedWishes = JSON.parse(localStorage.getItem(WISH_KEY) || "null");
    if (Array.isArray(savedWishes) && savedWishes.length > 0) {
      wishes = savedWishes;
    }
  } catch {}

  function saveWishes() {
    try {
      localStorage.setItem(WISH_KEY, JSON.stringify(wishes));
    } catch {}
  }

  function renderWishes() {
    if (!wishListEl) return;
    wishListEl.innerHTML = "";
    let doneCount = 0;
    wishes.forEach((w, idx) => {
      if (w.done) doneCount++;
      const li = document.createElement("li");
      li.className = `wish-item${w.done ? " is-done" : ""}`;
      li.innerHTML = `
        <span class="wish-check">${w.done ? "✓" : ""}</span>
        <span>${escapeHtml(w.text)}</span>
      `;
      li.addEventListener("click", () => {
        wishes[idx].done = !wishes[idx].done;
        saveWishes();
        renderWishes();
        if (wishes[idx].done) playWinChime();
      });
      wishListEl.appendChild(li);
    });
    if (wishCountLabel) {
      wishCountLabel.textContent = `${doneCount} / ${wishes.length}`;
    }
  }

  renderWishes();

  if ($("wishForm")) {
    $("wishForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("wishInput");
      const val = (input && input.value.trim()) || "";
      if (!val) return;
      wishes.push({ text: val, done: true });
      input.value = "";
      saveWishes();
      renderWishes();
      playWinChime();
    });
  }

  // (C) Premiere Signature Certificate Pad
  const sigCanvas = $("sigCanvas");
  const sigWatermark = $("sigWatermark");
  if (sigCanvas) {
    const sctx = sigCanvas.getContext("2d");
    let sigColor = "#ecd08b";
    let sigDrawing = false;
    let sigLast = null;

    function sizeSigCanvas() {
      const rect = sigCanvas.parentElement.getBoundingClientRect();
      sigCanvas.width = Math.max(300, Math.floor(rect.width));
      sigCanvas.height = Math.max(200, Math.floor(rect.height));
    }
    sizeSigCanvas();

    function getSigPos(e) {
      const rect = sigCanvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * sigCanvas.width,
        y: ((e.clientY - rect.top) / rect.height) * sigCanvas.height,
      };
    }

    sigCanvas.addEventListener("pointerdown", (e) => {
      sigDrawing = true;
      sigLast = getSigPos(e);
      sigCanvas.setPointerCapture(e.pointerId);
      if (sigWatermark) sigWatermark.classList.add("is-hidden");
    });

    sigCanvas.addEventListener("pointermove", (e) => {
      if (!sigDrawing) return;
      const pt = getSigPos(e);
      sctx.strokeStyle = sigColor;
      sctx.lineWidth = 3.2;
      sctx.lineCap = "round";
      sctx.lineJoin = "round";
      sctx.shadowColor = sigColor;
      sctx.shadowBlur = 4;
      sctx.beginPath();
      sctx.moveTo(sigLast.x, sigLast.y);
      sctx.lineTo(pt.x, pt.y);
      sctx.stroke();
      sigLast = pt;
    });

    const endSig = () => {
      sigDrawing = false;
      sigLast = null;
    };
    sigCanvas.addEventListener("pointerup", endSig);
    sigCanvas.addEventListener("pointercancel", endSig);

    document.querySelectorAll(".ink-dot").forEach((btn) => {
      btn.addEventListener("click", () => {
        sigColor = btn.dataset.color || "#ecd08b";
        document.querySelectorAll(".ink-dot").forEach((b) => b.classList.toggle("is-active", b === btn));
      });
    });

    if ($("clearSigBtn")) {
      $("clearSigBtn").addEventListener("click", () => {
        sctx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
        if (sigWatermark) sigWatermark.classList.remove("is-hidden");
      });
    }

    if ($("downloadSigBtn")) {
      $("downloadSigBtn").addEventListener("click", () => {
        const out = document.createElement("canvas");
        out.width = 960;
        out.height = 580;
        const g = out.getContext("2d");

        const bg = g.createLinearGradient(0, 0, 960, 580);
        bg.addColorStop(0, "#1c1711");
        bg.addColorStop(1, "#0b0907");
        g.fillStyle = bg;
        g.fillRect(0, 0, 960, 580);

        g.strokeStyle = "#d4af37";
        g.lineWidth = 3;
        g.strokeRect(24, 24, 912, 532);
        g.strokeStyle = "rgba(212, 175, 55, 0.35)";
        g.lineWidth = 1;
        g.strokeRect(36, 36, 888, 508);

        g.fillStyle = "#d4af37";
        g.font = '500 18px "JetBrains Mono", monospace';
        g.fillText("2ND ANNIVERSARY PREMIERE CERTIFICATE · VIP GUEST", 64, 86);

        g.fillStyle = "#ecd08b";
        g.font = '700 32px "Noto Serif TC", serif';
        g.fillText(`${cfg.meta.partnerA || ""} & ${cfg.meta.partnerB || ""} · 兩周年觀影紀念證書`, 64, 142);

        g.fillStyle = "rgba(10, 9, 8, 0.72)";
        g.fillRect(64, 172, 832, 286);
        g.strokeStyle = "rgba(212, 175, 55, 0.32)";
        g.strokeRect(64, 172, 832, 286);

        // Draw her actual signature onto the certificate
        g.drawImage(sigCanvas, 64, 172, 832, 286);

        g.fillStyle = "#bfb5a4";
        g.font = '400 16px "JetBrains Mono", monospace';
        g.fillText("DATE: 2026.12.06 · CHAPTER II · TO BE CONTINUED", 64, 514);

        const link = document.createElement("a");
        link.download = "two-year-premiere-certificate.png";
        link.href = out.toDataURL("image/png");
        link.click();

        launchGrandCelebration();
      });
    }
  }
})();
