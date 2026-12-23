import {shaderProgram} from './atmosphere.js';

// Surveyed sections of the cutaway, measured in the opening texture.
// Each section records x, the foot of the rear facade, its visible height
// and the front curb. Adjacent sections share the same vertices at every seam.
const sections = [
    [0,327,32,335], [100,320,50,402], [170,339,66,450], [245,301,57,501],
    [300,210,44,540], [412,208,48,614], [472,188,44,655], [550,134,38,707],
    [600,147,42,742], [700,111,43,809], [777,120,54,863],
    [795,130,80,876], [875,166,103,928], [942,142,103,866],
    [951,171,110,858], [1013,202,132,799], [1084,179,120,734],
    [1096,224,130,722], [1180,263,145,644], [1256,229,134,573],
    [1275,284,151,555], [1392,337,166,446], [1458,306,159,385],
    [1492,296,51,353], [1536,306,45,313]
];
function geometry() {
    const vertices = [];
    let prev;
    for (const [x,foot,height,curb] of sections) {
        const column = [
            [x,0,height], [x,foot-height,height], [x,foot,0],
            [x,curb,0], [x,curb+82,-82], [x,1024,-82]
        ];
        if (prev) {
            for (let i=1;i<column.length;i++) {
                vertices.push(...prev[i-1],...column[i-1],...column[i],
                    ...prev[i-1],...column[i],...prev[i]);
            }
        }
        prev = column;
    }
    return new Float32Array(vertices);
}

// Orthographic camera around the middle of the lot. Reconstruct depth from
// the reference elevation before applying yaw, then project at the new pitch.
const vertex = `#version 300 es
layout(location=0) in vec3 point;
uniform mat2 ground;
uniform float vertical;
out vec2 uv;
void main() {
    uv = point.xy / vec2(1536.,1024.);
    vec2 center = vec2(768.,430.08);
    vec2 p = ground * (point.xy - center + vec2(0.,point.z));
    p.y -= vertical*point.z;
    gl_Position = vec4((center+p-vec2(768.,512.))/vec2(816.,-560.),0.,1.);
}`;
const fragment = `#version 300 es
precision highp float;
uniform sampler2D artwork;
in vec2 uv;
out vec4 pixel;
void main() { pixel = texture(artwork,uv); }`;

function surface(canvas, image) {
    const gl = canvas.getContext('webgl2',{antialias:false,powerPreference:'low-power'});
    if (!gl) return null;
    const program = shaderProgram(gl,vertex,fragment);
    const ground = gl.getUniformLocation(program,'ground');
    const vertical = gl.getUniformLocation(program,'vertical');
    const vertices = geometry();
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    return (matrix, rise) => {
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniformMatrix2fv(ground,false,matrix);
        gl.uniform1f(vertical,rise);
        gl.drawArrays(gl.TRIANGLES,0,vertices.length/3);
    };
}

const mix = (a,b,k) => a + (b-a)*k;
const point = (a,b,k) => [mix(a[0],b[0],k),mix(a[1],b[1],k)];

function polygon(ctx, points, fill) {
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
}
function glow(ctx, x, y, radius, color) {
    const gradient = ctx.createRadialGradient(x,y,0,x,y,radius);
    gradient.addColorStop(0, '#fffff0');
    gradient.addColorStop(.17, 'rgba(' + color + ',.82)');
    gradient.addColorStop(1, 'rgba(' + color + ',0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x-radius,y-radius,2*radius,2*radius);
}

const roads = [
    [[1184,612],[568,369],13,.17,1],
    [[575,393],[1184,637],12,.77,1],
    [[840,412],[1082,285],7,.63,.86],
    [[350,241],[718,118],10,.29,.67],
    [[703,757],[395,570],8,.53,1.15]
];
function traffic(ctx,t) {
    for (const [start,end,duration,offset,scale] of roads) {
        const phase = (t/duration+offset)%1;
        const [x,y]=point(start,end,phase);
        const angle=Math.atan2(end[1]-start[1],end[0]-start[0]);
        ctx.save();
        ctx.globalAlpha=Math.min(1,phase*10,(1-phase)*10);
        ctx.translate(x,y);
        ctx.rotate(angle);
        ctx.scale(scale,scale);
        const light=ctx.createLinearGradient(15,0,72,0);
        light.addColorStop(0,'#e5faffad');
        light.addColorStop(1,'#defaff00');
        polygon(ctx,[[14,-7],[70,-16],[70,16],[14,7]],light);
        ctx.fillStyle='#000a';
        ctx.beginPath(); ctx.roundRect(-21,-8,42,19,7); ctx.fill();
        ctx.fillStyle='#17212d';
        ctx.beginPath(); ctx.roundRect(-20,-10,39,17,5); ctx.fill();
        ctx.fillStyle=offset<.5?'#d7e4ea':'#758a97';
        ctx.beginPath(); ctx.roundRect(-19,-11,38,15,5); ctx.fill();
        polygon(ctx,[[-15,2],[-12,-10],[8,-10],[14,2]],'#192d40');
        polygon(ctx,[[-8,0],[-8,-10],[5,-10],[6,0]],'#c5d1dc');
        for (const side of [-1,1]) {
            glow(ctx,18,side*5,9,'215,244,255');
            glow(ctx,-18,side*5,7,'255,47,18');
        }
        ctx.restore();
    }
}

// Survey pulses move along the actual cut edges and parcel boundaries.
const edges = [
    [[15,345],[875,928]], [[875,928],[1521,326]],
    [[481,561],[674,471]], [[1267,447],[1030,357]],
    [[766,747],[966,614]], [[575,253],[790,187]]
];
function lights(ctx,time,canDrawCars) {
    ctx.clearRect(0,0,1536,1024);
    if (canDrawCars) traffic(ctx,time);
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    for (const [i,[a,b]] of edges.entries()) {
        const t = (time*.22+i*.41)%1;
        const start=point(a,b,Math.max(t-.29,0)), end=point(a,b,t);
        ctx.globalAlpha=Math.min(1,t*9,(1-t)*9);
        const light=ctx.createLinearGradient(...start,...end);
        light.addColorStop(0,'#00edff00'); light.addColorStop(1,'#abffef');
        ctx.strokeStyle=light; ctx.lineWidth=3;
        ctx.beginPath(); ctx.moveTo(...start); ctx.lineTo(...end); ctx.stroke();
        glow(ctx,...end,19,'0,235,255');
    }
    ctx.restore();
}

export function createMiniature(model,update) {
    const rig = model.querySelector('.model-rig');
    const image = model.querySelector('.model');
    const canvas = model.querySelector('.model-surface');
    const landmarks = model.querySelector('.landmarks');
    const pin = model.querySelector('.marker svg');
    const trafficCanvas = model.querySelector('.traffic');
    const ctx = trafficCanvas.getContext('2d');
    const canDrawCars = ctx && typeof ctx.roundRect === 'function';
    let render;
    image.addEventListener('load',update);
    canvas.addEventListener('webglcontextlost',event => {
        event.preventDefault();
        render = null;
        rig.classList.remove('ready');
        update();
    });
    canvas.addEventListener('webglcontextrestored',() => {
        render = undefined;
        update();
    });
    function resize(width) {
        const scale = Math.min(1, width*Math.max(1.5,devicePixelRatio)/1536);
        canvas.width = Math.round(1632*scale);
        canvas.height = Math.round(1120*scale);
        if (!ctx) return;
        ctx.canvas.width = Math.round(1536*scale);
        ctx.canvas.height = Math.round(1024*scale);
        ctx.setTransform(scale,0,0,scale,0,0);
    }
    function reset() {
        rig.classList.remove('ready');
        rig.style.removeProperty('transform');
        landmarks.style.removeProperty('transform');
        pin.style.removeProperty('transform');
        ctx?.clearRect(0,0,1536,1024);
    }
    function draw(time,pointer,amount,light) {
        if (ctx) lights(ctx,light ? time * .55 : time,canDrawCars);
        if (light) return;
        if (render === undefined && image.naturalWidth && image.complete) {
            try {
                render = surface(canvas,image);
            } catch (error) {
                render = null;
                console.warn('Usando a vista de abertura sem WebGL.',error);
            }
        }
        const phase = time*Math.PI/4;
        const sway = Math.sin(phase)*amount;
        const horizontal = (pointer.x-.5)*2*amount;
        const vertical = (pointer.y-.5)*2*amount;
        const lift = .74*Math.sin(phase*2)*amount + .45*vertical;
        const offset = (render ? .62 : 1.55)*sway + .52*horizontal;
        rig.style.transform = 'translate3d('+offset+'%,'+lift+'%,0)';
        if (render) {
            const yaw = .061*sway + .044*horizontal;
            const initial = .56;
            const pitch = initial + .009*Math.sin(phase)*amount - .015*vertical;
            const a = Math.cos(yaw), b = -Math.sin(pitch)*Math.sin(yaw);
            const c = Math.sin(yaw)/Math.sin(initial), d = Math.sin(pitch)*a/Math.sin(initial);
            const matrix = [a,b,c,d];
            render(matrix,Math.cos(pitch)/Math.cos(initial));
            // All light trails, moving cars and survey pins share the ground plane.
            const projection = new DOMMatrix([...matrix,0,0]);
            landmarks.style.transform = projection;
            // The pin stands vertically above the ring, facing the viewer.
            pin.style.transform = projection.inverse();
            rig.classList.add('ready');
        } else {
            landmarks.style.removeProperty('transform');
            pin.style.removeProperty('transform');
        }
    }
    return {resize,draw,reset};
}
