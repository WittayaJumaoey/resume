document.addEventListener('DOMContentLoaded', () => {

    const typedTextElement = document.querySelector('#typed-text');
    if (typedTextElement && typeof Typed !== 'undefined') {
        new Typed('#typed-text', {
            strings: ['Developer', 'Admin Server', 'Freelancer'],
            typeSpeed: 60,
            backSpeed: 40,
            backDelay: 1500,
            loop: true,
            showCursor: true,
            cursorChar: '|'
        });
    }

    const nav = document.querySelector('nav');
    const progress = document.querySelector('.scroll-progress');
    const glow = document.querySelector('.cursor-glow');
    const hero = document.querySelector('.hero');
    const toggle = document.querySelector('.nav-toggle');
    const panel = document.querySelector('.nav-panel');
    const links = document.querySelectorAll('.nav-links a, .nav-panel a');
    const sections = ['home', 'about', 'abilities', 'skills', 'contact']
        .map((id) => document.getElementById(id))
        .filter(Boolean);

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (finePointer) document.body.classList.add('glow-on');

    const title = document.querySelector('.hero-title');
    if (title && !reduceMotion) {
        const label = title.textContent.trim();
        title.setAttribute('aria-label', label);
        title.classList.add('is-split');
        const parts = typeof Intl.Segmenter === 'function'
            ? [...new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(label)].map((part) => part.segment)
            : [...label];
        title.innerHTML = parts.map((char, index) => (
            `<span class="char" style="animation-delay:${0.15 + index * 0.08}s">${char}</span>`
        )).join('');
    }

    const pill = document.querySelector('.nav-pill');
    const desktopLinks = document.querySelectorAll('.nav-links a');

    const placePill = (link) => {
        if (!pill) return;
        const target = link && !link.classList.contains('nav-cta')
            ? link
            : document.querySelector('.nav-links a.active:not(.nav-cta)');
        if (!target) {
            pill.style.opacity = '0';
            return;
        }
        const parent = pill.parentElement.getBoundingClientRect();
        const box = target.getBoundingClientRect();
        pill.style.opacity = '1';
        pill.style.width = `${box.width}px`;
        pill.style.transform = `translateX(${box.left - parent.left}px)`;
    };

    desktopLinks.forEach((link) => {
        link.addEventListener('pointerenter', () => placePill(link));
    });
    document.querySelector('.nav-links')?.addEventListener('pointerleave', () => placePill(null));

    const onScroll = () => {
        nav.classList.toggle('scrolled', window.scrollY > 24);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? window.scrollY / max : 0;
        progress.style.width = `${ratio * 100}%`;

        const mark = window.scrollY + window.innerHeight * 0.35;
        let current = sections[0].id;
        sections.forEach((section) => {
            if (section.offsetTop <= mark) current = section.id;
        });
        links.forEach((link) => {
            const on = link.getAttribute('href') === `#${current}`;
            link.classList.toggle('active', on);
        });
        placePill(null);

        const hud = document.getElementById('hud-read');
        if (hud) hud.textContent = `${Math.round(ratio * 100)}%`;

        const heroImage = document.querySelector('.hero-image');
        if (heroImage && !reduceMotion) {
            heroImage.style.setProperty('--py', String(Math.min(window.scrollY * 0.08, 36)));
        }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (event) => {
            const id = anchor.getAttribute('href');
            const target = document.querySelector(id);
            if (!target) return;
            event.preventDefault();
            const top = target.getBoundingClientRect().top + window.pageYOffset - 72;
            window.scrollTo({ top, behavior: 'smooth' });
            closeMenu();
        });
    });

    function closeMenu() {
        toggle.classList.remove('open');
        panel.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'เปิดเมนู');
        panel.setAttribute('aria-hidden', 'true');
    }

    toggle.addEventListener('click', () => {
        const open = toggle.classList.toggle('open');
        panel.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'ปิดเมนู' : 'เปิดเมนู');
        panel.setAttribute('aria-hidden', String(!open));
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 980) closeMenu();
        placePill(null);
    });

    const ring = document.querySelector('.cursor-ring');
    const photo = document.querySelector('.photo-tilt');
    let ringX = 0;
    let ringY = 0;
    let aimX = 0;
    let aimY = 0;

    if (finePointer && ring && !reduceMotion) {
        const followRing = () => {
            ringX += (aimX - ringX) * 0.18;
            ringY += (aimY - ringY) * 0.18;
            ring.style.left = `${ringX}px`;
            ring.style.top = `${ringY}px`;
            requestAnimationFrame(followRing);
        };
        followRing();
    }

    if (finePointer) {
        window.addEventListener('pointermove', (event) => {
            glow.style.left = `${event.clientX}px`;
            glow.style.top = `${event.clientY}px`;
            aimX = event.clientX;
            aimY = event.clientY;
            if (ring) {
                ring.classList.add('on');
                ring.classList.toggle('hot', Boolean(event.target.closest('a, button')));
            }

            const rect = hero.getBoundingClientRect();
            if (event.clientY >= rect.top && event.clientY <= rect.bottom) {
                hero.style.setProperty('--mx', `${event.clientX - rect.left}px`);
                hero.style.setProperty('--my', `${event.clientY - rect.top}px`);
            }

            if (photo && !reduceMotion) {
                const box = photo.getBoundingClientRect();
                const inside = event.clientX >= box.left && event.clientX <= box.right
                    && event.clientY >= box.top && event.clientY <= box.bottom;
                if (inside) {
                    const x = event.clientX - box.left - box.width / 2;
                    const y = event.clientY - box.top - box.height / 2;
                    photo.style.transform = `perspective(800px) rotateX(${(y / box.height) * -8}deg) rotateY(${(x / box.width) * 10}deg)`;
                }
            }
        }, { passive: true });

        photo?.addEventListener('pointerleave', () => {
            photo.style.transform = '';
        });
    }

    document.querySelectorAll('.ability, .stat-card, .about-card, .about-plate, .skill-view').forEach((card) => {
        card.addEventListener('pointermove', (event) => {
            const box = card.getBoundingClientRect();
            card.style.setProperty('--sx', `${event.clientX - box.left}px`);
            card.style.setProperty('--sy', `${event.clientY - box.top}px`);
        });
    });

    const skillTabs = [...document.querySelectorAll('.skill-tab')];
    const skillView = document.querySelector('.skill-view');
    const skillFace = document.querySelector('.skill-face');
    let skillIndex = 0;
    let skillTimer = 0;

    const showSkill = (index) => {
        const tab = skillTabs[index];
        if (!tab || !skillView || !skillFace) return;
        skillIndex = index;
        skillTabs.forEach((item, itemIndex) => {
            const on = itemIndex === index;
            item.classList.toggle('is-on', on);
            item.setAttribute('aria-selected', String(on));
        });
        skillView.style.setProperty('--skill', tab.dataset.color);
        const icon = skillFace.querySelector('i');
        icon.className = tab.dataset.icon;
        skillFace.querySelector('h3').textContent = tab.dataset.name;
        skillFace.querySelector('p').textContent = tab.dataset.note;
        skillFace.classList.remove('pop');
        void skillFace.offsetWidth;
        skillFace.classList.add('pop');
    };

    const armSkills = () => {
        clearInterval(skillTimer);
        if (reduceMotion || skillTabs.length === 0) return;
        skillTimer = setInterval(() => {
            showSkill((skillIndex + 1) % skillTabs.length);
        }, 2400);
    };

    skillTabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
            showSkill(index);
            armSkills();
        });
    });

    document.querySelector('.skill-stage')?.addEventListener('pointerenter', () => clearInterval(skillTimer));
    document.querySelector('.skill-stage')?.addEventListener('pointerleave', armSkills);
    armSkills();

    document.querySelectorAll('.btn').forEach((button) => {
        button.addEventListener('pointermove', (event) => {
            if (!finePointer) return;
            const box = button.getBoundingClientRect();
            const x = (event.clientX - box.left - box.width / 2) * 0.2;
            const y = (event.clientY - box.top - box.height / 2) * 0.35;
            button.style.translate = `${x}px ${y}px`;
        });
        button.addEventListener('pointerleave', () => {
            button.style.translate = '';
        });
    });

    const toast = document.querySelector('.toast');
    let toastTimer = 0;
    const showToast = (message) => {
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 1600);
    };

    const copyText = async (text) => {
        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(text);
                return;
            } catch (error) {
                /* fall through to the legacy path */
            }
        }
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.left = '-9999px';
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand('copy');
        area.remove();
        if (!ok) throw new Error('copy failed');
    };

    document.querySelectorAll('[data-copy]').forEach((button) => {
        button.addEventListener('click', async () => {
            try {
                await copyText(button.dataset.copy);
                showToast('คัดลอกแล้ว');
            } catch (error) {
                showToast('คัดลอกไม่สำเร็จ');
            }
        });
    });

    const revealElements = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.16, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach((el) => observer.observe(el));

    const statNumbers = document.querySelectorAll('.stat-number');
    const countObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const raw = el.textContent.trim();
            const num = parseInt(raw, 10);
            const suffix = raw.replace(/[0-9]/g, '');
            if (Number.isNaN(num)) return;

            let start = null;
            const duration = 1400;
            const step = (timestamp) => {
                if (!start) start = timestamp;
                const progressRatio = Math.min((timestamp - start) / duration, 1);
                const eased = 1 - Math.pow(1 - progressRatio, 3);
                el.textContent = Math.floor(eased * num) + suffix;
                if (progressRatio < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
            countObserver.unobserve(el);
        });
    }, { threshold: 0.5 });

    statNumbers.forEach((el) => countObserver.observe(el));

    const fetchVisitorCount = async () => {
        const visitorCountEl = document.getElementById('visitor-count');
        if (!visitorCountEl) return;

        try {
            const hasVisited = localStorage.getItem('palmme_has_visited');
            const namespace = 'palmmeresume';
            const key = 'visits';

            let url = `https://abacus.jasoncameron.dev/get/${namespace}/${key}`;

            if (!hasVisited) {
                url = `https://abacus.jasoncameron.dev/hit/${namespace}/${key}`;
                localStorage.setItem('palmme_has_visited', 'true');
            }

            const response = await fetch(url);
            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();

            const finalCount = data.value;
            let start = null;
            const duration = 1500;
            const step = (timestamp) => {
                if (!start) start = timestamp;
                const progressRatio = Math.min((timestamp - start) / duration, 1);
                const eased = 1 - Math.pow(1 - progressRatio, 3);
                visitorCountEl.textContent = Math.floor(eased * finalCount) + '+';
                if (progressRatio < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
        } catch (error) {
            console.error('Error fetching visitor count:', error);
            visitorCountEl.textContent = '0+';
        }
    };

    fetchVisitorCount();
});
