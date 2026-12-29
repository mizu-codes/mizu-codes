// Original pixel art animation. Local coordinates are four canvas pixels per sprite pixel.
// Each loop has 225 authored poses. CSS interpolates the chase between poses.
const {floor,round,sin,cos,abs,PI,sqrt,exp,max,min,pow,hypot} = Math;
const S=4, W=S*318, H=S*48, FRAMES=225, offset=24, ground=38, TAU=PI*2;
const mod=(t,n)=>(t%n+n)%n;
const clamp=(n,l=0,h=1)=>max(l,min(n,h));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
const smooth=(a,b,t)=>ease((t-a)/(b-a));
const pulse=(a,b,c,d,t)=>smooth(a,b,t)*(1-smooth(c,d,t));
const lerp=(a,b,k)=>a+(b-a)*k;

const mix=(a,b,k)=>((round(lerp(a>>16,b>>16,k))<<16)|(round(lerp((a>>8)&255,(b>>8)&255,k))<<8)|round(lerp(a&255,b&255,k)));
const rgb=c=>[c>>16,(c>>8)&255,c&255];
const pack=([r,g,b])=>(r<<16)|(g<<8)|b;
let frame;
const staticColors=new Set();
const keep=c=>{staticColors.add(c);return c};
function rect(x,y,w,h,c){
  x=round(x);y=round(y);
  for(let i=max(0,y);i<min(y+h,H);i++)frame.fill(c,i*W+max(x,0),i*W+min(x+w,W));
}

const palette={
  k:0x080e1b, b:0x0c1421, d:0x122133, a:0x20394a, u:0x2f5963,
  r:0x559889, g:0x89eac4, m:0xc2ffd7, i:0xe8ffdc, z:0x63d6ad,
  y:0xffbf50, w:0xfff1a3, p:0xfb9c8b, f:0x925971, h:0x524359, e:0x7c4a3f,
  j:0x5ce1ab, v:0x2ac28f, s:0x7fcfbc, l:0x0b2026
};
Object.values(palette).forEach(keep);
const size=64,ox=32,oy=40;
let sprite;
function put(x,y,c){sprite[(oy+round(y))*size+ox+round(x)]=c;}
function box(x,y,w,h,c){
  x=round(x);y=round(y);
  for(let b=0;b<h;b++)for(let a=0;a<w;a++)put(x+a,y+b,c)
}
function oval(x,y,rx,ry,c){
  for(let j=-ry;j<=ry;j++){
    let half=floor((rx+.35)*sqrt(1-(j/(ry+.38))**2));
    box(x-half,y+j,2*half+1,1,c);
  }
}
function stroke(pts,thick,c){
  for(let i=0;i<pts.length-1;i++){
    let [x,y]=pts[i], [endX,endY]=pts[i+1];
    let steps=max(1,round(1.5*max(abs(x-endX),abs(y-endY))));
    for(let j=0;j<=steps;j++){
      let u=lerp(x,endX,j/steps),v=lerp(y,endY,j/steps);
      if(thick===3)oval(u,v,1,1,c);
      else box(u,v,thick,thick,c);
    }
  }
}
function pattern(x,y,rows){
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
    if(rows[j][i]!=='.')put(x+i,y+j,rows[j][i])
  }
}
// The head stays readable as the spine flexes. The eye line follows the butterfly.
function face(x,y,look=1,up=0,blink=0,ears=0,smile=false){
  x=round(x);y=round(y);
  const rows=[
    '.a.........a.',
    '.aa.......aa.',
    '.afb.....bfa.',
    '.affadddaffa.',
    '.adbbbbbbdda.',
    '.dbbbbbbbbbd.',
    'adbbbbbbbbbbd',
    'dbbbbbbbbbbbd',
    '.bbbbbbbbbbb.',
    '.dbbbbbbbbbd.',
    '...ddddddd...'
  ];
  if(ears){rows[0]='...........a.';rows[1]='aa........aa.';rows[2]='.afbb....bfa.'}
  pattern(x-6,y-7,rows);
  let ey=y-1+up;
  const ex=x+2*look;
  for(let s of [-1,1]){
    const a=ex+s*3-(look&&s===1?1:0);
    if(smile){
      put(a-1,ey+1,'y');put(a,ey,'w');put(a+1,ey+1,'y')
    }else if(blink){
      box(a-1,ey+1,2,1,'y');
    }else{
      put(a,ey,'w');put(a,ey+1,'y');put(a,ey+2,'e');
      if(!look||s===-1){put(a-1,ey,'y');put(a-1,ey+1,'y')}
    }
  }
  put(ex,ey+2,'p');
  put(ex-1,ey+3,'a');put(ex+1,ey+3,'a');
  if(look){box(x-4,ey+2,2,1,'h');put(x-5,ey+2,'a');}
  else {put(x-5,y+1,'h');put(x+5,y+1,'h');}
}
function tail(knots){
  let pts=[];
  for(let i=0;i<=24;i++){
    let t=i/24,s=1-t;
    let pos=[0,1].map(j=>round(s**3*knots[0][j]+3*s**2*t*knots[1][j]+3*s*t**2*knots[2][j]+t**3*knots[3][j]));
    pts.push(pos);
  }
  stroke(pts,2,'d');
  stroke(pts,1,'a');
  for(let [x,y] of pts.slice(0,10))put(x,y+1,'d');
  let tip=pts[24];put(tip[0],tip[1],'u');
}
function paw(points,near){
  let [x,y]=points.at(-1);
  stroke(points,near?3:2,near?'b':'u');
  box(x-1,y-1,3,2,near?'d':'u');
  put(x+1,y,near?'a':'u');
}
// Each running pose has planted toes, a compressed push-off and a free flight.
const poses=[
 // bodyY, hipX, backY, headX, headY, rear toe, rear hock, front toe, front elbow
 [-11,-6,-11, 8,-13, -14,-5, -10,-6,  15,-6, 9,-6],
 [-10,-6,-11, 8,-12, -13,-5, -10,-5,  14,-4, 8,-5],
 [-9, -5,-10, 8,-11,  -9,-4,  -8,-5,  11,-2, 7,-5],
 [-8, -4,-9,  7,-10,  -5,-4,  -7,-5,   7,-2, 6,-4],
 [-9, -4,-10, 6,-11,   0,-4,  -5,-5,   4,-2, 4,-5],
 [-10,-4,-10, 6,-12,   1,-3,  -3,-5,   1,-2, 2,-5],
 [-9, -4,-9,  6,-12,   0,-2,  -4,-5,   4,-5, 4,-5],
 [-9, -5,-9,  7,-12,  -4,-2,  -6,-5,   8,-4, 5,-6],
 [-10,-5,-10, 8,-13,  -8,-2,  -7,-5,  11,-4, 7,-6],
 [-11,-6,-11, 8,-13, -12,-3,  -8,-6,  13,-5, 8,-6]
];
const farLegs=[
  [-9,-3,9,-4],[-11,-4,10,-4],[-12,-5,10,-5],[-10,-4,9,-3],[-6,-4,7,-2],
  [-2,-4,5,-2],[1,-4,2,-3],[0,-2,2,-4],[-3,-2,4,-4],[-6,-2,7,-5]
];
function gallop(t,phase,leap,lean,tilt=0){
  const pose=poses[phase];
  let [a,x,y,hx,hy,rx,ry,kx,ky,fx,fy,ex,ey]=pose;
  let [rearX,rearY,frontX,frontY]=farLegs[phase];
  let elapsed=t<96?t:t-96;
  if(elapsed<6){
    let amount=smooth(1,5.8,elapsed), flex=(from,to)=>round(lerp(from,to,amount));
    a=flex(-8,a);x=flex(-5,x);y=flex(-7,y);
    hx=flex(6,hx);hy=flex(-11,hy);
    rx=flex(-6,rx);ry=flex(-2,ry);
    kx=flex(-7,kx);ky=flex(-4,ky);
    fx=flex(6,fx);fy=flex(-2,fy);
    ex=flex(4,ex);ey=flex(-5,ey);
    frontX=flex(6,frontX);rearX=flex(-5,rearX);
    rearY=flex(-2,rearY);frontY=flex(-2,frontY);
  }
  if(leap>0){
    const morph=(prev,next)=>round(lerp(prev,next,leap));
    let up=lean;
    a=morph(a,-11-up);x=morph(x,-6);y=morph(y,-11+up*2);
    hx=morph(hx,8);hy=morph(hy,-13-up*2);
    rx=morph(rx,-15+abs(up));ry=morph(ry,-6+4*up);
    kx=morph(kx,-10);ky=morph(ky,-7+3*up);
    fx=morph(fx,17-2*abs(up));fy=morph(fy,-6-4*up);
    ex=morph(ex,9);ey=morph(ey,-7-2*up);
    rearX=morph(rearX,-10);rearY=morph(rearY,-4+3*up);
    frontX=morph(frontX,11);frontY=morph(frontY,-4-3*up);
  }
  let sway=sin(phase*TAU/10-.5);
  let over=cos(phase*TAU/10);
  let high=round(-16.5-1.25*sway+2*lean+5*(1-smooth(1,6,elapsed)));
  let swish=1.4*sin(t*TAU/25);
  tail([[x-3,y-1],[x-9,y-2],[x-8,high-4+swish],[x-12+round(-over),high+swish]]);
  paw([[x,y],[x,y+3],[rearX,rearY-1]],false);
  paw([[4,a],[4,a+3],[frontX,frontY-1]],false);
  let mid=round((a+y)/2);
  box(x,y-3,6-x,6,'b');
  oval(x,y,4,3,'b');
  oval(1,mid,6,3,'b');
  oval(4,a,3,3,'b');
  box(x-2,y-3,4,1,'a');
  box(x+2,mid-3,5,1,'d');
  box(x+2,mid+2,7,1,'d');
  oval(x,y+1,3,3,'b');
  paw([[x,y+1],[kx,ky],[rx,ry]],true);
  paw([[4,a+1],[ex,ey],[fx,fy]],true);
  put(x-2,y,'d');put(x-2,y+1,'d');
  box(hx-6,hy+1,1,3,'v');box(hx-5,hy+3,4,1,'j');
  put(hx-2,hy+4,'y');
  face(hx,hy,1,tilt,false,false);
}
function sit(t,turn,anticipate,bop,swat,blink,cuddle,ear,look,up){
  const bob=round(bop*2),low=round(anticipate*3);
  const y=round(-10+1.6*anticipate+bob);
  let wave=sin(t*TAU/28);
  let twirl=sin(t*TAU/22);
  let stretch=1-turn;
  const tip=-18+2*wave+16*turn;
  tail([[-5,-4],[-14+10*turn,-1+anticipate],[-11+9*turn,-18+twirl*4+10*turn],[tip,-10+wave*3+6*turn]]);
  oval(round(-4*stretch),-6,5,4,'b');
  oval(round(-2*stretch),y+2,5,5,'d');
  oval(round(-2*stretch),y+2,4,5,'b');
  oval(round(-5*stretch),-5,4,3,'d');
  box(round(-8*stretch)-1,-3,6,2,'d');
  let hx=round(stretch*(4+2*anticipate+1*cuddle)),hy=-14+bob+low+round(cuddle);
  let px=round(hx+2+anticipate),py=-2;
  paw([[hx-1,hy+3],[px-1,-6],[px,py]],false);
  box(hx-4,hy+2,7,4,'b');
  let px2=round(hx-2+14*swat),py2=-2-round(swat*10);
  paw([[hx-3,hy+3],[hx-2+round(swat*3),-6-round(2*swat)],[px2,py2]],true);
  box(hx-4,hy+3,7,1,'v');
  put(hx,hy+4,'y');
  face(hx,hy,look,up,blink,ear,cuddle>.6);
  if(swat>.5){
    stroke([[hx+2,-8],[px2,py2]],2,'d');
    box(px2-1,py2-1,3,3,'b');
    put(px2,py2-1,'p');
  }
}
function runDistance(u){
  const v=202/56;
  if(u<0)return 0;
  if(u<8)return v*u*u/16;
  if(u<56)return v*(u-4);
  if(u<64)return 202-v*(64-u)**2/16;
  return 202;
}
function catMotion(t){
  t=mod(t,FRAMES);
  const dir=t>=88&&t<215?-1:1;
  const u=t<96?t:t-96;
  const x=58+runDistance(t)-runDistance(t-96);
  let run=(u>=3&&u<=61), lift=0, fly=0, lean=0;
  for(let [a,b,h] of [[30,48,10.5],[108,124,10],[135,147,6]]){
    if(t>=a&&t<=b){
      const f=(t-a)/(b-a);
      lift=h*4*f*(1-f);
      fly=pulse(-.02,.19,.82,1.03,f);
      lean=1-2*f;
    }
  }
  const phase=mod(floor(u)-4,10);
  let faceForward=max(pulse(82,87,88,94,t),pulse(210,214,216,221,t));
  let flop=max(pulse(61,63,64,68,t),pulse(157,159,160,164,t));
  let crouch=max(pulse(91,95,97,100,t),pulse(219,224,226,228,t<4?t+225:t));
  let catchFly=pulse(68,73,75,81,t);
  let happy=pulse(178,181,193,198,t);
  const stare=faceForward>.5?0:1;
  const blink=[66,67,168,169,214].includes(floor(t));
  const ear=[76,77,171,172,197,198].includes(floor(t));
  return {x,dir,y:ground-lift,run,lift,fly,lean,phase,faceForward,flop,crouch,catchFly,happy,stare,blink,ear};
}
// Interpolated flight, including a pause as the butterfly touches the kitten's nose.
const flight=[
  [0,98,15],[4,108,18],[11,128,12],[18,152,22],[24,170,16],
  [30,197,20],[36,216,11],[40,233,8],[48,258,17],[55,282,13],
  [61,292,19],[67,284,22],[71,279,20],[75,281,14],[80,272,10],
  [85,261,8],[91,239,11],[96,224,17],[102,209,21],[110,184,12],
  [114,169,8],[119,151,12],[126,130,23],[132,107,18],[138,83,13],
  [142,68,10],[148,46,18],[154,31,21],[160,24,16],[166,32,12],
  [172,38,16],[178,42,21],[181,44,23.5],[185,44.1,23.5],
  [192,44.1,23.5],[196,41,20],[200,39,16],[204,44,10],
  [210,58,7.5],[216,75,11],[221,88,12],[225,98,15]
];
function butterfly(t){
  t=mod(t,FRAMES);
  let i=0;
  while(flight[i+1][0]<=t)i++;
  let p0=i===0?[-4,88,12]:flight[i-1], p1=flight[i],p2=flight[i+1],p3=flight[i+2]||[229,108,18];
  let p=(t-p1[0])/(p2[0]-p1[0]);
  function cubic(j){
    let a=(p2[j]-p0[j])/(p2[0]-p0[0])*(p2[0]-p1[0]),b=(p3[j]-p1[j])/(p3[0]-p1[0])*(p2[0]-p1[0]);
    return lerp(p1[j],p2[j],p*p*(3-2*p))+a*p*(1-p)**2-b*p*p*(1-p);
  }
  let pause=pulse(178,182,192,196,t);
  let theta=TAU*(t/5+.12*sin(t*TAU/45));
  let spread=(.5+.5*cos(theta))*(1-pause)+(.65+.32*cos(TAU*(t-182)/13))*pause;
  return {x:cubic(1),y:cubic(2)+.42*sin(theta+.3)*(1-pause),spread,pause};
}
function drawCat(t,cat,light){
  const {x,y,dir,phase,run,fly,lean,faceForward,crouch,flop,catchFly,blink,happy,ear,stare}=cat;
  sprite=Array(size*size);
  const lookUp=light.y<y-19?-1:0;
  if(run)gallop(t,phase,fly,lean,lookUp);
  else sit(t,faceForward,crouch,flop,catchFly,blink,happy,ear,stare,lookUp);
  const solid=sprite.slice();
  const rim=[];
  for(let j=4;j<size-3;j++)for(let i=1;i<size-1;i++){
    let n=j*size+i;
    if(solid[n])continue;
    const above=solid[n+size],below=solid[n-size],side=solid[n-1]||solid[n+1];
    if(above||below||side){
      let c=above?'m':below?'z':'g';
      if(above&&!below&&!solid[n+1]&&i>ox+1)c='i';
      if(below&&above||solid[n+1]&&solid[n-1])c='r';
      sprite[n]=c;rim.push(n);
    }
  }
  const X=round(x*S)-S/2,Y=round(y*S);
  for(let n of rim){
    let px=X+dir*(n%size-ox)*S,py=Y+(floor(n/size)-oy)*S;
    rect(px-2,py-2,S+4,S+4,0x072327);
  }
  for(let j=1;j<size-1;j++)for(let i=1;i<size-1;i++){
    let n=j*size+i,c=sprite[n];
    if(!c)continue;
    let px=X+dir*(i-ox)*S,py=Y+(j-oy)*S;
    let d=hypot(px/S-light.x,py/S-light.y);
    let col=palette[c];
    if(!solid[n]&&d<13)col=mix(col,0xffdf8a,smooth(14,2,d));
    if(px<0||px>=W||py<0||py>=H)throw Error('Sprite out of bounds at '+t);
    rect(px,py,S,S,col);
  }
}
// Render off-screen in a fixed 192 x 108 tile, preserving the light's relative angle.
function draw(t){
  const c=catMotion(t),b=butterfly(t);
  frame=new Uint32Array(1272*108);
  drawCat(t,{...c,x:24,y:26},{x:b.x+24-c.x,y:b.y+26-c.y});
  return frame;
}
module.exports={draw,catMotion,butterfly};

