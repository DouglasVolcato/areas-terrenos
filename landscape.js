const clamp = t => Math.max(0, Math.min(1, t));
const mix = (a, b, t) => a + (b - a) * t;
function ease(a, b, x) {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
}

// The distant survey mesh only needs repainting when the viewport changes.
function drawRelief(canvas, width, height) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const ratio = Math.min(devicePixelRatio, 1.75);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.scale(ratio, ratio);
    let seed = 731;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < width * height / 1120; i++) {
        const x = random() * width;
        const y = random() * height;
        const r = .3 + random() ** 3 * .95;
        ctx.fillStyle = 'rgba(89,213,236,' + ((x / width + .23) * (.15 + .62 * random())) + ')';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }
    const color = ctx.createLinearGradient(0, 0, width, 0);
    color.addColorStop(0, '#13878e');
    color.addColorStop(.38, '#0b525e');
    color.addColorStop(.68, '#0cb5bc');
    color.addColorStop(1, '#0f7b9f');
    ctx.strokeStyle = color;
    ctx.lineWidth = .7;
    const span = Math.min(width, height * 1.85);
    const cols = Math.ceil(width / 28);
    const rows = 33;
    const point = (i, j) => {
        const z = j / rows;
        const u = .5 + (i / cols - .5) * (1 + z * 1.3);
        const h = Math.sin(u * 12 - z * 3.5 + 1.1) * .046
            + Math.sin(u * 23 + z * 6) * .034 + Math.cos(u * 39 - z * 3.5) * .013
            + Math.cos(u * 6.5 + z * 3) * .064;
        return [u * width, height * .815 + (z * z * .34 - h * .58 + z * .075) * span];
    };
    let prev;
    for (let j = 0; j <= rows; j++) {
        const row = Array.from({length: cols + 1}, (_, i) => point(i, j));
        ctx.beginPath();
        row.forEach(([x, y], i) => {
            if (!i) return;
            ctx.moveTo(...row[i - 1]);
            ctx.lineTo(x, y);
            if (prev) {
                ctx.lineTo(...prev[i]);
                if ((i + j) % 2) ctx.lineTo(...row[i - 1]);
                else { ctx.moveTo(x, y); ctx.lineTo(...prev[i - 1]); }
            }
        });
        ctx.globalAlpha = .34 * (1 - j / rows) ** 1.6;
        ctx.stroke();
        prev = row;
    }
}

export function createLandscape(sections, narrow, reduced, update) {
    const relief = document.querySelector('#relief');
    const canvas = document.querySelector('#district');
    const model = document.querySelector('.miniature');
    const views = [...document.querySelectorAll('.view')];
    let width, height, district, loading = false, failed = false;
    function resetModel() {
        model.style.removeProperty('translate');
        model.style.removeProperty('--cut');
        model.style.removeProperty('--beam');
    }
    function showPoster() {
        canvas.style.opacity = 0;
        document.body.classList.remove('has-scene');
        document.body.classList.add('static-scene');
        resetModel();
    }
    function load() {
        loading = true;
        import('./district.js').then(({createDistrict}) => {
            district = createDistrict(canvas, update);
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
    reduced.addEventListener('change', update);
    new ResizeObserver(update).observe(document.querySelector('main'));
    function draw() {
        if (width !== innerWidth || height !== innerHeight) {
            width = innerWidth;
            height = innerHeight;
            drawRelief(relief, width, height);
        }
        const intro = clamp(scrollY / sections[0].offsetHeight);
        relief.style.opacity = 1 - .69 * ease(.05, .68, intro);
        if (reduced.matches || failed) return showPoster();
        if (!loading) load();
        if (!district) return;
        document.body.classList.remove('static-scene');
        document.body.classList.add('has-scene');
        const rects = views.map(v => v.getBoundingClientRect());
        const mobile = narrow.matches;
        let sweep = '';
        let x, y, size, chapter, opacity, radiusX, radiusY;
        if (mobile) {
            resetModel();
            const mid = rects.map(r => r.top + r.height / 2);
            const closest = mid.map(v => Math.abs(v - height / 2));
            const i = closest.indexOf(Math.min(...closest));
            const rect = rects[i];
            x = width / 2;
            y = mid[i];
            size = Math.min(width * .94, rect.height * 1.5);
            radiusX = size * .69;
            radiusY = rect.height * .53;
            chapter = i + 1 + .7 * clamp(.5 - y / height) - .4 * clamp(y / height - .5);
            opacity = rect.bottom > 0 && rect.top < height ? 1 : 0;
        } else {
            // Move the lens continuously, changing sides in the space between chapters.
            const centers = rects.map(r => r.top + r.height / 2);
            const middle = height * .53;
            const shift = i => ease(height * .38, -height * .38, (centers[i] + centers[i + 1]) / 2 - middle);
            const side = shift(0) - shift(1);
            const end = ease(height, height * .39, sections[4].getBoundingClientRect().top);
            const right = rects[0].left + rects[0].width / 2;
            x = mix(right, width - right, side);
            y = height * mix(.47, .53, intro);
            size = Math.min(width * .51, height * .86, 1000);
            radiusX = size * .61;
            radiusY = height * .54;
            const approach = clamp((middle - centers[0]) / (centers[1] - centers[0]));
            const descent = clamp((middle - centers[1]) / (centers[2] - centers[1]));
            chapter = ease(.1, 1, scrollY / (scrollY + centers[0] - middle)) + approach + descent + end;
            opacity = (1 - end) * (1 - .25 * Math.sin(Math.PI * side) ** 2);

            // A sweep reveals the live plan from below. Each side of the line
            // shows one representation only, even when scrolling backwards.
            const cut = ease(.035, .51, intro);
            const modelHeight = model.offsetHeight;
            const localY = mix(modelHeight * 1.09, -modelHeight * .18, cut);
            const lineY = model.offsetTop - .49 * modelHeight + localY - (y - radiusY);
            model.style.translate = '0 ' + Math.min(scrollY, height) + 'px';
            model.style.setProperty('--cut', localY + 'px');
            model.style.setProperty('--beam', 2.6 * Math.sin(Math.PI * cut));
            opacity *= ease(0, .09, cut);
            if (cut < 1) {
                sweep = ', linear-gradient(transparent ' + (lineY-9) + 'px, black ' + (lineY+9) + 'px)';
            }
        }
        canvas.style.opacity = opacity;
        if (!opacity) return;
        // Limit GPU work to the visible ellipse, including on tall phones.
        canvas.style.width = radiusX * 2 + 'px';
        canvas.style.height = radiusY * 2 + 'px';
        canvas.style.transform = 'translate(' + (x-radiusX) + 'px,' + (y-radiusY) + 'px)';
        canvas.style.maskImage = 'radial-gradient(ellipse 50% 50%, black 42%, transparent 98%)' + sweep;
        district.draw({width: radiusX*2, height: radiusY*2, x: radiusX, y: radiusY, size, chapter, mobile});
    }
    return {draw, select: index => district?.select(index)};
}
