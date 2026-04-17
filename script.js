const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });
}

document.querySelectorAll(".workshop-duo-carousel").forEach((root) => {
  const track = root.querySelector(".carousel-pairs-track");
  const pairs = root.querySelectorAll(".carousel-pair");
  const dotsWrap = root.querySelector(".carousel-dots");
  if (!track || pairs.length === 0 || !dotsWrap) return;

  const n = pairs.length;
  let current = 0;
  let autoPlay = null;

  track.style.width = `${n * 100}%`;
  pairs.forEach((pair) => {
    pair.style.flex = `0 0 ${100 / n}%`;
  });

  dotsWrap.innerHTML = "";
  for (let i = 0; i < n; i += 1) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "dot";
    dot.setAttribute("aria-label", `Go to pair ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(dot);
  }

  const dots = () => dotsWrap.querySelectorAll(".dot");

  function updateDots() {
    dots().forEach((d, i) => d.classList.toggle("active", i === current));
  }

  function goTo(index) {
    current = ((index % n) + n) % n;
    track.style.transform = `translateX(-${(current * 100) / n}%)`;
    updateDots();
  }

  function next() {
    goTo(current + 1);
  }

  function startAuto() {
    if (autoPlay) clearInterval(autoPlay);
    autoPlay = setInterval(next, 4500);
  }

  goTo(0);
  startAuto();
});


// Client work rotators: images and optional videos in the same card.
const projectCards = document.querySelectorAll(".project-card");
projectCards.forEach((card) => {
  const media = card.querySelector(".project-media");
  if (!media) return;
  const slides = media.querySelectorAll("img.project-image, video");
  if (slides.length <= 1) return;

  let active = 0;
  const delay = Number(card.dataset.rotateMs || 5000);

  function setActive(index) {
    slides.forEach((el, i) => {
      const on = i === index;
      el.classList.toggle("active", on);
      if (el.tagName === "VIDEO") {
        if (on) el.play().catch(() => {});
        else el.pause();
      }
    });
  }

  setActive(0);

  setInterval(() => {
    active = (active + 1) % slides.length;
    setActive(active);
  }, delay);
});

document.querySelectorAll(".project-media > video:only-child").forEach((v) => {
  v.play().catch(() => {});
});

const animated = document.querySelectorAll(
  ".card, .timeline-item, .stats div, .project-card, .inquiry-card, .inquiry-accordion"
);
animated.forEach((el) => el.classList.add("fade-in"));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  { threshold: 0.15 }
);

animated.forEach((el) => observer.observe(el));

// Contact: Discord webhook (exposed URL — rotate webhook in Discord if abused)
const DISCORD_INQUIRY_WEBHOOK =
  "https://discord.com/api/webhooks/1494699585023512616/hnjnzwp_-PaDvF6FndU2Ele5V8E4D4jQa2QbFvaPOozOBQEwWB1crbpDP9yes3XpB35F";

const inquiryForm = document.getElementById("inquiry-form");
if (inquiryForm) {
  const statusEl = document.getElementById("inquiry-status");
  const submitBtn = document.getElementById("inquiry-submit");
  const fallback = document.getElementById("inquiry-fallback");
  const fallbackPre = document.getElementById("inquiry-fallback-pre");
  const copyBtn = document.getElementById("inquiry-copy");
  const mailtoBtn = document.getElementById("inquiry-mailto");

  let lastSubmit = 0;

  function truncate(str, max) {
    const s = String(str || "");
    return s.length <= max ? s : `${s.slice(0, max - 1)}…`;
  }

  function buildPlainText(data) {
    return [
      "**New project inquiry — O&N Modding**",
      "",
      `**Project:** ${data.project_name}`,
      `**Category:** ${data.category}`,
      `**Budget (€):** ${data.budget}`,
      `**Discord:** ${data.discord_username}`,
      "",
      "**Description:**",
      data.project_description,
    ]
      .filter(Boolean)
      .join("\n");
  }

  function buildEmbedPayload(data) {
    const color = 0x7c5cff;
    return {
      embeds: [
        {
          title: "New project inquiry",
          description: truncate(data.project_description, 3800),
          color,
          fields: [
            { name: "Project", value: truncate(data.project_name, 256), inline: true },
            { name: "Category", value: truncate(data.category, 80), inline: true },
            { name: "Budget (€)", value: truncate(data.budget, 80), inline: true },
            { name: "Discord", value: truncate(data.discord_username, 80), inline: true },
          ],
          footer: { text: "O&N Modding — contact form" },
          timestamp: new Date().toISOString(),
        },
      ],
    };
  }

  inquiryForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const now = Date.now();
    if (now - lastSubmit < 4000) {
      statusEl.textContent = "Please wait a few seconds before sending again.";
      statusEl.className = "inquiry-status err";
      return;
    }

    const fd = new FormData(inquiryForm);
    const data = {
      project_name: String(fd.get("project_name") || "").trim(),
      project_description: String(fd.get("project_description") || "").trim(),
      category: String(fd.get("category") || "").trim(),
      budget: String(fd.get("budget") || "").trim(),
      discord_username: String(fd.get("discord_username") || "").trim(),
    };

    if (
      !data.project_name ||
      !data.project_description ||
      !data.category ||
      !data.budget ||
      !data.discord_username
    ) {
      statusEl.textContent = "Please fill in all required fields.";
      statusEl.className = "inquiry-status err";
      return;
    }

    fallback.classList.remove("visible");
    statusEl.textContent = "Sending…";
    statusEl.className = "inquiry-status";
    submitBtn.disabled = true;

    const plain = buildPlainText(data);
    const payload = buildEmbedPayload(data);

    const showFallback = () => {
      fallbackPre.textContent = plain;
      fallback.classList.add("visible");
      const mail = "contact@ondayzmods.dev";
      const subject = encodeURIComponent(`Project inquiry: ${data.project_name}`);
      const body = encodeURIComponent(plain);
      mailtoBtn.href = `mailto:${mail}?subject=${subject}&body=${body}`;
    };

    try {
      const res = await fetch(DISCORD_INQUIRY_WEBHOOK, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const t = await res.text().catch(() => "");
        throw new Error(t || `HTTP ${res.status}`);
      }

      lastSubmit = Date.now();
      statusEl.textContent = "Sent — we will get back to you on Discord.";
      statusEl.className = "inquiry-status ok";
      inquiryForm.reset();
    } catch {
      lastSubmit = Date.now();
      statusEl.textContent = "Could not send automatically. Use copy or email below.";
      statusEl.className = "inquiry-status err";
      showFallback();
    } finally {
      submitBtn.disabled = false;
    }
  });

  if (copyBtn && fallbackPre) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(fallbackPre.textContent || "");
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
          copyBtn.textContent = "Copy message";
        }, 2000);
      } catch {
        copyBtn.textContent = "Select & copy manually";
      }
    });
  }
}
