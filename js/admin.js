import { loadListing, saveListing, resetListing, fileToDataUrl } from "./storage.js";

let data = loadListing();
const form = document.getElementById("adminForm");
const toast = document.getElementById("toast");

function showToast(msg = "Saved successfully!") {
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}

function bindSidebar() {
  document.querySelectorAll(".admin-sidebar a").forEach((a) => {
    a.addEventListener("click", () => {
      document.querySelectorAll(".admin-sidebar a").forEach((x) => x.classList.remove("active"));
      a.classList.add("active");
    });
  });
}

function setField(name, value) {
  const el = form.elements[name];
  if (!el) return;
  if (el.type === "checkbox") el.checked = !!value;
  else el.value = value ?? "";
}

function getField(name) {
  const el = form.elements[name];
  if (!el) return "";
  if (el.type === "checkbox") return el.checked;
  return el.value;
}

function renderImages() {
  const wrap = document.getElementById("imagesList");
  const imgs = data.images?.length ? data.images : [{ url: "" }];
  wrap.innerHTML = imgs
    .map(
      (img, i) => `
    <div class="admin-list-item" data-image-index="${i}">
      <div class="row">
        <div class="admin-field">
          <label>Image ${i + 1}</label>
          <input type="file" accept="image/*" class="image-upload" data-index="${i}" />
          ${img.url ? `<img class="admin-preview" src="${img.url}" alt="" />` : ""}
        </div>
        <button type="button" class="admin-remove" data-remove-image="${i}">Remove</button>
      </div>
    </div>`
    )
    .join("");

  wrap.querySelectorAll(".image-upload").forEach((input) => {
    input.addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const idx = Number(input.dataset.index);
      if (!data.images) data.images = [];
      while (data.images.length <= idx) data.images.push({ url: "" });
      data.images[idx] = { url: await fileToDataUrl(file) };
      renderImages();
    });
  });

  wrap.querySelectorAll("[data-remove-image]").forEach((btn) => {
    btn.addEventListener("click", () => {
      data.images.splice(Number(btn.dataset.removeImage), 1);
      renderImages();
    });
  });
}

function renderVideos() {
  const wrap = document.getElementById("videosList");
  wrap.innerHTML = (data.videos || [])
    .map(
      (v, i) => `
    <div class="admin-list-item">
      <div class="row">
        <div class="admin-field"><label>Title</label><input type="text" class="video-title" data-i="${i}" value="${escapeAttr(v.title)}" /></div>
        <div class="admin-field"><label>Video File</label><input type="file" accept="video/*" class="video-upload" data-i="${i}" /></div>
        <div class="admin-field"><label>Thumbnail</label><input type="file" accept="image/*" class="video-thumb-upload" data-i="${i}" /></div>
        <button type="button" class="admin-remove" data-remove-video="${i}">Remove</button>
      </div>
    </div>`
    )
    .join("");

  wrap.querySelectorAll(".video-title").forEach((inp) => {
    inp.addEventListener("input", () => {
      data.videos[Number(inp.dataset.i)].title = inp.value;
    });
  });

  wrap.querySelectorAll(".video-upload").forEach((inp) => {
    inp.addEventListener("change", async () => {
      const file = inp.files[0];
      if (!file) return;
      const i = Number(inp.dataset.i);
      data.videos[i].url = await fileToDataUrl(file);
      showToast("Video loaded (save to persist)");
    });
  });

  wrap.querySelectorAll(".video-thumb-upload").forEach((inp) => {
    inp.addEventListener("change", async () => {
      const file = inp.files[0];
      if (!file) return;
      const i = Number(inp.dataset.i);
      data.videos[i].thumb = await fileToDataUrl(file);
      renderVideos();
    });
  });

  wrap.querySelectorAll("[data-remove-video]").forEach((btn) => {
    btn.addEventListener("click", () => {
      data.videos.splice(Number(btn.dataset.removeVideo), 1);
      renderVideos();
    });
  });
}

function renderKvList(containerId, obj, addBtnId) {
  const wrap = document.getElementById(containerId);
  const entries = Object.entries(obj || {});
  wrap.innerHTML = entries
    .map(
      ([k, v], i) => `
    <div class="admin-kv-row" data-kv-container="${containerId}" data-index="${i}">
      <input type="text" class="kv-key" value="${escapeAttr(k)}" placeholder="Label" />
      <input type="text" class="kv-val" value="${escapeAttr(v)}" placeholder="Value" />
      <button type="button" class="admin-remove kv-remove">×</button>
    </div>`
    )
    .join("");

  wrap.querySelectorAll(".kv-remove").forEach((btn) => {
    btn.addEventListener("click", () => {
      const rows = [...wrap.querySelectorAll(".admin-kv-row")];
      const row = btn.closest(".admin-kv-row");
      rows.splice(rows.indexOf(row), 1);
      syncKvFromDom(containerId);
      renderKvList(containerId, getKvObj(containerId), addBtnId);
    });
  });
}

function getKvObj(containerId) {
  const wrap = document.getElementById(containerId);
  const obj = {};
  wrap.querySelectorAll(".admin-kv-row").forEach((row) => {
    const k = row.querySelector(".kv-key").value.trim();
    const v = row.querySelector(".kv-val").value.trim();
    if (k) obj[k] = v;
  });
  return obj;
}

function syncKvFromDom(containerId) {
  const obj = getKvObj(containerId);
  if (containerId === "itemDetailsList") data.itemDetails = obj;
  else data.productDetails = obj;
}

function renderAplus() {
  const wrap = document.getElementById("aplusList");
  wrap.innerHTML = (data.aPlusBanners || [])
    .map(
      (b, i) => `
    <div class="admin-list-item">
      <div class="admin-grid">
        <div class="admin-field"><label>Headline</label><input type="text" class="aplus-headline" data-i="${i}" value="${escapeAttr(b.headline)}" /></div>
        <div class="admin-field"><label>Theme</label>
          <select class="aplus-theme" data-i="${i}">
            ${["purple-pink", "purple-green", "light-green", "dark-purple", "lifestyle", "trust"]
              .map((t) => `<option value="${t}" ${b.theme === t ? "selected" : ""}>${t}</option>`)
              .join("")}
          </select>
        </div>
        <div class="admin-field full"><label>Subtext</label><textarea class="aplus-subtext" data-i="${i}" rows="2">${escapeHtml(b.subtext)}</textarea></div>
        <div class="admin-field"><label>Banner Image (optional)</label><input type="file" accept="image/*" class="aplus-image" data-i="${i}" />
          ${b.image ? `<img class="admin-preview" src="${b.image}" alt="" />` : ""}
        </div>
        <button type="button" class="admin-remove" data-remove-aplus="${i}">Remove</button>
      </div>
    </div>`
    )
    .join("");

  wrap.querySelectorAll(".aplus-headline, .aplus-subtext, .aplus-theme").forEach((el) => {
    el.addEventListener("input", () => {
      const i = Number(el.dataset.i);
      if (el.classList.contains("aplus-headline")) data.aPlusBanners[i].headline = el.value;
      if (el.classList.contains("aplus-subtext")) data.aPlusBanners[i].subtext = el.value;
      if (el.classList.contains("aplus-theme")) data.aPlusBanners[i].theme = el.value;
    });
    el.addEventListener("change", () => {
      const i = Number(el.dataset.i);
      if (el.classList.contains("aplus-theme")) data.aPlusBanners[i].theme = el.value;
    });
  });

  wrap.querySelectorAll(".aplus-image").forEach((inp) => {
    inp.addEventListener("change", async () => {
      const file = inp.files[0];
      if (!file) return;
      const i = Number(inp.dataset.i);
      data.aPlusBanners[i].image = await fileToDataUrl(file);
      renderAplus();
    });
  });

  wrap.querySelectorAll("[data-remove-aplus]").forEach((btn) => {
    btn.addEventListener("click", () => {
      data.aPlusBanners.splice(Number(btn.dataset.removeAplus), 1);
      renderAplus();
    });
  });
}

function renderFromBrandOverlays() {
  const wrap = document.getElementById("fromBrandOverlaysList");
  if (!wrap) return;
  if (!data.fromTheBrandOverlays) data.fromTheBrandOverlays = [];
  wrap.innerHTML = data.fromTheBrandOverlays
    .map(
      (src, i) => `
    <div class="admin-list-item">
      <div class="row">
        <div class="admin-field">
          <label>Overlay ${i + 1}</label>
          <input type="file" accept="image/*" class="from-brand-overlay-upload" data-i="${i}" />
          ${src ? `<img class="admin-preview" src="${src}" alt="" />` : ""}
        </div>
        <button type="button" class="admin-remove" data-remove-overlay="${i}">Remove</button>
      </div>
    </div>`
    )
    .join("");

  wrap.querySelectorAll(".from-brand-overlay-upload").forEach((inp) => {
    inp.addEventListener("change", async () => {
      const file = inp.files[0];
      if (!file) return;
      const i = Number(inp.dataset.i);
      data.fromTheBrandOverlays[i] = await fileToDataUrl(file);
      renderFromBrandOverlays();
    });
  });

  wrap.querySelectorAll("[data-remove-overlay]").forEach((btn) => {
    btn.addEventListener("click", () => {
      data.fromTheBrandOverlays.splice(Number(btn.dataset.removeOverlay), 1);
      renderFromBrandOverlays();
    });
  });
}

function renderReviews() {
  const wrap = document.getElementById("reviewsList");
  wrap.innerHTML = (data.reviews || [])
    .map(
      (r, i) => `
    <div class="admin-list-item">
      <div class="admin-grid">
        <div class="admin-field"><label>Author</label><input type="text" class="rev-author" data-i="${i}" value="${escapeAttr(r.author)}" /></div>
        <div class="admin-field"><label>Rating (1-5)</label><input type="number" class="rev-rating" data-i="${i}" min="1" max="5" value="${r.rating}" /></div>
        <div class="admin-field full"><label>Title</label><input type="text" class="rev-title" data-i="${i}" value="${escapeAttr(r.title)}" /></div>
        <div class="admin-field full"><label>Review Body</label><textarea class="rev-body" data-i="${i}" rows="3">${escapeHtml(r.body)}</textarea></div>
        <div class="admin-field"><label>Date</label><input type="text" class="rev-date" data-i="${i}" value="${escapeAttr(r.date)}" /></div>
        <div class="admin-field"><label>Helpful Count</label><input type="number" class="rev-helpful" data-i="${i}" value="${r.helpful || 0}" /></div>
        <div class="admin-field"><label><input type="checkbox" class="rev-verified" data-i="${i}" ${r.verified ? "checked" : ""} /> Verified Purchase</label></div>
        <button type="button" class="admin-remove" data-remove-rev="${i}">Remove</button>
      </div>
    </div>`
    )
    .join("");

  const bind = (cls, key, parse = (v) => v) => {
    wrap.querySelectorAll(cls).forEach((el) => {
      const handler = () => {
        const i = Number(el.dataset.i);
        if (el.type === "checkbox") data.reviews[i][key] = el.checked;
        else data.reviews[i][key] = parse(el.value);
      };
      el.addEventListener("input", handler);
      el.addEventListener("change", handler);
    });
  };
  bind(".rev-author", "author");
  bind(".rev-title", "title");
  bind(".rev-body", "body");
  bind(".rev-date", "date");
  bind(".rev-rating", "rating", (v) => Number(v));
  bind(".rev-helpful", "helpful", (v) => Number(v));
  bind(".rev-verified", "verified");

  wrap.querySelectorAll("[data-remove-rev]").forEach((btn) => {
    btn.addEventListener("click", () => {
      data.reviews.splice(Number(btn.dataset.removeRev), 1);
      renderReviews();
    });
  });
}

function renderFbt() {
  const wrap = document.getElementById("fbtList");
  wrap.innerHTML = (data.frequentlyBoughtTogether || [])
    .map(
      (p, i) => `
    <div class="admin-kv-row">
      <input type="text" class="fbt-title" data-i="${i}" value="${escapeAttr(p.title)}" placeholder="Product title" />
      <input type="number" class="fbt-price" data-i="${i}" value="${p.price}" step="0.01" placeholder="Price" />
      <button type="button" class="admin-remove" data-remove-fbt="${i}">×</button>
    </div>`
    )
    .join("");

  wrap.querySelectorAll(".fbt-title, .fbt-price").forEach((el) => {
    el.addEventListener("input", () => {
      const i = Number(el.dataset.i);
      if (el.classList.contains("fbt-title")) data.frequentlyBoughtTogether[i].title = el.value;
      else data.frequentlyBoughtTogether[i].price = Number(el.value);
    });
  });

  wrap.querySelectorAll("[data-remove-fbt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      data.frequentlyBoughtTogether.splice(Number(btn.dataset.removeFbt), 1);
      renderFbt();
    });
  });
}

function renderRelated() {
  const wrap = document.getElementById("relatedList");
  wrap.innerHTML = (data.relatedProducts || [])
    .map(
      (p, i) => `
    <div class="admin-kv-row">
      <input type="text" class="rel-title" data-i="${i}" value="${escapeAttr(p.title)}" placeholder="Title" />
      <input type="number" class="rel-price" data-i="${i}" value="${p.price}" step="0.01" placeholder="Price" />
      <input type="number" class="rel-rating" data-i="${i}" value="${p.rating}" step="0.1" min="0" max="5" placeholder="Rating" style="max-width:80px" />
      <button type="button" class="admin-remove" data-remove-rel="${i}">×</button>
    </div>`
    )
    .join("");

  wrap.querySelectorAll(".rel-title, .rel-price, .rel-rating").forEach((el) => {
    el.addEventListener("input", () => {
      const i = Number(el.dataset.i);
      if (el.classList.contains("rel-title")) data.relatedProducts[i].title = el.value;
      else if (el.classList.contains("rel-price")) data.relatedProducts[i].price = Number(el.value);
      else data.relatedProducts[i].rating = Number(el.value);
    });
  });

  wrap.querySelectorAll("[data-remove-rel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      data.relatedProducts.splice(Number(btn.dataset.removeRel), 1);
      renderRelated();
    });
  });
}

function escapeAttr(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;");
}

function populateForm() {
  setField("title", data.title);
  setField("brand", data.brand);
  setField("brandStoreLabel", data.brandStoreLabel);
  setField("asin", data.asin);
  setField("deliveryZip", data.deliveryZip);
  setField("breadcrumbs", (data.breadcrumbs || []).join(", "));
  setField("rating", data.rating);
  setField("reviewCount", data.reviewCount);
  setField("answeredQuestions", data.answeredQuestions);
  setField("climatePledge", data.climatePledge);
  setField("price", data.price);
  setField("listPrice", data.listPrice);
  setField("pricePerUnit", data.pricePerUnit);
  setField("unitLabel", data.unitLabel);
  setField("subscribeSavePercent", data.subscribeSavePercent);
  setField("couponText", data.couponText);
  setField("shipsFrom", data.shipsFrom);
  setField("soldBy", data.soldBy);
  setField("inStock", data.inStock);
  setField("description", data.description);
  setField("safetyInfo", data.safetyInfo);
  setField("ingredients", data.ingredients);
  setField("legalDisclaimer", data.legalDisclaimer);
  setField("sustainability", data.sustainability);
  setField("highlights", (data.highlights || []).join("\n"));
  const fromBrandPreview = document.getElementById("fromBrandPreview");
  const fromBrandSrc = data.fromTheBrandImage || data.brandStory?.image;
  if (fromBrandSrc) {
    fromBrandPreview.src = fromBrandSrc;
    fromBrandPreview.hidden = false;
  } else {
    fromBrandPreview.hidden = true;
  }

  const aPlusPreview = document.getElementById("aPlusMainPreview");
  if (data.aPlusMainImage) {
    aPlusPreview.src = data.aPlusMainImage;
    aPlusPreview.hidden = false;
  } else {
    aPlusPreview.hidden = true;
  }

  renderImages();
  renderVideos();
  renderKvList("itemDetailsList", data.itemDetails, "addItemDetail");
  renderKvList("productDetailsList", data.productDetails, "addProductDetail");
  renderAplus();
  renderFromBrandOverlays();
  renderReviews();
  renderFbt();
  renderRelated();
}

function collectForm() {
  data.title = getField("title");
  data.brand = getField("brand");
  data.brandStoreLabel = getField("brandStoreLabel");
  data.asin = getField("asin");
  data.deliveryZip = getField("deliveryZip");
  data.breadcrumbs = getField("breadcrumbs")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  data.rating = Number(getField("rating"));
  data.reviewCount = Number(getField("reviewCount"));
  data.answeredQuestions = Number(getField("answeredQuestions"));
  data.climatePledge = getField("climatePledge");
  data.price = Number(getField("price"));
  data.listPrice = Number(getField("listPrice"));
  data.pricePerUnit = Number(getField("pricePerUnit"));
  data.unitLabel = getField("unitLabel");
  data.subscribeSavePercent = Number(getField("subscribeSavePercent"));
  data.couponText = getField("couponText");
  data.shipsFrom = getField("shipsFrom");
  data.soldBy = getField("soldBy");
  data.inStock = getField("inStock");
  data.description = getField("description");
  data.safetyInfo = getField("safetyInfo");
  data.ingredients = getField("ingredients");
  data.legalDisclaimer = getField("legalDisclaimer");
  data.sustainability = getField("sustainability");
  data.highlights = getField("highlights")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  data.itemDetails = getKvObj("itemDetailsList");
  data.productDetails = getKvObj("productDetailsList");
}

document.getElementById("fromBrandUpload").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  data.fromTheBrandImage = await fileToDataUrl(file);
  if (!data.brandStory) data.brandStory = {};
  data.brandStory.image = data.fromTheBrandImage;
  const preview = document.getElementById("fromBrandPreview");
  preview.src = data.fromTheBrandImage;
  preview.hidden = false;
  showToast("From the brand image loaded (save to persist)");
});

document.getElementById("addFromBrandOverlay").addEventListener("click", () => {
  if (!data.fromTheBrandOverlays) data.fromTheBrandOverlays = [];
  if (data.fromTheBrandOverlays.length >= 6) return alert("Maximum 6 overlays");
  data.fromTheBrandOverlays.push("");
  renderFromBrandOverlays();
});

document.getElementById("clearFromBrand").addEventListener("click", () => {
  data.fromTheBrandImage = "";
  if (data.brandStory) data.brandStory.image = "";
  const preview = document.getElementById("fromBrandPreview");
  preview.src = "";
  preview.hidden = true;
});

document.getElementById("aPlusMainUpload").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  data.aPlusMainImage = await fileToDataUrl(file);
  const preview = document.getElementById("aPlusMainPreview");
  preview.src = data.aPlusMainImage;
  preview.hidden = false;
  showToast("A+ image loaded (save to persist)");
});

document.getElementById("clearAplusMain").addEventListener("click", () => {
  data.aPlusMainImage = "";
  const preview = document.getElementById("aPlusMainPreview");
  preview.src = "";
  preview.hidden = true;
});

document.getElementById("addImage").addEventListener("click", () => {
  if (!data.images) data.images = [];
  if (data.images.length >= 7) return alert("Maximum 7 images");
  data.images.push({ url: "" });
  renderImages();
});

document.getElementById("addVideo").addEventListener("click", () => {
  if (!data.videos) data.videos = [];
  data.videos.push({ id: `v${Date.now()}`, title: "New Video", url: "", thumb: "" });
  renderVideos();
});

document.getElementById("addItemDetail").addEventListener("click", () => {
  syncKvFromDom("itemDetailsList");
  data.itemDetails["New Field"] = "";
  renderKvList("itemDetailsList", data.itemDetails);
});

document.getElementById("addProductDetail").addEventListener("click", () => {
  syncKvFromDom("productDetailsList");
  data.productDetails["New Field"] = "";
  renderKvList("productDetailsList", data.productDetails);
});

document.getElementById("addAplus").addEventListener("click", () => {
  if (!data.aPlusBanners) data.aPlusBanners = [];
  data.aPlusBanners.push({
    id: `ap${Date.now()}`,
    headline: "New Banner",
    subtext: "",
    theme: "purple-green",
    image: "",
  });
  renderAplus();
});

document.getElementById("addReview").addEventListener("click", () => {
  if (!data.reviews) data.reviews = [];
  data.reviews.push({
    id: `r${Date.now()}`,
    author: "Customer",
    rating: 5,
    title: "Great product",
    body: "",
    date: "May 1, 2026",
    verified: true,
    helpful: 0,
  });
  renderReviews();
});

document.getElementById("addFbt").addEventListener("click", () => {
  if (!data.frequentlyBoughtTogether) data.frequentlyBoughtTogether = [];
  data.frequentlyBoughtTogether.push({ title: "Related Product", price: 9.99 });
  renderFbt();
});

document.getElementById("addRelated").addEventListener("click", () => {
  if (!data.relatedProducts) data.relatedProducts = [];
  data.relatedProducts.push({ title: "Related Product", price: 9.99, rating: 4.5 });
  renderRelated();
});

document.getElementById("saveBtn").addEventListener("click", () => {
  collectForm();
  saveListing(data);
  showToast();
});

document.getElementById("resetBtn").addEventListener("click", () => {
  if (!confirm("Reset all listing data to defaults?")) return;
  data = resetListing();
  populateForm();
  showToast("Reset to defaults");
});

bindSidebar();
populateForm();
