const grid = document.querySelector('#projects');
const viewer = document.querySelector('#viewer');
const content = document.querySelector('#viewer-content');
const status = document.querySelector('#work-status');
let active = 'All';
let projects = [...grid.querySelectorAll('[data-video]')].map(link => ({
    videoId: link.dataset.video,
    title: link.dataset.title,
    category: 'Uncategorised'
}));
function openViewer(element) {
    content.replaceChildren(element);
    viewer.showModal();
}
viewer.addEventListener('close', () => content.replaceChildren());
document.querySelector('#close-viewer').onclick = () => viewer.close();
viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
});
document.addEventListener('click', event => {
    const link = event.target.closest('[data-video]');
    if (!link) return;
    event.preventDefault();
    const panel = document.createElement('div');
    const frame = document.createElement('iframe');
    if (location.protocol === 'file:') {
        const notice = document.createElement('p');
        notice.textContent = 'Open index.html with VS Code Live Server to play videos inside this website. Direct file opening cannot provide the required YouTube referrer.';
        const external = document.createElement('a');
        external.href = link.href;
        external.target = '_blank';
        external.rel = 'noopener';
        external.textContent = 'Watch on YouTube';
        panel.append(notice, external);
        openViewer(panel);
        return;
    }
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    const params = new URLSearchParams({
        autoplay: '1',
        playsinline: '1',
        rel: '0',
        origin: location.origin
    });
    frame.src = `https://www.youtube.com/embed/${link.dataset.video}?${params}`;
    frame.title = link.dataset.title;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    const fallback = document.createElement('a');
    fallback.href = link.href;
    fallback.target = '_blank';
    fallback.rel = 'noopener';
    fallback.textContent = 'Playback unavailable? Watch on YouTube ↗';
    panel.append(frame, fallback);
    openViewer(panel);
});
function render() {
    grid.replaceChildren();
    const filtered = projects.filter(p => active === 'All' || p.category === active);
    for (const p of filtered) {
        if (!/^[\w-]{11}$/.test(p.videoId)) continue;
        const card = document.createElement('article');
        card.className = 'project glass';
        const link = document.createElement('a');
        link.href = `https://www.youtube.com/watch?v=${p.videoId}`;
        link.dataset.video = p.videoId;
        link.dataset.title = p.title;
        const thumb = document.createElement('span');
        thumb.className = 'thumb';
        const img = document.createElement('img');
        img.src = `https://i.ytimg.com/vi/${p.videoId}/hqdefault.jpg`;
        img.alt = p.title;
        const play = document.createElement('span');
        play.className = 'play';
        play.textContent = '▶';
        const info = document.createElement('span');
        info.className = 'info';
        info.textContent = p.title + ' · Watch video';
        thumb.append(img, play);
        link.append(thumb, info);
        card.append(link);
        grid.append(card);
    }
    status.textContent = filtered.length ? '' : 'No assigned projects in this category yet.';
}
for (const name of ['All', 'Reels', 'YouTube', 'Motion Graphics', 'Fashion']) {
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
window.updatePortfolio = items => {
    projects = items;
    render();
    prepareWalk();
};
document.querySelector('#reviews').addEventListener('click', event => {
    const link = event.target.closest('.review-card');
    if (!link) return;
    event.preventDefault();
    openViewer(link.querySelector('img').cloneNode());
});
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
    menu.setAttribute('aria-expanded', 'false');
});
const stage = document.querySelector('.zoom-stage');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const walkImage = document.querySelector('#walk-image');
const walkTitle = document.querySelector('#walk-title');
const walkCount = document.querySelector('#walk-count');
const walkPlay = document.querySelector('#walk-play');
let walkProjects = [];
let current = -1;
let pending = false;
let preloaded = [];
function prepareWalk() {
    walkProjects = projects.filter(p => /^[\w-]{11}$/.test(p.videoId));
    stage.hidden = !walkProjects.length;
    stage.style.setProperty('--steps', String(walkProjects.length));
    preloaded = walkProjects.map(p => {
        const image = new Image();
        image.src = `https://i.ytimg.com/vi/${p.videoId}/hqdefault.jpg`;
        return image;
    });
    current = -1;
    updateZoom();
}
function updateZoom() {
    pending = false;
    if (!walkProjects.length) return;
    const distance = Math.max(1, stage.offsetHeight - stage.querySelector('.zoom-sticky').offsetHeight);
    const progress = reduced.matches ? 0 : Math.max(0, Math.min(1, -stage.getBoundingClientRect().top / distance));
    const position = progress * walkProjects.length;
    const index = Math.min(walkProjects.length - 1, Math.floor(position));
    const phase = Math.min(1, position - index);
    if (index !== current) {
        const project = walkProjects[index];
        walkImage.src = preloaded[index].src;
        walkImage.alt = project.title;
        walkTitle.textContent = project.title;
        walkCount.textContent = `${String(index + 1).padStart(2, '0')} / ${String(walkProjects.length).padStart(2, '0')}`;
        walkPlay.dataset.video = project.videoId;
        walkPlay.dataset.title = project.title;
        walkPlay.href = `https://www.youtube.com/watch?v=${project.videoId}`;
        current = index;
    }
    stage.style.setProperty('--walk-scale', String(.72 + phase * .65));
    stage.style.setProperty('--walk-opacity', String(phase > .86 && index < walkProjects.length - 1 ? Math.max(.15, (1 - phase) / .14) : 1));
}
function scheduleZoom() {
    if (!pending) {
        pending = true;
        requestAnimationFrame(updateZoom);
    }
}
addEventListener('scroll', scheduleZoom, { passive: true });
addEventListener('resize', scheduleZoom);
prepareWalk();



// Start at the home section on a fresh visit

if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
}

window.addEventListener("load", function () {
    if (!window.location.hash ||
        window.location.hash === "#home") {

        window.scrollTo({
            top: 0,
            left: 0,
            behavior: "instant"
        });
    }
});

