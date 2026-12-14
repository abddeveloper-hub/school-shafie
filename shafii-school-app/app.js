const readLocalList = (key) => {
    try {
        const value = JSON.parse(localStorage.getItem(key) || '[]');
        return Array.isArray(value) ? value : [];
    } catch { return []; }
};
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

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
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                // Stagger animation for sibling elements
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
                const target = parseInt(entry.target.dataset.target);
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
            // Try to get user's location, fallback to Mecca
            const getCoords = () => new Promise((resolve) => {
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                        pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
                        () => resolve({ lat: 21.3891, lng: 39.8579 }) // Mecca fallback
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
                // Date
                document.getElementById('prayer-date').textContent =
                    today.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
                highlightNextPrayer(t);
            }
        } catch (err) {
            // Show fallback message
            document.getElementById('pt-fajr').textContent = '5:24';
            document.getElementById('pt-dhuhr').textContent = '1:09';
            document.getElementById('pt-asr').textContent = '4:40';
            document.getElementById('pt-maghrib').textContent = '7:31';
            document.getElementById('pt-isha').textContent = '8:56';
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
                el.style.color = '#fff';
                el.style.fontWeight = '800';
                el.style.background = 'rgba(5, 224, 175, 0.2)';
                el.style.borderRadius = '5px';
                el.style.padding = '2px 5px';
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

    // Build dots
    cards.forEach((_, i) => {
        const dot = document.createElement('div');
        dot.className = 't-dot' + (i === 0 ? ' active' : '');
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer?.appendChild(dot);
    });

    function goToSlide(index) {
        cards[currentSlide].classList.remove('active');
        document.querySelectorAll('.t-dot')[currentSlide]?.classList.remove('active');
        currentSlide = (index + cards.length) % cards.length;
        cards[currentSlide].classList.add('active');
        document.querySelectorAll('.t-dot')[currentSlide]?.classList.add('active');
    }

    document.getElementById('t-prev')?.addEventListener('click', () => goToSlide(currentSlide - 1));
    document.getElementById('t-next')?.addEventListener('click', () => goToSlide(currentSlide + 1));

    // Auto-advance testimonials
    setInterval(() => goToSlide(currentSlide + 1), 5000);

    // =========================================
    // ENROLLMENT FORM
    // =========================================
    const form = document.getElementById('enrollment-form');
    form?.addEventListener('submit', (e) => {
        e.preventDefault();
        const btn = document.getElementById('enroll-submit');
        const requests = readLocalList('shafii_enrollments');
        requests.unshift({ name: document.getElementById('enroll-name').value.trim(), email: document.getElementById('enroll-email').value.trim(), phone: document.getElementById('enroll-phone').value.trim(), course: document.getElementById('enroll-program').value, level: document.getElementById('enroll-level').value, message: document.getElementById('enroll-message').value.trim(), createdAt: new Date().toISOString() });
        try { localStorage.setItem('shafii_enrollments', JSON.stringify(requests)); }
        catch { window.alert('Unable to save your request in this browser. Please contact the school directly.'); return; }
        btn.textContent = 'Sending...';
        btn.disabled = true;
        document.getElementById('form-success').innerHTML = '<i class="fa-solid fa-circle-check"></i> Request saved in this browser. To ensure the school receives it, please also email admissions.';
        document.getElementById('form-success').style.display = 'block';
        form.reset();
        btn.innerHTML = 'Submit Enrollment Request <i class="fa-solid fa-paper-plane" style="margin-left:8px;"></i>';
        btn.disabled = false;
    });

    // =========================================
    // ENROLL BUTTONS (Navbar & CTA)
    // =========================================
    ['navbar-enroll', 'cta-enroll'].forEach(id => {
        document.getElementById(id)?.addEventListener('click', () => {
            document.getElementById('enrollment').scrollIntoView({ behavior: 'smooth' });
        });
    });

    // =========================================
    // EXPLORE & LEARN MORE BUTTONS
    // =========================================
    document.getElementById('explore-btn')?.addEventListener('click', () => {
        document.getElementById('programs').scrollIntoView({ behavior: 'smooth' });
    });
    document.getElementById('learn-more-btn')?.addEventListener('click', () => {
        document.getElementById('about').scrollIntoView({ behavior: 'smooth' });
    });

    // =========================================
    // SCROLL TO TOP BUTTON
    // =========================================
    const scrollTopBtn = document.getElementById('scroll-top-btn');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
            scrollTopBtn.classList.add('visible');
        } else {
            scrollTopBtn.classList.remove('visible');
        }
    });
    scrollTopBtn?.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // =========================================
    // FOOTER YEAR
    // =========================================
    const yearEl = document.getElementById('footer-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

});


// =========================================
// SEEKERS-STYLE KNOWLEDGE HUB FEATURES
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    const coursesData = [
        { title: 'Safinat al-Naja: Essentials of Shafi\'i Fiqh', track: 'fiqh', trackLabel: 'Shafi\'i Fiqh', format: 'On-Demand', level: 'Beginner', scholar: 'Shaykh Ahmad al-Shafi\'i', duration: '8 Weeks' },
        { title: 'Matn Abi Shuja\': Complete Jurisprudence', track: 'fiqh', trackLabel: 'Shafi\'i Fiqh', format: 'Live', level: 'Intermediate', scholar: 'Ustadha Maryam Yusuf', duration: '12 Weeks' },
        { title: 'Tajwid & Quranic Recitation Mastery', track: 'quran', trackLabel: 'Quranic Studies', format: 'Live', level: 'All Levels', scholar: 'Qari Ibrahim Hasan', duration: '10 Weeks' },
        { title: 'Tafsir of Juz Amma: Spiritual Reflections', track: 'quran', trackLabel: 'Quranic Studies', format: 'On-Demand', level: 'Beginner', scholar: 'Shaykh Bilal Mansoor', duration: '6 Weeks' },
        { title: 'Classical Arabic Grammar (Al-Ajurrumiyyah)', track: 'arabic', trackLabel: 'Arabic', format: 'On-Demand', level: 'Beginner', scholar: 'Ustadh Tariq Zayd', duration: '10 Weeks' },
        { title: 'Youth Foundations: Faith, Character & Identity', track: 'youth', trackLabel: 'Youth', format: 'Live', level: 'Ages 13-18', scholar: 'Ustadha Amina Kareem', duration: '6 Weeks' }
    ];

    const answersData = [
        { topic: 'Purification', question: 'Does touching one\'s skin break wudu in the Shafi\'i school?', answer: 'In the Shafi\'i madhhab, direct skin-to-skin contact without a barrier between a man and a non-mahram woman breaks wudu for both parties. Contact with a mahram or through clothing does not break wudu.', scholar: 'Answered by Shaykh Ahmad al-Shafi\'i' },
        { topic: 'Prayer', question: 'Is reciting the Bismillah aloud required in loud prayers?', answer: 'In the Shafi\'i school, Bismillahir-Rahmanir-Rahim is considered the first verse of Surah al-Fatihah, so it is recited aloud in the loud prayers (Fajr, Maghrib, and Isha) before al-Fatihah.', scholar: 'Answered by Ustadha Maryam Yusuf' },
        { topic: 'Transactions', question: 'When is Zakat due on savings and gold?', answer: 'Zakat becomes obligatory once your zakatable wealth reaches the nisab threshold (equivalent to 85 grams of gold or 595 grams of silver) and remains at or above that threshold for one full lunar year (hawl).', scholar: 'Answered by Shaykh Bilal Mansoor' },
        { topic: 'Family', question: 'How does Islam balance obedience to parents with personal boundaries?', answer: 'Birr al-walidayn (excellence to parents) is among the greatest obligations. One must always speak with gentleness and serve them, while respectfully declining anything that contradicts sacred law.', scholar: 'Answered by Ustadha Amina Kareem' }
    ];

    const podcastsData = [
        { show: 'Seekers Answers – Shafi\'i', title: 'Ep. 42: Practical Rulings on Traveler\'s Prayer (Qasr & Jam\')', host: 'Shaykh Ahmad al-Shafi\'i', duration: '28:15' },
        { show: 'Quran Tafsir', title: 'Ep. 19: Lessons of Patience from Surah Yusuf', host: 'Shaykh Bilal Mansoor', duration: '34:40' },
        { show: 'Spiritual Counsel', title: 'Ep. 11: Guarding the Heart in the Digital Age', host: 'Ustadha Amina Kareem', duration: '22:50' }
    ];

    const articlesData = [
        { tag: 'Spirituality', title: 'The Etiquette of Seeking Sacred Knowledge', author: 'Shaykh Ahmad al-Shafi\'i', readTime: '5 min read', excerpt: 'Imam al-Shafi\'i famously outlined six conditions for attaining knowledge: intelligence, eagerness, effort, sufficiency, companionship of a teacher, and time.', body: ['Imam al-Shafi\'i (may Allah have mercy on him) reminded students that sacred knowledge is not merely information—it is a light placed in the heart.', 'To benefit from classes, a seeker must approach with humility, consistency, and sincere intention (niyyah) to act upon what is learned.', 'Even 20 minutes of daily structured study, paired with regular review, builds a lasting foundation over the years.'] },
        { tag: 'Shafi\'i Fiqh', title: 'Why Follow a Madhhab in the Modern World?', author: 'Ustadha Maryam Yusuf', readTime: '6 min read', excerpt: 'Following a classical legal school provides methodological consistency, scholarly accountability, and protection from selective opinion-shopping.', body: ['A madhhab is not a barrier to the Quran and Sunnah; rather, it is the time-tested methodology of understanding them.', 'The Shafi\'i school, founded by Imam Muhammad ibn Idris al-Shafi\'i, synthesized the textual traditions of Madinah with the legal reasoning of Iraq.'] },
        { tag: 'Community', title: 'Reviving the Sunnah of Neighborly Care', author: 'Ustadha Amina Kareem', readTime: '4 min read', excerpt: 'Small acts of kindness toward neighbors—Muslim and non-Muslim alike—are a cornerstone of prophetic character.', body: ['The Prophet (peace and blessings be upon him) emphasized the rights of neighbors so frequently that the Companions thought neighbors might be included in inheritance.', 'Checking in on elderly neighbors, sharing a meal, and maintaining a warm greeting transform entire communities.'] }
    ];

    // --- Course Catalog ---
    const catalogGrid = document.getElementById('catalog-grid');
    const catalogSearch = document.getElementById('catalog-search');
    const catalogFormat = document.getElementById('catalog-format-filter');
    let activeTrack = 'all';

    function renderCatalog() {
        if (!catalogGrid) return;
        const q = (catalogSearch?.value || '').toLowerCase();
        const fmt = catalogFormat?.value || 'all';
        const allCourses = [...coursesData, ...readLocalList('shafii_courses')];
        const filtered = allCourses.filter(c => {
            const matchTrack = activeTrack === 'all' || c.track === activeTrack;
            const matchFmt = fmt === 'all' || c.format === fmt;
            const matchQ = c.title.toLowerCase().includes(q) || c.scholar.toLowerCase().includes(q);
            return matchTrack && matchFmt && matchQ;
        });
        catalogGrid.innerHTML = filtered.length ? filtered.map(c => `
            <div class="catalog-card">
                <div>
                    <div class="catalog-badges">
                        <span class="badge-track">${escapeHtml(c.trackLabel)}</span>
                        <span class="badge-format">${escapeHtml(c.format)}</span>
                    </div>
                    <h3>${escapeHtml(c.title)}</h3>
                    <p><i class="fa-solid fa-chalkboard-user"></i> ${escapeHtml(c.scholar)}</p>
                </div>
                <div>
                    <div class="catalog-meta">
                        <span><i class="fa-solid fa-layer-group"></i> ${escapeHtml(c.level)}</span>
                        <span><i class="fa-regular fa-clock"></i> ${escapeHtml(c.duration)}</span>
                    </div>
                    <button class="btn btn-gold catalog-enroll-btn" data-course="${escapeHtml(c.title)}" style="width:100%; margin-top:0.85rem;">Enroll Free</button>
                </div>
            </div>
        `).join('') : '<p style="color:var(--text-mid);">No courses match your filter.</p>';

        catalogGrid.querySelectorAll('.catalog-enroll-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.getElementById('enrollment')?.scrollIntoView({ behavior: 'smooth' });
            });
        });
    }

    document.querySelectorAll('#catalog-track-tabs .filter-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('#catalog-track-tabs .filter-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            activeTrack = tab.dataset.track;
            renderCatalog();
        });
    });
    catalogSearch?.addEventListener('input', renderCatalog);
    catalogFormat?.addEventListener('change', renderCatalog);
    renderCatalog();

    const eventsGrid = document.getElementById('public-events-grid');
    if (eventsGrid) {
        const events = readLocalList('shafii_events');
        eventsGrid.innerHTML = events.length ? events.map(event => `
            <article class="event-card">
                <div class="event-date-badge"><span class="event-day"><i class="fa-regular fa-calendar"></i></span><span class="event-month">Event</span></div>
                <div class="event-info"><div class="event-tag new">Announcement</div><h4>${escapeHtml(event.title)}</h4><p>${escapeHtml(event.description || '')}</p><div class="event-meta"><i class="fa-regular fa-clock"></i> ${escapeHtml(event.date)} &nbsp;|&nbsp; <i class="fa-solid fa-globe"></i> ${escapeHtml(event.location)}</div></div>
                <a class="btn btn-program event-btn" href="#enrollment">Learn more</a>
            </article>`).join('') : '<p class="empty-state">New event dates will be announced here soon.</p>';
    }

    const facultyGrid = document.getElementById('public-faculty-grid');
    if (facultyGrid) {
        facultyGrid.insertAdjacentHTML('beforeend', readLocalList('shafii_scholars').map(scholar => `
            <article class="faculty-card">
                <div class="faculty-avatar"><div class="avatar-placeholder"><i class="fa-solid fa-user-tie"></i></div></div>
                <h3>${escapeHtml(scholar.name)}</h3>
                <div class="faculty-title">${escapeHtml(scholar.role)}</div>
                <p class="faculty-bio">${escapeHtml(scholar.bio)}</p>
                <div class="faculty-tags"><span>${escapeHtml(scholar.specialty)}</span></div>
            </article>`).join(''));
    }

    // --- Answers (Fatwa & Q&A) ---
    const answersList = document.getElementById('answers-list');
    const answersSearch = document.getElementById('answers-search');
    let activeTopic = 'all';

    function renderAnswers() {
        if (!answersList) return;
        const q = (answersSearch?.value || '').toLowerCase();
        const filtered = [...answersData, ...readLocalList('shafii_answers')].filter(a => {
            const matchTopic = activeTopic === 'all' || a.topic === activeTopic;
            const matchQ = a.question.toLowerCase().includes(q) || a.answer.toLowerCase().includes(q);
            return matchTopic && matchQ;
        });
        answersList.innerHTML = filtered.length ? filtered.map((a, idx) => `
            <div class="answer-item ${idx === 0 ? 'open' : ''}">
                <button class="answer-question-btn" type="button">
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
                btn.parentElement.classList.toggle('open');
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
    answersSearch?.addEventListener('input', renderAnswers);
    renderAnswers();

    document.getElementById('ask-question-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const questions = readLocalList('shafii_questions');
        questions.unshift({ name: document.getElementById('qa-name').value.trim(), email: document.getElementById('qa-email').value.trim(), topic: document.getElementById('qa-topic').value, question: document.getElementById('qa-question').value.trim(), createdAt: new Date().toISOString() });
        try { localStorage.setItem('shafii_questions', JSON.stringify(questions)); } catch { window.alert('Unable to save this question in this browser.'); return; }
        const msg = document.getElementById('qa-success-msg');
        if (msg) msg.textContent = 'Question saved in this browser. The school is not notified automatically; please email info@shafiischool.com to receive a reply.';
        if (msg) msg.style.display = 'block';
        e.target.reset();
    });

    // --- Podcasts ---
    const podcastsGrid = document.getElementById('podcasts-grid');
    if (podcastsGrid) {
        const allPodcasts = [...podcastsData, ...readLocalList('shafii_podcasts')];
        podcastsGrid.innerHTML = allPodcasts.map((p, i) => `
            <div class="podcast-card" data-idx="${i}">
                <div class="podcast-header">
                    ${p.audioUrl ? '' : '<span class="podcast-unavailable">Audio coming soon</span>'}
                    <div>
                        <div class="podcast-show">${escapeHtml(p.show)}</div>
                        <h4>${escapeHtml(p.title)}</h4>
                    </div>
                </div>
                ${p.audioUrl ? `<audio class="podcast-audio" controls preload="none" src="${escapeHtml(p.audioUrl)}" aria-label="Play ${escapeHtml(p.title)}"></audio>` : ''}
                <div class="podcast-meta">
                    <span>${escapeHtml(p.host)}</span>
                    <span><i class="fa-regular fa-clock"></i> ${escapeHtml(p.duration)}</span>
                </div>
            </div>
        `).join('');

    }

    // --- Articles & Reader Modal ---
    const articlesGrid = document.getElementById('articles-grid');
    const articleModal = document.getElementById('article-modal');
    if (articlesGrid) {
        const allArticles = [...articlesData, ...readLocalList('shafii_articles')];
        articlesGrid.innerHTML = allArticles.map((art, i) => `
            <article class="article-card">
                <div>
                    <span class="article-tag">${escapeHtml(art.tag)}</span>
                    <h3>${escapeHtml(art.title)}</h3>
                    <p>${escapeHtml(art.excerpt)}</p>
                </div>
                <div class="article-footer">
                    <span>${escapeHtml(art.author)} &bull; ${escapeHtml(art.readTime)}</span>
                    <button class="article-read-btn" data-idx="${i}">Read Article &rarr;</button>
                </div>
            </article>
        `).join('');

        articlesGrid.querySelectorAll('.article-read-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const art = allArticles[btn.dataset.idx];
                document.getElementById('modal-article-tag').textContent = art.tag;
                document.getElementById('modal-article-title').textContent = art.title;
                document.getElementById('modal-article-meta').textContent = `${art.author} • ${art.readTime}`;
                document.getElementById('modal-article-body').innerHTML = (art.body || [art.excerpt]).map(p => `<p>${escapeHtml(p)}</p>`).join('');
                articleModal.classList.add('open');
            });
        });
    }
    document.getElementById('close-article-btn')?.addEventListener('click', () => articleModal.classList.remove('open'));
    articleModal?.addEventListener('click', (e) => { if (e.target === articleModal) articleModal.classList.remove('open'); });

    // --- Donate ---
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
    document.getElementById('donate-submit-btn')?.addEventListener('click', () => {
        const msg = document.getElementById('donate-success-msg');
        if (msg) { msg.textContent = 'Online donations are not available yet. Please contact the school to arrange a contribution.'; msg.style.display = 'block'; }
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

    globalInput?.addEventListener('input', () => {
        const q = globalInput.value.trim().toLowerCase();
        if (!q) {
            globalResults.innerHTML = '<p class="search-hint">Type a keyword like "fiqh", "prayer", "quran", or "arabic"...</p>';
            return;
        }
        const results = [
            ...[...coursesData, ...readLocalList('shafii_courses')].filter(c => c.title.toLowerCase().includes(q)).map(c => ({ type: 'Course', title: c.title, href: '#catalog' })),
            ...[...answersData, ...readLocalList('shafii_answers')].filter(a => a.question.toLowerCase().includes(q)).map(a => ({ type: 'Answer', title: a.question, href: '#answers' })),
            ...[...podcastsData, ...readLocalList('shafii_podcasts')].filter(p => p.title.toLowerCase().includes(q)).map(p => ({ type: 'Podcast', title: p.title, href: '#podcasts' })),
            ...[...articlesData, ...readLocalList('shafii_articles')].filter(ar => ar.title.toLowerCase().includes(q)).map(ar => ({ type: 'Article', title: ar.title, href: '#articles' }))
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
});
