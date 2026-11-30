document.addEventListener("DOMContentLoaded", () => {
  initSciFiCanvas();
  initMobileNav();
  initImageFallback();
  initHomepageMusicPlayer();
  initPortfolioModal();
  initStarRatingAndComments();
});

/* Sci-Fi Science Constellation & Particle Canvas */
function initSciFiCanvas() {
  const canvas = document.getElementById("scifi-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  const nodes = Array.from({ length: 55 }, (_, i) => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.6,
    vy: (Math.random() - 0.5) * 0.6,
    r: Math.random() * 2.1 + 1,
    color: i % 3 === 0 ? "#22d3ee" : "#e879f9"
  }));

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;

      if (a.x < 0 || a.x > w) a.vx *= -1;
      if (a.y < 0 || a.y > h) a.vy *= -1;

      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = a.color;
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 125) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(192, 132, 252, ${0.42 * (1 - dist / 125)})`;
          ctx.lineWidth = 0.7;
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
}

/* Mobile Menu Toggle */
function initMobileNav() {
  const toggle = document.getElementById("menu-toggle");
  const links = document.getElementById("nav-links");
  if (!toggle || !links) return;
  toggle.addEventListener("click", () => links.classList.toggle("open"));
}

/* Automatic Fallback if user placed images/videos inside root images/ or videos/ */
function initImageFallback() {
  document.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", function handleErr() {
      if (this.dataset.retried) return;
      this.dataset.retried = "1";
      const src = this.getAttribute("src") || "";
      if (src.startsWith("assets/images/")) {
        this.src = src.replace("assets/images/", "images/");
      } else if (src.startsWith("images/")) {
        this.src = src.replace("images/", "assets/images/");
      }
    });
  });

  document.querySelectorAll("video source").forEach((source) => {
    source.addEventListener("error", function handleVidErr() {
      if (this.dataset.retried) return;
      this.dataset.retried = "1";
      const src = this.getAttribute("src") || "";
      const videoEl = this.parentElement;
      if (src.startsWith("assets/videos/")) {
        this.src = src.replace("assets/videos/", "videos/");
      } else if (src.startsWith("videos/")) {
        this.src = src.replace("videos/", "assets/videos/");
      }
      if (videoEl && typeof videoEl.load === "function") {
        videoEl.load();
      }
    });
  });
}

/* Homepage Background Music Player (4 Files, No Track List Shown) */
function initHomepageMusicPlayer() {
  const audio = document.getElementById("home-audio");
  if (!audio) return;

  const tracks = [
    "assets/audio/birds-of-a-feather.mp4",
    "assets/audio/country.mp3",
    "assets/audio/rockers.mp3",
    "assets/audio/sorry-babe.mp3"
  ];

  let currentIndex = 0;

  const playBtn = document.getElementById("play-pause-btn");
  const prevBtn = document.getElementById("prev-track");
  const nextBtn = document.getElementById("next-track");
  const seekBar = document.getElementById("seek-bar");
  const timeText = document.getElementById("time-display");
  const muteBtn = document.getElementById("mute-btn");
  const volBar = document.getElementById("volume-bar");

  function loadTrack(index, autoPlay = false) {
    currentIndex = (index + tracks.length) % tracks.length;
    audio.src = tracks[currentIndex];
    if (autoPlay) {
      audio.play().catch(() => {});
    }
  }

  playBtn.addEventListener("click", () => {
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  });

  prevBtn.addEventListener("click", () => loadTrack(currentIndex - 1, !audio.paused));
  nextBtn.addEventListener("click", () => loadTrack(currentIndex + 1, !audio.paused));

  audio.addEventListener("play", () => { playBtn.textContent = "⏸"; });
  audio.addEventListener("pause", () => { playBtn.textContent = "▶"; });

  audio.addEventListener("loadedmetadata", () => {
    seekBar.max = audio.duration || 100;
    timeText.textContent = `0:00 / ${formatTime(audio.duration)}`;
  });

  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    seekBar.value = audio.currentTime;
    timeText.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
  });

  seekBar.addEventListener("input", () => {
    audio.currentTime = Number(seekBar.value);
  });

  volBar.addEventListener("input", () => {
    audio.volume = Number(volBar.value);
    audio.muted = audio.volume === 0;
    muteBtn.textContent = audio.muted ? "🔇" : "🔊";
  });

  muteBtn.addEventListener("click", () => {
    audio.muted = !audio.muted;
    muteBtn.textContent = audio.muted ? "🔇" : "🔊";
  });

  audio.addEventListener("ended", () => {
    loadTrack(currentIndex + 1, true);
  });

  function formatTime(sec) {
    if (!sec || Number.isNaN(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  loadTrack(0, false);
}

/* Portfolio Modal Gallery when clicking "View Details ->" */
function initPortfolioModal() {
  const modal = document.getElementById("pf-modal");
  if (!modal) return;

  const modalTitle = document.getElementById("pf-modal-title");
  const modalGallery = document.getElementById("pf-modal-gallery");
  const closeBtn = document.getElementById("pf-modal-close");

  const projectGalleries = {
    "3d": {
      title: "3D Modeling Project — Gallery",
      images: [
        "assets/images/3D model 1.png",
        "assets/images/3D model 2.png"
      ]
    },
    "multimedia": {
      title: "Multimedia Design — Gallery",
      images: [
        "assets/images/Multimedia 1.png",
        "assets/images/Multimedia 2.jpg",
        "assets/images/Multimedia 3.jpg"
      ]
    },
    "ar": {
      title: "AR Project — Gallery",
      images: [
        "assets/images/Ar 1.png",
        "assets/images/AR 2.png"
      ]
    }
  };

  document.querySelectorAll(".view-details-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-project");
      const data = projectGalleries[key];
      if (!data) return;

      modalTitle.textContent = data.title;
      modalGallery.innerHTML = data.images
        .map((path) => {
          const filename = path.split("/").pop();
          return `
            <div class="pf-gallery-item">
              <img src="${path}" alt="${escapeAttr(filename)}" />
              <small>${escapeHTML(filename)}</small>
            </div>
          `;
        })
        .join("");

      /* Re-attach image fallback for dynamically created modal images */
      modalGallery.querySelectorAll("img").forEach((img) => {
        img.addEventListener("error", function () {
          if (this.dataset.retried) return;
          this.dataset.retried = "1";
          this.src = this.src.replace("assets/images/", "images/");
        });
      });

      modal.classList.add("open");
    });
  });

  closeBtn.addEventListener("click", () => modal.classList.remove("open"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });
}

/* Star Rating & Comment Form */
function initStarRatingAndComments() {
  const starButtons = document.querySelectorAll(".star-btn");
  const ratingInput = document.getElementById("rating-value");
  const form = document.getElementById("comment-form");
  const list = document.getElementById("submitted-comments");

  if (starButtons.length && ratingInput) {
    function paintStars(val) {
      starButtons.forEach((b) => {
        const starVal = Number(b.getAttribute("data-star"));
        b.classList.toggle("active", starVal <= val);
      });
    }

    starButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = Number(btn.getAttribute("data-star"));
        ratingInput.value = val;
        paintStars(val);
      });
    });

    paintStars(Number(ratingInput.value) || 5);
  }

  if (form && list) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("c-name").value.trim();
      const email = document.getElementById("c-email").value.trim();
      const stars = Number(ratingInput ? ratingInput.value : 5);
      const message = document.getElementById("c-message").value.trim();

      if (!name || !email || !message) return;

      const starIcons = "★".repeat(stars) + "☆".repeat(Math.max(0, 5 - stars));
      const item = document.createElement("div");
      item.className = "posted-comment-item";
      item.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="color:#fff;">${escapeHTML(name)}</strong>
          <span style="color:#facc15;">${starIcons}</span>
        </div>
        <p style="color:#e9d5ff; font-size:0.88rem; margin-top:0.35rem;">${escapeHTML(message)}</p>
        <small style="color:#c4b5fd; font-size:0.75rem;">${escapeHTML(email)}</small>
      `;

      list.prepend(item);
      form.reset();
      if (ratingInput) {
        ratingInput.value = 5;
        starButtons.forEach((b) => b.classList.toggle("active", Number(b.getAttribute("data-star")) <= 5));
      }
      alert("Thank you! Your comment has been submitted.");
    });
  }
}

function escapeHTML(str) {
  return str.replace(/[&<>"']/g, (m) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[m]));
}

function escapeAttr(str) {
  return str.replace(/"/g, "&quot;");
}