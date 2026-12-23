'use strict';

const header = document.querySelector('.topbar');
const menu = header.querySelector('.menu');
const links = [...header.querySelectorAll('nav a')];
const sections = [...document.querySelectorAll('.chapter')];
const motion = header.querySelector('.motion');
const motionButton = motion.querySelector('button');
const effects = motion.querySelector('fieldset');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const reducedData = matchMedia('(prefers-reduced-data: reduce)');
const connection = navigator.connection;
let scene;
let scheduled = false;

function setMenu(open) {
    header.classList.toggle('opened', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    if (open) links[0].focus({preventScroll: true});
}
function setEffects(open) {
    effects.hidden = !open;
    motionButton.setAttribute('aria-expanded', String(open));
    if (open) effects.querySelector(':checked').focus({preventScroll: true});
}
menu.addEventListener('click', () => {
    setEffects(false);
    setMenu(!header.classList.contains('opened'));
});
motionButton.addEventListener('click', () => {
    setMenu(false);
    setEffects(effects.hidden);
});
document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
    if (!motion.contains(event.target)) setEffects(false);
});
document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) setMenu(false);
    if (!motion.contains(event.target)) setEffects(false);
});
document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (!effects.hidden) {
        setEffects(false);
        motionButton.focus();
    } else if (header.classList.contains('opened')) {
        setMenu(false);
        menu.focus();
    }
});

document.querySelectorAll('.whatsapp').forEach(link => {
    link.addEventListener('click', () => {
        window.gtag?.('event', 'conversion', {send_to: 'AW-380896150/_7-6CMum8esbEJaH0LUB'});
    });
});

// Two identical runs meet at the halfway point. Only the original is read aloud.
const ticker = document.querySelector('.ticker');
const repeat = ticker.querySelector('ul').cloneNode(true);
repeat.setAttribute('aria-hidden', 'true');
ticker.append(repeat);

function applyMotion() {
    const light = reduced.matches || reducedData.matches || connection?.saveData;
    const choice = effects.querySelector(':checked').value;
    effects.querySelector('small').textContent = light ? 'Leves' : 'Completas';
    const mode = choice === 'auto' ? (light ? 'light' : 'full') : choice;
    document.documentElement.dataset.motion = mode;
    ticker.classList.toggle('running', mode === 'full');
    scene?.setMotion(mode);
}
// A manual choice survives reloads. Private browsing may deny storage.
const motionKey = 'volcato-motion';
try {
    const saved = localStorage.getItem(motionKey);
    const option = [...effects.elements].find(input => input.value === saved);
    if (option) option.checked = true;
} catch { /* Keep automatic mode. */ }
motion.hidden = false;
effects.addEventListener('change', event => {
    applyMotion();
    try {
        localStorage.setItem(motionKey, event.target.value);
    } catch { /* The choice still applies to this page. */ }
});
for (const preference of [reduced, reducedData]) {
    if (preference.addEventListener) preference.addEventListener('change', applyMotion);
    else preference.addListener(applyMotion);
}
connection?.addEventListener?.('change', applyMotion);
applyMotion();

const steps = [...document.querySelectorAll('.steps details')];
steps.forEach((step, index) => {
    step.addEventListener('toggle', () => {
        if (!step.open) return;
        steps.forEach(other => { if (other !== step) other.open = false; });
        scene?.select(index);
        update();
    });
});

function update() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
        scheduled = false;
        const y = scrollY;
        const threshold = innerHeight * .42;
        let current = sections[0];
        for (const section of sections) {
            if (section.getBoundingClientRect().top <= threshold) current = section;
        }
        if (y + innerHeight >= document.documentElement.scrollHeight - 1) current = sections[sections.length-1];
        header.classList.toggle('scrolled', y > 20);
        sections[0].classList.toggle('leaving', y > innerHeight * .095);
        links.forEach(link => {
            if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
        scene?.draw();
    });
}
window.addEventListener('scroll', update, {passive: true});
window.addEventListener('resize', () => {
    if (!menu.offsetWidth) setMenu(false);
    update();
});
window.addEventListener('pageshow', update);
update();
import('./landscape.js').then(({createLandscape}) => {
    scene = createLandscape(sections, update);
    scene.setMotion(document.documentElement.dataset.motion);
    update();
}).catch(error => console.warn('Usando animações em CSS.', error));
