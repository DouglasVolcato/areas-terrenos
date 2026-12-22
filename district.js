// Distances in model units. One texture for the street plan, one mesh for all
// buildings, then two point batches for the tree canopies and pools of light.
const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 color;
layout(location=2) in float size;
uniform vec3 target, right, up, toward;
uniform float distanceToTarget, focalLength;
uniform vec2 origin, resolution;
out vec3 tint;
out vec2 uv;
out float material;
void main() {
    vec3 relative = position - target;
    float depth = distanceToTarget - dot(relative, toward);
    vec2 screen = vec2(dot(relative, right), dot(relative, up));
    gl_Position = vec4(origin * depth + 2.0 * focalLength * screen / resolution,
                       depth - 2.0, depth);
    gl_PointSize = max(1.0, size * focalLength / max(depth, 1.0));
    uv = position.xz / 120.0 + 0.5;
    tint = color;
    material = size;
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 tint;
in vec2 uv;
in float material;
uniform sampler2D plan;
uniform int pass;
out vec4 pixel;
void main() {
    if (pass == 0) {
        vec3 base = material < 0.0 ? texture(plan, uv).rgb : tint;
        pixel = vec4(base, 1.0);
    } else {
        vec2 p = 2.0 * gl_PointCoord - 1.0;
        float r = dot(p,p);
        if (r > 1.0) discard;
        if (pass == 1) {
            float light = 0.86 - p.y * 0.23 - p.x * 0.1 - r * 0.24;
            pixel = vec4(tint * light, 1.0);
        } else {
            float glow = 0.39 * exp(-6.0*r) + 0.84 * exp(-100.0*r);
            pixel = vec4(tint * glow, 0.0);
        }
    }
}`;

const avenues = [-53, -19, 19, 53];
const streets = [-38, 20, 52];
const blocks = [[-49,-34,26,50], [-15,-34,30,50], [23,-34,26,50], [-36,24,72,24]];

function streetPlan(random) {
    const sheet = document.createElement('canvas');
    const scale = 2048 / 120;
    sheet.width = sheet.height = 2048;
    const ctx = sheet.getContext('2d');
    ctx.scale(scale, scale);
    ctx.translate(60, 60);
    const rounded = (x, z, w, d, r, color) => {
        ctx.beginPath();
        ctx.roundRect(x, z, w, d, r);
        ctx.fillStyle = color;
        ctx.fill();
    };
    function line(x0, z0, x1, z1) {
        ctx.beginPath();
        ctx.moveTo(x0, z0);
        ctx.lineTo(x1, z1);
        ctx.stroke();
    }
    function pool(x, z, radius, color) {
        const gradient = ctx.createRadialGradient(x, z, 0, x, z, radius);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.fillRect(x-radius, z-radius, 2*radius, 2*radius);
    }
    ctx.fillStyle = '#102831';
    ctx.fillRect(-60,-60,120,120);
    ctx.strokeStyle = '#66828c';
    ctx.lineWidth = .085;
    ctx.setLineDash([1.15,1.45]);
    for (const x of avenues) line(x,-38,x,52);
    for (const z of streets) line(-53,z,53,z);
    ctx.setLineDash([]);
    // Sidewalks and corner radii leave clear intersections between the blocks.
    for (const [x,z,w,d] of [...blocks.slice(0,3), [-49,24,98,24], [-56,-59,112,17]]) {
        rounded(x-1.4,z-1.4,w+2.8,d+2.8,3.6,'#6a8e96');
        rounded(x-1.12,z-1.12,w+2.24,d+2.24,3.4,'#2b4852');
        rounded(x,z,w,d,2.4,'#0d3537');
    }
    for (const [x,z,w,d] of blocks) {
        ctx.save();
        rounded(x,z,w,d,2.4,'#12504b');
        ctx.clip();
        const cols = d === 24 ? 8 : 2, rows = d === 24 ? 1 : 7;
        for (let i = 0; i < cols; i++) {
            for (let j = 0; j < rows; j++) {
                const left = x + w*i/cols, top = z + d*j/rows;
                ctx.fillStyle = random() > .45 ? '#103f40' : '#114846';
                ctx.fillRect(left,top,w/cols,d/rows);
                if (x === -15 && i === 1 && j === 4) {
                    ctx.fillStyle = '#208a77';
                    ctx.fillRect(left,top,w/cols,d/rows);
                }
            }
        }
        ctx.restore();
        ctx.lineWidth = .19;
        ctx.strokeStyle = '#59ffe0';
        ctx.shadowBlur = 14;
        ctx.shadowColor = '#00ffcc';
        ctx.stroke();
        for (let i = 1; i < cols; i++) line(x+w*i/cols,z,x+w*i/cols,z+d);
        for (let j = 1; j < rows; j++) line(x,z+d*j/rows,x+w,z+d*j/rows);
        ctx.shadowBlur = 0;
    }
    for (const x of avenues) {
        for (const z of streets) {
            ctx.fillStyle = '#7898a6';
            for (let i = -1.65; i <= 1.7; i += .54) {
                if (z < 52) ctx.fillRect(x+i,z+4.5,.28,1.1);
                if (x < 53) ctx.fillRect(x+4.5,z+i,1.1,.28);
            }
        }
    }
    rounded(-26,13,14,14,7,'#172e39');
    rounded(-23,16,8,8,4,'#86b8bf');
    rounded(-22.6,16.4,7.2,7.2,3.6,'#14544c');
    for (let i = 0; i < 68000; i++) {
        ctx.fillStyle = random() > .5 ? '#a8ffee12' : '#00000019';
        ctx.fillRect(random()*120-60, random()*120-60, .12, .12);
    }
    for (const x of avenues) {
        for (let z = -32; z <= 47; z += 3.5) {
            if (Math.abs(z-20) < 5) continue;
            pool(x-2.8,z,2.5,'#020f15ec');
            pool(x+2.8,z,2.5,'#020f15ec');
        }
        for (let z = -33; z < 50; z += 11) pool(x+2.3,z,4,'#fca8438c');
    }
    for (let x = -47; x < 50; x += 9) {
        for (const z of streets) pool(x,z-2,4.2,'#f5ab5a94');
    }
    ctx.strokeStyle = '#48ffe0';
    ctx.lineWidth = .3;
    ctx.strokeRect(-60,-60,120,120);
    return sheet;
}

function buildModel() {
    let seed = 3700;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const solids = [], leaves = [], lights = [];
    function face(a,b,c,d,color,material=0) {
        for (const v of [a,b,c,a,c,d]) solids.push(...v,...color,material);
    }
    const shade = (rgb, value) => rgb.map(c => c * value);
    function box(x,y,z,w,h,d,color) {
        const l=x-w/2, r=x+w/2, n=z-d/2, f=z+d/2, t=y+h;
        face([l,t,n],[r,t,n],[r,t,f],[l,t,f],color);
        face([l,y,f],[l,t,f],[r,t,f],[r,y,f],shade(color,.68));
        face([r,y,f],[r,t,f],[r,t,n],[r,y,n],shade(color,.46));
        face([r,y,n],[r,t,n],[l,t,n],[l,y,n],shade(color,.38));
        face([l,y,n],[l,t,n],[l,t,f],[l,y,f],shade(color,.62));
    }
    const plan = streetPlan(random);
    const teal = [.2,1,.89], concrete = [.45,.63,.69], glass = [.055,.19,.245];
    face([-60,0,-60],[60,0,-60],[60,0,60],[-60,0,60],teal,-1);
    box(0,-6,0,120,5.98,120,[.055,.14,.19]);
    box(0,-6.1,0,120.05,.16,120.05,teal);
    for (let i=1; i<6; i++) box(0,-i,0,120.02,.03,120.02,[.08,.4,.48]);

    function building(x,z,levels,w,d) {
        const height = levels * 1.95;
        box(x,0,z,w,height,d,glass);
        for (let floor = 0; floor < levels; floor++) {
            const y = floor * 1.95;
            box(x,y,z,w+.95,.22,d+.95,concrete);
            // Recessed glass balconies and windows on all four elevations.
            for (let side of [-1,1]) {
                for (let k = 0; k < 5; k++) {
                    const lit = random() < .43;
                    const tint = lit ? [1.42,1+random()*.34,.64] : [.11,.33,.4];
                    const cx = x+w*(k-2)/5, cz = z+d*(k-2)/5;
                    const front = z + side * (d/2 + .03), end = x + side * (w/2 + .03);
                    const l = cx-w*.075, r = cx+w*.075, a = cz-d*.075, b = cz+d*.075;
                    const base = y+.42, top = y+1.57;
                    face([l,base,front],[r,base,front],[r,top,front],[l,top,front],shade(tint,.68));
                    face([end,base,a],[end,base,b],[end,top,b],[end,top,a],shade(tint,.46));
                    if (lit && side === 1) lights.push(cx,y+1,z+d/2+.15,.56,.29,.08,4.3);
                    if (levels>2) {
                        const mullion = front+side*.03;
                        face([cx,base,mullion],[cx+.07,base,mullion],[cx+.07,top,mullion],[cx,top,mullion],glass);
                    }
                }
                box(x,y+.65,z+side*(d/2+.4),w+.8,.075,.08,concrete);
                box(x+side*(w/2+.4),y+.65,z,.08,.075,d+.8,concrete);
            }
        }
        for (const dir of [-1,1]) {
            box(x+dir*(w/2-.2),0,z,.32,height,d+.97,concrete);
            box(x+dir*(w/2-.27),0,z+d/2+.52,.075,height,.08,teal);
        }
        box(x,height,z,w+1,.33,d+1,concrete);
        box(x,height+.33,z,w*.52,.9,d*.47,glass);
        box(x,height+1.23,z,w*.55,.1,d*.51,concrete);
        for (const dir of [-1,1]) box(x+dir*w*.35,height+.33,z-.8,1,.48,2,concrete);
    }
    [-42,-14,14,42].forEach((x,i) => building(x,-50,[7,9,8,7][i],13.2,10));
    for (const x of [-43,43]) building(x,36,2,8,12);
    for (const x of [-44,-23,-2,19,40]) building(x,57,1,9,4.2);

    function tree(x,z,scale) {
        const y = 2.35 * scale;
        box(x,0,z,.21,y,.21,[.13,.24,.24]);
        const hue = random();
        for (let i=0; i<52; i++) {
            const theta = random()*Math.PI*2, vertical = 2*random()-1;
            const r = Math.sqrt(1-vertical*vertical)*scale*(.5+random()*.64);
            const dx = Math.sin(theta)*r, dz = Math.cos(theta)*r;
            const color = shade([.06+hue*.09,.42+hue*.13,.31+hue*.16],
                (.74+.4*vertical-.12*dx) * (.62+.62*random()));
            leaves.push(x+dx, y+vertical*scale*1.15, z+dz, ...color, scale*(.48+random()*.45));
        }
    }
    for (const x of avenues) {
        for (let z=-32; z<=47; z+=3.5) {
            if (Math.abs(z-20) < 5) continue;
            for (const sign of [-1,1]) tree(x+sign*2.95,z,.68+random()*.67);
        }
    }
    for (let x=-57; x<=57; x+=3.8) {
        for (let z of [-58,-42,16.9,48.9]) {
            if (avenues.every(a => Math.abs(x-a)>3.2)) tree(x,z,.72+random()*.61);
        }
    }
    tree(-19,20,1.9);
    function lamp(x,z) {
        box(x,0,z,.08,3.4,.08,[.3,.43,.47]);
        box(x,3.4,z,.26,.16,.26,[1,.94,.67]);
        lights.push(x,3.6,z,1,.59,.2,4.7);
    }
    for (const x of avenues) for (let z=-33; z<50; z+=11) lamp(x+2.3,z);
    for (let x=-47; x<50; x+=9) for (let z of streets) lamp(x,z-2);

    for (const [x,z,dir] of [[-20.2,-9,1],[17.8,3,1],[20.2,-19,-1],[54.2,14,-1],[-51.8,37,-1]]) {
        box(x,.13,z,1.04,.48,2.32,concrete);
        box(x,.58,z,.89,.34,1.27,glass);
        box(x,.92,z,.82,.06,1,concrete);
        for (const offset of [-.34,.34]) {
            lights.push(x+offset,.44,z+dir*1.2,.88,.91,1,1.6);
            lights.push(x+offset,.44,z-dir*1.2,1,.1,.06,1.3);
        }
    }
    // A highlighted parcel is a volume, so it remains aligned as the camera descends.
    const near = -34+50*5/7, far = -34+50*4/7;
    for (const x of [0,15]) for (const z of [near,far]) {
        box(x,.03,z,.085,2.25,.085,teal);
        lights.push(x,2.32,z,.18,1,.87,3.4);
    }
    for (const x of [0,15]) box(x,2.25,(near+far)/2,.08,.08,near-far,teal);
    for (const z of [near,far]) box(7.5,2.25,z,15,.08,.08,teal);
    return {plan, batches:[solids,leaves,lights]};
}

// Camera keyframes: focus x/y/z, azimuth, elevation and dolly distance.
const overview = [0,0,0, .70,.42,264];
const blocksView = [0,0,-3, .48,.85,185];
const lots = [
    [7,0,-2, .22,.64,110], [7.5,0,-2, -.06,1.14,79],
    [0,1,8, -.52,.49,94], [14,5,-36, .37,.28,85], [7.5,1,-2, .75,.45,65]
];
const avenueView = [5,4,-34, -.28,.23,73];
const streetView = [3,6,-49, .12,.15,48];
const blend = (a,b,t) => a.map((n,i) => n+(b[i]-n)*t);

export function createDistrict(canvas, update) {
    const gl = canvas.getContext('webgl2', {alpha: true, antialias: false, powerPreference: 'low-power'});
    if (!gl) return null;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const uniform = {};
    for (const name of ['target','right','up','toward','distanceToTarget','focalLength','resolution','origin','pass']) {
        uniform[name] = gl.getUniformLocation(program,name);
    }
    const {plan,batches} = buildModel();
    const geometry = batches.map(vertices => {
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
        for (let i=0; i<3; i++) {
            gl.enableVertexAttribArray(i);
            gl.vertexAttribPointer(i, i===2 ? 1 : 3, gl.FLOAT, false, 28, i*12);
        }
        return {vao, count:vertices.length/7};
    });
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,plan);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.enable(gl.DEPTH_TEST);
    gl.blendFunc(gl.ONE,gl.ONE);
    let start = 0, from = lots[0], current = lots[0], dest = lots[0];
    let previousFrame = 0, slowFrames = 0, settleTimer, settling = false, lowDetail = false;
    // Keep the CSS size fixed. When frames run over budget, decrease just
    // the backing resolution until the next stationary, full-detail frame.
    function pixelRatio(width, height, mobile) {
        const now = performance.now();
        const elapsed = now - previousFrame;
        previousFrame = now;
        const full = Math.min(Math.max(1.35, devicePixelRatio), mobile ? 1.4 : 1.65, 1900/width);
        if (settling) {
            settling = false;
            lowDetail = false;
            slowFrames = 0;
            previousFrame = 0;
            return full;
        }
        if (elapsed < 180) {
            slowFrames = Math.max(0, Math.min(6, slowFrames + (elapsed > 34 ? 2 : -1)));
        }
        if (slowFrames >= 3) lowDetail = true;
        const limit = lowDetail ? 240000 : 950000;
        const ratio = Math.min(full, Math.sqrt(limit / (width * height)));
        clearTimeout(settleTimer);
        if (ratio < full) {
            settleTimer = setTimeout(() => {
                settling = true;
                update();
            }, 180);
        }
        return ratio;
    }
    function select(i) {
        from = current;
        dest = lots[i];
        start = performance.now();
        update();
    }
    function draw({width,height,x,y,size,chapter,mobile}) {
        const ratio = pixelRatio(width, height, mobile);
        const w = Math.round(width*ratio), h = Math.round(height*ratio);
        if (w !== canvas.width || h !== canvas.height) {
            canvas.width = w;
            canvas.height = h;
            gl.viewport(0,0,w,h);
        }
        const t = Math.min(1,(performance.now()-start)/760);
        current = blend(from,dest,t*t*(3-2*t));
        if (t<1 && from!==dest) update();
        const stops = [overview,blocksView,current,avenueView,streetView];
        const i = Math.min(3,Math.floor(chapter));
        const [tx,ty,tz,az,el,distance] = blend(stops[i],stops[i+1],chapter-i);
        const s = Math.sin(az), c = Math.cos(az), a = Math.sin(el), b = Math.cos(el);
        gl.uniform3f(uniform.target,tx,ty,tz);
        gl.uniform3f(uniform.right,c,0,-s);
        gl.uniform3f(uniform.up,-s*a,b,-c*a);
        gl.uniform3f(uniform.toward,s*b,a,c*b);
        gl.uniform1f(uniform.distanceToTarget,distance);
        gl.uniform1f(uniform.focalLength,1.45*size*ratio);
        gl.uniform2f(uniform.origin,2*x/width-1,1-2*y/height);
        gl.uniform2f(uniform.resolution,w,h);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        geometry.forEach(({vao,count}, pass) => {
            if (pass===2) {
                gl.enable(gl.BLEND);
                gl.depthMask(false);
            }
            gl.uniform1i(uniform.pass,pass);
            gl.bindVertexArray(vao);
            gl.drawArrays(pass === 0 ? gl.TRIANGLES : gl.POINTS,0,count);
        });
        gl.disable(gl.BLEND);
        gl.depthMask(true);
    }
    return {select, draw};
}
