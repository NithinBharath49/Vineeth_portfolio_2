import { initialProjects, categories } from './projects.js';
import { firebaseConfig, configured } from './firebase-config.js';

let projects = initialProjects;
let active = 'All';
const grid = document.querySelector('#projects');
const viewer = document.querySelector('#viewer');
const content = document.querySelector('#viewer-content');
const status = document.querySelector('#work-status');

function openViewer(element) {
    content.replaceChildren(element);
    viewer.showModal();
}
viewer.addEventListener('close', () => content.replaceChildren());
document.querySelector('#close-viewer').onclick = () => viewer.close();
viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
});
function render() {
    grid.replaceChildren();
    const filtered = projects.filter(p => active === 'All' || p.category === active);
    for (const p of filtered) {
        if (!/^[\w-]{11}$/.test(p.videoId)) continue;
        const card = document.createElement('button');
        card.className = 'project glass';
        const thumb = document.createElement('span');
        thumb.className = 'thumb';
        const img = document.createElement('img');
        img.src = `https://i.ytimg.com/vi/${p.videoId}/hqdefault.jpg`;
        img.alt = p.title;
        img.loading = 'lazy';
        const play = document.createElement('span');
        play.className = 'play';
        play.textContent = '▶';
        thumb.append(img, play);
        const info = document.createElement('span');
        info.className = 'info';
        info.textContent = p.title + ' · ' + p.category;
        card.append(thumb, info);
        card.onclick = () => {
            const frame = document.createElement('iframe');
            frame.src = `https://www.youtube-nocookie.com/embed/${p.videoId}?autoplay=1`;
            frame.title = p.title;
            frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
            frame.allowFullscreen = true;
            openViewer(frame);
        };
        grid.append(card);
    }
    status.textContent = filtered.length ? '' : 'No projects in this category yet.';
}
for (const name of ['All', ...categories]) {
    if (name === 'Uncategorised') continue;
    const button = document.createElement('button');
    button.className = 'pill glass';
    button.textContent = name;
    button.setAttribute('aria-pressed', String(name === active));
    if (name === active) button.classList.add('light');
    button.onclick = () => {
        active = name;
        document.querySelectorAll('#filters button').forEach(b => {
            b.classList.toggle('light', b === button);
            b.setAttribute('aria-pressed', String(b === button));
        });
        render();
    };
    document.querySelector('#filters').append(button);
}
render();
if (configured) {
    try {
        const { initializeApp } = await import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js');
        const { getFirestore, collection, query, where, onSnapshot } = await import('https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js');
        const db = getFirestore(initializeApp(firebaseConfig));
        onSnapshot(query(collection(db, 'projects'), where('published', '==', true)), snapshot => {
            projects = snapshot.docs.map(d => d.data()).sort((a,b) => a.order - b.order);
            render();
        }, () => { status.textContent = 'Live portfolio unavailable; showing preview projects.'; });
    } catch (error) { console.error(error); }
}
// Screenshot 02 mentions another name; exclude until attribution is confirmed.
const screenshots = Array.from({length:24}, (_,i) => i+1).filter(i => i !== 2);
for (const [selector, numbers] of [['#reviews-a', screenshots.slice(0,12)], ['#reviews-b', screenshots.slice(12)]]) {
    const track = document.createElement('div');
    track.className = 'review-track';
    for (const [index, n] of [...numbers,...numbers].entries()) {
        const button = document.createElement('button');
        button.className = 'review-card glass';
        if (index >= numbers.length) { button.tabIndex = -1; button.setAttribute('aria-hidden','true'); }
        const img = document.createElement('img');
        img.src = `assets/testimonials/${String(n).padStart(2,'0')}.webp`;
        img.alt = `Audience appreciation screenshot ${n}`;
        img.loading = 'lazy';
        button.append(img);
        button.onclick = () => openViewer(img.cloneNode());
        track.append(button);
    }
    document.querySelector(selector).append(track);
}
document.querySelector('#pause').onclick = event => {
    const paused = document.querySelector('#reviews').classList.toggle('paused');
    event.target.textContent = paused ? 'Resume scrolling' : 'Pause scrolling';
};
const menu = document.querySelector('#menu');
menu.onclick = () => {
    const open = document.querySelector('nav').classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
};
document.querySelectorAll('nav a').forEach(a => a.onclick = () => {
    document.querySelector('nav').classList.remove('open');
    menu.setAttribute('aria-expanded','false');
});
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.Lenis) {
        const lenis = new Lenis();
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(time => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
        viewer.addEventListener('close', () => lenis.start());
        new MutationObserver(() => { if (viewer.open) lenis.stop(); }).observe(viewer,{attributes:true,attributeFilter:['open']});
    }
    gsap.from('.hero-copy', { y: 25, opacity: 0, duration: 1 });
    if (innerWidth > 800) {
        gsap.to('.zoom-screen', { scale: 2.1, scrollTrigger: { trigger: '.zoom-stage', start: 'top top', end: '+=650', pin: true, scrub: true } });
    }
}
