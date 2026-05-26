import { loadListing } from "./storage.js";

const data = loadListing();

function starsHtml(rating, sizeClass = "") {
  const rounded = Math.round(rating);
  let s = "";
  for (let i = 1; i <= 5; i++) {
    s += i <= rounded ? "★" : "☆";
  }
  return `<span class="amz-stars ${sizeClass}">${s}</span>`;
}

function reviewsSummarySidebar(data) {
  const breakdown = data.ratingBreakdown || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  const histogram = [5, 4, 3, 2, 1]
    .map((star) => {
      const pct = breakdown[star] ?? 0;
      return `
      <div class="amz-rating-hist-row">
        <a href="#" class="amz-rating-hist-label">${star} star</a>
        <div class="amz-rating-hist-bar" aria-hidden="true">
          <div class="amz-rating-hist-fill" style="width:${pct}%"></div>
        </div>
        <a href="#" class="amz-rating-hist-pct">${pct}%</a>
      </div>`;
    })
    .join("");

  return `
    <aside class="amz-reviews-sidebar">
      <div class="amz-reviews-score-row">
        ${starsHtml(data.rating, "amz-stars-lg")}
        <span class="amz-reviews-outof">${Number(data.rating).toFixed(1)} out of 5</span>
      </div>
      <div class="amz-reviews-global">${data.reviewCount.toLocaleString()} global ratings</div>
      <div class="amz-rating-histogram">${histogram}</div>
      <a href="#" class="amz-reviews-how">How customer reviews and ratings work <span class="chevron">▼</span></a>
      <hr class="amz-reviews-divider" />
      <h3 class="amz-review-cta-title">Review this product</h3>
      <p class="amz-review-cta-text">Share your thoughts with other customers</p>
      <button type="button" class="amz-btn amz-btn-review-cta">Write a customer review</button>
    </aside>`;
}

function placeholderImg(label, w = 400, h = 400) {
  return `<div class="product-placeholder" style="min-height:${h}px;width:100%">${label}</div>`;
}

function galleryImgFrame(src, alt, placeholderLabel) {
  const inner = src
    ? `<img class="amz-product-img" src="${src}" alt="${alt || ""}" />`
    : `<div class="product-placeholder">${placeholderLabel || ""}</div>`;
  return `<div class="amz-img-frame amz-gallery-frame">${inner}</div>`;
}

function productImgFrame(src, alt, size, placeholderLabel) {
  const inner = src
    ? `<img class="amz-product-img" src="${src}" alt="${alt || ""}" />`
    : placeholderImg(placeholderLabel || "", size, size);
  return `<div class="amz-img-frame" style="width:${size}px;height:${size}px">${inner}</div>`;
}

function relatedCardHtml(p) {
  const stars = p.rating ? `${starsHtml(p.rating)} ` : "";
  const reviews = p.reviewCount
    ? `<div class="card-ratings">${stars}<a href="#">${Number(p.reviewCount).toLocaleString()}</a></div>`
    : "";
  const choiceBadge =
    p.badge === "amazons-choice"
      ? `<div class="card-badge choice">Featured pick</div>`
      : "";
  const dealLine = p.dealLabel
    ? `<div class="card-deal">${p.dealLabel}${p.dealPercent ? ` -${p.dealPercent}%` : ""}</div>`
    : "";
  const perUnit = p.pricePerUnit
    ? `<span class="per-unit">($${Number(p.pricePerUnit).toFixed(2)} / ${p.pricePerUnitLabel || "count"})</span>`
    : "";
  const listLine =
    p.listPrice && p.listPriceLabel
      ? `<div class="card-list">${p.listPriceLabel}: $${Number(p.listPrice).toFixed(2)}</div>`
      : "";

  return `
    <div class="amz-carousel-card">
      ${productImgFrame(p.image, p.title, 160)}
      <a class="card-title" href="#">${p.title}</a>
      ${reviews}
      ${choiceBadge}
      ${dealLine}
      <div class="card-price">
        <span class="deal-price">$${Number(p.price).toFixed(2)}</span>
        ${perUnit}
      </div>
      ${listLine}
    </div>`;
}

function render() {
  const bc = data.breadcrumbs.map((b, i) => {
    const sep = i < data.breadcrumbs.length - 1 ? " › " : "";
    return i < data.breadcrumbs.length - 1
      ? `<a href="#">${b}</a>${sep}`
      : `<span>${b}</span>`;
  }).join("");

  const images =
    data.images?.length > 0
      ? data.images
      : [{ url: "", label: "Main Product" }];

  const thumbs = images
    .map(
      (img, i) => `
    <button type="button" class="amz-thumb ${i === 0 ? "active" : ""}" data-index="${i}" aria-label="Thumbnail ${i + 1}">
      ${img.url ? `<img src="${img.url}" alt="" />` : `<div class="placeholder product-placeholder" style="min-height:48px;font-size:9px">${i + 1}</div>`}
    </button>`
    )
    .join("");

  const mainImg = images[0]?.url
    ? galleryImgFrame(images[0].url, data.title)
    : galleryImgFrame("", "", "Pookie™<br>Turkey Tail Gummies");

  const highlightList = data.highlights
    .map((h) => `<li>${h}</li>`)
    .join("");

  // Amazon-like metadata block shown above the "Top highlights" bullets.
  const topMetaRows = [
    [
      "Brand",
      data.itemDetails?.["Brand Name"] ?? data.itemDetails?.Brand ?? "",
    ],
    ["Item Form", data.itemDetails?.["Item Form"] ?? ""],
    ["Manufacturer", data.itemDetails?.Manufacturer ?? ""],
    ["Item Package Quantity", data.productDetails?.["Item Package Quantity"] ?? ""],
    ["Package Information", data.productDetails?.["Package Information"] ?? ""],
  ]
    .filter(([, v]) => String(v ?? "").trim().length > 0)
    .map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`)
    .join("");

  const itemRows = Object.entries(data.itemDetails || {})
    .map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`)
    .join("");

  const productRows = Object.entries(data.productDetails || {})
    .map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`)
    .join("");

  const aplusHtml = (data.aPlusBanners || [])
    .map((b) => {
      const bg = b.image
        ? `<img class="bg" src="${b.image}" alt="" />`
        : "";
      const tags =
        b.theme === "light-green" && b.subtext
          ? `<div class="amz-mushroom-tags">${b.subtext
              .split("•")
              .map((t) => `<span>${t.trim()}</span>`)
              .join("")}</div>`
          : `<p>${b.subtext || ""}</p>`;
      return `
      <div class="amz-aplus-banner theme-${b.theme || "purple-green"}">
        ${bg}
        <div class="content">
          <h3>${b.headline || ""}</h3>
          ${b.theme === "light-green" ? tags : `<p>${b.subtext || ""}</p>`}
        </div>
      </div>`;
    })
    .join("");

  const aplusRender = data.aPlusMainImage
    ? `<div class="amz-aplus-single-wrap"><img class="amz-aplus-single" src="${data.aPlusMainImage}" alt="A+ Content" /></div>`
    : `<div class="amz-aplus">${aplusHtml}</div>`;

  const fromTheBrandSrc =
    data.fromTheBrandImage || data.brandStory?.image || "from_the_brand.png";
  const fromBrandOverlays =
    data.fromTheBrandOverlays?.length > 0
      ? data.fromTheBrandOverlays
      : [
          "from_the_brand_overlay_1.png",
          "from_the_brand_overlay_2.png",
          "from_the_brand_overlay_3.png",
        ];
  const fromBrandQuadsHtml = fromBrandOverlays
    .filter((src) => src)
    .map(
      (src, i) => `
                <div class="amz-from-brand-quad${i === 0 ? " amz-from-brand-quad-first" : ""}">
                  <div class="amz-from-brand-frame">
                    <img src="${src}" alt="" />
                  </div>
                  ${i === 0 ? '<a href="#" class="amz-from-brand-visit">Visit the Store</a>' : ""}
                </div>`
    )
    .join("");

  const reviewsHtml = (data.reviews || [])
    .map(
      (r) => `
    <article class="amz-review-card">
      <div class="amz-review-card-head">
        <div class="amz-review-avatar" aria-hidden="true">${(r.author || "A").charAt(0)}</div>
        <div>
          <div class="amz-review-author">${r.author}</div>
          ${r.verified ? '<div class="amz-verified">Verified Purchase</div>' : ""}
        </div>
      </div>
      <div class="amz-review-rating-title">
        ${starsHtml(r.rating)}
        <strong class="amz-review-title">${r.title}</strong>
      </div>
      <p class="amz-review-body">${r.body}</p>
      <div class="amz-review-meta">Reviewed in the United States on ${r.date}</div>
      <div class="amz-review-helpful-row">
        <span>Helpful?</span>
        <button type="button" class="amz-helpful-btn">Yes</button>
        <button type="button" class="amz-helpful-btn">No</button>
        <span class="amz-helpful-count">${r.helpful || 0}</span>
      </div>
    </article>`
    )
    .join("");

  const fbtHtml = (data.frequentlyBoughtTogether || [])
    .map(
      (p, i) => `
      ${i > 0 ? '<span class="amz-fbt-plus">+</span>' : ""}
      <div class="amz-fbt-item">
        ${productImgFrame(p.image, p.title, 100)}
        <div>${p.title}</div>
        <div style="color:#b12704">$${Number(p.price).toFixed(2)}</div>
      </div>`
    )
    .join("");

  const relatedHtml = (data.relatedProducts || []).map(relatedCardHtml).join("");

  const videoPlaylist = (data.videos || [])
    .map(
      (v, i) => `
      <div class="amz-video-thumb ${i === 0 ? "active" : ""}" data-video-index="${i}">
        <div class="thumb-box">${v.thumb ? `<img src="${v.thumb}" style="width:100%;height:100%;object-fit:cover" />` : "▶"}</div>
        <span>${v.title}</span>
      </div>`
    )
    .join("");

  const mainVideo = data.videos?.[0];
  const videoMainContent = mainVideo?.url
    ? `<video id="mainVideo" controls src="${mainVideo.url}"></video>`
    : `<span>▶ ${mainVideo?.title || "Product Video"}</span>`;

  document.title = `${data.title.slice(0, 60)}… | Product Demo`;

  document.getElementById("app").innerHTML = `
  <div class="demo-disclaimer" role="note">
    <strong>Internal product preview — Activated Brands.</strong>
    This is not Amazon.com. Buttons and forms are disabled; no payments or personal information are collected.
  </div>
  <header class="amz-header">
    <div class="amz-header-top">
      <a class="amz-logo" href="index.html" aria-label="Demo marketplace home">
        <span class="amz-logo-word">Marketplace</span>
        <span class="amz-logo-badge">DEMO</span>
      </a>
      <div class="amz-deliver">
        <span class="line1">Preview delivery to</span>
        <span class="line2">Seattle ${data.deliveryZip || "98101"}</span>
      </div>
      <div class="amz-search-wrap">
        <select class="amz-search-cat" aria-label="Category" disabled><option>All</option></select>
        <input class="amz-search-input" type="search" placeholder="Search products (demo only)" disabled aria-disabled="true" />
        <button class="amz-search-btn" type="button" aria-label="Search disabled in demo" disabled>
          <svg width="22" height="22" fill="#333" viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
        </button>
      </div>
      <nav class="amz-header-nav" aria-label="Demo navigation (non-functional)">
        <div class="nav-item"><span class="small">Preview mode</span><br /><span class="bold">No sign-in</span></div>
        <div class="nav-item"><span class="small">Demo</span><br /><span class="bold">Orders</span></div>
      </nav>
      <div class="amz-cart"><span class="amz-cart-count">0</span> Demo cart</div>
    </div>
    <div class="amz-subnav">
      <span class="all-menu">☰ All</span>
      <a href="#">Today's Deals</a>
      <a href="#">Customer Service</a>
      <a href="#">Registry</a>
      <a href="#">Gift Cards</a>
      <a href="#">Sell</a>
    </div>
  </header>

  <main class="amz-main">
    <nav class="amz-breadcrumbs">${bc}</nav>

    <div class="amz-pdp-grid">
      <section class="amz-gallery-col">
        <div class="amz-gallery-sticky">
          <div class="amz-gallery">
            <div class="amz-thumbs" id="thumbs">${thumbs}</div>
            <div class="amz-main-image" id="mainImageWrap">${mainImg}</div>
          </div>
          <div class="amz-share-row">↗ Share</div>
        </div>
      </section>

      <section class="amz-details-col">
        <div class="amz-brand-link"><a href="#">${data.brandStoreLabel || `Visit the ${data.brand} Store`}</a></div>
        <h1 class="amz-title">${data.title}</h1>
        <div class="amz-rating-row">
          ${starsHtml(data.rating)}
          <a href="#reviews" class="amz-rating-count">${data.reviewCount.toLocaleString()} ratings</a>
          <span>|</span>
          <a href="#">${data.answeredQuestions} answered questions</a>
        </div>
        <div class="amz-badge-row">
          <span style="background:#232f3e;color:#fff;padding:2px 8px;font-size:12px;border-radius:2px">#1 Best Seller</span>
          ${data.climatePledge ? '<span class="amz-climate">🌿 Climate Pledge Friendly</span>' : ""}
        </div>
        <hr class="amz-divider" />
        <div class="amz-price-block">
          <div class="price-main"><span class="symbol">$</span>${data.price.toFixed(2)}</div>
          <div class="price-per">($${data.pricePerUnit.toFixed(2)} / ${data.unitLabel})</div>
          ${data.listPrice ? `<div class="list-price">List Price: <span>$${data.listPrice.toFixed(2)}</span></div>` : ""}
        </div>
        <div class="amz-purchase-options">
          <label><input type="radio" name="purchase" checked /> One-time purchase: <strong>$${data.price.toFixed(2)}</strong></label>
          <label><input type="radio" name="purchase" /> Subscribe & Save: <strong>$${(data.price * (1 - data.subscribeSavePercent / 100)).toFixed(2)}</strong> (${data.subscribeSavePercent}% off)</label>
        </div>
        ${data.couponText ? `<div class="amz-coupon"><label><input type="checkbox" /> ${data.couponText}</label></div>` : ""}

        <div class="amz-accordion" id="accordions">
          <div class="amz-accordion-item open">
            <button type="button" class="amz-accordion-trigger" aria-expanded="true">Top highlights <span class="chevron">▼</span></button>
            <div class="amz-accordion-panel">
              <table class="amz-detail-table amz-topmeta-table">${topMetaRows}</table>
              <ul>${highlightList}</ul>
            </div>
          </div>
          <div class="amz-accordion-item">
            <button type="button" class="amz-accordion-trigger" aria-expanded="false">Item details <span class="chevron">▼</span></button>
            <div class="amz-accordion-panel"><table class="amz-detail-table">${itemRows}</table></div>
          </div>
          <div class="amz-accordion-item">
            <button type="button" class="amz-accordion-trigger" aria-expanded="false">Product details <span class="chevron">▼</span></button>
            <div class="amz-accordion-panel"><table class="amz-detail-table">${productRows}</table></div>
          </div>
        </div>
      </section>

      <aside class="amz-buybox">
        <div class="price-main">$${data.price.toFixed(2)}</div>
        <div class="amz-prime">express (demo)</div>
        <div class="amz-delivery">FREE delivery <strong>Thursday, May 29</strong> on demo orders over $35</div>
        <div class="amz-delivery">Or fastest delivery <strong>Tomorrow, May 27</strong> (preview only)</div>
        <div class="amz-stock">${data.inStock ? "In Stock" : "Currently unavailable"}</div>
        <div class="amz-qty">
          <label for="qty">Quantity:</label>
          <select id="qty" disabled aria-disabled="true">${[1, 2, 3, 4, 5].map((n) => `<option value="${n}">${n}</option>`).join("")}</select>
        </div>
        <button type="button" class="amz-btn amz-btn-cart" disabled title="Demo only — checkout disabled">Add to Cart (demo)</button>
        <button type="button" class="amz-btn amz-btn-buy" disabled title="Demo only — checkout disabled">Buy Now (demo)</button>
        <div class="amz-buybox-meta">
          <div>Ships from <strong>${data.shipsFrom}</strong></div>
          <div>Sold by <strong>${data.soldBy}</strong></div>
          <div>Returns: Demo listing — not a real purchase</div>
          <div>Payment: Disabled in preview</div>
        </div>
        <button type="button" class="amz-btn amz-btn-list" disabled>Add to List (demo)</button>
      </aside>
    </div>

    <section class="amz-section">
      <h2>Frequently bought together</h2>
      <div class="amz-fbt">${fbtHtml}
        <div class="amz-fbt-total">
          <div>Total price: <strong style="color:#b12704">$${data.frequentlyBoughtTogether.reduce((s, p) => s + p.price, 0).toFixed(2)}</strong></div>
          <button type="button" class="amz-btn amz-btn-cart" style="width:auto;margin-top:8px" disabled>Add all to Cart (demo)</button>
        </div>
      </div>
    </section>

    <section class="amz-section">
      <h2>Products related to this item</h2>
      <div class="amz-carousel-wrap">
        <button type="button" class="amz-carousel-btn prev" data-carousel="related" aria-label="Previous">‹</button>
        <div class="amz-carousel" id="relatedCarousel">${relatedHtml}</div>
        <button type="button" class="amz-carousel-btn next" data-carousel="related" aria-label="Next">›</button>
      </div>
    </section>

    <section class="amz-section">
      <h2>Videos for this product</h2>
      <div class="amz-video-grid">
        <div class="amz-video-main" id="videoMain">${videoMainContent}</div>
        <div class="amz-video-playlist" id="videoPlaylist">${videoPlaylist}</div>
      </div>
    </section>

    <section class="amz-section amz-info-blocks">
      <h2>Important information</h2>
      <h3>Safety Information</h3>
      <p>${data.safetyInfo}</p>
      <h3>Ingredients</h3>
      <p>${data.ingredients}</p>
      <h3>Legal Disclaimer</h3>
      <p>${data.legalDisclaimer}</p>
      <h3>Sustainability</h3>
      <p>${data.sustainability}</p>
    </section>

    <section class="amz-section">
      <h2>Product description</h2>
      ${aplusRender}
    </section>

    <section class="amz-section amz-from-brand-section">
      <h2>From the brand</h2>
      <div class="amz-from-brand-wrap">
        <div class="amz-from-brand-stage" id="fromBrandStage">
          <img class="amz-from-brand-bg" src="${fromTheBrandSrc}" alt="" />
          <button type="button" class="amz-from-brand-arrow prev" id="fromBrandPrev" aria-label="Previous">‹</button>
          <button type="button" class="amz-from-brand-arrow next" id="fromBrandNext" aria-label="Next">›</button>
          <div class="amz-from-brand-viewport" id="fromBrandViewport">
            <div class="amz-from-brand-track" id="fromBrandTrack">
              <div class="amz-from-brand-quad is-empty" aria-hidden="true"></div>
              ${fromBrandQuadsHtml}
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="amz-section amz-reviews-section" id="reviews">
      <h2 class="amz-reviews-heading">Customer reviews</h2>
      <div class="amz-reviews-layout">
        ${reviewsSummarySidebar(data)}
        <div class="amz-reviews-list">${reviewsHtml}</div>
      </div>
    </section>
  </main>

  <footer class="demo-footer">
    <p>
      <strong>Activated Brands — internal listing preview.</strong>
      This page mimics a marketplace product layout for design and copy review only.
      It is not affiliated with, endorsed by, or connected to Amazon.com or any real retailer.
      Checkout, sign-in, and payment flows are disabled. Do not enter real passwords or payment details.
    </p>
  </footer>

  <a class="amz-admin-link" href="admin.html">⚙ Edit Listing (Admin)</a>
  `;

  initInteractions(images);
}

function initInteractions(images) {
  const thumbs = document.querySelectorAll(".amz-thumb");
  const mainWrap = document.getElementById("mainImageWrap");
  const selectThumb = (btn) => {
    thumbs.forEach((t) => t.classList.remove("active"));
    btn.classList.add("active");
    const idx = Number(btn.dataset.index);
    const img = images[idx];
    if (img?.url) {
      mainWrap.innerHTML = galleryImgFrame(img.url, "");
    } else {
      mainWrap.innerHTML = galleryImgFrame("", "", `Image ${idx + 1}`);
    }
  };

  thumbs.forEach((btn) => {
    btn.addEventListener("mouseenter", () => selectThumb(btn));
    btn.addEventListener("click", () => selectThumb(btn));
  });

  document.querySelectorAll(".amz-accordion-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".amz-accordion-item");
      const isOpen = item.classList.contains("open");
      document.querySelectorAll(".amz-accordion-item").forEach((el) => {
        el.classList.remove("open");
        el.querySelector(".amz-accordion-trigger").setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  document.querySelectorAll(".amz-carousel-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const carousel = document.getElementById("relatedCarousel");
      const delta = btn.classList.contains("next") ? 400 : -400;
      carousel.scrollBy({ left: delta, behavior: "smooth" });
    });
  });

  const videos = data.videos || [];
  document.querySelectorAll(".amz-video-thumb").forEach((thumb) => {
    thumb.addEventListener("click", () => {
      document.querySelectorAll(".amz-video-thumb").forEach((t) => t.classList.remove("active"));
      thumb.classList.add("active");
      const idx = Number(thumb.dataset.videoIndex);
      const v = videos[idx];
      const main = document.getElementById("videoMain");
      if (v?.url) {
        main.innerHTML = `<video controls autoplay src="${v.url}"></video>`;
      } else {
        main.innerHTML = `<span>▶ ${v?.title || "Video"}</span>`;
      }
    });
  });

  initFromBrandCarousel();
  initDemoGuards();
}

function initDemoGuards() {
  document.querySelectorAll('a[href="#"]').forEach((link) => {
    link.addEventListener("click", (e) => e.preventDefault());
  });
}

function initFromBrandCarousel() {
  const stage = document.getElementById("fromBrandStage");
  const track = document.getElementById("fromBrandTrack");
  const viewport = document.getElementById("fromBrandViewport");
  if (!stage || !track || !viewport) return;

  const contentCount = track.querySelectorAll(
    ".amz-from-brand-quad:not(.is-empty)"
  ).length;
  if (contentCount < 1) return;

  const visibleQuads = 3.45;
  const quadGap = 2;
  let stepIndex = 0;

  const quadCount = () => track.querySelectorAll(".amz-from-brand-quad").length;

  const maxStep = () => Math.max(0, contentCount - 1);

  const syncQuadLayout = () => {
    const stageH = stage.clientHeight;
    const gaps = (visibleQuads - 1) * quadGap;
    const quadW = (viewport.clientWidth - gaps) / visibleQuads;
    viewport.style.setProperty("--from-brand-quad-w", `${quadW}px`);
    viewport.style.setProperty("--from-brand-quad-gap", `${quadGap}px`);
    viewport.style.height = `${stageH}px`;
    track.style.gap = `${quadGap}px`;
  };

  const slideStep = () => {
    const quadW =
      parseFloat(getComputedStyle(viewport).getPropertyValue("--from-brand-quad-w")) || 0;
    return quadW + quadGap;
  };

  const applyTransform = () => {
    track.style.transform = `translateX(-${stepIndex * slideStep()}px)`;
    stage.dataset.step = String(stepIndex);
  };

  const go = (dir) => {
    const max = maxStep();
    stepIndex = Math.min(max, Math.max(0, stepIndex + dir));
    applyTransform();
  };

  syncQuadLayout();
  applyTransform();
  window.addEventListener("resize", () => {
    syncQuadLayout();
    applyTransform();
  });
  document.getElementById("fromBrandPrev")?.addEventListener("click", () => go(-1));
  document.getElementById("fromBrandNext")?.addEventListener("click", () => go(1));
}

render();
