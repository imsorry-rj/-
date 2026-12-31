document.addEventListener("DOMContentLoaded", () => {
  const fadeElements = document.querySelectorAll(".fade-in");
  const progressBar = document.getElementById("scroll-progress");
  const audio = document.getElementById("bg-music");

  // 1. Trigger hero elements gently on initial load
  const heroElements = document.querySelectorAll(".hero .fade-in");
  heroElements.forEach((el, index) => {
    setTimeout(() => {
      el.classList.add("is-visible");
    }, 150 + index * 200);
  });

  // 2. Fade in sections as they enter the viewport
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    fadeElements.forEach((el) => {
      if (!el.closest(".hero")) {
        observer.observe(el);
      }
    });
  } else {
    fadeElements.forEach((el) => el.classList.add("is-visible"));
  }

  // 3. Scroll progress bar
  const updateProgress = () => {
    const scrollTop = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = `${progress}%`;
  };

  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // 4. Full Media Player with Playlist & Autoplay Fallback
  const playlist = [
    {
      title: "คนรัก",
      artist: "34XP",
      src: "media/song1.mp3",
      artwork: "media/cover1.png",
    },
    {
      title: "everything",
      artist: "34XP",
      src: "media/song2.mp3",
      artwork: "media/cover2.png",
    },
    // Add more tracks here as needed
  ];

  const artworkEl = document.getElementById("track-artwork");
  const titleEl = document.getElementById("track-title");
  const artistEl = document.getElementById("track-artist");
  const playPauseBtn = document.getElementById("play-pause-btn");
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");
  const muteBtn = document.getElementById("mute-btn");
  const volumeSlider = document.getElementById("volume-slider");

  let currentTrackIndex = 0;
  let lastVolume = 0.05;

  function loadTrack(index) {
    const track = playlist[index];
    audio.src = track.src;
    artworkEl.src = track.artwork;
    artworkEl.alt = `${track.title} by ${track.artist}`;
    titleEl.textContent = track.title;
    artistEl.textContent = track.artist;
  }

  function playTrack() {
    audio
      .play()
      .then(() => {
        playPauseBtn.textContent = "❚❚";
        playPauseBtn.setAttribute("aria-label", "Pause music");
      })
      .catch(() => {
        // Browser blocked autoplay until first user interaction
        playPauseBtn.textContent = "▶";
        playPauseBtn.setAttribute("aria-label", "Play music");
      });
  }

  function pauseTrack() {
    audio.pause();
    playPauseBtn.textContent = "▶";
    playPauseBtn.setAttribute("aria-label", "Play music");
  }

  if (audio && playlist.length > 0) {
    audio.volume = parseFloat(volumeSlider.value);
    loadTrack(currentTrackIndex);

    // Attempt autoplay immediately on load
    playTrack();

    // If blocked by the browser, start playing on the user's first tap/click anywhere
    const startOnInteraction = () => {
      if (audio.paused) {
        playTrack();
      }
      document.removeEventListener("pointerdown", startOnInteraction);
      document.removeEventListener("click", startOnInteraction);
      document.removeEventListener("touchstart", startOnInteraction);
    };
    document.addEventListener("pointerdown", startOnInteraction, { once: true });
    document.addEventListener("click", startOnInteraction, { once: true });
    document.addEventListener("touchstart", startOnInteraction, { once: true });

    // Play / Pause button
    playPauseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (audio.paused) {
        playTrack();
      } else {
        pauseTrack();
      }
    });

    // Previous track
    prevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      currentTrackIndex =
        (currentTrackIndex - 1 + playlist.length) % playlist.length;
      loadTrack(currentTrackIndex);
      playTrack();
    });

    // Next track
    nextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
      loadTrack(currentTrackIndex);
      playTrack();
    });

    // Auto-advance to the next song when the current one ends
    audio.addEventListener("ended", () => {
      currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
      loadTrack(currentTrackIndex);
      playTrack();
    });

    // Volume slider
    volumeSlider.addEventListener("input", (e) => {
      const vol = parseFloat(e.target.value);
      audio.volume = vol;
      audio.muted = vol === 0;
      muteBtn.textContent = vol === 0 ? "🔇" : "🔊";
      if (vol > 0) lastVolume = vol;
    });

    // Mute toggle
    muteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (audio.muted || audio.volume === 0) {
        audio.muted = false;
        audio.volume = lastVolume || 0.05;
        volumeSlider.value = audio.volume;
        muteBtn.textContent = "🔊";
      } else {
        lastVolume = audio.volume;
        audio.muted = true;
        volumeSlider.value = 0;
        muteBtn.textContent = "🔇";
      }
    });
  }

  // 5. Auto-Updating Sunset Gallery & "Last Updated" Date via GitHub API
  // Replace these two values with your actual GitHub username and repo name:
  const GITHUB_USERNAME = "imsorry-rj";
  const REPO_NAME = "-";
  const GALLERY_FOLDER = "gallery";

  const galleryGrid = document.getElementById("gallery-grid");
  const lastUpdatedEl = document.getElementById("last-updated");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  // Turns a filename like "December_18_2026.jpg" into "December 18 2026"
  function formatCaption(filename) {
    return filename
      .replace(/\.[^/.]+$/, "") // Remove file extension (.jpg, .png, etc.)
      .replace(/[-_]+/g, " ")   // Turn dashes/underscores into spaces
      .trim();
  }

  // Lightbox close handlers
  if (lightbox && lightboxClose) {
    const closeLightbox = () => {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
    };

    lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeLightbox();
    });
  }

  // Automatically load all images from the GitHub gallery/ folder (newest date first)
  async function loadGitHubGallery() {
    if (!galleryGrid) return;

    const apiUrl = `https://api.github.com/repos/${GITHUB_USERNAME}/${REPO_NAME}/contents/${GALLERY_FOLDER}`;

    try {
      const response = await fetch(apiUrl);
      if (!response.ok) throw new Error("Could not fetch gallery folder");

      const files = await response.json();
      const imageFiles = files
        .filter((file) => /\.(jpe?g|png|webp|gif)$/i.test(file.name))
        .sort((a, b) => {
          const dateA = new Date(formatCaption(a.name)).getTime() || 0;
          const dateB = new Date(formatCaption(b.name)).getTime() || 0;

          // Newest date first
          if (dateB !== dateA) return dateB - dateA;

          // Fallback if filenames aren't valid dates
          return b.name.localeCompare(a.name);
        });

      imageFiles.forEach((file) => {
        const captionText = formatCaption(file.name);

        const card = document.createElement("figure");
        card.className = "gallery-item";

        const img = document.createElement("img");
        img.src = file.download_url;
        img.alt = captionText || "Sunset photograph";
        img.loading = "lazy";

        card.appendChild(img);

        if (captionText) {
          const cap = document.createElement("figcaption");
          cap.className = "gallery-caption";
          cap.textContent = captionText;
          card.appendChild(cap);
        }

        card.addEventListener("click", () => {
          lightboxImg.src = file.download_url;
          lightboxImg.alt = captionText || "Sunset photograph";
          lightboxCaption.textContent = captionText;
          lightbox.classList.add("is-open");
          lightbox.setAttribute("aria-hidden", "false");
        });

        galleryGrid.appendChild(card);
      });
    } catch (err) {
      console.error("Gallery load error:", err);
    }
  }

  // Automatically fetch the latest commit date for the footer
  async function loadLastUpdated() {
    if (!lastUpdatedEl) return;

    const commitsUrl = `https://api.github.com/repos/${GITHUB_USERNAME}/${REPO_NAME}/commits?per_page=1`;

    try {
      const response = await fetch(commitsUrl);
      if (!response.ok) throw new Error("Could not fetch commit date");

      const commits = await response.json();
      if (commits.length > 0) {
        const date = new Date(commits[0].commit.committer.date);
        lastUpdatedEl.textContent = date.toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });
      }
    } catch (err) {
      lastUpdatedEl.textContent = "December 28, 2026";
    }
  }

  loadGitHubGallery();
  loadLastUpdated();
});