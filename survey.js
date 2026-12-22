// The flight and road paths are surveyed against the 1536 × 1024 opening
// artwork. Only the annotation layer moves. The street plan stays sharp.
const TAU = 2 * Math.PI;
const mix = (a,b,k) => a + (b-a)*k;
const point = (a,b,k) => [mix(a[0],b[0],k),mix(a[1],b[1],k)];

function polygon(ctx, points, fill, stroke, width = 1) {
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}
function glow(ctx, x, y, radius, color, strength = 1) {
    const gradient = ctx.createRadialGradient(x,y,0,x,y,radius);
    gradient.addColorStop(0, 'rgba(255,255,240,' + strength + ')');
    gradient.addColorStop(.17, 'rgba(' + color + ',' + strength*.82 + ')');
    gradient.addColorStop(1, 'rgba(' + color + ',0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x-radius,y-radius,2*radius,2*radius);
}

// A quadrotor projected from local body coordinates. The arms bank with the
// flight, the stabilised camera looks down independently of the fuselage.
function aircraft(ctx, x, y, t) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(.05*Math.sin(t*.75) - .045*Math.cos(t*.38));
    const yaw = -.38+.32*Math.sin(t*.45);
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const pitch = .32+.04*Math.cos(t*.8);
    function project(u, v, h) {
        const z = u*s+v*c;
        const scale = 420/(420-z);
        return [(u*c-v*s)*scale, (z*pitch-h)*scale];
    }
    function panel(coords, fill, stroke) {
        polygon(ctx,coords.map(p=>project(...p)),fill,stroke);
    }
    function ellipse(x,y,rx,ry,color,angle=0) {
        ctx.beginPath();
        ctx.ellipse(x,y,rx,ry,angle,0,TAU);
        ctx.fillStyle=color;
        ctx.fill();
    }
    function rotor(side, end) {
        const [u,v]=[side*63,end*44];
        const [a,b]=project(u,v,4);
        const [m,n]=project(u,v,16);
        const r = end === 1 ? 40 : 34;
        panel([[side*14,end*13,0],[u,v,0],[u,v,-6],[side*14,end*13,-8]],'#263944');
        panel([[side*12,end*6,4],[u-side*5,v,6],[u+side*5,v,4],[side*21,end*21,3]],'#c0ccd0','#e5f4f5');
        ctx.fillStyle='#17272e';
        ctx.fillRect(a-8,b-6,16,12);
        ellipse(a,b+6,8,3,'#273642');
        ellipse(a,b-6,8,3,'#b4c4cf');
        ellipse(a,b-8,6,3,'#121f2e');
        ellipse(m,n,r,r*.27,'#b9f4ff26');
        ctx.strokeStyle='#bbf8ff65';
        ctx.lineWidth=1.2;
        ctx.stroke();
        // Translucent arcs give the rotors motion blur at low refresh rates.
        for (let i=0; i<3; i++) {
            const angle=t*side*end*27 + i*TAU/3;
            ctx.beginPath();
            ctx.moveTo(m,n);
            ctx.ellipse(m,n,r,r*.27,0,angle,angle+.7);
            ctx.fillStyle='#dfedfd44';
            ctx.fill();
        }
        ellipse(m,n,5,2.6,'#152a36');
        glow(ctx,a,b+7,10,side===1 ? '32,255,201' : '255,48,28');
    }
    rotor(-1,-1);
    rotor(1,-1);
    for (const sign of [-1,1]) {
        panel([[sign*16,12,-6],[sign*22,16,-26],[sign*25,16,-26],[sign*21,12,-6]],'#b9d0d9');
        panel([[sign*19,-5,-25],[sign*26,28,-25],[sign*26,28,-28],[sign*19,-5,-28]],'#698496');
    }
    panel([[-22,25,7],[22,25,7],[17,25,-9],[-17,25,-9]],'#637986');
    for (const sign of [-1,1]) {
        panel([[sign*22,25,7],[sign*17,-27,11],[sign*13,-23,-7],[sign*17,25,-9]],'#405868');
    }
    const metal=ctx.createLinearGradient(-18,-8,18,2);
    metal.addColorStop(0,'#9baebd');
    metal.addColorStop(.46,'#ffffff');
    metal.addColorStop(1,'#acc2cf');
    panel([[-22,25,7],[-17,-27,11],[17,-27,11],[22,25,7]],metal,'#e6fbff');
    panel([[-12,-19,11],[12,-19,11],[11,11,9],[-11,11,9]],'#8297a5');
    panel([[-11,-19,12],[11,-19,12],[11,10,10],[-11,10,10]],'#e1eaf0');
    const [gx,gy]=project(0,26,-13);
    ellipse(gx,gy,12,11,'#8eabb6');
    ellipse(gx-1,gy+1,10,9,'#13212c');
    ellipse(gx-2,gy+1,6,5.5,'#087687');
    glow(ctx,gx-3,gy,5,'56,243,255');
    rotor(-1,1);
    rotor(1,1);
    ctx.restore();
}

function survey(ctx,t) {
    const phase = .5+.5*Math.sin(t*.39-.7);
    const x = mix(351,609,phase), y = 25+14*Math.sin(t*.85)+15*(1-phase);
    const a = [378,258], b = [610,181], c = [498,303], d = [725,224];
    const sensor = [x-8,y+24];
    const first = point(a,b,phase), last = point(c,d,phase);
    const gradient = ctx.createLinearGradient(x,y,x,first[1]);
    gradient.addColorStop(0,'#a4fff692');
    gradient.addColorStop(.26,'#20ffe648');
    gradient.addColorStop(1,'#00ffc829');
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    polygon(ctx,[sensor,first,last],gradient,'#8cfffba6',1.4);
    polygon(ctx,[first,last,point(c,d,0),a],'#12ffcb1c');
    ctx.beginPath();
    ctx.moveTo(...first); ctx.lineTo(...last);
    ctx.strokeStyle='#b0fff9'; ctx.lineWidth=3; ctx.shadowBlur=9; ctx.shadowColor='#21ffda'; ctx.stroke();
    ctx.restore();
    glow(ctx,...first,12,'0,255,232');
    glow(ctx,...last,12,'0,255,232');
    aircraft(ctx,x,y,t);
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
export function createSurvey(canvas) {
    const ctx = canvas.getContext('2d');
    function resize(width) {
        const pixels = Math.min(1536, Math.round(width * Math.max(1.5, devicePixelRatio)));
        canvas.width = pixels;
        canvas.height = pixels*.75;
        ctx.setTransform(pixels/1536,0,0,pixels/1536,0,pixels/12);
    }
    function draw(time) {
        ctx.clearRect(0,-128,1536,1152);
        traffic(ctx,time);
        survey(ctx,time);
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
    return {resize,draw};
}
