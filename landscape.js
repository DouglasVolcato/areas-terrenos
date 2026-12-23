import {atmosphere} from './atmosphere.js';
import {createMiniature} from './miniature.js';

const clamp = t => Math.max(0, Math.min(1, t));
const mix = (a, b, t) => a + (b - a) * t;
function ease(a, b, x) {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
}

export function createLandscape(sections, update) {
    const relief = document.querySelector('#relief');
    const canvas = document.querySelector('#district');
    const model = document.querySelector('.miniature');
    const views = [...document.querySelectorAll('.view')];
    const miniature = createMiniature(model, update);
    let width, height, district, loading = false, failed = false;
    let sky, camera, heroVisible, intro, progress;
    let clock = 0, last = 0, frame, lastLayout = 0, skyTime = -1;
    let mode, mobile, activeView, selected = 0;
    function showView(view) {
        if (activeView === view) return;
        activeView?.classList.remove('rendering');
        activeView = view;
        activeView?.classList.add('rendering');
    }
    let layoutPending = false;
    window.addEventListener('scroll', () => {layoutPending = true;}, {passive:true});
    const pointer = {x:.5, y:.5, tx:.5, ty:.5};

    // Only the layout pass reads the DOM. Idle animations use cached camera
    // parameters and a shared simulation clock, suspended on hidden tabs.
    function paint(now) {
        if (mode === 'off' || document.hidden) return;
        const dt = Math.min(.09, Math.max(0,now-last)/1000);
        last = now;
        clock += dt;
        pointer.x = mix(pointer.x,pointer.tx,1-Math.exp(-5*dt));
        pointer.y = mix(pointer.y,pointer.ty,1-Math.exp(-5*dt));
        const moving = now-lastLayout < 155;
        if (heroVisible) miniature.draw(clock, pointer, 1 - ease(.015, .31, intro), mode === 'light');
        if (mode === 'light') return;
        if (sky && (heroVisible || (!moving && clock-skyTime > .2))) {
            sky.draw(clock,pointer.x,pointer.y,progress);
            skyTime = clock;
        }
        if (camera) district.draw({...camera, time:clock, pointer, moving});
    }
    function tick(now) {
        if (mode === 'off' || document.hidden) return;
        if (mode === 'light' && !heroVisible) {
            frame = null;
            return;
        }
        const fps = mode === 'light' ? 12 : (camera || mobile ? 24 : 36);
        const step = 1000 / fps;
        if (!layoutPending && now-last >= step-1 && (heroVisible || camera || sky)) paint(now);
        frame = requestAnimationFrame(tick);
    }
    function resume() {
        cancelAnimationFrame(frame);
        last = performance.now();
        frame = null;
        if (!document.hidden && mode !== 'off') frame = requestAnimationFrame(tick);
    }
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('pagehide', () => cancelAnimationFrame(frame));
    window.addEventListener('pageshow', resume);
    window.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        pointer.tx = event.clientX / width;
        pointer.ty = event.clientY / height;
    }, {passive:true});
    document.documentElement.addEventListener('pointerleave', () => {
        pointer.tx = pointer.ty = .5;
    });
    function prepareSky() {
        try {
            sky = atmosphere(relief);
            sky?.resize(width,height);
        } catch (error) {
            sky = null;
            console.warn('Relevo estático em uso.',error);
        }
        relief.parentElement.classList.toggle('live-sky',Boolean(sky));
    }
    relief.addEventListener('webglcontextlost', event => {
        event.preventDefault();
        sky = null;
        relief.parentElement.classList.remove('live-sky');
    });
    relief.addEventListener('webglcontextrestored', () => {sky = undefined; update();});
    function resetModel() {
        model.style.removeProperty('translate');
        model.style.removeProperty('--cut');
        model.style.removeProperty('--beam');
        model.classList.remove('sweeping');
    }
    function clearBehindModel() {
        // Keep the terrain behind the cutaway even with screen blending.
        if (!heroVisible) {
            relief.parentElement.style.setProperty('--clearance','none');
            return;
        }
        const rect = model.getBoundingClientRect();
        const x=rect.left+rect.width*.54, y=rect.top+rect.height*.48;
        const mask = 'radial-gradient(ellipse '+rect.width*.69+'px '+rect.height*.8+'px at '+x+'px '+y+'px, transparent 65%, black 90%)';
        relief.parentElement.style.setProperty('--clearance',mask);
    }
    function showPoster() {
        camera = null;
        canvas.style.opacity = 0;
        document.body.classList.remove('has-scene');
        showView(null);
        resetModel();
    }
    function load() {
        loading = true;
        import('./district.js').then(({createDistrict}) => {
            if (mode !== 'full') {
                loading = false;
                return;
            }
            district = createDistrict(canvas);
            district?.select(selected,clock);
            if (!district) failed = true;
            update();
        }).catch(error => {
            failed = true;
            console.warn('Maquete estática em uso.', error);
            showPoster();
        });
    }
    canvas.addEventListener('webglcontextlost', e => {
        e.preventDefault();
        failed = true;
        district = null;
        showPoster();
    });
    canvas.addEventListener('webglcontextrestored', () => {
        loading = failed = false;
        update();
    });
    // Light mode keeps the surveyed edges and cars on a stationary 2D plan.
    // Only full mode requests WebGL contexts or follows the pointer and scroll.
    function setMotion(next) {
        if (mode === next) return;
        mode = next;
        miniature.reset();
        showPoster();
        resume();
        update();
    }
    if ('ResizeObserver' in window) new ResizeObserver(update).observe(document.querySelector('main'));
    function draw() {
        layoutPending = false;
        const resized = width !== innerWidth || height !== innerHeight;
        if (resized) {
            width = innerWidth;
            height = innerHeight;
            miniature.resize(model.offsetWidth);
            mobile = getComputedStyle(sections[0]).getPropertyValue('--stacked').trim() === '1';
            sky?.resize(width,height);
        }
        if (mode === 'full' && sky === undefined) prepareSky();
        lastLayout = performance.now();
        intro = clamp(scrollY / sections[0].offsetHeight);
        progress = scrollY / height;
        heroVisible = intro < (mobile ? 1 : .52);
        relief.parentElement.style.setProperty('--sky-opacity',1 - .74 * ease(.05,.68,intro));
        if (mode !== 'full' || failed) {
            if (failed) showPoster();
            const bounds = model.getBoundingClientRect();
            heroVisible = bounds.bottom > 0 && bounds.top < height;
            if (mode === 'light' && heroVisible && !frame) resume();
            clearBehindModel();
            paint(lastLayout);
            return;
        }
        // Leave the hero responsive while the heavier district geometry is idle.
        if (!loading && scrollY > 0) load();
        if (!district) { clearBehindModel(); paint(lastLayout); return; }
        document.body.classList.add('has-scene');
        const rects = views.map(v => v.getBoundingClientRect());
        let sweep = '';
        let x, y, size, chapter, opacity, radiusX, radiusY;
        if (mobile) {
            resetModel();
            const mid = rects.map(r => r.top + r.height / 2);
            const closest = mid.map(v => Math.abs(v - height / 2));
            const i = closest.indexOf(Math.min(...closest));
            const rect = rects[i];
            x = rect.left + rect.width / 2;
            y = mid[i];
            size = Math.min(rect.width * .96, rect.height * 1.45);
            radiusX = size * .69;
            radiusY = rect.height * .53;
            chapter = i + 1 + .7 * clamp(.5 - y / height) - .4 * clamp(y / height - .5);
            opacity = rect.bottom > 0 && rect.top < height ? 1 : 0;
            showView(opacity ? views[i] : null);
        } else {
            showView(null);
            // Move the lens continuously, changing sides in the space between chapters.
            const centers = rects.map(r => r.top + r.height / 2);
            const middle = height * .53;
            const shift = i => ease(height * .38, -height * .38, (centers[i] + centers[i + 1]) / 2 - middle);
            const side = shift(0) - shift(1);
            const end = ease(height, height * .39, sections[4].getBoundingClientRect().top);
            const right = rects[0].left + rects[0].width / 2;
            const left = rects[1].left + rects[1].width / 2;
            x = mix(right, left, side);
            y = height * mix(.47, .53, intro);
            size = Math.min(rects[0].width * 1.15, height * .86, 1340);
            radiusX = size * .61;
            radiusY = Math.min(height * .54, size * .73);
            const approach = clamp((middle - centers[0]) / (centers[1] - centers[0]));
            const descent = clamp((middle - centers[1]) / (centers[2] - centers[1]));
            chapter = ease(.1, 1, scrollY / (scrollY + centers[0] - middle)) + approach + descent + end;
            opacity = (1 - end) * (1 - .25 * Math.sin(Math.PI * side) ** 2);

            // A sweep reveals the live plan from below. Each side of the line
            // shows one representation only, even when scrolling backwards.
            const cut = ease(.035, .51, intro);
            model.classList.toggle('sweeping',cut>0);
            const modelHeight = model.offsetHeight;
            const localY = mix(modelHeight * 1.12, -modelHeight * .28, cut);
            const shiftY = Math.min(scrollY, height);
            const lineY = model.offsetTop + shiftY - scrollY + localY - (y - radiusY);
            model.style.translate = '0 ' + shiftY + 'px';
            model.style.setProperty('--cut', localY + 'px');
            model.style.setProperty('--beam', 2.6 * Math.sin(Math.PI * cut));
            opacity *= ease(0, .09, cut);
            if (cut < 1) {
                sweep = ', linear-gradient(transparent ' + (lineY-9) + 'px, black ' + (lineY+9) + 'px)';
            }
        }
        clearBehindModel();
        canvas.style.opacity = opacity;
        if (!opacity) {
            camera = null;
            paint(lastLayout);
            return;
        }
        // Limit GPU work to the visible ellipse, including on tall phones.
        canvas.style.width = radiusX * 2 + 'px';
        canvas.style.height = radiusY * 2 + 'px';
        canvas.style.transform = 'translate(' + (x-radiusX) + 'px,' + (y-radiusY) + 'px)';
        canvas.style.maskImage = 'radial-gradient(ellipse 50% 50%, black 42%, transparent 98%)' + sweep;
        camera = {width: radiusX*2, height: radiusY*2, x: radiusX, y: radiusY, size, chapter, mobile};
        paint(lastLayout);
    }
    function select(index) {
        selected = index;
        district?.select(index,clock);
    }
    return {draw, select, setMotion};
}
