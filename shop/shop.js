/**
 * Edit these two lines only when the contact details change.
 * SHOP_EMAIL stays "" until the owner chooses an address.
 * An empty email shows “邮箱即将更新 / Email coming soon”.
 * A real address becomes a mailto: link. Do not invent one.
 * FB_MARKETPLACE_URL is the listing link. The default opens Marketplace.
 */
const FB_MARKETPLACE_URL = "https://www.facebook.com/marketplace/";
const SHOP_EMAIL = "";

(function () {
  var zhRadio = document.getElementById("lang-zh");
  var enRadio = document.getElementById("lang-en");
  var zhDesc = "iPhone 18 Pro 与 18 Pro Max 手机配件展示：串珠手机链、挂绳、指环支架、气囊支架、卡包、手机壳和钢化膜。本页不收款。";
  var enDesc = "iPhone 18 Pro and 18 Pro Max accessories: beaded phone chains, crossbody straps, ring grips, grip sockets, magnetic wallets, cases, and screen protectors. No payment on this page.";
  var placeholderFb = "https://www.facebook.com/marketplace/";

  function pair(zh, en) {
    var frag = document.createDocumentFragment();
    var a = document.createElement("span");
    a.className = "zh";
    a.textContent = zh || "";
    var b = document.createElement("span");
    b.className = "en";
    b.textContent = en || "";
    frag.append(a, b);
    return frag;
  }

  function icon(id) {
    var tpl = document.getElementById(id);
    var span = document.createElement("span");
    span.className = "media-icon";
    span.setAttribute("aria-hidden", "true");
    if (tpl && tpl.content) span.appendChild(tpl.content.cloneNode(true));
    return span;
  }

  function pending(zh, en, iconId) {
    var p = document.createElement("p");
    p.className = "media-pending";
    if (iconId) p.appendChild(icon(iconId));
    var text = document.createElement("span");
    text.className = "pending-text";
    text.appendChild(pair(zh, en));
    p.appendChild(text);
    return p;
  }

  function applyLanguage() {
    var isEn = enRadio.checked;
    document.documentElement.lang = isEn ? "en" : "zh-CN";
    document.title = isEn ? "iPhone 18 Pro Accessories" : "iPhone 18 Pro 手机配件";
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", isEn ? enDesc : zhDesc);
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", document.title);
    document.querySelectorAll("img[data-alt-zh]").forEach(function (img) {
      img.alt = isEn ? img.getAttribute("data-alt-en") || "" : img.getAttribute("data-alt-zh") || "";
    });
    document.querySelectorAll("iframe[data-title-zh]").forEach(function (frame) {
      frame.title = isEn ? frame.getAttribute("data-title-en") || "Video" : frame.getAttribute("data-title-zh") || "视频";
    });
    var nav = document.querySelector(".cat-nav");
    if (nav) nav.setAttribute("aria-label", isEn ? "On this page" : "目录");
  }

  function usableEmail(value) {
    var email = String(value || "").trim();
    if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)) return "";
    return email;
  }

  function renderEmail() {
    var slot = document.getElementById("email-slot");
    if (!slot) return;
    slot.replaceChildren();
    var email = usableEmail(SHOP_EMAIL);
    if (!email) {
      var note = document.createElement("p");
      note.className = "email-pending";
      note.appendChild(icon("icon-mail"));
      var text = document.createElement("span");
      text.className = "pending-text";
      text.appendChild(pair("邮箱即将更新", "Email coming soon"));
      note.appendChild(text);
      slot.appendChild(note);
      return;
    }
    var link = document.createElement("a");
    link.className = "btn btn-email";
    link.href = "mailto:" + email;
    var label = document.createElement("span");
    label.appendChild(pair("发邮件", "Email"));
    var address = document.createElement("span");
    address.className = "email-address";
    address.textContent = email;
    link.append(label, address);
    slot.appendChild(link);
  }

  function renderOrderLink() {
    var link = document.getElementById("order-link");
    var note = document.getElementById("fb-note");
    if (!link) return;
    var url = String(FB_MARKETPLACE_URL || "").trim();
    if (/^https:\/\/\S+$/.test(url)) link.href = url;
    var bare = url.replace(/\/+$/, "");
    var isPlaceholder = bare === placeholderFb.replace(/\/+$/, "");
    if (note) note.hidden = !isPlaceholder;
    if (isPlaceholder) link.setAttribute("aria-describedby", "fb-note");
    else link.removeAttribute("aria-describedby");
  }

  function youtubeId(value) {
    var v = String(value || "").trim();
    if (!v) return "";
    var match = v.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/);
    if (match) return match[1];
    if (/^[A-Za-z0-9_-]{11}$/.test(v)) return v;
    return "";
  }

  function renderImage(figure, image, concept, alt) {
    figure.replaceChildren();
    var slot = document.createElement("div");
    slot.className = "image-slot";
    var src = String(image || "").trim();
    if (!src) {
      slot.classList.add("is-empty");
      slot.appendChild(pending("图片即将上线", "Photo coming soon", "icon-photo"));
      figure.appendChild(slot);
      return;
    }
    var img = document.createElement("img");
    img.src = src;
    img.width = 960;
    img.height = 960;
    img.decoding = "async";
    img.alt = (alt && alt.zh) || "";
    img.setAttribute("data-alt-zh", (alt && alt.zh) || "");
    img.setAttribute("data-alt-en", (alt && alt.en) || "");
    img.addEventListener("error", function () {
      slot.classList.add("is-empty");
      slot.replaceChildren(pending("图片即将上线", "Photo coming soon", "icon-photo"));
      var cap = figure.querySelector(".concept-note");
      if (cap) cap.remove();
    });
    slot.appendChild(img);
    figure.appendChild(slot);
    if (concept) {
      var cap = document.createElement("figcaption");
      cap.className = "concept-note";
      cap.appendChild(pair("示意图，实物以到货实拍为准", "Concept image, actual product photos coming soon"));
      figure.appendChild(cap);
    }
  }

  function renderVideo(slot, video, labels) {
    var data = video || {};
    var mp4 = String(data.mp4 || "").trim();
    var yt = youtubeId(data.youtube);
    var poster = String(data.poster || "").trim();
    slot.replaceChildren();
    if (mp4) {
      slot.classList.remove("is-empty");
      var player = document.createElement("video");
      player.controls = true;
      player.setAttribute("playsinline", "");
      player.preload = "metadata";
      if (poster) player.poster = poster;
      var source = document.createElement("source");
      source.src = mp4;
      source.type = "video/mp4";
      player.appendChild(source);
      player.addEventListener("error", function () {
        slot.classList.add("is-empty");
        slot.replaceChildren(pending("视频即将上线", "Video coming soon", "icon-video"));
      });
      slot.appendChild(player);
      return;
    }
    if (yt) {
      slot.classList.remove("is-empty");
      var frame = document.createElement("iframe");
      frame.src = "https://www.youtube-nocookie.com/embed/" + yt;
      frame.setAttribute("data-title-zh", (labels && labels.zh) || "视频");
      frame.setAttribute("data-title-en", (labels && labels.en) || "Video");
      frame.title = (labels && labels.zh) || "视频";
      frame.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
      frame.allowFullscreen = true;
      frame.loading = "lazy";
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      slot.appendChild(frame);
      return;
    }
    slot.classList.add("is-empty");
    slot.appendChild(pending("视频即将上线", "Video coming soon", "icon-video"));
  }

  function priceRow(price) {
    var row = document.createElement("p");
    row.className = "price-row";
    var text = String(price || "").trim();
    if (!text) {
      row.classList.add("is-soon");
      row.appendChild(pair("价格即将公布", "Price coming soon"));
      return row;
    }
    var label = document.createElement("span");
    label.className = "price-label";
    label.appendChild(pair("建议零售价", "Suggested retail"));
    var amount = document.createElement("span");
    amount.className = "price";
    amount.textContent = text;
    row.append(label, amount);
    return row;
  }

  function fact(zhLabel, enLabel, zhValue, enValue) {
    var wrap = document.createElement("div");
    var dt = document.createElement("dt");
    dt.appendChild(pair(zhLabel, enLabel));
    var dd = document.createElement("dd");
    dd.appendChild(pair(zhValue, enValue));
    wrap.append(dt, dd);
    return wrap;
  }

  function renderProduct(product) {
    var article = document.createElement("article");
    article.className = "product";
    article.id = "sku-" + product.sku;
    var media = document.createElement("div");
    media.className = "product-media";
    var figure = document.createElement("figure");
    figure.className = "shot";
    renderImage(figure, product.image, product.imageConcept, product.imageAlt || product.title || {});
    var video = document.createElement("div");
    video.className = "video-slot";
    renderVideo(video, product.video, product.title || {});
    media.append(figure, video);

    var body = document.createElement("div");
    body.className = "product-body";
    var sku = document.createElement("p");
    sku.className = "sku";
    var skuLabel = document.createElement("span");
    skuLabel.appendChild(pair("编号 ", "SKU "));
    var skuCode = document.createElement("span");
    skuCode.className = "sku-code";
    skuCode.textContent = product.sku || "";
    sku.append(skuLabel, skuCode);
    var title = document.createElement("h3");
    title.appendChild(pair(product.title && product.title.zh, product.title && product.title.en));
    var desc = document.createElement("p");
    desc.className = "desc";
    desc.appendChild(pair(product.description && product.description.zh, product.description && product.description.en));
    var facts = document.createElement("dl");
    facts.className = "facts";
    facts.append(
      fact("颜色", "Color", product.color && product.color.zh, product.color && product.color.en),
      fact("适用", "Fits", product.fit && product.fit.zh, product.fit && product.fit.en)
    );
    body.append(sku, title, priceRow(product.price), desc, facts);
    article.append(media, body);
    return article;
  }

  function renderCategory(category, items, index) {
    var section = document.createElement("section");
    section.className = "category";
    section.id = category.id;
    var head = document.createElement("div");
    head.className = "cat-head";
    if (category.image) {
      head.classList.add("has-photo");
      var figure = document.createElement("figure");
      figure.className = "cat-shot";
      renderImage(figure, category.image, category.imageConcept, category.imageAlt || category.title || {});
      head.appendChild(figure);
    }
    var copy = document.createElement("div");
    var num = document.createElement("p");
    num.className = "cat-index";
    num.textContent = String(index + 1).padStart(2, "0");
    var heading = document.createElement("h2");
    heading.appendChild(pair(category.title && category.title.zh, category.title && category.title.en));
    copy.append(num, heading);
    if (category.lead && (category.lead.zh || category.lead.en)) {
      var lead = document.createElement("p");
      lead.className = "cat-lead";
      lead.appendChild(pair(category.lead.zh, category.lead.en));
      copy.appendChild(lead);
    }
    if (category.description && (category.description.zh || category.description.en)) {
      var blurb = document.createElement("p");
      blurb.className = "cat-desc";
      blurb.appendChild(pair(category.description.zh, category.description.en));
      copy.appendChild(blurb);
    }
    head.appendChild(copy);
    section.appendChild(head);

    if (!items.length) {
      var empty = document.createElement("p");
      empty.className = "cat-empty price-row is-soon";
      empty.appendChild(pair("价格即将公布", "Price coming soon"));
      section.appendChild(empty);
      return section;
    }
    var grid = document.createElement("div");
    grid.className = "products";
    items.forEach(function (item) {
      grid.appendChild(renderProduct(item));
    });
    section.appendChild(grid);
    return section;
  }

  function showStatus(zh, en) {
    var status = document.getElementById("catalog-status");
    if (!status) return;
    status.hidden = false;
    status.replaceChildren(pair(zh, en));
  }

  function renderCatalog(data) {
    var catalog = document.getElementById("catalog");
    var status = document.getElementById("catalog-status");
    if (!catalog) return;
    var categories = Array.isArray(data.categories) ? data.categories : [];
    var products = Array.isArray(data.products) ? data.products : [];
    var feature = document.getElementById("feature-video");
    if (feature) {
      renderVideo(feature, data.featureVideo, { zh: "短片", en: "Short film" });
    }
    if (status) status.remove();
    var used = Object.create(null);
    categories.forEach(function (category, index) {
      var items = products.filter(function (item) {
        return item.category === category.id;
      });
      used[category.id] = true;
      catalog.appendChild(renderCategory(category, items, index));
    });
    var orphans = products.filter(function (item) {
      return !used[item.category];
    });
    if (orphans.length) {
      catalog.appendChild(renderCategory({
        id: "more",
        title: { zh: "其他", en: "More" },
        image: ""
      }, orphans, categories.length));
    }
  }

  zhRadio.addEventListener("change", applyLanguage);
  enRadio.addEventListener("change", applyLanguage);
  applyLanguage();
  renderOrderLink();
  renderEmail();

  fetch("products.json")
    .then(function (res) {
      if (!res.ok) throw new Error("catalog");
      return res.json();
    })
    .then(function (data) {
      renderCatalog(data);
      applyLanguage();
    })
    .catch(function () {
      showStatus("商品暂时无法加载。请刷新页面。", "The items could not be loaded. Refresh the page.");
    });
})();
