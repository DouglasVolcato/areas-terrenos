'use strict';

const header = document.querySelector('.topbar');
const menu = header.querySelector('.menu');
const links = [...header.querySelectorAll('nav a')];
const sections = [...document.querySelectorAll('.chapter')];
const narrow = matchMedia('(max-width: 900px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function setMenu(open) {
    header.classList.toggle('opened', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    if (open) links[0].focus({preventScroll: true});
}
menu.addEventListener('click', () => setMenu(!header.classList.contains('opened')));
document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('opened')) {
        setMenu(false);
        menu.focus();
    }
});
narrow.addEventListener('change', () => setMenu(false));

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
ticker.classList.add('running');

const steps = [...document.querySelectorAll('details')];
steps.forEach((step, index) => {
    step.addEventListener('toggle', () => {
        if (!step.open) return;
        steps.forEach(other => { if (other !== step) other.open = false; });
        scene?.select(index);
        update();
    });
});

let scene;
let scheduled = false;
function update() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
        scheduled = false;
        const y = scrollY;
        const threshold = innerHeight * .42;
        const current = sections.findLast(section => section.getBoundingClientRect().top <= threshold);
        const hash = current === sections[1] ? '#inicio' : '#' + current?.id;
        header.classList.toggle('scrolled', y > 20);
        sections[0].classList.toggle('leaving', y > innerHeight * .095);
        links.forEach(link => {
            if (link.hash === hash) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
        scene?.draw();
    });
}
window.addEventListener('scroll', update, {passive: true});
window.addEventListener('resize', update);
window.addEventListener('pageshow', update);
update();
import('./landscape.js').then(({createLandscape}) => {
    scene = createLandscape(sections, narrow, reduced, update);
    update();
}).catch(() => document.body.classList.add('static-scene'));
