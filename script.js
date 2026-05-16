document.addEventListener('DOMContentLoaded', () => {
    gsap.registerPlugin(ScrollTrigger);

    // ── Navbar scroll shrink ──
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    });

    // ── Hero entrance timeline ──
    gsap.timeline()
        .from('.hero-bg',          { scale: 1.1, duration: 2, ease: 'power3.out' })
        .from('.hero-title',       { y: 100, opacity: 0, duration: 1.2, ease: 'power4.out' }, '-=1.5')
        .from('.hero-subtitle',    { y: 20,  opacity: 0, duration: 1,   ease: 'power3.out' }, '-=0.8')
        .from('.hero-content .btn',{ y: 20,  opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' }, '-=0.6')
        .from('.scroll-indicator', { opacity: 0, duration: 1 }, '-=0.5');

    // ── Hero parallax ──
    gsap.to('.hero-bg', {
        yPercent: 30, ease: 'none',
        scrollTrigger: { trigger: '.hero-section', start: 'top top', end: 'bottom top', scrub: true }
    });

    // ── Section header reveals ──
    gsap.utils.toArray('.section-header').forEach(h => {
        gsap.from(h, {
            y: 50, opacity: 0, duration: 1,
            scrollTrigger: { trigger: h, start: 'top 85%', toggleActions: 'play none none reverse' }
        });
    });

    // ── Collections stagger ──
    gsap.from('.collection-card', {
        y: 50, opacity: 0, duration: 1, stagger: 0.2,
        scrollTrigger: { trigger: '.featured-collections', start: 'top 80%', toggleActions: 'play none none reverse' }
    });

    // ── Parallax showcase image ──
    gsap.to('.showcase-img', {
        yPercent: -20, ease: 'none',
        scrollTrigger: { trigger: '.parallax-showcase', start: 'top bottom', end: 'bottom top', scrub: true }
    });

    // ── Shop grid reveal ──
    if (document.querySelector('.shop-grid')) {
        gsap.from('.shop-item', {
            y: 40, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power2.out', clearProps: 'all',
            scrollTrigger: { trigger: '.shop-grid', start: 'top 85%' }
        });
    }

    // ── About section ──
    gsap.from('.about-content > *', {
        x: -30, opacity: 0, duration: 1, stagger: 0.2,
        scrollTrigger: { trigger: '.about-section', start: 'top 75%' }
    });
    gsap.from('.about-img', {
        x: 30, opacity: 0, duration: 1,
        scrollTrigger: { trigger: '.about-section', start: 'top 75%' }
    });

    // ── Number counters ──
    document.querySelectorAll('.stat-number').forEach(stat => {
        gsap.to(stat, {
            innerHTML: parseInt(stat.dataset.target), duration: 2,
            snap: { innerHTML: 1 },
            scrollTrigger: { trigger: '.about-section', start: 'top 75%' }
        });
    });

    // ─── E-Commerce State Management ───
    let cart = JSON.parse(localStorage.getItem('cs-cart')) || [];
    let favorites = JSON.parse(localStorage.getItem('cs-favs')) || [];

    const cartBadge = document.querySelector('.cart-count');
    const favBadge = document.querySelector('.fav-count');
    const miniCartItems = document.querySelector('.cart-items');
    const subtotalEl = document.querySelector('.cart-subtotal span:last-child');

    function updateCartUI() {
        if (!cartBadge) return;
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        cartBadge.textContent = totalItems;
        cartBadge.classList.toggle('d-none', totalItems === 0);
        
        if (miniCartItems) {
            miniCartItems.innerHTML = cart.length ? cart.map(item => `
                <div class="cart-item" data-id="${item.id}">
                    <img src="${item.img}" alt="${item.title}" class="cart-item-img">
                    <div class="cart-item-info">
                        <h5 class="cart-item-title">${item.title}</h5>
                        <div class="cart-item-price">${item.price.toLocaleString()} $ x ${item.qty}</div>
                        <button class="cart-item-remove" data-id="${item.id}">Retirer</button>
                    </div>
                </div>
            `).join('') : '<p class="text-center py-4 text-muted">Votre panier est vide</p>';
        }

        if (subtotalEl) {
            const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
            subtotalEl.textContent = `${subtotal.toLocaleString()} $`;
        }
        localStorage.setItem('cs-cart', JSON.stringify(cart));
        renderFullCart();
    }

    function updateFavUI() {
        if (!favBadge) return;
        favBadge.textContent = favorites.length;
        favBadge.classList.toggle('d-none', favorites.length === 0);
        
        document.querySelectorAll('.wishlist-btn').forEach(btn => {
            const isFav = favorites.some(f => f.id === btn.dataset.id);
            btn.classList.toggle('active', isFav);
            const icon = btn.querySelector('i');
            if (icon) {
                icon.classList.toggle('bi-heart', !isFav);
                icon.classList.toggle('bi-heart-fill', isFav);
            }
        });
        localStorage.setItem('cs-favs', JSON.stringify(favorites));
        renderFullFavorites();
    }

    function renderFullCart() {
        const tableBody = document.querySelector('#cart-table-body');
        if (!tableBody) return;

        if (cart.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="3" class="text-center py-5">Votre panier est actuellement vide. <br><a href="shop.html" class="btn btn-luxury-solid mt-3">Commencer vos achats</a></td></tr>';
            const sumSub = document.querySelector('#summary-subtotal');
            const sumTot = document.querySelector('#summary-total');
            if (sumSub) sumSub.textContent = '0 $';
            if (sumTot) sumTot.textContent = '0 $';
            return;
        }

        tableBody.innerHTML = cart.map(item => `
            <tr>
                <td data-label="Produit">
                    <div class="d-flex align-items-center">
                        <img src="${item.img}" alt="${item.title}" class="cart-product-img">
                        <div>
                            <h5 class="mb-1" style="font-family: var(--font-serif);">${item.title}</h5>
                            <div class="text-muted mb-2">${item.price.toLocaleString()} $</div>
                            <button class="cart-item-remove-link text-muted border-0 bg-transparent p-0" style="font-size: 0.8rem; text-decoration: underline;" data-id="${item.id}">Retirer</button>
                        </div>
                    </div>
                </td>
                <td data-label="Quantité">
                    <input type="number" class="qty-input-full" value="${item.qty}" min="1" data-id="${item.id}">
                </td>
                <td data-label="Total" style="font-weight: 500;">${(item.price * item.qty).toLocaleString()} $</td>
            </tr>
        `).join('');

        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        const subtotalEl = document.querySelector('#summary-subtotal');
        const totalEl = document.querySelector('#summary-total');
        if (subtotalEl) subtotalEl.textContent = `${subtotal.toLocaleString()} $`;
        if (totalEl) totalEl.textContent = `${subtotal.toLocaleString()} $`;
    }

    function renderFullFavorites() {
        const gridBody = document.querySelector('#favorites-grid-body');
        if (!gridBody) return;

        if (favorites.length === 0) {
            gridBody.innerHTML = '<div class="col-12 text-center py-5"><h3>Aucun favori pour le moment</h3><p>Explorez notre boutique et enregistrez les pièces que vous aimez.</p><a href="shop.html" class="btn btn-luxury-solid mt-3">Explorer la boutique</a></div>';
            return;
        }

        gridBody.innerHTML = favorites.map(item => `
            <div class="col-6 col-md-4 col-lg-3 shop-item">
                <div class="product-card">
                    <div class="product-img-wrapper">
                        <button class="wishlist-btn active" data-id="${item.id}" data-title="${item.title}" data-price="${item.price}" data-img="${item.img}">
                            <i class="bi bi-heart-fill"></i>
                        </button>
                        <a href="product.html"><img src="${item.img}" alt="${item.title}" class="product-img"></a>
                        <button class="quick-add" data-id="${item.id}" data-title="${item.title}" data-price="${item.price}" data-img="${item.img}">Ajouter au panier</button>
                    </div>
                    <div class="product-info">
                        <h3 class="product-name"><a href="product.html" class="text-dark text-decoration-none">${item.title}</a></h3>
                        <div class="product-price">${item.price.toLocaleString()} $</div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Initial Sync
    updateCartUI();
    updateFavUI();

    // ── Mini cart drawer logic ──
    const cartBtn     = document.querySelector('#cart-icon');
    const miniCart    = document.querySelector('.mini-cart');
    const closeCart   = document.querySelector('.close-cart');
    const cartOverlay = document.querySelector('.cart-overlay');
    let cartTl;

    if (miniCart && cartOverlay) {
        cartTl = gsap.timeline({ paused: true });
        cartTl.to(cartOverlay, { opacity: 1, visibility: 'visible', duration: 0.3 })
              .to(miniCart, { right: 0, duration: 0.5, ease: 'power3.out' }, '-=0.3');

        cartBtn     && cartBtn.addEventListener('click', e => { 
            // On mobile, navigate directly to cart page for better UX
            if (window.innerWidth > 991) {
                e.preventDefault(); 
                openCart(); 
            }
        });
        closeCart   && closeCart.addEventListener('click', hideCart);
        cartOverlay && cartOverlay.addEventListener('click', hideCart);
    }

    function openCart() { cartTl && cartTl.play();    document.body.style.overflow = 'hidden'; }
    function hideCart() { cartTl && cartTl.reverse(); document.body.style.overflow = 'auto';  }

    // Global Event Delegation
    document.addEventListener('click', e => {
        const quickAdd = e.target.closest('.quick-add');
        const wishlist = e.target.closest('.wishlist-btn');
        const remove   = e.target.closest('.cart-item-remove') || e.target.closest('.cart-item-remove-link');

        if (quickAdd) {
            const { id, title, price, img } = quickAdd.dataset;
            const existing = cart.find(item => item.id === id);
            if (existing) {
                existing.qty++;
            } else {
                cart.push({ id, title, price: parseFloat(price), img, qty: 1 });
            }
            updateCartUI();
            openCart();
        }

        if (wishlist) {
            const { id, title, price, img } = wishlist.dataset;
            const idx = favorites.findIndex(f => f.id === id);
            if (idx > -1) {
                favorites.splice(idx, 1);
            } else {
                favorites.push({ id, title, price: parseFloat(price), img });
            }
            updateFavUI();
        }

        if (remove) {
            const id = remove.dataset.id;
            cart = cart.filter(item => item.id !== id);
            updateCartUI();
        }
    });

    document.addEventListener('change', e => {
        if (e.target.classList.contains('qty-input-full')) {
            const id = e.target.dataset.id;
            const val = parseInt(e.target.value);
            const item = cart.find(i => i.id === id);
            if (item && val > 0) {
                item.qty = val;
                updateCartUI();
            }
        }
    });

    initScrollytelling();
});

/* ═══════════════════════════════════════════════════════════
   SCROLLYTELLING — Unified scrub timeline to prevent all glitches
   ═══════════════════════════════════════════════════════════ */
function initScrollytelling() {
    const wrapper    = document.querySelector('.scrolly-wrapper');
    const panels     = gsap.utils.toArray('.scrolly-panel');
    const panelCount = panels.length;
    if (!wrapper || panelCount === 0) return;

    const VH               = window.innerHeight;
    const SCROLL_PER_PANEL = VH * 1.8;          
    const TOTAL_SCROLL     = (panelCount - 1) * SCROLL_PER_PANEL;

    /* ── 1. Initial DOM States ── */
    panels.forEach((panel, i) => {
        gsap.set(panel, {
            position: 'absolute', top: 0, left: 0,
            width: '100%', height: '100%',
            zIndex: i === 0 ? panelCount : panelCount - i,
            opacity: i === 0 ? 1 : 0
        });
        
        const bg = panel.querySelector('.scrolly-bg');
        const els = gsap.utils.toArray(panel.querySelectorAll('.scrolly-chapter,.scrolly-title,.scrolly-body,.scrolly-cta'));
        
        // All panels start prepared for their entrance transition
        gsap.set(bg, { scale: 1.05 });
        gsap.set(els, { opacity: 0, y: (j) => [22, 40, 26, 20][j] ?? 20 });
    });

    /* ── 2. Unified Master Timeline ── */
    // Timeline maps 1 unit of time to 1 VH of scroll distance.
    const tl = gsap.timeline({ defaults: { ease: 'none' } });

    // A. Panel 0 Entrance (Duration: 1 = 1VH)
    const p0Bg = panels[0].querySelector('.scrolly-bg');
    const p0Els = panels[0].querySelectorAll('.scrolly-chapter,.scrolly-title,.scrolly-body,.scrolly-cta');
    
    tl.to(p0Bg, { scale: 1.12, duration: 1 }, 0);
    tl.to(p0Els, { 
        opacity: 1, y: 0, 
        duration: 0.6, stagger: 0.1, 
        ease: 'power3.out' 
    }, 0.2);

    // B. Panel Transitions (Duration: 1.8 each)
    for (let i = 0; i < panelCount - 1; i++) {
        const cur    = panels[i];
        const nxt    = panels[i + 1];
        const curBg  = cur.querySelector('.scrolly-bg');
        const nxtBg  = nxt.querySelector('.scrolly-bg');
        const curEls = cur.querySelectorAll('.scrolly-chapter,.scrolly-title,.scrolly-body,.scrolly-cta');
        const nxtEls = nxt.querySelectorAll('.scrolly-chapter,.scrolly-title,.scrolly-body,.scrolly-cta');
        
        const t = 1 + (i * 1.8);

        // Outgoing
        tl.to(curEls, {
            opacity: 0, y: -24, duration: 0.4, stagger: 0.05, ease: 'power2.in'
        }, t + 0.1);
        
        tl.to(curBg, {
            scale: 1.22, duration: 1.4, ease: 'power1.inOut'
        }, t);
        
        tl.to(cur, { opacity: 0, duration: 0.8, ease: 'power1.inOut' }, t + 0.5);

        // Incoming
        tl.set(nxt, { zIndex: panelCount + 1 }, t + 0.5);
        tl.to(nxt, { opacity: 1, duration: 0.8, ease: 'power1.inOut' }, t + 0.5);
        
        tl.to(nxtBg, { scale: 1.12, duration: 1.4, ease: 'power2.out' }, t + 0.4);
        
        tl.to(nxtEls, {
            opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out'
        }, t + 0.9);

        // Cleanup
        tl.set(cur, { zIndex: 1 }, t + 1.8);
    }

    /* ── 3. Dot Navigation ── */
    const dotsNav = document.createElement('nav');
    dotsNav.className = 'scrolly-dots';
    dotsNav.setAttribute('aria-label', 'Scroll story navigation');

    const dots = panels.map((_, i) => {
        const btn = document.createElement('button');
        btn.className = 'scrolly-dot' + (i === 0 ? ' active' : '');
        btn.setAttribute('aria-label', `Panel ${i + 1}`);
        dotsNav.appendChild(btn);
        return btn;
    });
    document.body.appendChild(dotsNav);

    /* ── 4. ScrollTriggers ── */
    
    // 4A. The Animation Trigger (Spans entrance + pin)
    ScrollTrigger.create({
        trigger: wrapper,
        start: 'top 100%',
        end: `+=${TOTAL_SCROLL + VH}`,
        scrub: 1.8,
        animation: tl,
        onEnter:     () => dotsNav.classList.add('visible'),
        onLeave:     () => dotsNav.classList.remove('visible'),
        onEnterBack: () => dotsNav.classList.add('visible'),
        onLeaveBack: () => dotsNav.classList.remove('visible'),
    });

    // 4B. The Pinning Trigger (Handles only the pin and dots active state)
    ScrollTrigger.create({
        id: 'scrolly-pin',
        trigger: wrapper,
        start: 'top top',
        end: `+=${TOTAL_SCROLL}`,
        pin: true,
        anticipatePin: 1,
        onUpdate: (self) => {
            const active = Math.min(Math.round(self.progress * (panelCount - 1)), panelCount - 1);
            dots.forEach((d, i) => d.classList.toggle('active', i === active));
        }
    });

    /* ── 5. Click & Keyboard Nav ── */
    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            const wrapTop = wrapper.getBoundingClientRect().top + window.scrollY;
            window.scrollTo({ top: wrapTop + i * SCROLL_PER_PANEL, behavior: 'smooth' });
        });
    });

    document.addEventListener('keydown', (e) => {
        if (!dotsNav.classList.contains('visible')) return;
        const st = ScrollTrigger.getById('scrolly-pin');
        if (!st) return;
        const cur = Math.min(Math.round(st.progress * (panelCount - 1)), panelCount - 1);
        const wrapTop = wrapper.getBoundingClientRect().top + window.scrollY;
        if (e.key === 'ArrowDown' && cur < panelCount - 1) {
            e.preventDefault();
            window.scrollTo({ top: wrapTop + (cur + 1) * SCROLL_PER_PANEL, behavior: 'smooth' });
        }
        if (e.key === 'ArrowUp' && cur > 0) {
            e.preventDefault();
            window.scrollTo({ top: wrapTop + (cur - 1) * SCROLL_PER_PANEL, behavior: 'smooth' });
        }
    });

    window.addEventListener('resize', () => ScrollTrigger.refresh());
}
