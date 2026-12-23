import {shaderProgram} from './atmosphere.js';

// Mesh batches share a perspective projection. Cars are instances of a single
// mesh, with a second and third pass for their lamps and road illumination.
const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 color;
layout(location=2) in float size;
layout(location=3) in vec4 pose;
uniform vec3 target, right, up, toward;
uniform float distanceToTarget, focalLength, seconds, reveal;
uniform highp int pass;
uniform vec2 origin, resolution;
out vec3 tint, world, local;
flat out float material;
void main() {
    world = position;
    local = position;
    tint = color;
    if (pass == 1) {
        float wind = sin(position.z*.36 + seconds*1.63) + .42*sin(seconds*2.1+position.x);
        world.x += wind*.045*size;
    }
    if (pass >= 3 && pass <= 5) {
        world.xz = pose.xy + mat2(pose.w,-pose.z,pose.z,pose.w)*position.xz;
        if (size == -8.) tint *= mix(vec3(.18,.36,.51), vec3(1.12,1.,.87),fract(float(gl_InstanceID)*.618));
    }
    if (pass == 6) {
        world.y *= .01 + reveal;
        tint *= reveal;
    }
    if (pass == 7) {
        float f = fract(position.y + seconds*.18);
        world.y = f*6.;
        tint *= 4.*f*(1.-f);
    }
    vec3 relative = world - target;
    float depth = distanceToTarget - dot(relative,toward);
    vec2 screen = vec2(dot(relative,right),dot(relative,up));
    gl_Position = vec4(origin*depth + 2.*focalLength*screen/resolution, depth-2., depth);
    gl_PointSize = max(1.,size*focalLength/max(depth,1.));
    material = size;
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 tint, world, local;
flat in float material;
uniform sampler2D plan, canopy, horizon;
uniform float seconds;
uniform highp int pass;
uniform vec3 toward;
out vec4 pixel;
void main() {
    vec3 base = tint;
    if (pass == 9) {
        vec4 city = texture(horizon,vec2(.5+world.x/410.,.5-world.y/96.),1.25);
        float fade = city.a*smoothstep(.34,.75,toward.z)*(1.-smoothstep(.28,.52,toward.y));
        pixel = vec4(city.rgb*fade,fade);
    } else if (pass == 8) {
        base = texture(plan,world.xz/120.+.5).rgb;
        if (world.x >= 0. && world.x <= 15. && world.z > -5.43 && world.z < 1.72) {
            float sweep = abs(world.x - (7.5+8.5*sin(seconds*.68)));
            base += vec3(.025,.46,.34)*exp(-sweep*3.);
            base += vec3(.0,.14,.11)*exp(-sweep*.55);
        }
        pixel = vec4(base,1.);
    } else if (pass == 0 || pass == 3) {
        if (material == -2.) {
            // A warm ceiling wash with dark glazing at the bottom of each bay.
            float h = fract((world.y-.42)/1.95);
            float bay = world.x*.77 + world.z*.95;
            float shade = .77 + .18*sin(floor(world.y/1.95)*4. + floor(bay)*.4 + seconds*.31);
            vec3 room = tint * (.63+h*1.2) * shade;
            float reflection = pow(.5+.5*sin(bay*2.+toward.x*5.+world.y*.24), 4.);
            base = room + vec3(.07,.14,.18)*reflection;
        } else if (material == -3.) {
            float edge = smoothstep(0.,.13,fract(world.y/1.95));
            base *= (.74 + .26*edge) * (.86+.14*sin(world.x*.6+world.z*.5));
            base += vec3(.10,.062,.019)*exp(-.55*world.y);
        } else if (material == -4.) {
            float shine = pow(.5+.5*cos(world.x*.82+world.z*.9+toward.x*6.),5.);
            base += vec3(.09,.2,.24)*shine;
        } else if (material == -5.) {
            base *= .8+.2*cos(world.x*.52+world.z+seconds*1.4);
        }
        if (pass == 0) {
            float haze = smoothstep(35.,125.,-dot(world,toward));
            base = mix(base,vec3(.12,.27,.33),.45*haze);
        }
        pixel = vec4(base,1.);
    } else if (pass == 1) {
        vec2 p = gl_PointCoord;
        if (fract(local.x*13.)>.5) p.x = 1.-p.x;
        vec4 branch = texture(canopy,p);
        if (branch.a < .42) discard;
        pixel = vec4(tint*branch.rgb,1.);
    } else if (pass == 5) {
        float d = (local.z-1.13)/5.2;
        float side = (abs(local.x)-.29)/(.18+1.06*d);
        float beam = exp(-side*side)*pow(max(0.,1.-d),2.);
        pixel = vec4(tint*beam,0.);
    } else if (pass == 6) {
        float moving = .55+.45*pow(.5+.5*cos(world.y*1.5-seconds*2.),5.);
        pixel = vec4(tint*moving,0.);
    } else {
        vec2 p = 2.*gl_PointCoord-1.;
        float r = dot(p,p);
        if (r > 1.) discard;
        float glow = .34*exp(-6.*r)+1.12*exp(-86.*r);
        if (pass == 2) glow *= .94+.065*sin(world.x*.8+seconds*1.3);
        pixel = vec4(tint*glow,0.);
    }
}`;

// Build one irregular crown, including gaps between branches, rim light and
// leaf clusters. Its mip levels replace thousands of tiny leaf polygons.
function canopyTexture(random) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 192;
    const ctx = canvas.getContext('2d');
    const branches = [];
    for (let i=0; i<95; i++) {
        const a = random()*Math.PI*2, r = Math.sqrt(random())*71;
        branches.push([Math.sin(a)*r,Math.cos(a)*r]);
    }
    branches.sort((a,b)=>b[1]-a[1]);
    for (const [x,y] of branches) {
        const light = .56-.004*y-.002*x + random()*.2;
        for (let j=0; j<95; j++) {
            const a = random()*Math.PI*2, radius = 20*Math.sqrt(random());
            const dx = Math.sin(a)*radius, dy = Math.cos(a)*radius;
            const value = Math.max(.09,light-.014*(dx+dy))*(.48+random()*.72);
            ctx.fillStyle = 'rgb(' + 122*value + ',' + 193*value + ',' + 110*value + ')';
            ctx.beginPath();
            ctx.ellipse(96+x+dx,96+y+dy,1+random()*3,1+random()*2,a,0,Math.PI*2);
            ctx.fill();
        }
    }
    return canvas;
}

// Tileable grass, asphalt grain and larger patches of uneven turf.
function surfaceGrain(ctx,random) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 512;
    const c = tile.getContext('2d');
    const data = c.createImageData(512,512);
    for (let i=0;i<data.data.length;i+=4) {
        const gray = random()*255;
        data.data.set([gray,gray,gray,255],i);
    }
    c.putImageData(data,0,0);
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    for (const [size,opacity] of [[30,.37],[240,.18],[960,.17]]) {
        ctx.globalAlpha=opacity;
        for (let x=-60;x<60;x+=size) for (let z=-60;z<60;z+=size) {
            ctx.drawImage(tile,x,z,size,size);
        }
    }
    ctx.restore();
}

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
    ctx.fillStyle = '#172331';
    ctx.fillRect(-60,-60,120,120);
    ctx.strokeStyle = '#9dabb4';
    ctx.lineWidth = .085;
    ctx.setLineDash([1.15,1.45]);
    for (const x of avenues) line(x,-38,x,52);
    for (const z of streets) line(-53,z,53,z);
    ctx.setLineDash([]);
    // Sidewalks and corner radii leave clear intersections between the blocks.
    for (const [x,z,w,d] of [...blocks.slice(0,3), [-49,24,98,24], [-56,-59,112,17]]) {
        rounded(x-1.4,z-1.4,w+2.8,d+2.8,3.6,'#9da8a8');
        rounded(x-1.12,z-1.12,w+2.24,d+2.24,3.4,'#4a5558');
        rounded(x,z,w,d,2.4,'#19382c');
    }
    for (const [x,z,w,d] of blocks) {
        ctx.save();
        rounded(x,z,w,d,2.4,'#12504b');
        ctx.clip();
        const cols = d === 24 ? 8 : 2, rows = d === 24 ? 1 : 7;
        for (let i = 0; i < cols; i++) {
            for (let j = 0; j < rows; j++) {
                const left = x + w*i/cols, top = z + d*j/rows;
                ctx.fillStyle = random() > .45 ? '#194831' : '#205037';
                ctx.fillRect(left,top,w/cols,d/rows);
                if (x === -15 && i === 1 && j === 4) {
                    ctx.fillStyle = '#198260';
                    ctx.fillRect(left,top,w/cols,d/rows);
                }
            }
        }
        ctx.fillStyle = '#9bc44612';
        for (let stripe=0;stripe<d;stripe+=1.8) ctx.fillRect(x,z+stripe,w,.9);
        ctx.restore();
        ctx.lineWidth = .14;
        ctx.strokeStyle = '#67ffde';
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
    surfaceGrain(ctx,random);
    for (const x of [-42,-14,14,42]) {
        pool(x+1,-49,13,'#000b1cff');
        rounded(x-8,-56,16,12,1,'#15202a');
        for (const offset of [-6,0,6]) {
            pool(x+offset,-44,5,'#ffae63bb');
            ctx.fillStyle='#918779';
            ctx.fillRect(x+offset-.5,-45,1,3.5);
        }
    }
    for (let x=-57; x<=57; x+=3.8) {
        for (const z of [-58,-42,16.9,48.9]) {
            if (avenues.every(a => Math.abs(x-a)>3.2)) pool(x+.5,z+.45,3,'#031114fa');
        }
    }
    for (const x of avenues) {
        for (let z = -32; z <= 47; z += 3.5) {
            if (Math.abs(z-20)<5 || (z>20 && Math.abs(x)===19)) continue;
            pool(x-2.5,z+.35,3.4,'#031512ef');
            pool(x+3.2,z+.35,3.4,'#031512ef');
        }
        for (let z = -33; z < (Math.abs(x)===19 ? 20 : 50); z += 11) pool(x+1.9,z,5,'#ffb761b0');
    }
    for (let x = -47; x < 50; x += 9) {
        for (const z of streets) pool(x,z-1.9,5.3,'#ffb660bd');
    }
    ctx.strokeStyle = '#48ffe0';
    ctx.lineWidth = .3;
    ctx.strokeRect(-60,-60,120,120);
    return sheet;
}

// A distant, misty skyline behind the street. Project it in world space to
// keep parallax consistent as the camera moves past the foreground towers.
function skyline(random) {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    const mist = ctx.createLinearGradient(0,0,0,345);
    mist.addColorStop(0,'#2d709500');
    mist.addColorStop(.42,'#1972a12b');
    mist.addColorStop(.68,'#76adc680');
    mist.addColorStop(.92,'#18405c');
    ctx.fillStyle=mist;
    ctx.fillRect(0,0,2048,480);
    for (const [layer,color] of ['#24526c','#12364a','#0b2639'].entries()) {
        const base=272+layer*21;
        for (let x=0; x<2048;) {
            const w=9+Math.floor(random()*27);
            const h=23+Math.round(32*random()+random()**4*90);
            const y=base-h;
            ctx.fillStyle=color;
            ctx.fillRect(x,y,w,h);
            ctx.fillRect(x+w*.25,y-4,w*.5,4);
            ctx.fillStyle='#8dd0ed14';
            ctx.fillRect(x,y,w*.28,h);
            for (let j=y+3;j<base;j+=5) {
                for (let i=x+3;i<x+w-3;i+=4) {
                    if (random()>.32) continue;
                    ctx.fillStyle=random()>.5 ? '#ffe19f73' : '#bceaff55';
                    ctx.fillRect(i,j,2,1.5);
                }
            }
            x+=w+random()*10;
        }
        ctx.fillStyle=color;
        ctx.fillRect(0,base,2048,480-base);
    }
    return canvas;
}

function buildModel() {
    let seed = 3700;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    let solids = [];
    const leaves = [], lights = [], blueprint = [], particles = [];
    function face(a,b,c,d,color,material=0) {
        for (const v of [a,b,c,a,c,d]) solids.push(...v,...color,material);
    }
    const shade = (rgb, value) => rgb.map(c => c * value);
    function box(x,y,z,w,h,d,color,material=0) {
        const l=x-w/2, r=x+w/2, n=z-d/2, f=z+d/2, t=y+h;
        // The layers below the street only need their exposed sides.
        if (y>=0) face([l,t,n],[r,t,n],[r,t,f],[l,t,f],color,material);
        face([l,y,f],[l,t,f],[r,t,f],[r,y,f],shade(color,.68),material);
        face([r,y,f],[r,t,f],[r,t,n],[r,y,n],shade(color,.46),material);
        face([r,y,n],[r,t,n],[l,t,n],[l,y,n],shade(color,.38),material);
        face([l,y,n],[l,t,n],[l,t,f],[l,y,f],shade(color,.62),material);
    }
    const plan = streetPlan(random);
    const teal = [.2,1,.89], concrete = [.8,.84,.87], glass = [.051,.12,.16];
    face([-60,0,-60],[60,0,-60],[60,0,60],[-60,0,60],teal,-1);
    const ground = solids;
    solids = [];
    box(0,-6,0,120,5.98,120,[.055,.14,.19]);
    box(0,-6.1,0,120.05,.16,120.05,teal);
    for (let i=1; i<6; i++) box(0,-i,0,120.02,.03,120.02,[.08,.4,.48]);

    function building(x,z,levels,w,d) {
        const height = levels * 1.95;
        box(x,0,z,w,height,d,glass,-4);
        for (let floor = 0; floor < levels; floor++) {
            const y = floor * 1.95;
            box(x,y,z,w+1.05,.25,d+1.05,concrete,-3);
            // Recessed glass balconies and windows on all four elevations.
            for (let side of [-1,1]) {
                for (let k = 0; k < 5; k++) {
                    const lit = random() < .43;
                    const tint = lit ? [1.76,1.03+random()*.43,.48+random()*.25] : [.085,.23,.35];
                    const cx = x+w*(k-2)/5, cz = z+d*(k-2)/5;
                    const front = z + side * (d/2 + .03), end = x + side * (w/2 + .03);
                    const l = cx-w*.075, r = cx+w*.075, a = cz-d*.075, b = cz+d*.075;
                    const base = y+.42, top = y+1.57;
                    face([l,base,front],[r,base,front],[r,top,front],[l,top,front],shade(tint,.8),-2);
                    face([end,base,a],[end,base,b],[end,top,b],[end,top,a],shade(tint,.56),-2);
                    if (lit && side === 1) lights.push(cx,y+1,z+d/2+.15,.56,.29,.08,4.3);
                    if (levels>2) {
                        const mullion = front+side*.03;
                        face([cx,base,mullion],[cx+.07,base,mullion],[cx+.07,top,mullion],[cx,top,mullion],glass);
                    }
                }
                box(x,y+.76,z+side*(d/2+.4),w+.8,.06,.08,concrete,-3);
                box(x,y+.27,z+side*(d/2+.4),w+.8,.34,.05,glass,-4);
                for (let k=-2;k<3;k++) {
                    box(x+w*(k+.45)/5,y+.27,z+side*(d/2+.4),.055,.48,.05,concrete);
                }
                box(x+side*(w/2+.4),y+.65,z,.08,.075,d+.8,concrete);
            }
        }
        for (const dir of [-1,1]) {
            box(x+dir*(w/2-.2),0,z,.32,height,d+.97,concrete);
            box(x+dir*(w/2-.27),0,z+d/2+.52,.075,height,.08,teal);
        }
        if (levels>2) {
            box(x-w*.245,0,z+d*.5,1.24,height+.18,1.32,[.53,.405,.31],-3);
            box(x+w*.28,0,z+d*.5,.65,height+.18,1.24,concrete,-3);
            box(x,2.13,z+d*.5+.2,4.6,.27,2.8,concrete);
            box(x,0,z+d*.5+.04,2.9,2,.26,[.96,.72,.39],-2);
            for (const side of [-1,1]) {
                box(x+side*1.87,0,z+d*.5+1.33,.19,2.13,.19,concrete);
                box(x+side*w*.5,height,z,.17,.65,d,concrete);
                box(x,height,z+side*d*.5,w,.65,.17,concrete);
            }
            for (let k=-2;k<=2;k++) box(x+k*.95,height+.33,z+d*.36,.83,.12,1.5,glass,-4);
        }
        box(x,height,z,w+1,.33,d+1,concrete,-3);
        box(x,height+.33,z,w*.52,.9,d*.47,glass);
        box(x,height+1.23,z,w*.55,.1,d*.51,concrete);
        for (const dir of [-1,1]) box(x+dir*w*.35,height+.33,z-.8,1,.48,2,concrete);
    }
    [-42,-14,14,42].forEach((x,i) => building(x,-50,[7,10,6,8][i],i%2 ? 12.6 : 14.2,10));
    for (const x of [-43,43]) building(x,36,2,8,12);
    for (const x of [-44,-23,-2,19,40]) building(x,57,1,9,4.2);

    function tree(x,z,scale) {
        const y = 2.35 * scale;
        box(x,0,z,.19,y,.19,[.26,.2,.16]);
        const warm = random(), dark = .66+.38*random();
        const color = shade([.46+warm*.54,.81+warm*.26,.74-warm*.23],dark);
        leaves.push(x,y,z,...color,scale*3.25);
        for (let i=0; i<3; i++) {
            const dx = scale*(random()-.5)*1.45;
            leaves.push(x+dx,y+scale*(random()-.25),z+random()-.5,...shade(color,.86+random()*.36),scale*(1.58+random()*.63));
        }
    }
    for (const x of avenues) {
        for (let z=-32; z<=47; z+=3.5) {
            if (Math.abs(z-20)<5 || (z>20 && Math.abs(x)===19)) continue;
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
        box(x,3.4,z,.41,.17,.26,[1,.94,.67]);
        lights.push(x,3.6,z,1.36,.84,.34,5.5);
    }
    for (const x of avenues) for (let z=-33; z<(Math.abs(x)===19 ? 20 : 50); z+=11) lamp(x+2.3,z);
    for (let x=-47; x<50; x+=9) for (let z of streets) lamp(x,z-2);

    // A highlighted parcel is a volume, so it remains aligned as the camera descends.
    const near = -34+50*5/7, far = -34+50*4/7;
    for (const x of [0,15]) for (const z of [near,far]) {
        box(x,.03,z,.06,2.25,.06,teal,-5);
        lights.push(x,2.32,z,.18,1,.87,3.4);
    }
    for (const x of [0,15]) box(x,2.25,(near+far)/2,.06,.06,near-far,teal,-5);
    for (const z of [near,far]) box(7.5,2.25,z,15,.06,.06,teal,-5);
    // The feasibility study builds up from the surveyed footprint.
    function segment(a,b,brightness=1) {
        const color = shade(teal, brightness);
        blueprint.push(...a,...color,0,...b,...color,0);
    }
    for (let level=0;level<5;level++) {
        const lo=level*2, hi=lo+2;
        const l=1.3 + (level===4 ? 2 : 0), r=level>2 ? 10 : 13.7;
        const corners=[[l,far+1],[r,far+1],[r,near-1],[l,near-1]];
        corners.forEach(([x,z],index) => {
            const [u,v]=corners[(index+1)%4];
            segment([x,hi,z],[u,hi,v]);
            segment([x,hi-.2,z],[u,hi-.2,v],.46);
            segment([x,lo,z],[x,hi,z]);
            const n = Math.round(Math.hypot(u-x,v-z)/1.8);
            for (let i=1;i<n;i++) {
                const a=x+(u-x)*i/n, b=z+(v-z)*i/n;
                segment([a,lo,b],[a,hi-.2,b],.35);
            }
        });
    }
    for (let i=0;i<64;i++) {
        particles.push(15*random(),random(),far+(near-far)*random(),...teal,.18+random()*.3);
    }

    // Reuse the box and face emitters for one vehicle, oriented along +Z.
    const city = solids;
    solids = [];
    const paint = [.83,.93,.98], rubber = [.03,.05,.07], headlights = [];
    box(0,.16,0,1.08,.32,2.37,paint,-8);
    box(0,.48,.79,1.04,.07,.65,paint,-8);
    box(0,.85,-.12,.91,.07,1.15,paint,-8);
    for (const side of [-1,1]) {
        const a=side*.56-.12, b=side*.94-.12;
        face([-.455,.85,a],[.455,.85,a],[.52,.48,b],[-.52,.48,b],glass,-4);
        const x = side*.52;
        face([x,.48,-1.06],[x,.48,.82],[x*.875,.85,.44],[x*.875,.85,-.68],glass,-4);
        box(x*.94,.48,-.21,.055,.38,.076,rubber);
        for (const dir of [-1,1]) {
            box(x,.045,dir*.77,.13,.32,.41,rubber);
            box(x*1.13,.11,dir*.77,.02,.17,.22,concrete);
            const light = dir>0 ? [.82,.94,1] : [1,.05,.01];
            box(side*.35,.34,dir*1.19,.25,.095,.02,light);
            headlights.push(side*.35,.4,dir*1.22,...light,1.58);
        }
    }
    const cars = solids;
    solids = [];
    face([-1.5,.04,1.13],[1.5,.04,1.13],[1.5,.04,6.33],[-1.5,.04,6.33],[.52,.68,.72]);
    const beams = solids;
    solids = [];
    face([-205,-48,-125],[205,-48,-125],[205,48,-125],[-205,48,-125],teal);
    const horizon = solids;
    return {plan, foliage:canopyTexture(random), skyline:skyline(random),
        batches:[city,leaves,lights,cars,headlights,beams,blueprint,particles,ground,horizon]};
}

// Connected straights and quarter circles keep speed and heading continuous.
// The two inside bends at the roundabout run clear of the planted island.
function route(left,right,top,bottom,radii,count,speed,offset) {
    const [a,b,c,d]=radii;
    const parts = [];
    let length = 0;
    function add(distance, sample) {
        parts.push({start:length,sample});
        length += distance;
    }
    function corner(x,z,r,angle) {
        add(r*Math.PI/2,s => {
            const t = angle+s/r, u=Math.cos(t), v=Math.sin(t);
            return [x+r*u,z+r*v,-v,u];
        });
    }
    add(right-left-a-b,s => [left+a+s,top,1,0]);
    corner(right-b,top+b,b,-Math.PI/2);
    add(bottom-top-b-c,s => [right,top+b+s,0,1]);
    corner(right-c,bottom-c,c,0);
    add(right-left-c-d,s => [right-c-s,bottom,-1,0]);
    corner(left+d,bottom-d,d,Math.PI/2);
    add(bottom-top-d-a,s => [left,bottom-d-s,0,-1]);
    corner(left+a,top+a,a,Math.PI);
    return Array.from({length:count},(_,i) => time => {
        const s = ((offset+i/count)*length+speed*time%length+length)%length;
        let part = parts[parts.length - 1];
        for (let j = parts.length - 2; s < part.start && j >= 0; j--) part = parts[j];
        const pose = part.sample(s-part.start);
        if (speed<0) { pose[2]*=-1; pose[3]*=-1; }
        return pose;
    });
}
const traffic = [
    ...route(-51.9,-20.1,-36.9,18.9,[3.6,3.6,7.9,3.6],3,5.1,.03),
    ...route(-17.9,17.9,-36.9,18.9,[3.6,3.6,3.6,7.9],4,6.1,.12),
    ...route(20.1,51.9,-36.9,18.9,[3.6,3.6,3.6,3.6],3,5.7,.18),
    ...route(-54.1,54.1,-39.1,53.1,[3.5,3.5,3.5,3.5],6,-6.6,.08)
];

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

export function createDistrict(canvas) {
    const gl = canvas.getContext('webgl2', {alpha:true, antialias:false, powerPreference:'low-power'});
    if (!gl) return null;
    const program = shaderProgram(gl,vertex,fragment);
    const uniform = {};
    for (const name of ['target','right','up','toward','distanceToTarget','focalLength','resolution','origin','pass','seconds','reveal']) {
        uniform[name] = gl.getUniformLocation(program,name);
    }
    const {plan,foliage,skyline,batches} = buildModel();
    const poses = new Float32Array(traffic.length*4);
    const instances = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,instances);
    gl.bufferData(gl.ARRAY_BUFFER,poses.byteLength,gl.DYNAMIC_DRAW);
    const geometry = batches.map((vertices,pass) => {
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
        for (let i=0; i<3; i++) {
            gl.enableVertexAttribArray(i);
            gl.vertexAttribPointer(i, i===2 ? 1 : 3, gl.FLOAT, false, 28, i*12);
        }
        const instanced = pass>=3 && pass<=5;
        if (instanced) {
            gl.bindBuffer(gl.ARRAY_BUFFER,instances);
            gl.enableVertexAttribArray(3);
            gl.vertexAttribPointer(3,4,gl.FLOAT,false,16,0);
            gl.vertexAttribDivisor(3,1);
        }
        return {vao, instanced, count:vertices.length/7};
    });
    function texture(name,source,slot) {
        gl.activeTexture(gl.TEXTURE0+slot);
        gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.uniform1i(gl.getUniformLocation(program,name),slot);
    }
    texture('plan',plan,0);
    texture('canopy',foliage,1);
    texture('horizon',skyline,2);
    gl.enable(gl.DEPTH_TEST);
    gl.blendFunc(gl.ONE,gl.ONE);
    let start = 0, from = lots[0], current = lots[0], dest = lots[0];
    let lastDraw = 0, lateFrames = 0, lowDetail = false;
    function select(i,time) {
        from = current;
        dest = lots[i];
        start = time;
    }
    function render(pass,mode) {
        const {vao,count,instanced} = geometry[pass];
        gl.uniform1i(uniform.pass,pass);
        gl.bindVertexArray(vao);
        if (instanced) gl.drawArraysInstanced(mode,0,count,traffic.length);
        else gl.drawArrays(mode,0,count);
    }
    function draw({width,height,x,y,size,chapter,mobile,time=0,pointer={x:.5,y:.5},moving=false}) {
        // Favor sharp stills. On slow GPUs ease pixel cost after sustained
        // missed frames instead of continually resizing the backing store.
        const elapsed = time - lastDraw;
        lastDraw = time;
        if (!moving && elapsed>0) {
            if (elapsed>.072) lateFrames = Math.min(10,lateFrames+1);
            if (elapsed<.055) lateFrames = Math.max(0,lateFrames-.25);
            if (lateFrames>=6) lowDetail = true;
            if (lateFrames===0) lowDetail = false;
        }
        const detail = lowDetail ? 590000 : 1040000;
        const limit = moving ? 245000 : mobile ? 480000 : detail;
        const ratio = Math.min(Math.max(1.25,devicePixelRatio),1.75,Math.sqrt(limit/(width*height)));
        const w = Math.round(width*ratio), h = Math.round(height*ratio);
        if (w !== canvas.width || h !== canvas.height) {
            canvas.width = w;
            canvas.height = h;
            gl.viewport(0,0,w,h);
        }
        const t = Math.min(1,(time-start)/.76);
        current = blend(from,dest,t*t*(3-2*t));
        const stops = [overview,blocksView,current,avenueView,streetView];
        const i = Math.min(3,Math.floor(chapter));
        const [tx,ty,tz,az,el,distance] = blend(stops[i],stops[i+1],chapter-i);
        const yaw = az + .037*Math.sin(time*.32) + .115*(pointer.x-.5);
        const pitch = el + .012*Math.sin(time*.43) - .055*(pointer.y-.5);
        const s = Math.sin(yaw), c = Math.cos(yaw), a = Math.sin(pitch), b = Math.cos(pitch);
        const phase = Math.max(0,Math.min(1,(.86-Math.abs(2-chapter))/.68));
        const reveal = phase*phase*(3-2*phase);
        gl.uniform1f(uniform.reveal,reveal);
        gl.uniform1f(uniform.seconds,time);
        gl.uniform3f(uniform.target,tx,ty,tz);
        gl.uniform3f(uniform.right,c,0,-s);
        gl.uniform3f(uniform.up,-s*a,b,-c*a);
        gl.uniform3f(uniform.toward,s*b,a,c*b);
        gl.uniform1f(uniform.distanceToTarget,distance*(1+.009*Math.sin(time*.41)));
        gl.uniform1f(uniform.focalLength,1.45*size*ratio);
        gl.uniform2f(uniform.origin,2*x/width-1,1-2*y/height);
        gl.uniform2f(uniform.resolution,w,h);
        traffic.forEach((sample,index) => poses.set(sample(time),index*4));
        gl.bindBuffer(gl.ARRAY_BUFFER,instances);
        gl.bufferSubData(gl.ARRAY_BUFFER,0,poses);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        render(8,gl.TRIANGLES); // surveyed ground
        render(0,gl.TRIANGLES); // architecture
        render(1,gl.POINTS);    // foliage
        render(3,gl.TRIANGLES); // vehicles
        if (pitch<.55) render(9,gl.TRIANGLES);
        gl.enable(gl.BLEND);
        gl.depthMask(false);
        render(2,gl.POINTS);
        render(4,gl.POINTS);
        render(5,gl.TRIANGLES);
        if (reveal>0) render(6,gl.LINES);
        render(7,gl.POINTS);
        gl.disable(gl.BLEND);
        gl.depthMask(true);
    }
    return {select,draw};
}
