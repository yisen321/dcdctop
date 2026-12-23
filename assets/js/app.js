/* dcdctop（Dancha Industry Co., LTD）—— 全站公共脚本：头尾渲染、商品卡片、购物车、各页面渲染 */
(function () {
  const D = window.SITE_DATA;
  const SITE = 'dcdctop';                      // 网站对外名称
  const COMPANY = 'Dancha Industry Co., LTD';  // 公司主体（版权、关于、联系）
  // 联系信息（页脚与联系页共用）
  const CONTACT = {
    person: 'Ms. Zhang',
    phone: '+86 158 1558 2883',
    phoneHref: 'tel:+8615815582883',
    email: '1731884053@qq.com',
    address: "Room 403, Building 2, COFCO Chuangxin R&D Center, Zone 69, Xingdong Community, Xin'an Subdistrict, Bao'an District, Shenzhen, Guangdong, China"
  };
  // 静态表单邮件转发端点（首次提交需在收件邮箱点击 FormSubmit 激活链接）
  const FORM_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT.email}`;
  // Logo：图形标 + 字标，页头与页脚共用
  const logo = (cls = '') => `<a class="logo ${cls}" href="index.html" aria-label="${SITE} home"><img src="assets/img/logo-mark.png?v=20261223b" alt=""><span><b>${SITE}</b><small>${COMPANY}</small></span></a>`;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => '$' + Number(n).toFixed(2).replace(/\.00$/, '');
  const qs = k => new URLSearchParams(location.search).get(k);
  const col = k => D.collections.find(c => c.key === k);
  const prod = id => D.products[id];
  const page = document.body.dataset.page;

  /* ---------- 购物车（localStorage，仅本机演示用） ---------- */
  const Cart = {
    get() { try { return JSON.parse(localStorage.getItem('dancha_cart') || '[]'); } catch (e) { return []; } },
    set(v) { try { localStorage.setItem('dancha_cart', JSON.stringify(v)); } catch (e) {} updateCount(); },
    add(id, qty = 1) { const c = Cart.get(); const r = c.find(x => x.id === id); r ? r.qty += qty : c.push({ id, qty }); Cart.set(c); },
    count() { return Cart.get().reduce((s, x) => s + x.qty, 0); }
  };
  function updateCount() { document.querySelectorAll('.cart-count').forEach(el => el.textContent = Cart.count()); }
  function toast(msg) {
    let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2200);
  }
  // 居中结果弹窗（用于询盘、联系、订阅提交后的强提示反馈）
  function closeModal() {
    const m = $('.modal-mask');
    if (!m) return;
    m.classList.remove('on');
    document.body.style.overflow = '';
  }
  function showModal({ type = 'ok', title = '', desc = '', meta = '', primaryText = 'OK', primaryHref = '', secondaryText = '' }) {
    let m = $('.modal-mask');
    if (!m) {
      m = document.createElement('div');
      m.className = 'modal-mask';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      document.body.appendChild(m);
      m.addEventListener('click', e => {
        if (e.target === m || e.target.closest('[data-modal-close]')) closeModal();
      });
    }
    const svg = type === 'ok'
      ? '<svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M12 8v5"/><circle cx="12" cy="16.5" r=".8" fill="currentColor"/></svg>';
    const primaryBtn = primaryHref
      ? `<a class="btn" href="${esc(primaryHref)}">${esc(primaryText)}</a>`
      : `<button class="btn" type="button" data-modal-close>${esc(primaryText)}</button>`;
    const secondaryBtn = secondaryText
      ? `<button class="btn ghost" type="button" data-modal-close>${esc(secondaryText)}</button>`
      : '';
    m.innerHTML = `<div class="modal-card">
      <button class="modal-x" type="button" aria-label="Close" data-modal-close>&times;</button>
      <div class="modal-ico ${type === 'err' ? 'err' : 'ok'}">${svg}</div>
      <h3>${esc(title)}</h3>
      <p class="modal-desc">${esc(desc)}</p>
      ${meta ? `<div class="modal-meta">${meta}</div>` : ''}
      <div class="modal-actions">${primaryBtn}${secondaryBtn}</div>
    </div>`;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => m.classList.add('on'));
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  /* ---------- 头部 / 页脚 ---------- */
  const icon = {
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h18"/></svg>'
  };
  const navs = [
    { t: 'Shop', href: 'collection.html?c=best-selling', sub: D.collections.map(c => [c.title, 'collection.html?c=' + c.key]) },
    { t: 'Flowers', href: 'collection.html?c=artificial-silk-flowers', sub: [['Artificial Flowers', 'collection.html?c=artificial-silk-flowers'], ['Cherry Blossoms', 'collection.html?c=cherry-blossoms'], ['Dried & Preserved', 'collection.html?c=all-dried-preserved']] },
    { t: 'Greenery', href: 'collection.html?c=artificial-plants-stems' },
    { t: 'Holiday', href: 'collection.html?c=all-holiday', sub: [['Holiday Botanicals', 'collection.html?c=all-holiday'], ['Wreaths & Garlands', 'collection.html?c=wreaths']] },
    { t: 'Vases', href: 'collection.html?c=vases-floral-containers' },
    { t: 'About', href: 'about.html', sub: [['Our Story', 'about.html'], ['Wholesale / Trade', 'contact.html?topic=wholesale'], ['FAQ & Support', 'faq.html'], ['Contact', 'contact.html']] }
  ];
  function header() {
    const cur = location.pathname.split('/').pop() + location.search;
    return `<div class="announce">Free shipping on orders over $150 · Wholesale &amp; trade programs available</div>
    <header class="header"><div class="wrap">
      <div class="bar">
        <div class="tools" style="justify-content:flex-start">
          <button class="burger" aria-label="Menu" data-act="menu">${icon.menu}</button>
          <button aria-label="Search" data-act="search">${icon.search}<span class="txt">Search</span></button>
        </div>
        ${logo()}
        <div class="tools">
          <a href="contact.html" aria-label="Account">${icon.user}<span class="txt">Contact</span></a>
          <a href="cart.html" aria-label="Cart">${icon.bag}<span class="cart-count">0</span></a>
        </div>
      </div>
      <ul class="nav">${navs.map(n => `<li><a href="${n.href}" class="${cur === n.href ? 'on' : ''}">${n.t}</a>${n.sub ? `<div class="mega">${n.sub.map(s => `<a href="${s[1]}">${esc(s[0])}</a>`).join('')}</div>` : ''}</li>`).join('')}</ul>
    </div>
    <div class="search-panel"><div class="wrap"><form action="collection.html"><input name="q" placeholder="Search magnolia, pine, vase…" autocomplete="off"><button class="btn" type="submit">Search</button></form></div></div>
    </header>`;
  }
  function footer() {
    return `<section class="newsletter">
      <div class="eyebrow" style="color:rgba(255,255,255,.75)">Stay in bloom</div>
      <h2>Join our mailing list</h2>
      <p>New arrivals, seasonal lookbooks and trade offers — straight to your inbox.</p>
      <form data-form="newsletter"><input type="email" required placeholder="Your email address"><button>Subscribe</button></form>
    </section>
    <footer class="footer"><div class="wrap">
      <div class="cols">
        <div>${logo('foot')}
          <p style="color:var(--muted);max-width:300px;margin-top:18px">Premium artificial flowers, greenery and home décor, designed to look real and last for years.</p>
          <div class="foot-contact">
            <div>${esc(CONTACT.person)} · <a href="${CONTACT.phoneHref}">${esc(CONTACT.phone)}</a></div>
            <div><a href="mailto:${esc(CONTACT.email)}">${esc(CONTACT.email)}</a></div>
            <div>${esc(CONTACT.address)}</div>
          </div>
          <div class="social"><a href="#">IG</a><a href="#">FB</a><a href="#">PT</a><a href="#">YT</a></div></div>
        <div><h5>Shop</h5><ul>${D.collections.slice(0, 6).map(c => `<li><a href="collection.html?c=${c.key}">${esc(c.title)}</a></li>`).join('')}</ul></div>
        <div><h5>Support</h5><ul><li><a href="faq.html">FAQ &amp; Support</a></li><li><a href="faq.html#shipping">Shipping</a></li><li><a href="faq.html#returns">Returns</a></li><li><a href="contact.html?topic=wholesale">Wholesale / Trade</a></li><li><a href="cart.html">Cart</a></li></ul></div>
        <div><h5>Company</h5><ul><li><a href="about.html">About Us</a></li><li><a href="about.html#care">Product Care</a></li><li><a href="about.html#sustainability">Sustainability</a></li><li><a href="contact.html">Contact</a></li></ul></div>
      </div>
      <div class="legal"><span>© ${new Date().getFullYear()} ${COMPANY} · ${SITE}. All rights reserved.</span><span>Privacy Policy · Terms of Service · Refund Policy</span></div>
    </div></footer>`;
  }

  /* ---------- 商品卡片 ---------- */
  function card(p) {
    if (!p) return '';
    const sale = p.compare && p.compare > p.price;
    return `<div class="card"><a href="product.html?id=${encodeURIComponent(p.id)}">
      <div class="ph">${sale ? '<span class="tag">Sale</span>' : ''}<img loading="lazy" src="${p.images[0]}" alt="${esc(p.name)}">${p.images[1] ? `<img loading="lazy" src="${p.images[1]}" alt="">` : ''}
      <button class="quick" data-add="${esc(p.id)}">Quick add</button></div>
      <h3>${esc(p.name)}</h3>
      <div class="price">${sale ? `<span class="sale">${money(p.price)}</span><s>${money(p.compare)}</s>` : money(p.price)}</div>
    </a></div>`;
  }
  const items = c => (c?.items || []).map(prod).filter(Boolean);

  /* ---------- 各页面 ---------- */
  const pages = {
    home() {
      // 首页轮播图（占位素材，换图改这里）
      const slides = [
        { img: 'assets/img/Norfolk1-cda7b1.jpg', e: 'Winter Collection', h: 'Winter Garlands', p: 'Lush pine, cedar and berry garlands for mantels and doorways.', href: 'collection.html?c=wreaths', b: 'Shop now' },
        { img: 'assets/img/cherry-blossom-hp-f56f67.jpg', e: 'New Season', h: 'Shop Blossoms Early', p: 'Stock up early for spring with our best-loved blossom branches.', href: 'collection.html?c=cherry-blossoms', b: 'Shop now' },
        { img: 'assets/img/hp-1-85869c.jpg', e: 'Holiday', h: 'Greenery & Holiday Florals', p: 'Everything you need to dress your home for the season.', href: 'collection.html?c=all-holiday', b: 'Shop all holiday' }
      ];
      const tiles = ['artificial-silk-flowers', 'artificial-plants-stems', 'all-dried-preserved', 'vases-floral-containers'].map(col);
      return `<section class="hero">${slides.map((s, i) => `<div class="slide ${i ? '' : 'on'}"><img src="${s.img}" alt="${esc(s.h)}"><div class="cap"><div class="eyebrow">${s.e}</div><h2>${s.h}</h2><p>${s.p}</p><a class="btn light" href="${s.href}">${s.b}</a></div></div>`).join('')}
        <div class="dots">${slides.map((_, i) => `<button class="${i ? '' : 'on'}" data-dot="${i}" aria-label="Slide ${i + 1}"></button>`).join('')}</div></section>

      <section class="section"><div class="wrap">
        <div class="section-head"><div><div class="eyebrow">Shop by category</div><h2>Everyday Botanicals</h2></div><a class="link" href="collection.html?c=best-selling">View all</a></div>
        <div class="cats">${tiles.map(c => `<a class="cat" href="collection.html?c=${c.key}"><img loading="lazy" src="${c.banner}" alt="${esc(c.title)}"><span>${esc(c.title)}</span></a>`).join('')}</div>
      </div></section>

      ${rail('all-holiday', 'Holiday & Christmas Greenery', 'Pine, cedar, berries and more — crafted to look freshly cut.')}

      <section class="split"><img loading="lazy" src="${col('cherry-blossoms').banner}" alt="">
        <div class="txt"><div class="eyebrow">Our story</div><h2>Botanicals made to be lived with</h2>
        <p>${SITE} by ${COMPANY} designs and manufactures premium artificial flowers, greenery and décor for homes, hospitality and retail spaces. Every stem is shaped and colored by hand to capture the quiet details of nature.</p>
        <div><a class="btn ghost" href="about.html">Learn more</a></div></div></section>

      ${rail('best-selling', 'Best Sellers', 'Our most-loved stems, chosen again and again.')}

      <div class="wrap"><div class="values">
        <div><h4>Lifelike Detail</h4><p>Real-touch petals and natural color variation.</p></div>
        <div><h4>Made to Last</h4><p>No water, no wilting — beautiful year after year.</p></div>
        <div><h4>Trade Program</h4><p>Volume pricing for designers and retailers.</p></div>
        <div><h4>Careful Shipping</h4><p>Packed by hand and shipped worldwide.</p></div>
      </div></div>

      ${rail('artificial-silk-flowers', 'Artificial Flowers', 'Magnolias, hydrangeas, roses and more.')}`;
    },
    collection() {
      const q = (qs('q') || '').trim().toLowerCase();
      let c, list;
      if (q) {
        list = Object.values(D.products).filter(p => (p.name + ' ' + p.desc).toLowerCase().includes(q));
        c = { title: `Search: “${qs('q')}”`, desc: `${list.length} results`, banner: col('best-selling').banner };
      } else {
        c = col(qs('c')) || col('best-selling'); list = items(c);
      }
      const sort = qs('sort') || '';
      if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
      if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
      if (sort === 'az') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
      document.title = `${c.title} | ${SITE}`;
      return `<section class="page-banner"><img src="${c.banner}" alt=""><div><div class="eyebrow" style="color:#fff">Collection</div><h1>${esc(c.title)}</h1><p>${esc(c.desc)}</p></div></section>
      <div class="wrap">
        <div class="toolbar">
          <div class="chips">${D.collections.map(x => `<a class="${x.key === c.key ? 'on' : ''}" href="collection.html?c=${x.key}">${esc(x.title)}</a>`).join('')}</div>
          <label style="font-size:13px;color:var(--muted)">Sort by <select data-sort>
            <option value="">Featured</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option><option value="az">Alphabetically, A–Z</option>
          </select></label>
        </div>
        ${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : '<div class="empty">No products found. <a class="link" href="collection.html">Browse all</a></div>'}
        <div style="height:80px"></div>
      </div>`;
    },
    product() {
      const p = prod(qs('id')) || Object.values(D.products)[0];
      const c = D.collections.find(x => x.items.includes(p.id));
      document.title = `${p.name} | ${SITE}`;
      const sale = p.compare && p.compare > p.price;
      const related = items(c).filter(x => x.id !== p.id).slice(0, 8);
      return `<div class="wrap">
        <div class="crumbs"><a href="index.html">Home</a> / ${c ? `<a href="collection.html?c=${c.key}">${esc(c.title)}</a> / ` : ''}${esc(p.name)}</div>
        <div class="pdp">
          <div class="gallery">
            <div class="thumbs">${p.images.map((u, i) => `<button class="${i ? '' : 'on'}" data-img="${u}"><img src="${u}" alt=""></button>`).join('')}</div>
            <div class="main-img"><img id="mainImg" src="${p.images[0]}" alt="${esc(p.name)}"></div>
          </div>
          <div class="info">
            <div class="eyebrow" style="margin-bottom:10px">${esc(c ? c.title : 'Shop')}</div>
            <h1>${esc(p.name)}</h1>
            <div class="price">${sale ? `<span class="sale">${money(p.price)}</span><s>${money(p.compare)}</s>` : money(p.price)}</div>
            ${p.options.length ? `<div class="opts">${p.options.map(esc).join('<br>')}</div>` : ''}
            <p style="color:#5d594f">${esc(p.desc)}</p>
            <div class="qty-row"><div class="qty"><button data-q="-1">−</button><input id="qty" value="1" inputmode="numeric"><button data-q="1">+</button></div>
              <button class="btn" data-add-main="${esc(p.id)}">Add to cart</button></div>
            <div class="acc">
              <details open><summary>Details</summary><p>${esc(p.desc)}</p></details>
              <details><summary>Shipping &amp; Returns</summary><p>Orders ship within 1–3 business days. Unused items may be returned within 30 days of delivery. See our <a class="link" href="faq.html#returns">FAQ</a>.</p></details>
              <details><summary>Wholesale</summary><p>Ordering for a store, hotel or event? <a class="link" href="contact.html?topic=wholesale&amp;items=${encodeURIComponent(p.id + ':1')}">Contact our trade team</a> for volume pricing.</p></details>
            </div>
          </div>
        </div>
      </div>
      ${related.length ? `<section class="section" style="padding-top:20px"><div class="wrap"><div class="section-head"><h2>You may also like</h2></div><div class="rail">${related.map(card).join('')}</div></div></section>` : ''}`;
    },
    cart() {
      const rows = cartRows();
      const total = rows.reduce((s, r) => s + r.p.price * r.qty, 0);
      return `<div class="wrap" style="padding-bottom:80px">
        <div class="crumbs"><a href="index.html">Home</a> / Cart</div>
        <h1 style="font-size:46px;margin-bottom:20px">Your Cart</h1>
        ${rows.length ? rows.map(r => `<div class="cart-row"><a href="product.html?id=${encodeURIComponent(r.id)}"><img src="${r.p.images[0]}" alt=""></a>
          <div><a href="product.html?id=${encodeURIComponent(r.id)}">${esc(r.p.name)}</a><div style="color:var(--muted);font-size:13px">${money(r.p.price)} × ${r.qty}</div></div>
          <div>${money(r.p.price * r.qty)}</div><button class="rm" data-rm="${esc(r.id)}">Remove</button></div>`).join('') +
          `<div class="cart-sum"><div class="eyebrow">Subtotal</div><div class="total">${money(total)}</div><p style="color:var(--muted);font-size:13px">Shipping &amp; taxes calculated at checkout.</p><a class="btn" href="contact.html?topic=order&amp;items=${encodeURIComponent(encodeItems(rows))}">Request a quote</a></div>`
          : `<div class="empty"><p>Your cart is empty.</p><a class="btn" href="collection.html?c=best-selling">Continue shopping</a></div>`}
      </div>`;
    },
    about() {
      return `<section class="page-banner"><img src="${col('artificial-plants-stems').banner}" alt=""><div><div class="eyebrow" style="color:#fff">About us</div><h1>Our Story</h1></div></section>
      <div class="wrap"><div class="prose">
        <p style="font-size:19px;color:var(--ink)">${SITE} is the brand of ${COMPANY}, a designer and manufacturer of premium artificial flowers, greenery and home décor. We believe a home filled with botanicals should be effortless — beautiful every day, in every season.</p>
        <h2>What we make</h2><p>From single statement stems to full seasonal collections, our range covers silk and real-touch flowers, everyday greenery, dried and preserved botanicals, wreaths, garlands and the vessels to display them in.</p>
        <h2>Craftsmanship</h2><p>Each design starts from a real specimen. Our team studies leaf veins, petal edges and natural color shifts, then shapes and hand-paints every piece so it reads as real — even up close.</p>
        <h2 id="care">Product care</h2><p>Dust gently with a soft brush or a hair dryer on the cool setting. Keep away from prolonged direct sunlight to preserve color. Bendable wire stems can be reshaped at any time.</p>
        <h2 id="sustainability">Sustainability</h2><p>Long-lasting botanicals mean less waste than weekly fresh-cut flowers. We continue to reduce packaging plastics and work with partners who share our standards.</p>
        <h2>Work with us</h2><p>We supply retailers, interior designers, hotels and event studios worldwide.</p>
        <p><a class="btn" href="contact.html?topic=wholesale">Wholesale enquiry</a></p>
      </div></div>`;
    },
    faq() {
      const qa = [
        ['shipping', 'How long does shipping take?', 'Most orders ship within 1–3 business days. Delivery times depend on destination; tracking is emailed once your order ships.'],
        ['returns', 'What is your return policy?', 'Unused items in original condition may be returned within 30 days of delivery. Contact us to start a return.'],
        ['', 'Do you offer wholesale pricing?', 'Yes. Retailers, designers and hospitality clients can apply for our trade program through the contact page.'],
        ['', 'Can I customize an arrangement or order in bulk?', 'Yes — we produce custom colors, lengths and arrangements for volume orders. Send us your brief.'],
        ['', 'How do I care for artificial flowers?', 'Dust with a soft brush or cool air, and avoid long exposure to direct sunlight.'],
        ['', 'Are the products suitable for outdoor use?', 'Only items marked UV-treated are designed for outdoor use. Indoor products may fade in strong sunlight.']
      ];
      return `<div class="wrap"><div class="crumbs"><a href="index.html">Home</a> / FAQ</div>
        <div class="prose" style="padding-top:0"><h1 style="font-size:52px;margin-bottom:24px">FAQ &amp; Support</h1>
        <div class="acc">${qa.map((x, i) => `<details id="${x[0]}" ${i ? '' : 'open'}><summary>${x[1]}</summary><p>${x[2]}</p></details>`).join('')}</div>
        <p style="margin-top:34px">Still have questions? <a class="link" href="contact.html">Contact us</a></p></div></div>`;
    },
    contact() {
      const topic = qs('topic') || '';
      const opt = [['general', 'General question'], ['wholesale', 'Wholesale / Trade'], ['order', 'Order / Quote'], ['custom', 'Custom production']];
      const rows = quoteRows();
      const total = rows.reduce((s, r) => s + r.p.price * r.qty, 0);
      const effectiveTopic = topic || (rows.length ? 'order' : 'general');
      const cartBox = rows.length ? `<div class="quote-box" data-quote-box>
        <div class="quote-head"><span>Selected items (${rows.reduce((s, r) => s + r.qty, 0)})</span><a class="link" href="cart.html">Edit cart</a></div>
        <ul>${rows.map(r => `<li><span>${esc(r.p.name)} × ${r.qty}</span><span>${money(r.p.price * r.qty)}</span></li>`).join('')}</ul>
        <div class="quote-foot">
          <label><input type="checkbox" name="include_cart" checked> Attach this list to my enquiry</label>
          <strong>Subtotal: ${money(total)}</strong>
        </div>
      </div>` : (effectiveTopic === 'order' ? `<div class="quote-empty">No products attached yet — add items to your cart first to include a product list automatically. <a class="link" href="collection.html?c=best-selling">Browse products</a></div>` : '');
      return `<div class="wrap"><div class="crumbs"><a href="index.html">Home</a> / Contact</div>
        <div class="contact-grid">
          <div><h1 style="font-size:52px">Get in touch</h1><p style="color:var(--muted)">Questions about products, orders or our trade program — we usually reply within one business day.</p>
            <dl>
              <dt>Company</dt><dd>${esc(COMPANY)}</dd>
              <dt>Website</dt><dd>${esc(SITE)}</dd>
              <dt>Contact</dt><dd>${esc(CONTACT.person)}</dd>
              <dt>Phone</dt><dd><a href="${CONTACT.phoneHref}">${esc(CONTACT.phone)}</a></dd>
              <dt>Email</dt><dd><a href="mailto:${esc(CONTACT.email)}">${esc(CONTACT.email)}</a></dd>
              <dt>Address</dt><dd>${esc(CONTACT.address)}</dd>
              <dt>Hours</dt><dd>Mon – Fri, 9:00 – 18:00</dd>
            </dl></div>
          <form class="form" data-form="contact">
            ${cartBox}
            <input type="text" name="_honey" style="display:none" tabindex="-1" autocomplete="off">
            <div class="two"><input name="name" required placeholder="Name"><input name="email" type="email" required placeholder="Email"></div>
            <div class="two"><input name="phone" placeholder="Phone / WhatsApp (optional)"><input name="company" placeholder="Company (optional)"></div>
            <select name="topic">${opt.map(o => `<option value="${o[0]}" ${o[0] === effectiveTopic ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>
            <textarea name="message" required placeholder="Message (destination country, target quantity, or any questions)"></textarea>
            <div class="form-status" data-form-status aria-live="polite"></div>
            <div><button class="btn" type="submit">Send message</button></div>
          </form>
        </div></div>`;
    }
  };
  function cartRows() {
    return Cart.get().map(r => ({ ...r, p: prod(r.id) })).filter(r => r.p);
  }
  function encodeItems(rows) {
    return rows.map(r => `${r.id}:${r.qty}`).join(',');
  }
  // 优先读取本地购物车；若跨域名跳转导致本地为空，则从 URL items 参数还原商品清单
  function quoteRows() {
    const local = cartRows();
    if (local.length) return local;
    const raw = (qs('items') || '').trim();
    if (!raw) return [];
    return raw.split(',').map(seg => {
      const [id, q] = seg.split(':');
      const p = prod(id);
      return p ? { id, qty: Math.max(1, parseInt(q, 10) || 1), p } : null;
    }).filter(Boolean);
  }
  function formatCartLines(rows) {
    return rows.map((r, idx) => `${idx + 1}. ${r.p.name} [ID: ${r.id}] × ${r.qty} (${money(r.p.price)} each = ${money(r.p.price * r.qty)})`).join('\n');
  }
  async function postForm(payload) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl.signal
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false || data.success === 'false') {
        throw new Error(data.message || `HTTP ${res.status}`);
      }
      return data;
    } finally {
      clearTimeout(timer);
    }
  }
  function rail(key, title, sub) {
    const c = col(key);
    return `<section class="section" style="padding-top:20px"><div class="wrap">
      <div class="section-head"><div><h2>${title}</h2><p>${sub}</p></div><a class="link" href="collection.html?c=${key}">View all</a></div>
      <div class="rail">${items(c).map(card).join('')}</div></div></section>`;
  }

  /* ---------- 挂载与交互 ---------- */
  document.body.insertAdjacentHTML('afterbegin', header());
  $('#main').innerHTML = (pages[page] || pages.home)();
  document.body.insertAdjacentHTML('beforeend', footer());
  updateCount();
  const sortSel = $('[data-sort]'); if (sortSel) sortSel.value = qs('sort') || '';

  // 首页轮播
  const slides = document.querySelectorAll('.slide');
  if (slides.length) {
    let i = 0; const dots = document.querySelectorAll('[data-dot]');
    const go = n => { i = (n + slides.length) % slides.length; slides.forEach((s, k) => s.classList.toggle('on', k === i)); dots.forEach((d, k) => d.classList.toggle('on', k === i)); };
    let timer = setInterval(() => go(i + 1), 5500);
    dots.forEach(d => d.onclick = () => { clearInterval(timer); go(+d.dataset.dot); timer = setInterval(() => go(i + 1), 5500); });
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-act],[data-add],[data-add-main],[data-img],[data-q],[data-rm]');
    if (!t) return;
    if (t.dataset.act === 'menu') $('.nav').classList.toggle('open');
    if (t.dataset.act === 'search') { $('.search-panel').classList.toggle('open'); $('.search-panel input').focus(); }
    if (t.dataset.add) { e.preventDefault(); Cart.add(t.dataset.add); toast('Added to cart'); }
    if (t.dataset.addMain) { Cart.add(t.dataset.addMain, Math.max(1, parseInt($('#qty').value) || 1)); toast('Added to cart'); }
    if (t.dataset.img) { $('#mainImg').src = t.dataset.img; document.querySelectorAll('.thumbs button').forEach(b => b.classList.toggle('on', b === t)); }
    if (t.dataset.q) { const q = $('#qty'); q.value = Math.max(1, (parseInt(q.value) || 1) + +t.dataset.q); }
    if (t.dataset.rm) { Cart.set(Cart.get().filter(x => x.id !== t.dataset.rm)); $('#main').innerHTML = pages.cart(); }
  });
  document.addEventListener('change', e => {
    if (e.target.matches('[data-sort]')) { const u = new URL(location.href); e.target.value ? u.searchParams.set('sort', e.target.value) : u.searchParams.delete('sort'); location.href = u; }
  });
  document.addEventListener('submit', async e => {
    const form = e.target;
    const f = form.dataset.form; if (!f) return;
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"], button:not([type])');
    const origText = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }

    if (f === 'newsletter') {
      const email = (form.querySelector('input[type="email"]')?.value || '').trim();
      try {
        await postForm({
          email,
          source: location.href,
          _subject: `[${SITE}] Newsletter Subscription`,
          _replyto: email,
          _template: 'table',
          _captcha: 'false'
        });
        form.reset();
        showModal({
          type: 'ok',
          title: 'Subscribed',
          desc: 'Thank you for joining our mailing list. New arrivals and seasonal offers will be sent to your inbox.',
          meta: `<div><span>Email</span><strong>${esc(email)}</strong></div>`,
          primaryText: 'Done'
        });
      } catch (err) {
        showModal({
          type: 'err',
          title: 'Subscription Failed',
          desc: `We could not process your subscription right now. Please try again later or email us at ${CONTACT.email}.`,
          primaryText: 'Send via Email',
          primaryHref: `mailto:${CONTACT.email}?subject=${encodeURIComponent(`[${SITE}] Newsletter Subscription`)}&body=${encodeURIComponent(`Please add ${email} to your mailing list.`)}`,
          secondaryText: 'Close'
        });
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = origText; }
      }
      return;
    }

    // 联系 / 询价表单：自动附带购物车商品清单并发送至企业邮箱
    const statusEl = form.querySelector('[data-form-status]');
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const phone = String(fd.get('phone') || '').trim();
    const company = String(fd.get('company') || '').trim();
    const topicSel = form.querySelector('select[name="topic"]');
    const topicLabel = topicSel ? topicSel.options[topicSel.selectedIndex].text : String(fd.get('topic') || 'General');
    const message = String(fd.get('message') || '').trim();
    const honey = String(fd.get('_honey') || '');
    const includeCart = !!form.querySelector('input[name="include_cart"]')?.checked;
    const rows = includeCart ? quoteRows() : [];
    const total = rows.reduce((s, r) => s + r.p.price * r.qty, 0);

    const payload = {
      Name: name,
      Email: email,
      Phone: phone || '-',
      Company: company || '-',
      Topic: topicLabel,
      Message: message,
      _honey: honey,
      _subject: `[${SITE}] ${topicLabel} from ${name || email}`,
      _replyto: email,
      _template: 'table',
      _captcha: 'false'
    };
    if (rows.length) {
      payload['Order Items'] = formatCartLines(rows);
      payload['Order Subtotal'] = money(total);
    }

    if (statusEl) { statusEl.className = 'form-status'; statusEl.textContent = ''; }
    try {
      await postForm(payload);
      form.reset();
      const qtyTotal = rows.reduce((s, r) => s + r.qty, 0);
      if (rows.length) {
        Cart.set([]);
        form.querySelector('[data-quote-box]')?.remove();
      }
      if (statusEl) { statusEl.className = 'form-status'; statusEl.textContent = ''; }
      const metaRows = [
        `<div><span>Recipient</span><strong>${esc(CONTACT.email)}</strong></div>`,
        `<div><span>Topic</span><strong>${esc(topicLabel)}</strong></div>`,
        rows.length ? `<div><span>Items</span><strong>${qtyTotal} pcs · ${esc(money(total))}</strong></div>` : ''
      ].filter(Boolean).join('');
      showModal({
        type: 'ok',
        title: rows.length ? 'Quote Request Sent' : 'Message Sent',
        desc: `Thank you${name ? `, ${name}` : ''}! We have received your enquiry and will reply to ${email} within one business day.`,
        meta: metaRows,
        primaryText: 'Continue Shopping',
        primaryHref: 'collection.html?c=best-selling',
        secondaryText: 'Close'
      });
    } catch (err) {
      // 发送失败时不清空表单，弹出居中提示并提供 mailto 备用发信兜底
      const bodyLines = [
        `Name: ${name}`,
        `Email: ${email}`,
        phone ? `Phone: ${phone}` : '',
        company ? `Company: ${company}` : '',
        `Topic: ${topicLabel}`,
        rows.length ? `\nOrder Items:\n${formatCartLines(rows)}\nSubtotal: ${money(total)}` : '',
        `\nMessage:\n${message}`
      ].filter(Boolean).join('\n');
      const mailto = `mailto:${CONTACT.email}?subject=${encodeURIComponent(payload._subject)}&body=${encodeURIComponent(bodyLines)}`;
      if (statusEl) {
        statusEl.className = 'form-status err';
        statusEl.innerHTML = `Could not submit online right now. Please <a class="link" href="${esc(mailto)}">click here to send via email</a> or contact ${esc(CONTACT.email)}.`;
      }
      showModal({
        type: 'err',
        title: 'Unable to Send Online',
        desc: `We could not deliver your message automatically right now. Your inputs have been kept — you can send them directly via email to ${CONTACT.email}.`,
        primaryText: 'Send via Email',
        primaryHref: mailto,
        secondaryText: 'Close'
      });
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = origText; }
    }
  });
})();
