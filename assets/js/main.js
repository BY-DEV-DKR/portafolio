// Main JS: typing effect, three.js background, progress bars, filters, form
(function () {
    const langs = ['Python', 'JavaScript', 'Java', 'HTML', 'CSS', 'PHP', 'Lua'];

    // Typing loop
    const typingEl = document.getElementById('typing');
    if (typingEl) {
        let i = 0, j = 0, back = false;
        function tick() {
            const word = langs[i];
            if (!back) {
                typingEl.textContent = word.slice(0, j + 1);
                j++;
                if (j === word.length) { back = true; setTimeout(tick, 900); return }
            } else {
                typingEl.textContent = word.slice(0, j - 1);
                j--;
                if (j === 0) { back = false; i = (i + 1) % langs.length }
            }
            setTimeout(tick, back ? 60 : 110);
        }
        tick();
    }

    // Year
    const year = document.getElementById('year'); if (year) year.textContent = new Date().getFullYear();

    // Progress bars animate on view
    const progressEls = document.querySelectorAll('.progress');
    if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver(entries => { entries.forEach(e => { if (e.isIntersecting) { const el = e.target; const val = el.dataset.value || el.getAttribute('data-value') || '60'; el.querySelector('span').style.width = val + '%'; obs.unobserve(el) } }) }, { threshold: .3 });
        progressEls.forEach(p => obs.observe(p));
    } else { progressEls.forEach(p => p.querySelector('span').style.width = (p.dataset.value || p.getAttribute('data-value') || '60') + '%') }

    // Project filters
    document.querySelectorAll('.filter').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const f = btn.dataset.filter;
            document.querySelectorAll('#projects-grid .project-card').forEach(card => {
                if (f === 'all' || card.dataset.category === f) card.classList.remove('hidden'); else card.classList.add('hidden');
            });
        });
    });

    // Contact form submit (AJAX)
    const form = document.querySelector('#contact-form') || document.querySelector('#contactForm');
    const formStatus = document.getElementById('form-status') || document.getElementById('formResult');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = new FormData(form);
            const action = form.getAttribute('action') || form.action || 'php/contact.php';
            try {
                const res = await fetch(action, { method: 'POST', body: data });
                const json = await res.json();
                formStatus && (formStatus.textContent = json.message || 'Enviado correctamente');
                form.reset();
            } catch (err) {
                console.error(err);
                formStatus && (formStatus.textContent = 'Error enviando el formulario. Ver consola.');
            }
        });
    }

    // Terminal-like animation
    const term = document.getElementById('terminal-lines') || document.getElementById('termContent');
    if (term) {
        const msgs = ['cargando módulos...', 'iniciando servicios...', 'renderizando UI...', 'listo.'];
        let k = 0;
        setInterval(() => {
            if (term.tagName.toLowerCase() === 'pre') {
                term.textContent = `// ${msgs[k % msgs.length]}\n> ${new Date().toLocaleTimeString()}`;
            } else {
                term.textContent = msgs[k % msgs.length];
            }
            k++;
        }, 2200);
    }

    // Three.js background simple scene
    const threeBg = document.getElementById('three-bg');
    if (threeBg) {
        try {
            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, .1, 1000);
            const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
            renderer.setSize(window.innerWidth, window.innerHeight);
            threeBg.appendChild(renderer.domElement);
            camera.position.z = 6;
            const geo = new THREE.BoxGeometry(2, 2, 2);
            const mat = new THREE.MeshStandardMaterial({ color: 0x8a2be2, emissive: 0x001111, metalness: .4, roughness: .2 });
            const cube = new THREE.Mesh(geo, mat); scene.add(cube);
            const light = new THREE.PointLight(0x00ffff, 1); light.position.set(5, 5, 5); scene.add(light);
            const light2 = new THREE.PointLight(0x39ff14, 0.6); light2.position.set(-5, -3, 5); scene.add(light2);
            function animate() { requestAnimationFrame(animate); cube.rotation.x += 0.006; cube.rotation.y += 0.01; renderer.render(scene, camera) }
            animate();
            window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight) })
        } catch (e) { console.warn('Three.js init failed', e) }
    }

    // Dark mode toggle
    const toggle = document.getElementById('toggle-theme') || document.getElementById('darkToggle');
    const page = document.getElementById('page') || document.body;
    if (toggle) {
        const stored = localStorage.getItem('theme');
        if (stored === 'light') page.classList.remove('dark');
        toggle.addEventListener('click', () => {
            page.classList.toggle('dark');
            localStorage.setItem('theme', page.classList.contains('dark') ? 'dark' : 'light');
        });
    }

    // Simple GSAP reveal for sections
    if (window.gsap) {
        document.querySelectorAll('.section, .project-card, .service-card, .skill').forEach(el => {
            gsap.from(el, { autoAlpha: 0, y: 20, duration: 1, scrollTrigger: { trigger: el, once: true } });
        });
    }

    // Smooth-scroll for internal anchor links and improved button behaviors
    (function () {
        // Smooth scroll for anchors
        document.querySelectorAll('a[href^="#"]').forEach(a => {
            a.addEventListener('click', (e) => {
                const href = a.getAttribute('href');
                if (href.length > 1) {
                    const target = document.querySelector(href);
                    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); history.replaceState(null, '', href); }
                }
            });
        });

        // Ripple effect for clickable buttons
        function createRipple(e) {
            const el = e.currentTarget;
            const rect = el.getBoundingClientRect();
            const ripple = document.createElement('span');
            ripple.className = 'ripple';
            const size = Math.max(rect.width, rect.height) * 1.8;
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
            ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
            el.appendChild(ripple);
            setTimeout(() => { ripple.remove(); }, 600);
        }

        const buttons = document.querySelectorAll('.btn-neon, .btn-outline, .btn-ghost, .open-project');
        buttons.forEach(b => {
            // ensure relative positioning
            if (getComputedStyle(b).position === 'static') { b.style.position = 'relative'; }
            b.addEventListener('click', createRipple);
            // keyboard 'Enter' triggers ripple
            b.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { createRipple(ev); } });
        });

        // make sure open-project buttons are reachable and announceable
        document.querySelectorAll('.open-project').forEach(btn => { btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('type', 'button'); });
    })();

})();
