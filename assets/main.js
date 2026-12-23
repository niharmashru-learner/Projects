import * as THREE from 'three';
import { EffectComposer } from './vendor/EffectComposer.js';
import { RenderPass } from './vendor/RenderPass.js';
import { UnrealBloomPass } from './vendor/UnrealBloomPass.js';
import { OutputPass } from './vendor/OutputPass.js';

const $ = (s) => document.querySelector(s), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, seg = (x, a, b) => smooth((x - a) / (b - a));

/* ---------- Projects: edit this list to add or change a demo ---------- */
const PROJECTS = [
  { name: 'CORMATE', file: 'CORMATE.html', shot: 'CORMATE', tools: 'One app for modern trade', text: 'Sales, stock, orders and approvals in one place, plus a box that answers plain questions. A short demo on made-up data.' },
  { name: 'CadiPulse', file: 'CadiPulse_Dashboard.html', shot: 'CadiPulse_Dashboard', tools: 'Field force sales dashboard', text: 'Sales by product, stockist and zone, growth against last year, and stock, in one place for a field team.' },
  { name: 'EKA Dashboard', file: 'EKA_Dashboard.html', shot: 'EKA_Dashboard', tools: 'Flask and Google Sheets', text: 'See stock health by SKU, enter the physical count, and find where the two don’t match.' },
  { name: 'MT 360', file: 'mt360/index.html', shot: 'mt360', tools: 'Modern trade analytics', text: 'Chain, store and SKU performance with pricing, distribution and a growth simulator. Runs on mock data.' },
  { name: 'SAP Runner', file: 'SAP_RUNNER.html', shot: 'SAP_RUNNER', tools: 'VBScript, Excel VBA, Power Query', text: 'Press run and watch four SAP reports download, clean themselves and get mailed out.' },
  { name: 'Dispatch Tracker', file: 'Dispatch_Tracker.html', shot: 'Dispatch_Tracker', tools: 'Order and delivery tracking', text: 'Which orders are late, with which courier, and where stock is short. Sample records.' },
  { name: 'HO Order Form', file: 'HO_Order_Form.html', shot: 'HO_Order_Form', tools: 'Apps Script and Google Sheets', text: 'Head office orders that check themselves: customer, division, products, attachments, confirmation.' },
  { name: 'Stockist Form', file: 'New_Stk.html', shot: 'New_Stk', tools: 'Seven step onboarding', text: 'Stockist requests with documents, progress, resubmission and an admin view behind them.' },
  { name: 'Ticket Desk', file: 'Ticket_System.html', shot: 'Ticket_System', tools: 'Support for store teams', text: 'Short shipments, damaged stock and invoice issues, raised and tracked by status and priority.' },
];
const NP = PROJECTS.length;

/* ---------- Page behaviour that works without 3D ---------- */
let flat = false, active = -1; const list = $('#list'), proj = $('#projects');
PROJECTS.forEach((p, i) => { const li = document.createElement('li'), a = document.createElement('a'); a.href = p.file; a.textContent = p.name; a.onclick = (e) => { if (flat) return; e.preventDefault(); goTo(i); }; li.append(a); list.append(li); });
function show(i) { if (i === active) return; active = i; const p = PROJECTS[i]; $('#pName').textContent = p.name; $('#pTools').textContent = p.tools; $('#pText').textContent = p.text; $('#pOpen').href = p.file; proj.classList.toggle('r', i % 2 === 0); list.querySelectorAll('a').forEach((a, j) => { a.classList.toggle('on', i === j); i === j ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); }
show(0);
function goTo(i) { i = (i + NP) % NP; if (flat) return show(i); scrollTo({ top: proj.offsetTop + (proj.offsetHeight - innerHeight) * ((i + .5) / NP), behavior: calm ? 'auto' : 'smooth' }); }
$('#prev').onclick = () => goTo(active - 1); $('#next').onclick = () => goTo(active + 1);
const demo = $('#demo'), frame = demo.querySelector('iframe'), film = $('#film'), video = film.querySelector('video'); let dive = 0;
function openDemo() { const p = PROJECTS[active]; $('#dName').textContent = p.name; $('#dTab').href = p.file; dive = 1; setTimeout(() => { frame.src = p.file; demo.showModal(); }, calm || flat ? 0 : 620); }
$('#pOpen').onclick = (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); openDemo(); };
demo.addEventListener('close', () => { dive = 0; frame.src = 'about:blank'; });
$('#playIntro').onclick = () => { film.showModal(); video.play().catch(() => {}); }; film.addEventListener('close', () => video.pause());
document.querySelectorAll('dialog').forEach((d) => { d.querySelector('.x').onclick = () => d.close(); d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); });
$('#copy').onclick = async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText('mashrunihar1@gmail.com'); b.textContent = 'Copied'; } catch { b.textContent = 'Select it by hand'; } setTimeout(() => (b.textContent = 'Copy email'), 1800); };

let gl; try { gl = new THREE.WebGLRenderer({ canvas: $('#stage'), antialias: innerWidth > 820, powerPreference: 'high-performance' }); } catch { flat = true; root.classList.add('flat', 'ready'); }
if (!flat) start().catch((e) => { console.error(e); flat = true; root.classList.add('flat', 'ready'); });

async function start() {
  const veil = $('#veil b'); let pct = 0; const tick = (n) => { pct = n; veil.textContent = n; }; tick(8);
  const { default: data } = await import('./portrait.js'); tick(46);
  await document.fonts.load('700 200px Mona').catch(() => {}); tick(62);
  const small0 = innerWidth <= 820, raw = Uint8Array.from(atob(data), (c) => c.charCodeAt(0)), N = Math.min(raw.length / 8, small0 ? 32000 : 38000);
  let sd = 9; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .1, 260);
  const PAL = ['#b9d9e6', '#c3bdea', '#e6bcc8', '#eef2f7', '#7fb4c9'].map((c) => new THREE.Color(c));

  /* The world runs along -z: portrait 0, city -34, corridor -84 and on, second portrait, closing words */
  const CITY = -34, C0 = -84, GAP = 13, P2 = C0 - NP * GAP - 26, END = P2 - 34;
  const CX = 27, CZ = 21, CS = 1.35, hgt = (i, j) => { const x = i - 13, z = j - 10, a = Math.sin(x * .55 + 1.3) * Math.cos(z * .5) + Math.sin(x * .21 - z * .33) + rnd() * .9; return (.5 + Math.max(0, a + .9) * 1.55) * (.45 + .75 * smooth(Math.abs(x) / 5)); };

  /* ---- particles: one cloud, six shapes ---- */
  const words = () => { const c = document.createElement('canvas'); c.width = 900; c.height = 260; const x = c.getContext('2d', { willReadFrequently: true }); x.font = '700 150px Mona, sans-serif'; try { x.fontStretch = 'expanded'; } catch {} x.textAlign = 'center'; x.textBaseline = 'middle'; const w = x.measureText('Let’s talk').width; x.setTransform(850 / w, 0, 0, 850 / w * 1, 450, 130); x.fillText('Let’s talk', 0, 0); const d = x.getImageData(0, 0, 900, 260).data, o = []; for (let i = 0; i < 900 * 260; i++) if (d[i * 4 + 3] > 120) o.push(i); return o; };
  const txt = words(), aP = new Float32Array(N * 3), aC = new Float32Array(N * 3), aB = new Float32Array(N * 3), aT = new Float32Array(N * 3), aW = new Float32Array(N * 3), aR = new Float32Array(N * 4), aH = new Float32Array(N * 3), cells = [];
  for (let j = 0; j < CZ; j++) for (let i = 0; i < CX; i++) cells.push({ i, j, x: (i - 13) * CS, z: CITY - (j - 10) * CS, h: i === 13 ? .04 : hgt(i, j), r: rnd() });
  const col = new THREE.Color();
  for (let k = 0; k < N; k++) {
    const q = k * 8, x = (raw[q] | raw[q + 1] << 8) / 65535, y = (raw[q + 2] | raw[q + 3] << 8) / 65535, z = raw[q + 4] / 255;
    aP.set([(x - .515) * 7.4, (.46 - y) * 7.4, z * 1.9 - 1.1], k * 3);
    col.setRGB(raw[q + 5] / 255, raw[q + 6] / 255, raw[q + 7] / 255, THREE.SRGBColorSpace); { const l = col.r * .3 + col.g * .59 + col.b * .11; aC.set([mix(col.r, l * .86, .3) * .8, mix(col.g, l * .98, .3) * .8, mix(col.b, l * 1.22, .3) * .8], k * 3); }
    const c = cells[(rnd() * cells.length) | 0], e = rnd() * 4 | 0, f = (rnd() - .5) * CS * .84, g = CS * .42; aB.set([c.x + (e < 2 ? f : (e < 3 ? g : -g)), c.h, c.z + (e < 2 ? (e ? g : -g) : f)], k * 3);
    const a = rnd() * 6.283, rr = 5.5 + Math.pow(rnd(), .6) * 17, zz = C0 + 16 - rnd() * (NP * GAP + 34); aT.set([Math.cos(a) * rr * 1.25, Math.sin(a) * rr * .72, zz], k * 3);
    const t = txt[(rnd() * txt.length) | 0] || 0; aW.set([((t % 900) / 900 - .5) * 11, -((t / 900 | 0) / 900 - 130 / 900) * 11 + 1.1, (rnd() - .5) * .5], k * 3);
    aR.set([rnd(), rnd(), rnd(), rnd()], k * 4); const p = PAL[Math.pow(rnd(), 1.3) * 5 | 0]; aH.set([p.r, p.g, p.b], k * 3);
  }
  tick(78);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(aP, 3)); for (const [n, a, s] of [['aC', aC, 3], ['aB', aB, 3], ['aT', aT, 3], ['aW', aW, 3], ['aR', aR, 4], ['aH', aH, 3]]) pg.setAttribute(n, new THREE.BufferAttribute(a, s));
  const U = { uT: { value: 0 }, uS: { value: 1 }, uPx: { value: 1 }, uM: { value: new THREE.Vector3(99, 99, 0) }, uYaw: { value: 0 }, uPit: { value: 0 }, uPulse: { value: 0 }, uFade: { value: 1 }, uP2: { value: new THREE.Vector3(0, 0, P2) } };
  const pm = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `
    uniform float uT,uS,uPx,uYaw,uPit,uPulse,uFade; uniform vec3 uM,uP2; attribute vec3 aC,aB,aT,aW,aH; attribute vec4 aR; varying vec3 vC; varying float vA;
    vec3 turn(vec3 p){ float c=cos(uYaw),s=sin(uYaw); p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z); c=cos(uPit);s=sin(uPit); return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
    vec3 face(vec3 o){ vec3 p=turn(position)+o; vec2 d=p.xy-uM.xy; float f=exp(-dot(d,d)*1.6)*uM.z; p.xy+=normalize(d+.001)*f*.75; p.z+=f*(1.6+aR.x*1.8); p+=.018*sin(uT*1.4+aR.yzw*40.); return p;}
    vec3 storm(){ float a=aR.x*6.283+uT*.09*(.4+aR.w),r=2.5+aR.y*13.; return vec3(cos(a)*r,(aR.z-.45)*11.+sin(uT*.5+aR.x*30.)*.5,-26.+sin(a)*r*.95);}
    float wave(vec3 b){ return pow(max(0.,.5+.5*sin(b.z*.42+uT*3.2+b.x*.06)),8.);}
    vec3 sheet(){ return vec3(aB.x,-2.+.07,aB.z);}
    vec3 city(){ return vec3(aB.x,-2.+aB.y*(1.+.28*uPulse*wave(aB))+.03,aB.z);}
    vec3 tun(){ vec3 p=aT; float a=uT*.018; p.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xy; return p;}
    vec3 word(){ vec3 p=aW; vec2 d=p.xy-uM.xy; float f=exp(-dot(d,d)*.9)*uM.z; p.xy+=normalize(d+.001)*f*.9; p.z+=f*2.; p+=.03*sin(uT*1.2+aR.yzw*40.); return p+vec3(0.,0.,${END.toFixed(1)});}
    vec3 at(float k){ if(k<.5)return face(vec3(0.)); if(k<1.5)return storm(); if(k<2.5)return sheet(); if(k<3.5)return city(); if(k<4.5)return tun(); if(k<5.5)return face(uP2); return word(); }
    float sz(float k){ if(k<.5||(k>4.5&&k<5.5))return 1.; if(k<1.5)return 1.7; if(k<3.5)return 1.35; if(k<4.5)return 1.9+aR.y*2.; return 1.25; }
    float dim(float k){ return k>5.5?.72:(k>.5&&k<1.5)?.75:1.; }
    float ph(float k){ return (k<.5||(k>4.5&&k<5.5))?1.:0.; }
    void main(){ float a=floor(uS),f=uS-a,t=clamp((f*1.55-aR.x*.55),0.,1.); t=t*t*(3.-2.*t); vec3 p=mix(at(a),at(a+1.),t); float b=sin(t*3.1416);
      p+=b*1.5*vec3(sin(p.y*.7+uT+aR.y*6.),cos(p.x*.6+uT*.8+aR.z*6.),sin(p.x*.5+p.y*.4+aR.w*6.));
      vec4 mv=viewMatrix*vec4(p,1.); float d=-mv.z; gl_Position=projectionMatrix*mv; float q=mix(ph(a),ph(a+1.),t);
      gl_PointSize=clamp(uPx*mix(sz(a),sz(a+1.),t)*(.62+.6*aR.z)*.042/d,1.,uPx*.02);
      float tw=.55+.45*sin(uT*(1.+aR.x*2.)+aR.y*50.); float cw=(a>2.5&&a<3.5||a>1.5&&a<2.5)?wave(aB)*uPulse:0.;
      vC=mix(aH*(.34+.4*tw+cw*1.6),aC*.92,q); vA=uFade*mix(dim(a),dim(a+1.),t)*smoothstep(.3,2.2,d)*(1.-smoothstep(70.,120.,d)); }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ float r=length(gl_PointCoord-.5); float a=(1.-smoothstep(.18,.5,r))*vA; if(a<.01)discard; gl_FragColor=vec4(vC*a,a);
      #include <colorspace_fragment>
    }` });
  const cloud = new THREE.Points(pg, pm); cloud.frustumCulled = false; scene.add(cloud);

  /* ---- slow aurora behind everything ---- */
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uT: U.uT, uA: { value: 1 }, uG: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,.9999,1.); }', fragmentShader: `varying vec2 v; uniform float uT,uA,uG;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){return n(p)*.55+n(p*2.1+3.)*.3+n(p*4.3+9.)*.15;}
    void main(){ vec2 p=vec2((v.x-.5)*uA,v.y-.5); float t=uT*.035; float a=fb(p*1.5+vec2(t,-t*.6)+uG*.7),b=fb(p*1.2-vec2(t*.7,t)+a*1.4+4.-uG*.5); vec3 c=vec3(.0032,.0055,.0118); c+=vec3(.007,.022,.032)*smoothstep(.45,.9,a); c+=vec3(.019,.014,.038)*smoothstep(.48,.95,b); c+=vec3(.024,.009,.017)*smoothstep(.6,1.,a*b*2.2)*.8; c*=1.-.55*dot(p,p); c+=(h(v*913.+fract(uT))-.5)*.0022; gl_FragColor=vec4(max(c,0.),1.);
      #include <colorspace_fragment>
    }` })); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

  /* ---- city: cells of a sheet that rise into towers, numbers on every roof ---- */
  const at = document.createElement('canvas'); at.width = at.height = 1000; { const x = at.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1000, 1000); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 52px Mona, sans-serif'; for (let i = 0; i < 100; i++) x.fillText(i, (i % 10) * 100 + 50, (i / 10 | 0) * 100 + 54); }
  const atx = new THREE.CanvasTexture(at); atx.anisotropy = 8;
  const bg = new THREE.InstancedBufferGeometry(), bx = new THREE.BoxGeometry(CS * .86, 1, CS * .86); bx.translate(0, .5, 0); bg.index = bx.index; for (const k of ['position', 'normal', 'uv']) bg.setAttribute(k, bx.attributes[k]); bg.instanceCount = cells.length;
  bg.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(cells.flatMap((c) => [c.x, c.z, c.h, c.r])), 4)); bg.setAttribute('iN', new THREE.InstancedBufferAttribute(new Float32Array(cells.map((c) => Math.min(99, Math.round(c.h / 6.2 * 92 + c.r * 6)))), 1));
  const CU = { uT: U.uT, uH: { value: 0 }, uA: { value: 0 }, uPulse: U.uPulse, map: { value: atx } };
  const city = new THREE.Mesh(bg, new THREE.ShaderMaterial({ uniforms: CU, transparent: true, vertexShader: `uniform float uT,uH,uPulse; attribute vec4 iP; attribute float iN; varying vec3 vN,vW; varying vec2 vU; varying float vI,vY,vD,vL,vR; void main(){ vec3 p=position; float st=clamp(uH*1.6-iP.w*.6,0.,1.); st=st*st*(3.-2.*st); float w=pow(max(0.,.5+.5*sin(iP.y*.42+uT*3.2+iP.x*.06)),8.); float h=mix(.06,iP.z*(1.+.28*uPulse*w),st); p.y*=h; vY=position.y; vR=h; p+=vec3(iP.x,-2.,iP.y); vN=normal; vU=uv; vI=iN; vL=w*uPulse; vW=p; vec4 m=viewMatrix*vec4(p,1.); vD=-m.z; gl_Position=projectionMatrix*m; }`,
    fragmentShader: `uniform sampler2D map; uniform float uA,uT; varying vec3 vN,vW; varying vec2 vU; varying float vI,vY,vD,vL,vR; void main(){ vec3 ice=vec3(.30,.62,.78),lav=vec3(.42,.38,.92),rose=vec3(.92,.40,.62); float k=clamp(vR/5.5,0.,1.); vec3 hue=mix(mix(ice,lav,smoothstep(.1,.55,k)),rose,smoothstep(.55,1.,k)); vec3 c; vec2 e=min(vU,1.-vU);
      if(vN.y>.5){ float ed=1.-smoothstep(.015,.045,min(e.x,e.y)); float id=floor(vI+.5); vec2 g=vec2(mod(id,10.),floor(id/10.+.001)); vec2 u=(g+vec2(vU.x,1.-vU.y))/10.; float n=texture2D(map,vec2(u.x,1.-u.y)).r; c=vec3(.005,.009,.016)+hue*.030+hue*ed*(.85+vL*2.2)+hue*vL*.30+mix(vec3(.85,.92,1.),hue,.3)*n*(.62+vL*.6); }
      else if(vN.y<-.5) discard; else { float ed=1.-smoothstep(.012,.04,e.x); float fy=vY*vR*3.2; vec2 w=vec2(vU.x*6.,fy); vec2 q=abs(fract(w)-.5); float win=(1.-smoothstep(.16,.24,q.x))*(1.-smoothstep(.14,.22,q.y)); float lit=step(.62,fract(sin(dot(floor(w),vec2(12.9,78.2))+vI*3.1)*437.5)); float tw=.6+.4*sin(uT*1.3+floor(w.x)*2.+floor(w.y)*5.+vI); float up=max(vY,0.); c=vec3(.003,.005,.010)+hue*pow(up,3.)*.10+hue*ed*(.12+.62*up)+hue*win*lit*tw*.42*step(.15,vR)+hue*vL*up*1.1; c*=vN.z>.5?1.:.72; }
      float f=exp(-vD*.021); c=mix(vec3(.006,.011,.022),c,f); gl_FragColor=vec4(c,uA*smoothstep(.4,2.,vD));
      #include <colorspace_fragment>
    }` })); city.frustumCulled = false; scene.add(city);

  /* ---- corridor of screens ---- */
  const tl = new THREE.TextureLoader(), SV = `uniform float uT,uB,uOn; uniform vec2 uMo; varying vec2 v; varying float vD; void main(){ v=uv; vec3 p=position; float r=(uv.x-.5); p.z+=r*r*uB; p.z+=sin(uv.x*5.+uT*1.1)*.03; vec4 m=modelViewMatrix*vec4(p,1.); vD=-m.z; gl_Position=projectionMatrix*m; }`;
  const SF = `uniform sampler2D map; uniform float uOn,uT,uA,uRef,uV; varying vec2 v; varying float vD; float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
    void main(){ vec2 p=(v-.5)*vec2(1.6,1.); float d=box(p,vec2(.8,.5),.035); float m=1.-smoothstep(-.004,.004,d); vec2 u=v; float s=uV*.012; vec3 t=vec3(texture2D(map,u+vec2(s,0.)).r,texture2D(map,u).g,texture2D(map,u-vec2(s,0.)).b); t=pow(max(t,0.),vec3(2.2)); vec3 hue=mix(vec3(.42,.68,.80),vec3(.60,.52,.90),v.x); float ed=smoothstep(-.012,-.002,d)*m; vec3 c=t*mix(.16,.56,uOn)+hue*ed*(.35+.8*uOn); float sw=(1.-smoothstep(0.,.06,abs(v.x+v.y*.35-fract(uT*.09)*3.+.6))); c+=hue*sw*.10*uOn; float a=m*uA; if(uRef>.5){ a*=.26*pow(max(1.-v.y,0.),2.4); } float f=exp(-max(vD-11.,0.)*.026); gl_FragColor=vec4(max(c*f,0.),clamp(a*smoothstep(.5,2.,vD),0.,1.));
      #include <colorspace_fragment>
    }`;
  const sg = new THREE.PlaneGeometry(6.4, 4, 28, 1), glowG = new THREE.PlaneGeometry(11, 7.6);
  const scr = PROJECTS.map((p, i) => {
    const t = tl.load(`assets/shots/${p.shot}.webp`); t.anisotropy = 8; const u = () => ({ map: { value: t }, uT: U.uT, uOn: { value: 0 }, uB: { value: .9 }, uA: { value: 1 }, uRef: { value: 0 }, uV: { value: 0 }, uMo: { value: new THREE.Vector2() } });
    const g = new THREE.Group(), mk = (ref) => { const un = u(); un.uRef.value = ref; return new THREE.Mesh(sg, new THREE.ShaderMaterial({ uniforms: un, vertexShader: SV, fragmentShader: SF, transparent: true, side: THREE.DoubleSide, depthWrite: !ref })); };
    const a = mk(0), b = mk(1); b.scale.y = -1; b.position.y = -4.22; const gl2 = new THREE.Mesh(glowG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uOn: a.material.uniforms.uOn }, vertexShader: 'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v; uniform float uOn; void main(){ vec2 p=(v-.5)*2.; float a=pow(max(0.,1.-length(p*vec2(.96,1.))),2.); vec3 c=mix(vec3(.10,.22,.30),vec3(.20,.15,.34),v.x); gl_FragColor=vec4(c*a*uOn*.8,a*uOn);
      #include <colorspace_fragment>
    }` })); gl2.position.z = -.6;
    g.add(gl2, a, b); g.position.set(0, 0, C0 - i * GAP); g.rotation.order = 'YXZ'; scene.add(g); return { g, a, b, i, side: i % 2 ? 1 : -1, z: C0 - i * GAP };
  });
  tick(90);

  /* ---- post ---- */
  let comp = null, bloom = null; if (!small0) { comp = new EffectComposer(gl, new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 })); comp.addPass(new RenderPass(scene, cam)); bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .24, .7, .62); comp.addPass(bloom); comp.addPass(new OutputPass()); }

  /* ---- scroll → timeline g: hero 0, work 1, projects 2, about 3, contact 4 ---- */
  const secs = [...document.querySelectorAll('[data-s]')], navA = [...document.querySelectorAll('header nav a')], steps = [...document.querySelectorAll('#steps li')];
  steps.forEach((li) => { const h = li.querySelector('h2'), s = h.textContent; h.setAttribute('aria-label', s); h.innerHTML = [...s].map((c) => `<i aria-hidden="true">${c}</i>`).join(''); });
  let W = 1, H = 1, small = small0, gT = 0, g = 0, vel = 0; const pinOf = {};
  function read() {
    const y = scrollY, m = document.documentElement.scrollHeight - innerHeight; let i = 0; secs.forEach((s, k) => { if (y >= s.offsetTop - 1) i = k; });
    const s = secs[i], n = secs[i + 1], end = n ? Math.min(n.offsetTop, m) : m; gT = i >= 4 ? 4 : i + clamp((y - s.offsetTop) / Math.max(1, end - s.offsetTop)); pinOf.i = i; pinOf.p = clamp((y - s.offsetTop) / Math.max(1, s.offsetHeight - innerHeight)); if (y >= m - 2) gT = 4;
    $('#bar i').style.transform = `scaleX(${m > 0 ? y / m : 0})`; const mid = y + innerHeight * .5; let c = 0; secs.forEach((q, k) => { if (q.offsetTop <= mid) c = k; }); navA.forEach((a, k) => a.classList.toggle('on', k + 1 === c));
    if (i === 2) show(Math.min(NP - 1, Math.floor(pinOf.p * NP)));
  }
  addEventListener('scroll', read, { passive: true });
  function size() { W = innerWidth; H = $('#stage').clientHeight; small = W <= 820; const dpr = Math.min(devicePixelRatio, small ? 1.75 : 1.5); gl.setPixelRatio(dpr); gl.setSize(W, H, false); if (comp) { comp.setPixelRatio(dpr); comp.setSize(W, H); bloom.setSize(W * dpr / 2, H * dpr / 2); } cam.aspect = W / H; sky.material.uniforms.uA.value = W / H; U.uPx.value = H * dpr / (2 * Math.tan(35 * Math.PI / 360)); read(); }
  addEventListener('resize', size); size(); g = gT;

  /* pointer */
  const ptr = new THREE.Vector2(0, 0), pS = new THREE.Vector2(0, 0), ray = new THREE.Raycaster(), hitV = new THREE.Vector3(); let mz = 0, mzT = 0, down = null; const ui = (e) => e.target.closest('a,button,dialog,header');
  const setP = (e) => ptr.set(e.clientX / W * 2 - 1, -(e.clientY / H) * 2 + 1);
  addEventListener('pointermove', (e) => { setP(e); mzT = 1; if (down) down.dx = e.clientX - down.x; }, { passive: true }); addEventListener('pointerleave', () => (mzT = 0));
  addEventListener('pointerdown', (e) => { if (ui(e)) return; setP(e); mzT = 1; down = { x: e.clientX, y: e.clientY, dx: 0 }; });
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') mzT = 0; if (!down) return; const d = down; down = null; if (pinOf.i !== 2) return; if (Math.abs(d.dx) > 50) return goTo(clamp(active - Math.sign(d.dx), 0, NP - 1)); if (Math.abs(e.clientY - d.y) < 9 && Math.abs(d.dx) < 8) { ray.setFromCamera(ptr, cam); const h = ray.intersectObjects(scr.map((s) => s.a), false)[0]; if (h) { const i = scr.findIndex((s) => s.a === h.object); i === active ? openDemo() : goTo(i); } } });
  addEventListener('pointercancel', () => { down = null; mzT = 0; }); document.body.style.touchAction = 'pan-y pinch-zoom';

  /* camera path */
  const stopG = (i) => 2 + ((i + .5) / NP) * ((proj.offsetHeight - innerHeight) / proj.offsetHeight), wk = (k) => 1 + ((k + .5) / 5) * ((secs[1].offsetHeight - innerHeight) / secs[1].offsetHeight);
  let keys = []; const V3 = (a) => new THREE.Vector3(...a);
  function path() {
    const m = small, K = []; const k = (at, p, l, ox = 0, oy = 0) => K.push({ at, p: V3(p), l: V3(l), ox, oy }); const far = m ? clamp(.62 / cam.aspect, 1, 1.5) : 1;
    k(0, [0, .3, m ? 14.5 * far : 11.6], [0, m ? .55 : .1, 0], m ? 0 : .2, m ? .2 : .02); k(.42, [0, .5, m ? 9 : 7], [0, .3, 0], 0, m ? .1 : 0); k(.8, [0, 1.2, -4], [0, .5, -26]);
    k(wk(0), [0, 2.2, m ? -4 : -8], [0, m ? -1 : .4, -26], 0, m ? .08 : .04); k(wk(1), [0, m ? 23 : 15, m ? CITY + 13 : CITY + 13], [0, -2, CITY - (m ? 1 : 0)], 0, m ? .1 : .09); k(wk(2), [m ? -13 : -15, m ? 11 : 7.5, CITY + (m ? 22 : 17)], [1, m ? 0 : .6, CITY - 2], 0, m ? .1 : .08); k(wk(3), [0, 1.1, CITY + 10.5], [0, m ? .9 : 1.1, CITY - 20], 0, m ? .06 : .04); k(wk(4), [0, m ? 9 : 8.5, CITY + 6], [0, m ? 3 : 4.2, C0], 0, m ? .08 : .02);
    scr.forEach((s) => { const sc = m ? .52 : 1, d = m ? clamp(3.5 * sc / (.3153 * cam.aspect), 6, 11.6) : 10.3; s.g.scale.setScalar(sc); k(stopG(s.i), [m ? 0 : s.side * -.4, m ? .2 : .35, s.z + d], [0, 0, s.z], m ? 0 : s.side * .185, m ? .19 : .025); });
    k(2.985, [0, .8, P2 + 17], [0, .4, P2], 0, 0); k(3.12, [m ? 0 : -1.2, .3, P2 + (m ? 17.5 * far : 9.6)], [0, m ? .5 : .1, P2], m ? 0 : .25, m ? .3 : 0); k(3.62, [m ? 0 : 1.6, .5, P2 + (m ? 16.5 * far : 9)], [0, m ? .5 : .1, P2], m ? 0 : .25, m ? .3 : 0); k(4, [0, .6, END + (m ? 5.9 / (.3153 * cam.aspect) : Math.max(15.5, 7 / (.3153 * cam.aspect)))], [0, 0, END], 0, m ? .1 : .06);
    keys = K.sort((a, b) => a.at - b.at);
  }
  addEventListener('resize', path); path();
  const cp = new THREE.Vector3(), clk = new THREE.Vector3(); let cox = 0, coy = 0;
  function place(x) { let i = 0; while (i < keys.length - 2 && x > keys[i + 1].at) i++; const a = keys[i], b = keys[i + 1], t = clamp((x - a.at) / (b.at - a.at)); const pr = x > 2 && x < 2.97, e = smooth(pr ? smooth(t) : t); cp.lerpVectors(a.p, b.p, e); clk.lerpVectors(a.l, b.l, e); if (pr && a.at > 2) cp.y += Math.sin(e * Math.PI) * .8; cox = mix(a.ox, b.ox, e); coy = mix(a.oy, b.oy, e); }

  /* which shape the particles hold at time g */
  const shapeAt = (x) => { const w0 = wk(0), w1 = wk(1), w2 = wk(2), w4 = wk(4), h = .5 * (w1 - w0); if (x < 1) return seg(x, .3, .95); if (x < w1) return 1 + seg(x, w0 + h * .55, w1 - h * .35); if (x < w2) return 2 + seg(x, w1 + h * .55, w2 - h * .3); if (x < 2.4) return 3 + seg(x, w4 - h * 1.1, w4 + h * .5); if (x < 3.5) return 4 + seg(x, 2.93, 3.1); return 5 + seg(x, 3.64, 3.95); };
  let T = 0, intro = calm ? 1 : 0, dv = 0, yaw = 0, pit = 0;
  const lead = $('.lead'), h1 = $('h1'), card = $('.card'), bio = $('.bio'), end = $('.end'), foot = $('footer');
  const vis = (el, a, y = 0) => { el.style.opacity = a; el.style.transform = y ? `translateY(${y}px)` : ''; el.style.visibility = a < .02 ? 'hidden' : 'visible'; };

  function step(dt, draw = true) {
    T += calm ? dt * .15 : dt; const k = calm ? 1 : 1 - Math.exp(-dt * 5), g0 = g; g = mix(g, gT, k); vel = mix(vel, (g - g0) / Math.max(dt, .001), 1 - Math.exp(-dt * 8));
    intro = Math.min(1, intro + dt / 2.6); pS.lerp(ptr, 1 - Math.exp(-dt * 4)); mz = mix(mz, mzT, 1 - Math.exp(-dt * 5)); dv = mix(dv, dive, 1 - Math.exp(-dt * 6)); U.uT.value = T; sky.material.uniforms.uG.value = g;
    place(g); const par = calm ? 0 : 1; cam.position.copy(cp); cam.position.x += pS.x * .55 * par; cam.position.y += pS.y * .3 * par; cam.lookAt(clk); cam.rotateZ(clamp(vel * -.02, -.05, .05) * par);
    if (dv > .001 && scr[active]) { cam.position.lerp(new THREE.Vector3(0, 0, scr[active].z + 3.4), smooth(dv)); cam.lookAt(0, 0, scr[active].z); }
    const o = 1 - smooth(dv); cam.fov = 35 + clamp(Math.abs(vel) * 5, 0, 13) * par; cam.setViewOffset(W, H, -cox * W * o, coy * H * o, W, H); cam.updateMatrixWorld();
    const s = shapeAt(g); U.uS.value = intro < 1 && g < .3 ? 1 - smooth(intro) : Math.min(5.9999, s); 
    yaw = mix(yaw, pS.x * .42 + Math.sin(T * .3) * .08 * par + (g > 2.9 ? .1 : 0), 1 - Math.exp(-dt * 4)); pit = mix(pit, -pS.y * .16, 1 - Math.exp(-dt * 4)); U.uYaw.value = yaw; U.uPit.value = pit;
    { const z = g > 3.75 ? END : g > 2.5 ? P2 : 0; ray.setFromCamera(ptr, cam); const r = ray.ray, t = (z + (z === END ? 0 : .5) - r.origin.z) / r.direction.z; if (t > 0) r.at(t, hitV); else hitV.set(99, 99, 0); U.uM.value.set(hitV.x, hitV.y, (g < .5 || g > 2.95) && !calm ? mz : 0); }
    const w1 = wk(1), w2 = wk(2), w3 = wk(3), h = .5 * (w2 - w1); U.uPulse.value = seg(g, w2 + h * .4, w3 - h * .3) * (1 - seg(g, wk(4), 2)); CU.uH.value = seg(g, w1 + h * .6, w2 - h * .15); CU.uA.value = seg(g, w1 - h * .9, w1 - h * .1) * (1 - seg(g, wk(4) + h * .6, 2.0)); city.visible = CU.uA.value > .01;
    for (const q of scr) { const a = q.a.material.uniforms, d = Math.abs(g - stopG(q.i)) / (1 / NP), on = 1 - smooth(clamp(d * 1.05)), vz = cam.position.z - q.z, passed = 1 - smooth(clamp((3.4 - vz) / 2.6)); q.g.visible = g > 1.5 && g < 3.05 && vz > .6 && vz < 75; if (!q.g.visible) continue; a.uOn.value = Math.max(on, q.i < 3 ? .75 * (1 - seg(g, wk(4) + .02, stopG(0))) : 0); a.uV.value = clamp(vel * 1.4, -2, 2) * (1 - on * .6); a.uA.value = q.b.material.uniforms.uA.value = passed * seg(g, wk(4) - h * .9, wk(4) - h * .1); q.b.material.uniforms.uOn.value = on; const off = (1 - on) * q.side * (vz > (small ? 9 : 10.4) ? (small ? 1.6 : 3.4) : 6.5); q.g.position.x = off; q.g.rotation.y = (small ? .04 : .2) * -q.side * (1 - dv) + (1 - on) * -q.side * .35 + pS.x * .1 * on * par; q.g.rotation.x = -pS.y * .06 * on * par; }

    /* words */
    const lo = 1 - seg(g, .12, .4); vis(lead, lo * clamp(intro * 2 - .8)); vis(h1, lo * clamp(intro * 2 - .6), -g * 120);
    if (g > .8 && g < 2.05) { const x = pinOf.i === 1 ? pinOf.p * 5 : g < 1.2 ? 0 : 5, m = Math.min(4, Math.floor(x)); steps.forEach((li, i) => { const f = x - i, inn = i === 0 ? seg(g, .86, 1.0) : seg(f, .02, .24), out = 1 - (i === 4 ? seg(g, 1.86, 1.97) : seg(f, .84, 1)), a = i === m ? Math.min(inn, out) : 0; li.style.opacity = a > .01 ? 1 : 0; li.style.visibility = a > .01 ? 'visible' : 'hidden'; if (a > .01) { const L = li._l || (li._l = [...li.querySelectorAll('i')]); L.forEach((e, n) => { const q = clamp(inn * 1.7 - n * .1), y = (1 - smooth(q)) * 110 - (1 - out) * 60; e.style.transform = `translateY(${y}%) rotate(${(1 - q) * 9}deg)`; e.style.opacity = Math.min(q, out); }); li.querySelector('p').style.opacity = Math.min(clamp(inn * 2 - 1), out); } }); } else steps.forEach((li) => { li.style.opacity = 0; li.style.visibility = 'hidden'; });
    { const x = (pinOf.i === 2 ? pinOf.p : g < 2.4 ? 0 : 1) * NP, f = x - Math.min(NP - 1, Math.floor(x)); const inP = seg(g, 1.97, 2.02) * (1 - seg(g, 2.9, 2.96)), a = Math.min(active === 0 ? 1 : seg(f, .04, .2), active === NP - 1 ? 1 : 1 - seg(f, .82, .97)) * inP * (1 - dv); vis(card, a, (1 - a) * 26); vis(list, inP * (1 - dv)); }
    { const a = seg(g, 3.02, 3.14) * (1 - seg(g, 3.6, 3.7)); vis(bio, a, (1 - a) * 24); } { const a = seg(g, 3.9, 3.99); vis(end, a, (1 - a) * 24); vis(foot, a * .7); }
    if (draw) comp ? comp.render(dt) : gl.render(scene, cam);
  }
  window.__step = (n, dt = .05) => { for (let i = 0; i < n - 1; i++) step(dt, false); step(dt); };
  tick(100); step(.016); requestAnimationFrame(() => root.classList.add('ready'));
  /* slower devices drop resolution instead of frames */
  let last = 0, avg = .016, fr = 0, q = 1; const loop = (t) => { const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (!demo.open && !film.open) { step(dt); if (dt < .05) { avg = mix(avg, dt, .04); if (++fr > 90 && avg > .026 && q > .55) { q *= .8; fr = 0; const r = Math.min(devicePixelRatio, small ? 1.75 : 1.5) * q; gl.setPixelRatio(r); gl.setSize(W, H, false); if (comp) { comp.setPixelRatio(r); comp.setSize(W, H); } U.uPx.value = H * r / (2 * Math.tan(35 * Math.PI / 360)); } } } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
