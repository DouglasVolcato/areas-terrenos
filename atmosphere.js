// A surveyed surface in perspective. The points, contour lines and airborne
// particles all use the same clock and respond to the same pointer position.
const reliefVertex = `#version 300 es
uniform vec2 resolution, pointer, grid;
uniform float seconds, scroll, ratio;
uniform int layer;
out vec3 color;
float rand(float i) {
    vec3 p = fract(vec3(i) * vec3(.1031, .11369, .13787));
    p += dot(p, p.yzx + 19.19);
    return fract((p.x + p.y) * p.z);
}
void main() {
    float id = float(gl_VertexID);
    float t = seconds;
    float aspect = resolution.x/resolution.y;
    vec2 pos;
    gl_PointSize = 1.;
    if (layer == 0) {
        float z = pow(rand(id+148.5), 4.);
        float speed = .003 + .023*z;
        pos = vec2(rand(id+777.5), rand(id+46.2));
        pos += vec2(.017*sin(t*.26+id)+speed*t*.26, -speed*t);
        pos += (pointer-.5)*(.012+.048*z);
        pos.y -= scroll*(.02+.035*z);
        pos = fract(pos*1.08)*1.08-.04;
        float distanceToPointer = length((pos-pointer)*vec2(aspect,1.));
        float near = exp(-15.*distanceToPointer);
        pos += (pos-pointer)*near*1.9;
        float focus = .22 + .78*smoothstep(.28,.88,pos.x);
        float twinkle = .68+.32*sin(t*(.55+z)+id*3.);
        float big = step(.974, z);
        gl_PointSize = ratio*(2.1+z*6.+big*9.);
        color = mix(vec3(.14,.71,.95),vec3(.24,1.,.8),rand(id+.1));
        color *= (.38+z*.72+near*.9)*twinkle*focus*(1.-big*.48);
    } else {
        // Far rows are packed more tightly than those near the viewer.
        float cols = grid.x;
        float i = layer == 1 ? id : floor(id*.5);
        float col = mod(i,cols);
        float row = floor(i/cols);
        if (layer == 2) col += mod(id,2.);
        if (layer == 3) row += mod(id,2.);
        float z = row/grid.y;
        float u = .5 + (col/cols-.5)*(1.07+z*.52);
        float x = u*clamp(aspect,.85,1.95);
        float wave = .065*sin(x*6.4+z*4.+t*.23)
                   + .032*cos(x*12.5-z*3.-t*.29)
                   + .012*sin(x*25.+z*7.+t*.35);
        float ridge = .063*cos(6.8*u+1.7*z+.8) + wave;
        float y = .791 + .31*z*z + z*.085 - ridge;
        y += .034*sin(z*8.+u*3.-t*.25) + (pointer.y-.5)*z*.041;
        y += .038*(1.-smoothstep(0.,.50,u));
        pos = vec2(u+(pointer.x-.5)*z*.026,y);
        float local = length((pos-pointer)*vec2(aspect,1.));
        pos.y -= .027*exp(-7.*local);
        float crest = pow(.5+.5*cos(z*12.+u*5.-t*.83),10.);
        float fade = smoothstep(0.,.19,z+.012)*(1.-smoothstep(.84,1.09,y));
        float glow = .45 + .46*smoothstep(.18,.81,u) + .6*crest + exp(-7.*local);
        color = mix(vec3(.035,.42,.82),vec3(.055,.98,.86),.5+.5*sin(6.*u+z*5.));
        color *= glow*fade;
        if (layer==1) {
            gl_PointSize = ratio*(2.3+2.1*z+1.5*crest);
            color *= .39+rand(id)*.35;
        } else {
            color *= layer==2 ? .15 : .041;
        }
    }
    gl_Position = vec4(pos.x*2.-1., 1.-pos.y*2.,0.,1.);
}`;

const reliefFragment = `#version 300 es
precision mediump float;
in vec3 color;
uniform highp int layer;
out vec4 pixel;
void main() {
    vec3 c = color;
    if (layer <= 1) {
        vec2 p = gl_PointCoord*2.-1.;
        float r = dot(p,p);
        c *= .83*exp(-13.*r) + .17*max(0.,1.-r);
    }
    pixel = vec4(c,max(c.r,max(c.g,c.b)));
}`;

export function shaderProgram(gl, vertex, fragment) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const message = gl.getAttachedShaders(program).map(s => gl.getShaderInfoLog(s)).join(' ');
        throw Error(message || gl.getProgramInfoLog(program));
    }
    gl.useProgram(program);
    return program;
}

export function atmosphere(canvas) {
    const gl = canvas.getContext('webgl2', {antialias: false, powerPreference:'low-power'});
    if (!gl) return null;
    const program = shaderProgram(gl, reliefVertex, reliefFragment);
    const u = name => gl.getUniformLocation(program, name);
    const pointer = u('pointer'), seconds = u('seconds'), scroll = u('scroll'), layer = u('layer');
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    let cols, rows, motes;
    function resize(width, height) {
        const ratio = Math.min(devicePixelRatio, 1.5, Math.sqrt(1800000 / (width * height)));
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        gl.viewport(0,0,canvas.width,canvas.height);
        cols = Math.min(300, Math.ceil(width/5));
        rows = width > 900 ? 49 : 33;
        motes = Math.min(2100, Math.round(width*height/820));
        gl.uniform2f(u('resolution'),width,height);
        gl.uniform2f(u('grid'),cols,rows);
        gl.uniform1f(u('ratio'),Math.max(1,ratio));
    }
    function draw(time, x, y, progress) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(seconds, time);
        gl.uniform2f(pointer, x, y);
        gl.uniform1f(scroll, progress);
        for (let i=0; i<4; i++) {
            gl.uniform1i(layer,i);
            gl.drawArrays(i<2 ? gl.POINTS : gl.LINES,0,i===0 ? motes : cols*rows*(i===1 ? 1 : 2));
        }
    }
    return {resize, draw};
}
