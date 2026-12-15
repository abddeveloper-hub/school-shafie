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

const DEFAULT_COURSES = [
    {
        title: "Safinat al-Najah: Essentials of Shafi'i Fiqh",
        track: 'fiqh',
        trackLabel: "Shafi'i Fiqh",
        format: 'On-Demand',
        level: 'Beginner',
        scholar: "Shaykh Abdullah al-Malaysi",
        duration: '8 Weeks'
    },
    {
        title: 'Tajweed & Quranic Recitation Mastery',
        track: 'quran',
        trackLabel: 'Quranic Studies',
        format: 'Live',
        level: 'All Levels',
        scholar: 'Ustazah Maryam Khalil',
        duration: '12 Weeks'
    },
    {
        title: 'Foundational Arabic Grammar (Al-Ajurrumiyyah)',
        track: 'arabic',
        trackLabel: 'Arabic',
        format: 'Live',
        level: 'Beginner',
        scholar: 'Shaykh Ibrahim Hassan',
        duration: '10 Weeks'
    },
    {
        title: 'Youth Character & Prophetic Adab',
        track: 'youth',
        trackLabel: 'Youth',
        format: 'On-Demand',
        level: 'Ages 12–17',
        scholar: "Shaykh Yusuf al-Akhdar",
        duration: '6 Weeks'
    }
];

const DEFAULT_ANSWERS = [
    {
        topic: 'Purification',
        question: "Does touching one's spouse invalidate wudu in the Shafi'i madhab?",
        answer: "In the relied-upon position of the Shafi'i school, direct skin-to-skin contact between a man and a woman who are non-mahram to one another (including spouses) invalidates wudu for both, regardless of desire. However, if there is a barrier such as clothing, or contact is with hair, teeth, or nails, wudu remains intact.",
        scholar: "Answered by Shaykh Abdullah al-Malaysi"
    },
    {
        topic: 'Prayer',
        question: 'Is reciting Bismillah aloud or silently required in Al-Fatihah?',
        answer: "In the Shafi'i school, the Basmalah ('Bismillahir-Rahmanir-Rahim') is the first verse of Surah Al-Fatihah and must be recited in every rak'ah. In audible prayers (Fajr, Maghrib, Isha), it is Sunnah to recite it aloud; in silent prayers (Dhuhr, Asr), it is recited silently.",
        scholar: "Answered by Shaykh Abdullah al-Malaysi"
    },
    {
        topic: 'Transactions',
        question: 'How is Zakat calculated on savings held for a lunar year?',
        answer: "Zakat becomes obligatory when your net zakatable wealth reaches the Nisab threshold and remains above it for one complete lunar year (hawl). The rate is 2.5% of the total eligible balance on your Zakat anniversary.",
        scholar: "Answered by Shaykh Yusuf al-Akhdar"
    }
];

const DEFAULT_PODCASTS = [
    {
        show: "Seekers Answers – Shafi'i",
        title: 'Understanding Intention (Niyyah) in Worship',
        host: 'Shaykh Abdullah al-Malaysi',
        duration: '24:10',
        audioUrl: ''
    },
    {
        show: 'Quranic Reflections',
        title: 'Living with Surah Al-Kahf Every Friday',
        host: 'Ustazah Maryam Khalil',
        duration: '19:45',
        audioUrl: ''
    },
    {
        show: 'Spiritual Counsel',
        title: 'Guarding the Heart in an Age of Distraction',
        host: 'Shaykh Yusuf al-Akhdar',
        duration: '31:20',
        audioUrl: ''
    }
];

const DEFAULT_ARTICLES = [
    {
        tag: 'Jurisprudence',
        title: 'Why Studying a Madhab Protects Your Worship',
        author: 'Shaykh Abdullah al-Malaysi',
        readTime: '5 min read',
        excerpt: 'Following an established scholarly school connects our daily worship to a continuous chain of Prophetic understanding.',
        body: [
            'Following an established scholarly school (madhab) is not blind imitation; rather, it is trusting a rigorous, time-tested methodology preserved by generations of jurists.',
            'Imam Muhammad ibn Idris al-Shafi\'i (may Allah have mercy on him) codified the principles of Islamic jurisprudence (Usul al-Fiqh) so that legal rulings rest securely on the Quran, authentic Sunnah, scholarly consensus, and disciplined analogy.',
            'For the modern student, studying one madhab systematically builds clarity, removes confusion, and nurtures humility before the sacred sciences.'
        ]
    },
    {
        tag: 'Spirituality',
        title: 'Adab Before Knowledge: Lessons from Imam Al-Shafi\'i',
        author: 'Shaykh Yusuf al-Akhdar',
        readTime: '4 min read',
        excerpt: 'The early scholars spent years cultivating manners and sincerity before opening their books of law and hadith.',
        body: [
            'Knowledge is a light that Allah places in a purified heart. Imam al-Shafi\'i famously reminded students that sacred knowledge is only retained through reverence, humility, and leaving sin.',
            'Before enrolling in advanced texts, every seeker should renew their intention to learn in order to worship Allah properly and serve creation with mercy.'
        ]
    }
];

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
    }
    function closeMobileMenu() {
        mobileMenu.classList.remove('open');
        mobileOverlay.classList.remove('open');
        menuIcon.classList.replace('fa-xmark', 'fa-bars');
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
    // PRAYER TIMES WIDGET
    // =========================================
    async function loadPrayerTimes() {
        try {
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
            const today = new Date();
            const dateStr = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
            const res = await fetch(`https://api.aladhan.com/v1/timings/${dateStr}?latitude=${lat}&longitude=${lng}&method=4`);
            const data = await res.json();

            if (data.code === 200) {
                const t = data.data.timings;
                document.getElementById('pt-fajr').textContent = formatTime(t.Fajr);
                document.getElementById('pt-dhuhr').textContent = formatTime(t.Dhuhr);
                document.getElementById('pt-asr').textContent = formatTime(t.Asr);
                document.getElementById('pt-maghrib').textContent = formatTime(t.Maghrib);
                document.getElementById('pt-isha').textContent = formatTime(t.Isha);
                document.getElementById('prayer-date').textContent =
                    today.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
                highlightNextPrayer(t);
            }
        } catch {
            document.getElementById('pt-fajr').textContent = '5:24 AM';
            document.getElementById('pt-dhuhr').textContent = '1:09 PM';
            document.getElementById('pt-asr').textContent = '4:40 PM';
            document.getElementById('pt-maghrib').textContent = '7:31 PM';
            document.getElementById('pt-isha').textContent = '8:56 PM';
            document.getElementById('prayer-date').textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        }
    }

    function formatTime(time24) {
        const [h, m] = time24.split(':').map(Number);
        const ampm = h >= 12 ? 'PM' : 'AM';
        const h12 = h % 12 || 12;
        return `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;
    }

    function highlightNextPrayer(timings) {
        const prayerNames = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
        const prayerIds = ['pt-fajr', 'pt-dhuhr', 'pt-asr', 'pt-maghrib', 'pt-isha'];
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
            window.alert('Could not submit right now. Please try again or email admissions@shafiischool.com.');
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
    let coursesData = [...DEFAULT_COURSES];
    let answersData = [...DEFAULT_ANSWERS];
    let podcastsData = [...DEFAULT_PODCASTS];
    let articlesData = [...DEFAULT_ARTICLES];
    let eventsData = [];
    let scholarsData = [];

    const facultyGrid = document.getElementById('public-faculty-grid');
    const baseFacultyHtml = facultyGrid ? facultyGrid.innerHTML : '';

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
        }).join('') : '<p style="color:var(--text-mid);">No courses match your filter.</p>';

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
        const dynamicHtml = scholarsData.map(scholar => {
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
        }).join('');
        facultyGrid.innerHTML = baseFacultyHtml + dynamicHtml;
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
                </div>
            </div>
        `).join('') : '<p style="color:var(--text-mid);">No answers found for that query.</p>';

        answersList.querySelectorAll('.answer-question-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const isOpen = btn.parentElement.classList.toggle('open');
                btn.setAttribute('aria-expanded', String(isOpen));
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
                msg.innerHTML = '<i class="fa-solid fa-circle-check"></i> Your question has been received by our scholars! We will reply via email.';
                msg.style.display = 'block';
            }
            e.target.reset();
        } catch (err) {
            console.error('Question submit error:', err);
            window.alert('Unable to send question right now. Please try again later.');
        } finally {
            btn.disabled = false;
            btn.textContent = 'Submit Question';
        }
    });

    function renderPodcasts() {
        const podcastsGrid = document.getElementById('podcasts-grid');
        if (!podcastsGrid) return;
        podcastsGrid.innerHTML = podcastsData.map((p, i) => {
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
        }).join('');
    }

    const articleModal = document.getElementById('article-modal');
    function renderArticles() {
        const articlesGrid = document.getElementById('articles-grid');
        if (!articlesGrid) return;
        articlesGrid.innerHTML = articlesData.map((art, i) => `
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
        `).join('');

        articlesGrid.querySelectorAll('.article-read-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const art = articlesData[btn.dataset.idx];
                if (!art) return;
                document.getElementById('modal-article-tag').textContent = art.tag;
                document.getElementById('modal-article-title').textContent = art.title;
                document.getElementById('modal-article-meta').textContent = `${art.author} • ${art.readTime || '4 min read'}`;
                document.getElementById('modal-article-body').innerHTML = (art.body || [art.excerpt]).map(p => `<p>${escapeHtml(p)}</p>`).join('');
                articleModal.classList.add('open');
            });
        });
    }
    document.getElementById('close-article-btn')?.addEventListener('click', () => articleModal.classList.remove('open'));
    articleModal?.addEventListener('click', (e) => { if (e.target === articleModal) articleModal.classList.remove('open'); });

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
            if (mobileMenu?.classList.contains('open')) closeMobileMenu();
        }
    });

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
            ...articlesData.filter(ar => (ar.title || '').toLowerCase().includes(q) || (ar.excerpt || '').toLowerCase().includes(q)).map(ar => ({ type: 'Article', title: ar.title, href: '#articles' }))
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
        if (whatsappEl && s.whatsapp) whatsappEl.textContent = s.whatsapp;
    }

    async function syncFromFirestore(retries = 10) {
        const fb = window.shafiiFirebase;
        if (!fb?.db) {
            if (retries > 0) setTimeout(() => syncFromFirestore(retries - 1), 100);
            return;
        }
        try {
            const [cSnap, aSnap, pSnap, arSnap, evSnap, scSnap, siteSnap] = await Promise.all([
                fb.getDocs(fb.collection(fb.db, 'courses')),
                fb.getDocs(fb.collection(fb.db, 'answers')),
                fb.getDocs(fb.collection(fb.db, 'podcasts')),
                fb.getDocs(fb.collection(fb.db, 'articles')),
                fb.getDocs(fb.collection(fb.db, 'events')),
                fb.getDocs(fb.collection(fb.db, 'scholars')),
                fb.getDoc(fb.doc(fb.db, 'settings', 'site'))
            ]);
            if (!cSnap.empty) coursesData = cSnap.docs.map(d => d.data());
            if (!aSnap.empty) answersData = aSnap.docs.map(d => d.data());
            if (!pSnap.empty) podcastsData = pSnap.docs.map(d => d.data());
            if (!arSnap.empty) articlesData = arSnap.docs.map(d => d.data());
            if (!evSnap.empty) eventsData = evSnap.docs.map(d => d.data());
            if (!scSnap.empty) scholarsData = scSnap.docs.map(d => d.data());
            if (siteSnap.exists()) applySiteSettings(siteSnap.data());

            renderCatalog();
            renderAnswers();
            renderPodcasts();
            renderArticles();
            renderEvents();
            renderScholars();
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
    syncFromFirestore();
});
