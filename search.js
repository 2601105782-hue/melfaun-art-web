document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.querySelector(".search-input");
  const searchArea = document.querySelector(".search-area");
  if (!searchInput || !searchArea) return;

  const escapeHtml = (str) =>
    str.replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch]));

  const style = document.createElement("style");
  style.textContent = `
    .hidden {
      display: none !important;
    }
    .search-area {
      position: relative;
      z-index: 60;
    }
    .search-dropdown {
      position: absolute;
      top: calc(100% + 6px);
      left: 0;
      right: 0;
      background-color: var(--surface-card, #FFF7FA);
      border: 1.5px solid var(--ink-dark, #4D232E);
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 10px 24px rgba(77, 35, 46, 0.25);
      max-height: 280px;
      overflow-y: auto;
    }
    .search-result-item {
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: 9px 14px;
      text-decoration: none;
      color: var(--ink-dark, #4D232E);
      border-bottom: 1px solid var(--bubblegum, #E2B4C1);
      transition: background-color 0.12s ease, color 0.12s ease;
    }
    .search-result-item:last-child {
      border-bottom: none;
    }
    .search-result-item:hover,
    .search-result-item.active-match {
      background-color: var(--ruby-petals, #A55166);
      color: var(--text-light, #FFF7FA);
    }
    .search-result-title {
      font-size: 13px;
      font-weight: bold;
    }
    .search-result-desc {
      font-size: 11.5px;
      opacity: 0.85;
    }
    .search-empty {
      padding: 10px 14px;
      font-size: 12.5px;
      font-weight: bold;
      color: var(--ink-dark, #4D232E);
    }
  `;
  document.head.appendChild(style);

  const sitePages = [
    {
      title: "Front / Welcome Page",
      desc: "Landing screen, quick entry, and Dark Mode toggle",
      keywords: "front welcome landing start dark mode light theme",
      url: "index.html"
    },
    {
      title: "Home Dashboard",
      desc: "Main studio overview, featured highlights, and quick links",
      keywords: "home dashboard overview studio main",
      url: "home.html"
    },
    {
      title: "Creator Profile",
      desc: "Official Melfauna artist profile, status, and stats",
      keywords: "profile creator melfauna artist bio status",
      url: "profile.html"
    },
    {
      title: "About Melfauna",
      desc: "Artistic background, inspiration, and creative tools",
      keywords: "about story inspiration tools background",
      url: "about.html"
    },
    {
      title: "Artwork Gallery (Page 1)",
      desc: "Browse digital illustrations and open full previews",
      keywords: "gallery artwork illustrations drawings portfolio page 1",
      url: "gallery.html"
    },
    {
      title: "Artwork Gallery (Page 2)",
      desc: "More character illustrations and sketches",
      keywords: "gallery page 2 more drawings sketches",
      url: "gallery-2.html"
    },
    {
      title: "Commission Styles & Rates",
      desc: "Headshot, Half-Body, Full Body tiers, and inquiry form",
      keywords: "commission price rates headshot half body full body order request",
      url: "commission.html"
    },
    {
      title: "Terms & Conditions / Do's & Don'ts",
      desc: "Commission rules, payment policies, and subject guidelines",
      keywords: "terms conditions rules dos donts will draw wont draw refund payment",
      url: "terms.html"
    },
    {
      title: "Contacts & Social Channels",
      desc: "Direct links to Instagram, Discord, TikTok, and Email",
      keywords: "contacts social instagram discord tiktok email message",
      url: "contacts.html"
    },
    {
      title: "Visitor Account Settings",
      desc: "Customize your guest username and profile avatar",
      keywords: "user profile visitor account avatar username login settings",
      url: "user-profile.html"
    }
  ];

  const dropdown = document.createElement("div");
  dropdown.className = "search-dropdown hidden";
  searchArea.appendChild(dropdown);

  const filterSelectors = [
    ".gallery-card",
    ".art-card",
    ".tier-card",
    ".term-card",
    ".side-pill"
  ];
  const pageCards = Array.from(document.querySelectorAll(filterSelectors.join(", ")));
  const emptyMsg = document.getElementById("emptyMsg");

  let currentMatches = [];

  function runSearch() {
    const rawQuery = searchInput.value.trim();
    const query = rawQuery.toLowerCase();
    const terms = query ? query.split(/\s+/) : [];

    if (pageCards.length > 0) {
      let visibleCount = 0;
      pageCards.forEach((card) => {
        const altText = card.querySelector("img")?.alt?.toLowerCase() || "";
        const combined = `${card.textContent.toLowerCase()} ${altText}`;
        const isMatch = terms.every((t) => combined.includes(t));
        card.classList.toggle("hidden", !isMatch);
        if (isMatch) visibleCount++;
      });

      if (emptyMsg) {
        emptyMsg.classList.toggle("hidden", visibleCount > 0 || !query);
      }
    }

    dropdown.innerHTML = "";
    if (!query) {
      dropdown.classList.add("hidden");
      currentMatches = [];
      return;
    }

    currentMatches = sitePages.filter((page) => {
      const haystack = `${page.title.toLowerCase()} ${page.desc.toLowerCase()} ${page.keywords}`;
      return terms.every((t) => haystack.includes(t));
    });

    if (currentMatches.length === 0) {
      if (pageCards.length === 0) {
        dropdown.innerHTML = `<div class="search-empty">No matching pages found for "${escapeHtml(rawQuery)}"</div>`;
        dropdown.classList.remove("hidden");
      } else {
        dropdown.classList.add("hidden");
      }
      return;
    }

    currentMatches.forEach((page, idx) => {
      const a = document.createElement("a");
      a.href = page.url;
      a.className = "search-result-item" + (idx === 0 ? " active-match" : "");
      a.innerHTML = `
        <span class="search-result-title">${page.title}</span>
        <span class="search-result-desc">${page.desc}</span>
      `;
      dropdown.appendChild(a);
    });

    dropdown.classList.remove("hidden");
  }

  searchInput.addEventListener("input", runSearch);
  searchInput.addEventListener("focus", () => {
    if (searchInput.value.trim()) runSearch();
  });

  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && currentMatches.length > 0) {
      e.preventDefault();
      window.location.href = currentMatches[0].url;
    } else if (e.key === "Escape") {
      dropdown.classList.add("hidden");
    }
  });

  document.addEventListener("click", (e) => {
    if (!searchArea.contains(e.target)) {
      dropdown.classList.add("hidden");
    }
  });
});