// sendcast, "out of bounds". The camera falls off the flat cover and the squares turn out to be the roofs of a
// sandcastle whose floor plan is the S. Ray-traced boxes on the cover's own 30 x 30 grid; seen from straight above
// with every tower at height 0, the picture is the released cover.
import { glitch } from '../../data/tracks/sendcast.json';
import type { GlitchRecord } from '../../lib/tracks';
import type { GlitchContext } from '../types';
import { LAYERS, ORANGE } from './grid';
import { image, mix, ramp, rest, settled, run, shader, smooth, spring, traceSvg } from '../lib';

/** The record lives in the Track file, src/data/tracks/sendcast.json; this is that same record. */
export const record = glitch as GlitchRecord;
const COVER = '/covers/sendcast.jpg';

const FRAG = `
uniform vec2 res,ctr; uniform float dpr,cell,tilt,flag; uniform vec3 fw,rt,dn,SUN; uniform float hs[5];
uniform sampler2D coverT,mapT; out vec4 o;
const float D=52.,B=1.6;
float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
bool bx(vec3 ro,vec3 ird,vec3 a,vec3 b,out float t,out vec3 n){ vec3 p=(a-ro)*ird,q=(b-ro)*ird,mn=min(p,q),mx=max(p,q);
  t=max(max(mn.x,mn.y),mn.z); float f=min(min(mx.x,mx.y),mx.z); n=-sign(ird)*step(vec3(t),mn); return f>max(t,0.)&&t>0.; }
float H(ivec2 c,out int id){ if(any(lessThan(c,ivec2(0)))||any(greaterThan(c,ivec2(29)))){id=-1;return 0.;} vec4 m=texelFetch(mapT,c,0); id=int(m.r*255.+.5)-1; return id<0?0.:hs[id]*(.82+.36*m.g); }
// nearest tower, walking the grid cell by cell; ty: 1 tower, 3 flag
float towers(vec3 ro,vec3 rd,float tmax,out vec3 n,out int ty,out float top){
  vec3 ird=1./rd; float best=tmax; ty=0; n=vec3(0,0,1); top=0.; float t; vec3 m;
  vec3 a=(vec3(0,0,0)-ro)*ird,b=(vec3(30,30,16)-ro)*ird,lo=min(a,b),hi=max(a,b);
  float t0=max(max(max(lo.x,lo.y),lo.z),0.),t1=min(min(hi.x,hi.y),hi.z); 
  if(t1>t0){ vec3 p=ro+rd*(t0+1e-3); ivec2 c=ivec2(floor(p.xy)),st=ivec2(sign(rd.xy)); vec2 td=abs(ird.xy);
    vec2 tm=(vec2(c)+max(vec2(st),0.)-ro.xy)*ird.xy;
    for(int i=0;i<62;i++){ int id; float h=H(c,id);
      if(h>.001){ vec3 l=vec3(vec2(c)+.1,0.); float cr=min(.55,h*.16);
        if(bx(ro,ird,l,l+vec3(.8,.8,h-cr),t,m)&&t<best){best=t;n=m;ty=1;top=h;}
        for(int j=0;j<4;j++){ vec3 q=l+vec3(float(j&1)*.52,float(j>>1)*.52,0.); if(bx(ro,ird,q,q+vec3(.28,.28,h),t,m)&&t<best){best=t;n=m;ty=1;top=h;} } }
      if(best<min(tm.x,tm.y)) break;
      if(tm.x<tm.y){if(tm.x>t1)break;tm.x+=td.x;c.x+=st.x;}else{if(tm.y>t1)break;tm.y+=td.y;c.y+=st.y;} } }
  if(flag>.01){ int id; vec2 c=vec2(${ORANGE[0][0]},${ORANGE[0][1]}); float h=H(ivec2(c),id); vec3 q=vec3(c+.46,h);
    if(bx(ro,ird,q,q+vec3(.09,.09,3.4*flag),t,m)&&t<best){best=t;n=m;ty=2;}
    if(bx(ro,ird,q+vec3(.09,0,1.7*flag),q+vec3(.09+2.6*flag,.09,3.3*flag),t,m)&&t<best){best=t;n=m;ty=3;} }
  return best;
}
vec4 look(vec3 ro,vec3 rd,bool deep){
  vec3 ird=1./rd,n,m; int ty; float top,t=1e4,ts;
  bool slab=bx(ro,ird,vec3(0,0,-B),vec3(30,30,0),ts,m); if(slab)t=ts;
  float tt=towers(ro,rd,t,n,ty,top); if(ty==0&&!slab) return vec4(0);
  if(ty==0) n=m; t=tt; vec3 p=ro+rd*t, col;
  vec3 sand=vec3(.93,.79,.55); vec2 g=floor(vec2(abs(n.x)>.5?p.y:p.x,abs(n.z)>.5?p.y:p.z)*6.); float gr=rnd(g+floor(p.xy)*.7);
  if(ty==3) col=vec3(1.,.415,.17); else if(ty==2) col=vec3(.08,.09,.11);
  else if(n.z>.5){ col=texture(coverT,p.xy/30.).rgb; if(ty==0) col=mix(col,sand*1.06*(.95+.07*gr),tilt*.8*smoothstep(.55,.85,col.b)); }
  else { col=sand*(.88+.14*gr)*(.9+.1*step(.5,fract(p.z*.5)));
    if(ty==1){ int id; H(ivec2(floor(p.xy)),id); if(id==4) col=mix(col,vec3(1.,.47,.2),.85);
      float u=fract(abs(n.x)>.5?p.y:p.x); if(abs(u-.5)<.1&&top>2.4&&p.z>top-1.7&&p.z<top-1.) col*=.28; }
    else col*=.8; }
  if(tilt>.001){ float d=max(0.,dot(n,SUN)); if(d>0.&&deep){ vec3 a; int b; float c; if(towers(p+n*.01,SUN,60.,a,b,c)<60.) d=0.; }
    vec3 li=vec3(.30,.33,.52)+vec3(1.05,.84,.58)*d*1.3; if(ty==3) li=max(li,vec3(.95)); col*=mix(vec3(1),li,tilt); }
  return vec4(col,1.);
}
void main(){
  vec2 v=vec2(gl_FragCoord.x,res.y*dpr-gl_FragCoord.y)/dpr; float px=mix(1./dpr,2.,step(.02,tilt)); // hard pixels while it moves
  if(tilt>.02) v=(floor(v/px)+.5)*px;
  vec2 q=(v-ctr)/cell; vec3 O=vec3(15,15,0),ro=O-fw*D,rd=normalize(fw*D+rt*q.x+dn*q.y); rd+=vec3(equal(rd,vec3(0)))*1e-5;
  vec4 c=look(ro,rd,true);
  if(c.a<.5&&rd.z<-.001&&tilt>.02){ float t=(-B-ro.z)/rd.z; vec3 p=ro+rd*t; p.x+=.25*sin(p.y*2.+p.x); // mirrored in the night sea
    vec4 r=look(p,vec3(rd.xy,-rd.z),false); float line=mod(floor(v.y/px),3.)<2.?1.:.5; c=vec4(r.rgb*vec3(.45,.55,.85),1.)*r.a*.55*line*tilt; }
  o=c;
}`;

const map = new Uint8Array(30 * 30 * 4);
[...LAYERS, ORANGE].forEach((cells, id) =>
  cells.forEach(([x, y]) => { const i = (y * 30 + x) * 4; map[i] = id + 1; map[i + 1] = (x * 97 + y * 53) % 256; }));

let sh: ReturnType<typeof shader> | undefined;
const ready = image(COVER).then((c) => { sh = shader(FRAG); sh.tex('coverT', c); sh.tex('mapT', { w: 30, h: 30, data: map }); });

await settled(ready.then(() => sh!.draw({})));

export async function play(ctx: GlitchContext) {
  const { canvas, draw } = sh!;
  const HEIGHT = [7.5, 5.4, 3.6, 2, 8.6];
  const UP = [1, 1.5, 2, 2.5, 3];
  await run(ctx, canvas, 5, (t, b) => {
    const tilt = smooth(t, 0.35, 1.35) * (1 - smooth(t, 3.95, 4.8));
    rest(ctx.cover, 1 - Math.min(1, tilt * 5));
    const pitch = ((90 - 63 * tilt) * Math.PI) / 180;
    // round once: a fast swing, a slow look at the castle, a fast swing home
    const a = ramp(t, 0.35, 4.8);
    const yaw = Math.PI * 2 * (a - (0.62 / (2 * Math.PI)) * Math.sin(2 * Math.PI * (a - 0.5)) * -1 * -1);
    const h = [Math.sin(yaw), -Math.cos(yaw)];
    const c = Math.cos(pitch), s = Math.sin(pitch);
    const sink = 1 - smooth(t, 4.1, 4.7);
    const hs = HEIGHT.map((v, i) => v * spring((t - UP[i]) / 0.9) * sink);
    draw({
      res: [b.W, b.H], dpr: canvas.width / b.W, tilt,
      cell: (b.s / 30) * mix(1, 1.5, tilt),
      ctr: [b.x + b.s / 2, b.y + b.s * (0.5 + 0.16 * tilt)],
      fw: [h[0] * c, h[1] * c, -s], rt: [Math.cos(yaw), Math.sin(yaw), 0], dn: [-h[0] * s, -h[1] * s, -c],
      // the sun travels with the camera, low from the left, so the castle is never backlit and its shadows sweep the sand
      SUN: ((a: number[]) => a.map((n) => n / Math.hypot(...a)))([-0.8 * Math.cos(yaw) - 0.5 * h[0], -0.8 * Math.sin(yaw) - 0.5 * h[1], 0.55]),
      'hs[0]': hs[0], 'hs[1]': hs[1], 'hs[2]': hs[2], 'hs[3]': hs[3], 'hs[4]': hs[4],
      flag: spring((t - 3.15) / 0.8) * (1 - smooth(t, 3.95, 4.3)),
    });
  });
}

export function trace(ctx: GlitchContext) {
  // the orange square (column 17, row 21) keeps its flag
  traceSvg(ctx, 'sendcast', '<path d="M583 703V640" stroke="#14181d" stroke-width="7"/><path d="M586 640h46l-12 14 12 14h-46z" fill="#ff6a2b"/>');
}
