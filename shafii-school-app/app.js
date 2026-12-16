const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

const sanitizeUrl = (url = '') => {
    const trimmed = String(url).trim();
    if (!trimmed) return '';
    if (/^(https?:|mailto:|tel:|\/|\.\/)/i.test(trimmed)) return trimmed;
    return '';
};

const isValidEmail = (email = '') => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());

document.addEventListener('DOMContentLoaded', () => {

    // =========================================
    // MOBILE MENU
    // =========================================
    const mobileMenuIcon = document.getElementById('mobile-menu-icon');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileOverlay = document.getElementById('mobile-overlay');
    const mobileLinks = document.querySelectorAll('.mobile-link');
    const menuIcon = document.getElementById('menu-icon');

    function openMobileMenu() {
        mobileMenu.classList.add('open');
        mobileOverlay.classList.add('open');
        menuIcon.classList.replace('fa-bars', 'fa-xmark');
        mobileMenuIcon?.setAttribute('aria-expanded', 'true');
    }
    function closeMobileMenu() {
        mobileMenu.classList.remove('open');
        mobileOverlay.classList.remove('open');
        menuIcon.classList.replace('fa-xmark', 'fa-bars');
        mobileMenuIcon?.setAttribute('aria-expanded', 'false');
    }
    mobileMenuIcon?.addEventListener('click', () => {
        mobileMenu.classList.contains('open') ? closeMobileMenu() : openMobileMenu();
    });
    mobileOverlay?.addEventListener('click', closeMobileMenu);
    document.getElementById('mobile-close-btn')?.addEventListener('click', closeMobileMenu);
    mobileLinks.forEach(link => link.addEventListener('click', closeMobileMenu));
    document.getElementById('mobile-enroll')?.addEventListener('click', () => {
        closeMobileMenu();
        document.getElementById('enrollment').scrollIntoView({ behavior: 'smooth' });
    });

    // =========================================
    // NAVBAR SCROLL EFFECT
    // =========================================
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // =========================================
    // ACTIVE NAV LINK ON SCROLL
    // =========================================
    const sections = document.querySelectorAll('section[id], header[id]');
    const navLinks = document.querySelectorAll('.nav-links a');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === '#' + entry.target.id) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, { rootMargin: '-40% 0px -40% 0px' });
    sections.forEach(section => observer.observe(section));

    // =========================================
    // SCROLL REVEAL ANIMATIONS
    // =========================================
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const siblings = entry.target.parentElement.querySelectorAll('.reveal');
                let delay = 0;
                siblings.forEach((sib, idx) => {
                    if (sib === entry.target) delay = idx * 80;
                });
                setTimeout(() => entry.target.classList.add('visible'), delay);
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    revealElements.forEach(el => revealObserver.observe(el));

    // =========================================
    // COUNTER ANIMATION
    // =========================================
    function animateCounter(el, target, duration = 1800) {
        let start = 0;
        const step = target / (duration / 16);
        const timer = setInterval(() => {
            start += step;
            if (start >= target) {
                el.textContent = target;
                clearInterval(timer);
            } else {
                el.textContent = Math.floor(start);
            }
        }, 16);
    }

    const counters = document.querySelectorAll('.stat-number, .stat-num');
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = parseInt(entry.target.dataset.target, 10);
                if (!isNaN(target)) animateCounter(entry.target, target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    counters.forEach(c => counterObserver.observe(c));

    // =========================================
    // PRAYER TIMES WIDGET (HIJRI + CITY PICKER)
    // =========================================
    const citySelect = document.getElementById('prayer-city-select');
    const savedCity = localStorage.getItem('shafii_prayer_city');
    if (citySelect && savedCity && Array.from(citySelect.options).some(o => o.value === savedCity)) {
        citySelect.value = savedCity;
    }

    async function loadPrayerTimes() {
        try {
            const today = new Date();
            const dateStr = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
            const selectedCity = citySelect?.value || 'auto';
            let url = '';

            if (selectedCity !== 'auto') {
                const [city, country] = selectedCity.split(',');
                url = `https://api.aladhan.com/v1/timingsByCity/${dateStr}?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=4`;
            } else {
                const getCoords = () => new Promise((resolve) => {
                    if (navigator.geolocation) {
                        navigator.geolocation.getCurrentPosition(
                            pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
                            () => resolve({ lat: 21.3891, lng: 39.8579 }),
                            { timeout: 5000 }
                        );
                    } else {
                        resolve({ lat: 21.3891, lng: 39.8579 });
                    }
                });
                const { lat, lng } = await getCoords();
                url = `https://api.aladhan.com/v1/timings/${dateStr}?latitude=${lat}&longitude=${lng}&method=4`;
            }

            const res = await fetch(url);
            const data = await res.json();

            if (data.code === 200) {
                const t = data.data.timings;
                document.getElementById('pt-fajr').textContent = formatTime(t.Fajr);
                document.getElementById('pt-dhuhr').textContent = formatTime(t.Dhuhr);
                document.getElementById('pt-asr').textContent = formatTime(t.Asr);
                document.getElementById('pt-maghrib').textContent = formatTime(t.Maghrib);
                document.getElementById('pt-isha').textContent = formatTime(t.Isha);
                const hijri = data.data.date?.hijri;
                const hijriText = hijri ? `${hijri.day} ${hijri.month?.en || ''} ${hijri.year} AH • ` : '';
                const gregText = today.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
                document.getElementById('prayer-date').textContent = `${hijriText}${gregText}`;
                highlightNextPrayer(t);
            }
        } catch {
            document.getElementById('pt-fajr').textContent = '--:--';
            document.getElementById('pt-dhuhr').textContent = '--:--';
            document.getElementById('pt-asr').textContent = '--:--';
            document.getElementById('pt-maghrib').textContent = '--:--';
            document.getElementById('pt-isha').textContent = '--:--';
            document.getElementById('prayer-date').textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        }
    }

    citySelect?.addEventListener('change', () => {
        try { localStorage.setItem('shafii_prayer_city', citySelect.value); } catch {}
        loadPrayerTimes();
    });

    function formatTime(time24) {
        const [h, m] = time24.split(':').map(Number);
        const ampm = h >= 12 ? 'PM' : 'AM';
        const h12 = h % 12 || 12;
        return `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;
    }

    function highlightNextPrayer(timings) {
        const prayerNames = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
        const prayerIds = ['pt-fajr', 'pt-dhuhr', 'pt-asr', 'pt-maghrib', 'pt-isha'];
        prayerIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.style.removeProperty('color');
                el.style.fontWeight = '';
                el.style.background = '';
                el.style.borderRadius = '';
                el.style.padding = '';
            }
        });
        const now = new Date();
        const currentMins = now.getHours() * 60 + now.getMinutes();
        let nextIdx = -1;
        prayerNames.forEach((name, i) => {
            const [h, m] = timings[name].split(':').map(Number);
            const pMins = h * 60 + m;
            if (nextIdx === -1 && pMins > currentMins) nextIdx = i;
        });
        if (nextIdx !== -1) {
            const el = document.getElementById(prayerIds[nextIdx]);
            if (el) {
                el.style.setProperty('color', '#0B3B24', 'important');
                el.style.fontWeight = '800';
                el.style.background = 'rgba(15, 81, 50, 0.14)';
                el.style.borderRadius = '6px';
                el.style.padding = '2px 8px';
            }
        }
    }

    loadPrayerTimes();

    // =========================================
    // TESTIMONIALS CAROUSEL
    // =========================================
    const cards = document.querySelectorAll('.testimonial-card');
    const dotsContainer = document.getElementById('t-dots');
    let currentSlide = 0;

    cards.forEach((_, i) => {
        const dot = document.createElement('div');
        dot.className = 't-dot' + (i === 0 ? ' active' : '');
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer?.appendChild(dot);
    });

    function goToSlide(index) {
        if (!cards.length) return;
        cards[currentSlide].classList.remove('active');
        document.querySelectorAll('.t-dot')[currentSlide]?.classList.remove('active');
        currentSlide = (index + cards.length) % cards.length;
        cards[currentSlide].classList.add('active');
        document.querySelectorAll('.t-dot')[currentSlide]?.classList.add('active');
    }

    document.getElementById('t-prev')?.addEventListener('click', () => goToSlide(currentSlide - 1));
    document.getElementById('t-next')?.addEventListener('click', () => goToSlide(currentSlide + 1));
    if (cards.length > 1) setInterval(() => goToSlide(currentSlide + 1), 5000);

    // =========================================
    // ENROLLMENT FORM (FIRESTORE)
    // =========================================
    let lastEnrollAt = 0;
    const form = document.getElementById('enrollment-form');
    form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (document.getElementById('enroll-hp')?.value) return; // Honeypot
        if (Date.now() - lastEnrollAt < 10000) {
            window.alert('Please wait a few seconds before submitting another request.');
            return;
        }

        const name = document.getElementById('enroll-name').value.trim();
        const email = document.getElementById('enroll-email').value.trim();
        const phone = document.getElementById('enroll-phone').value.trim();
        const course = document.getElementById('enroll-program').value;
        const level = document.getElementById('enroll-level').value;
        const message = document.getElementById('enroll-message').value.trim();

        if (!name || !isValidEmail(email) || !course || !level) {
            window.alert('Please complete all required fields with a valid email address.');
            return;
        }

        const btn = document.getElementById('enroll-submit');
        const successBox = document.getElementById('form-success');
        btn.disabled = true;
        btn.textContent = 'Submitting...';

        try {
            const fb = window.shafiiFirebase;
            if (!fb?.db) throw new Error('Database unavailable');
            await fb.addDoc(fb.collection(fb.db, 'enrollments'), {
                name: name.slice(0, 120),
                email: email.slice(0, 160),
                phone: phone.slice(0, 40),
                course: course.slice(0, 160),
                level: level.slice(0, 60),
                message: message.slice(0, 1500),
                status: 'new',
                createdAt: fb.serverTimestamp()
            });
            lastEnrollAt = Date.now();
            successBox.innerHTML = '<i class="fa-solid fa-circle-check"></i> JazakAllah Khair! Your enrollment request has been sent to our admissions team.';
            successBox.style.display = 'block';
            form.reset();
        } catch (err) {
            console.error('Enrollment error:', err);
            window.alert(`Could not submit right now (${err.code || err.message || 'error'}). Please try again or email admissions@shafiischool.com.`);
        } finally {
            btn.innerHTML = 'Submit Enrollment Request <i class="fa-solid fa-paper-plane" style="margin-left:8px;"></i>';
            btn.disabled = false;
        }
    });

    // =========================================
    // NAVIGATION & SCROLL HELPERS
    // =========================================
    ['navbar-enroll', 'cta-enroll'].forEach(id => {
        document.getElementById(id)?.addEventListener('click', () => {
            document.getElementById('enrollment').scrollIntoView({ behavior: 'smooth' });
        });
    });
    document.getElementById('explore-btn')?.addEventListener('click', () => {
        document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
    });
    document.getElementById('learn-more-btn')?.addEventListener('click', () => {
        document.getElementById('about').scrollIntoView({ behavior: 'smooth' });
    });

    const scrollTopBtn = document.getElementById('scroll-top-btn');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) scrollTopBtn.classList.add('visible');
        else scrollTopBtn.classList.remove('visible');
    });
    scrollTopBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    const yearEl = document.getElementById('footer-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // =========================================
    // KNOWLEDGE HUB & FIRESTORE SYNC
    // =========================================
    let coursesData = [];
    let answersData = [];
    let podcastsData = [];
    let articlesData = [];
    let eventsData = [];
    let scholarsData = [];
    let resourcesData = [];

    const facultyGrid = document.getElementById('public-faculty-grid');

    function populateEnrollSelect() {
        const select = document.getElementById('enroll-program');
        if (!select) return;
        const current = select.value;
        select.innerHTML = '<option value="">-- Select a Program --</option>';
        coursesData.forEach(c => {
            if (c.title) select.add(new Option(c.title, c.title));
        });
        select.add(new Option('General Inquiry', 'General Inquiry'));
        if (current && Array.from(select.options).some(o => o.value === current)) {
            select.value = current;
        }
    }

    function renderCatalog() {
        const catalogGrid = document.getElementById('catalog-grid');
        if (!catalogGrid) return;
        const q = (document.getElementById('catalog-search')?.value || '').toLowerCase();
        const fmt = document.getElementById('catalog-format-filter')?.value || 'all';
        const filtered = coursesData.filter(c => {
            const matchTrack = activeTrack === 'all' || c.track === activeTrack;
            const matchFmt = fmt === 'all' || c.format === fmt;
            const matchQ = (c.title || '').toLowerCase().includes(q) || (c.scholar || '').toLowerCase().includes(q);
            return matchTrack && matchFmt && matchQ;
        });
        catalogGrid.innerHTML = filtered.length ? filtered.map(c => {
            const syllabus = sanitizeUrl(c.syllabusUrl || '');
            return `
            <div class="catalog-card">
                <div>
                    <div class="catalog-badges">
                        <span class="badge-track">${escapeHtml(c.trackLabel)}</span>
                        <span class="badge-format">${escapeHtml(c.format)}</span>
                    </div>
                    <h3>${escapeHtml(c.title)}</h3>
                    <p><i class="fa-solid fa-chalkboard-user"></i> ${escapeHtml(c.scholar)}</p>
                    ${syllabus ? `<a class="syllabus-link" href="${escapeHtml(syllabus)}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-file-pdf"></i> View Syllabus</a>` : ''}
                </div>
                <div>
                    <div class="catalog-meta">
                        <span><i class="fa-solid fa-layer-group"></i> ${escapeHtml(c.level)}</span>
                        <span><i class="fa-regular fa-clock"></i> ${escapeHtml(c.duration)}</span>
                    </div>
                    <button class="btn btn-gold catalog-enroll-btn" data-course="${escapeHtml(c.title)}" style="width:100%; margin-top:0.85rem;">Enroll Free</button>
                </div>
            </div>`;
        }).join('') : '<p class="empty-state">No courses published yet. Check back soon.</p>';

        catalogGrid.querySelectorAll('.catalog-enroll-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const select = document.getElementById('enroll-program');
                const courseTitle = btn.dataset.course;
                if (select && courseTitle) {
                    let option = Array.from(select.options).find(o => o.value === courseTitle || o.text === courseTitle);
                    if (!option) {
                        option = new Option(courseTitle, courseTitle);
                        select.add(option);
                    }
                    select.value = option.value;
                }
                document.getElementById('enrollment')?.scrollIntoView({ behavior: 'smooth' });
            });
        });
    }

    let activeTrack = 'all';
    document.querySelectorAll('#catalog-track-tabs .filter-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('#catalog-track-tabs .filter-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            activeTrack = tab.dataset.track;
            renderCatalog();
        });
    });
    document.getElementById('catalog-search')?.addEventListener('input', renderCatalog);
    document.getElementById('catalog-format-filter')?.addEventListener('change', renderCatalog);

    function renderEvents() {
        const eventsGrid = document.getElementById('public-events-grid');
        if (!eventsGrid) return;
        eventsGrid.innerHTML = eventsData.length ? eventsData.map(event => `
            <article class="event-card">
                <div class="event-date-badge"><span class="event-day"><i class="fa-regular fa-calendar"></i></span><span class="event-month">Event</span></div>
                <div class="event-info"><div class="event-tag new">Announcement</div><h4>${escapeHtml(event.title)}</h4><p>${escapeHtml(event.description || '')}</p><div class="event-meta"><i class="fa-regular fa-clock"></i> ${escapeHtml(event.date)} &nbsp;|&nbsp; <i class="fa-solid fa-globe"></i> ${escapeHtml(event.location)}</div></div>
                <a class="btn btn-program event-btn" href="#enrollment">Register</a>
            </article>`).join('') : '<p class="empty-state">New event dates will be announced here soon.</p>';
    }

    function renderScholars() {
        if (!facultyGrid) return;
        facultyGrid.innerHTML = scholarsData.length ? scholarsData.map(scholar => {
            const photo = sanitizeUrl(scholar.photoUrl || '');
            return `
            <article class="faculty-card">
                <div class="faculty-avatar">
                    ${photo ? `<img src="${escapeHtml(photo)}" alt="${escapeHtml(scholar.name)}" class="faculty-photo" loading="lazy">` : '<div class="avatar-placeholder"><i class="fa-solid fa-user-tie"></i></div>'}
                </div>
                <h3>${escapeHtml(scholar.name)}</h3>
                <div class="faculty-title">${escapeHtml(scholar.role)}</div>
                <p class="faculty-bio">${escapeHtml(scholar.bio)}</p>
                <div class="faculty-tags"><span>${escapeHtml(scholar.specialty)}</span></div>
            </article>`;
        }).join('') : '<p class="empty-state">Faculty profiles will be announced here soon.</p>';
    }

    let activeTopic = 'all';
    function renderAnswers() {
        const answersList = document.getElementById('answers-list');
        if (!answersList) return;
        const q = (document.getElementById('answers-search')?.value || '').toLowerCase();
        const filtered = answersData.filter(a => {
            const matchTopic = activeTopic === 'all' || a.topic === activeTopic;
            const matchQ = (a.question || '').toLowerCase().includes(q) || (a.answer || '').toLowerCase().includes(q);
            return matchTopic && matchQ;
        });
        answersList.innerHTML = filtered.length ? filtered.map((a, idx) => `
            <div class="answer-item ${idx === 0 ? 'open' : ''}">
                <button class="answer-question-btn" type="button" aria-expanded="${idx === 0 ? 'true' : 'false'}">
                    <span>${escapeHtml(a.question)}</span>
                    <i class="fa-solid fa-chevron-down"></i>
                </button>
                <div class="answer-body">
                    <p>${escapeHtml(a.answer)}</p>
                    <div class="answer-scholar">${escapeHtml(a.scholar)} &bull; ${escapeHtml(a.topic)}</div>
                    <div class="share-row">
                        <a class="share-btn wa" href="https://wa.me/?text=${encodeURIComponent(`*${a.question}*\n\n${a.answer}\n\n— ${a.scholar} (The Shafi'i School)\n${location.origin}/#answers`)}" target="_blank" rel="noopener noreferrer"><i class="fa-brands fa-whatsapp"></i> Share on WhatsApp</a>
                        <button type="button" class="share-btn" data-copy-answer="${idx}"><i class="fa-regular fa-copy"></i> Copy Answer</button>
                    </div>
                </div>
            </div>
        `).join('') : '<p class="empty-state">No scholarly answers published yet.</p>';

        answersList.querySelectorAll('.answer-question-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const isOpen = btn.parentElement.classList.toggle('open');
                btn.setAttribute('aria-expanded', String(isOpen));
            });
        });

        answersList.querySelectorAll('[data-copy-answer]').forEach(btn => {
            btn.addEventListener('click', async () => {
                const a = filtered[Number(btn.dataset.copyAnswer)];
                if (!a) return;
                const text = `${a.question}\n\n${a.answer}\n\n— ${a.scholar} (The Shafi'i School)\n${location.origin}/#answers`;
                try {
                    await navigator.clipboard.writeText(text);
                    btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
                    setTimeout(() => { btn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy Answer'; }, 2000);
                } catch {}
            });
        });
    }

    document.querySelectorAll('#answers-topic-tabs .filter-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('#answers-topic-tabs .filter-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            activeTopic = tab.dataset.topic;
            renderAnswers();
        });
    });
    document.getElementById('answers-search')?.addEventListener('input', renderAnswers);

    let lastQuestionAt = 0;
    document.getElementById('ask-question-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (document.getElementById('qa-hp')?.value) return; // Honeypot
        if (Date.now() - lastQuestionAt < 10000) {
            window.alert('Please wait a few seconds before submitting another question.');
            return;
        }
        const name = document.getElementById('qa-name').value.trim();
        const email = document.getElementById('qa-email').value.trim();
        const topic = document.getElementById('qa-topic').value;
        const question = document.getElementById('qa-question').value.trim();

        if (!isValidEmail(email) || !question) {
            window.alert('Please enter a valid email address and your question.');
            return;
        }

        const btn = e.target.querySelector('button[type="submit"]');
        const msg = document.getElementById('qa-success-msg');
        btn.disabled = true;
        btn.textContent = 'Submitting...';

        try {
            const fb = window.shafiiFirebase;
            if (!fb?.db) throw new Error('Database unavailable');
            await fb.addDoc(fb.collection(fb.db, 'questions'), {
                name: name.slice(0, 120),
                email: email.slice(0, 160),
                topic: topic.slice(0, 60),
                question: question.slice(0, 2000),
                status: 'pending',
                createdAt: fb.serverTimestamp()
            });
            lastQuestionAt = Date.now();
            if (msg) {
                msg.innerHTML = '<i class="fa-solid fa-circle-check"></i> JazakAllahu Khayran! Your question has been submitted. Once our scholars answer it, it will be published in the public Answers portal.';
                msg.style.display = 'block';
            }
            e.target.reset();
        } catch (err) {
            console.error('Question submit error:', err);
            window.alert(`Unable to send question right now (${err.code || err.message || 'error'}). Please try again later.`);
        } finally {
            btn.disabled = false;
            btn.textContent = 'Submit Question';
        }
    });

    function renderPodcasts() {
        const podcastsGrid = document.getElementById('podcasts-grid');
        if (!podcastsGrid) return;
        podcastsGrid.innerHTML = podcastsData.length ? podcastsData.map((p, i) => {
            const safeAudio = sanitizeUrl(p.audioUrl || '');
            return `
            <div class="podcast-card" data-idx="${i}">
                <div class="podcast-header">
                    ${safeAudio ? '' : '<span class="podcast-unavailable">Audio coming soon</span>'}
                    <div>
                        <div class="podcast-show">${escapeHtml(p.show)}</div>
                        <h4>${escapeHtml(p.title)}</h4>
                    </div>
                </div>
                ${safeAudio ? `<audio class="podcast-audio" controls preload="none" src="${escapeHtml(safeAudio)}" aria-label="Play ${escapeHtml(p.title)}"></audio>` : ''}
                <div class="podcast-meta">
                    <span>${escapeHtml(p.host)}</span>
                    <span><i class="fa-regular fa-clock"></i> ${escapeHtml(p.duration)}</span>
                </div>
            </div>`;
        }).join('') : '<p class="empty-state">No podcast episodes published yet.</p>';
    }

    const articleModal = document.getElementById('article-modal');
    function renderArticles() {
        const articlesGrid = document.getElementById('articles-grid');
        if (!articlesGrid) return;
        articlesGrid.innerHTML = articlesData.length ? articlesData.map((art, i) => `
            <article class="article-card">
                <div>
                    <span class="article-tag">${escapeHtml(art.tag)}</span>
                    <h3>${escapeHtml(art.title)}</h3>
                    <p>${escapeHtml(art.excerpt)}</p>
                </div>
                <div class="article-footer">
                    <span>${escapeHtml(art.author)} &bull; ${escapeHtml(art.readTime || '4 min read')}</span>
                    <button class="article-read-btn" data-idx="${i}">Read Article &rarr;</button>
                </div>
            </article>
        `).join('') : '<p class="empty-state">No articles published yet.</p>';

        articlesGrid.querySelectorAll('.article-read-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const art = articlesData[btn.dataset.idx];
                if (!art) return;
                document.getElementById('modal-article-tag').textContent = art.tag;
                document.getElementById('modal-article-title').textContent = art.title;
                document.getElementById('modal-article-meta').textContent = `${art.author} • ${art.readTime || '4 min read'}`;
                document.getElementById('modal-article-body').innerHTML = (art.body || [art.excerpt]).map(p => `<p>${escapeHtml(p)}</p>`).join('');
                const shareRow = document.getElementById('modal-article-share');
                if (shareRow) {
                    const shareText = `*${art.title}* by ${art.author}\n\n${art.excerpt}\n\nRead more at The Shafi'i School:\n${location.origin}/#articles`;
                    shareRow.innerHTML = `
                        <a class="share-btn wa" href="https://wa.me/?text=${encodeURIComponent(shareText)}" target="_blank" rel="noopener noreferrer"><i class="fa-brands fa-whatsapp"></i> Share on WhatsApp</a>
                        <button type="button" class="share-btn" id="copy-article-link-btn"><i class="fa-regular fa-copy"></i> Copy Article</button>
                    `;
                    document.getElementById('copy-article-link-btn')?.addEventListener('click', async (ev) => {
                        try {
                            await navigator.clipboard.writeText(shareText);
                            ev.currentTarget.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
                            setTimeout(() => { ev.currentTarget.innerHTML = '<i class="fa-regular fa-copy"></i> Copy Article'; }, 2000);
                        } catch {}
                    });
                }
                articleModal.classList.add('open');
            });
        });
    }
    document.getElementById('close-article-btn')?.addEventListener('click', () => articleModal.classList.remove('open'));
    articleModal?.addEventListener('click', (e) => { if (e.target === articleModal) articleModal.classList.remove('open'); });

    // --- Free Islamic PDF & Study Library ---
    let activeResCat = 'all';
    function renderResources() {
        const grid = document.getElementById('resources-grid');
        if (!grid) return;
        const filtered = resourcesData.filter(r => activeResCat === 'all' || r.category === activeResCat);
        grid.innerHTML = filtered.length ? filtered.map(r => {
            const safeUrl = sanitizeUrl(r.fileUrl || '');
            return `
            <article class="resource-card">
                <div>
                    <span class="article-tag">${escapeHtml(r.category || 'Study Note')}</span>
                    <h3>${escapeHtml(r.title)}</h3>
                    ${r.description ? `<p>${escapeHtml(r.description)}</p>` : ''}
                </div>
                <div>
                    <div class="resource-meta"><i class="fa-solid fa-user-pen"></i> ${escapeHtml(r.author)}</div>
                    ${safeUrl ? `<a class="btn btn-gold" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" style="width:100%; text-align:center;"><i class="fa-solid fa-file-arrow-down"></i> Download PDF</a>` : ''}
                </div>
            </article>`;
        }).join('') : '<p class="empty-state">Study notes and PDFs will be published here soon.</p>';
    }
    document.querySelectorAll('#resources-cat-tabs .filter-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('#resources-cat-tabs .filter-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            activeResCat = tab.dataset.cat;
            renderResources();
        });
    });

    // --- Donate / Pledge ---
    document.querySelectorAll('#donate-freq-toggle .freq-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#donate-freq-toggle .freq-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
    document.querySelectorAll('#donate-amounts .amount-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#donate-amounts .amount-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const custom = document.getElementById('donate-custom');
            if (custom) custom.value = '';
        });
    });
    document.getElementById('donate-submit-btn')?.addEventListener('click', async () => {
        const customVal = Number(document.getElementById('donate-custom')?.value || 0);
        const activeBtn = document.querySelector('#donate-amounts .amount-btn.active');
        const amount = customVal > 0 ? customVal : Number(activeBtn?.dataset.amount || 50);
        const frequency = document.querySelector('#donate-freq-toggle .freq-btn.active')?.dataset.freq || 'once';
        const type = document.getElementById('donate-type')?.value || 'Sadaqah Jariyah';
        const name = (document.getElementById('donate-name')?.value || '').trim() || 'Anonymous';
        const email = (document.getElementById('donate-email')?.value || '').trim();
        const msg = document.getElementById('donate-success-msg');
        const btn = document.getElementById('donate-submit-btn');

        if (!Number.isFinite(amount) || amount < 1 || amount > 1000000) {
            window.alert('Please choose or enter a valid contribution amount ($1 or more).');
            return;
        }
        if (email && !isValidEmail(email)) {
            window.alert('Please enter a valid email address or leave it blank.');
            return;
        }

        btn.disabled = true;
        try {
            const fb = window.shafiiFirebase;
            if (!fb?.db) throw new Error('Database unavailable');
            await fb.addDoc(fb.collection(fb.db, 'donations'), {
                name: name.slice(0, 120),
                email: email.slice(0, 160),
                amount,
                type: type.slice(0, 60),
                frequency,
                createdAt: fb.serverTimestamp()
            });
            if (msg) {
                msg.innerHTML = `<i class="fa-solid fa-circle-check"></i> JazakAllahu Khayran! Your $${escapeHtml(amount)} (${escapeHtml(type)}) pledge has been recorded. Our team will follow up with contribution details.`;
                msg.style.display = 'block';
            }
        } catch (err) {
            console.error('Donate error:', err);
            window.alert('Unable to record pledge right now. Please contact info@shafiischool.com.');
        } finally {
            btn.disabled = false;
        }
    });

    // --- Global Search Modal ---
    const searchModal = document.getElementById('search-modal');
    const globalInput = document.getElementById('global-search-input');
    const globalResults = document.getElementById('global-search-results');

    document.getElementById('open-search-btn')?.addEventListener('click', () => {
        searchModal.classList.add('open');
        setTimeout(() => globalInput?.focus(), 50);
    });
    document.getElementById('close-search-btn')?.addEventListener('click', () => searchModal.classList.remove('open'));
    searchModal?.addEventListener('click', (e) => { if (e.target === searchModal) searchModal.classList.remove('open'); });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            searchModal?.classList.remove('open');
            articleModal?.classList.remove('open');
            document.getElementById('legal-modal')?.classList.remove('open');
            if (mobileMenu?.classList.contains('open')) closeMobileMenu();
        }
    });

    // --- Privacy & Terms Modal ---
    const legalModal = document.getElementById('legal-modal');
    const legalTitle = document.getElementById('legal-modal-title');
    const legalBody = document.getElementById('legal-modal-body');
    const LEGAL_DOCS = {
        privacy: {
            title: 'Privacy Policy',
            paragraphs: [
                "The Shafi'i School respects your privacy. Information submitted through our enrollment, question, or contribution forms (such as your name, email address, and WhatsApp number) is used solely by our admissions and scholarly team to respond to your request.",
                'We do not sell, rent, or share student personal data with third-party marketers. All submissions are transmitted over HTTPS and stored securely in Google Cloud Firestore.',
                'To request removal or update of your submitted information, please contact info@shafiischool.com.'
            ]
        },
        terms: {
            title: 'Terms of Use',
            paragraphs: [
                "All courses, scholarly answers, audio lectures, and articles published on The Shafi'i School are provided for educational and spiritual benefit.",
                'Scholarly Q&A responses reflect general guidance according to the Shafi\'i school of jurisprudence; complex personal or legal matters should be discussed directly with a qualified scholar.',
                'By submitting a question or enrollment request, you agree to provide accurate contact information and maintain respectful conduct.'
            ]
        }
    };
    function openLegal(type) {
        const doc = LEGAL_DOCS[type];
        if (!doc || !legalModal) return;
        legalTitle.textContent = doc.title;
        legalBody.innerHTML = doc.paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('');
        legalModal.classList.add('open');
    }
    document.getElementById('open-privacy-btn')?.addEventListener('click', (e) => { e.preventDefault(); openLegal('privacy'); });
    document.getElementById('open-terms-btn')?.addEventListener('click', (e) => { e.preventDefault(); openLegal('terms'); });
    document.getElementById('close-legal-btn')?.addEventListener('click', () => legalModal?.classList.remove('open'));
    legalModal?.addEventListener('click', (e) => { if (e.target === legalModal) legalModal.classList.remove('open'); });

    globalInput?.addEventListener('input', () => {
        const q = globalInput.value.trim().toLowerCase();
        if (!q) {
            globalResults.innerHTML = '<p class="search-hint">Type a keyword like "fiqh", "prayer", "quran", or "arabic"...</p>';
            return;
        }
        const results = [
            ...coursesData.filter(c => (c.title || '').toLowerCase().includes(q) || (c.scholar || '').toLowerCase().includes(q)).map(c => ({ type: 'Course', title: c.title, href: '#catalog' })),
            ...answersData.filter(a => (a.question || '').toLowerCase().includes(q) || (a.answer || '').toLowerCase().includes(q)).map(a => ({ type: 'Answer', title: a.question, href: '#answers' })),
            ...podcastsData.filter(p => (p.title || '').toLowerCase().includes(q) || (p.show || '').toLowerCase().includes(q)).map(p => ({ type: 'Podcast', title: p.title, href: '#podcasts' })),
            ...articlesData.filter(ar => (ar.title || '').toLowerCase().includes(q) || (ar.excerpt || '').toLowerCase().includes(q)).map(ar => ({ type: 'Article', title: ar.title, href: '#articles' })),
            ...resourcesData.filter(r => (r.title || '').toLowerCase().includes(q) || (r.category || '').toLowerCase().includes(q)).map(r => ({ type: 'PDF Library', title: r.title, href: '#resources' }))
        ];
        globalResults.innerHTML = results.length ? results.map(r => `
            <a href="${r.href}" class="search-result-item">
                <div class="search-result-type">${escapeHtml(r.type)}</div>
                <div>${escapeHtml(r.title)}</div>
            </a>
        `).join('') : '<p class="search-hint">No matching results found.</p>';

        globalResults.querySelectorAll('.search-result-item').forEach(link => {
            link.addEventListener('click', () => searchModal.classList.remove('open'));
        });
    });

    function applySiteSettings(s) {
        if (!s) return;
        const primaryEl = document.getElementById('contact-email-primary');
        const admissionsEl = document.getElementById('contact-email-admissions');
        const whatsappEl = document.getElementById('contact-whatsapp');
        if (primaryEl && s.contactEmail) primaryEl.textContent = s.contactEmail;
        if (admissionsEl && s.admissionsEmail) admissionsEl.textContent = s.admissionsEmail;
        if (whatsappEl && s.whatsapp) {
            whatsappEl.textContent = s.whatsapp;
            const digits = s.whatsapp.replace(/\D/g, '');
            if (whatsappEl.tagName === 'A' && digits) whatsappEl.href = `https://wa.me/${digits}`;
            const floatWa = document.getElementById('floating-whatsapp-btn');
            if (floatWa && digits) floatWa.href = `https://wa.me/${digits}?text=${encodeURIComponent("السلام عليكم ورحمة الله وبركاته\n\nI would like to inquire about enrolling at The Shafi'i School.")}`;
        }
        ['facebook', 'instagram', 'youtube', 'telegram', 'twitter'].forEach(net => {
            const url = sanitizeUrl(s[net] || '');
            document.querySelectorAll(`[data-social="${net}"]`).forEach(el => {
                if (url) {
                    el.href = url;
                    el.target = '_blank';
                    el.rel = 'noopener noreferrer';
                    el.style.display = 'inline-flex';
                } else {
                    el.style.display = 'none';
                }
            });
        });
    }

    async function syncFromFirestore(retries = 10) {
        const fb = window.shafiiFirebase;
        if (!fb?.db) {
            if (retries > 0) setTimeout(() => syncFromFirestore(retries - 1), 100);
            return;
        }
        try {
            const [cSnap, aSnap, pSnap, arSnap, evSnap, scSnap, resSnap, siteSnap] = await Promise.all([
                fb.getDocs(fb.collection(fb.db, 'courses')),
                fb.getDocs(fb.collection(fb.db, 'answers')),
                fb.getDocs(fb.collection(fb.db, 'podcasts')),
                fb.getDocs(fb.collection(fb.db, 'articles')),
                fb.getDocs(fb.collection(fb.db, 'events')),
                fb.getDocs(fb.collection(fb.db, 'scholars')),
                fb.getDocs(fb.collection(fb.db, 'resources')),
                fb.getDoc(fb.doc(fb.db, 'settings', 'site'))
            ]);
            coursesData = cSnap.docs.map(d => d.data());
            answersData = aSnap.docs.map(d => d.data());
            podcastsData = pSnap.docs.map(d => d.data());
            articlesData = arSnap.docs.map(d => d.data());
            eventsData = evSnap.docs.map(d => d.data());
            scholarsData = scSnap.docs.map(d => d.data());
            resourcesData = resSnap.docs.map(d => d.data());
            if (siteSnap.exists()) applySiteSettings(siteSnap.data());

            populateEnrollSelect();
            renderCatalog();
            renderAnswers();
            renderPodcasts();
            renderArticles();
            renderEvents();
            renderScholars();
            renderResources();
        } catch (err) {
            console.warn('Firestore sync skipped:', err.message);
        }
    }

    // Initial render with built-in starter content, then hydrate live from Cloud Firestore
    renderCatalog();
    renderAnswers();
    renderPodcasts();
    renderArticles();
    renderEvents();
    renderScholars();
    renderResources();
    syncFromFirestore();

    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
});
