const {config,svg,img,tx,box,save,random,accent,bg}=require('./svg.cjs');
const rnd=random();
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const defs=`<radialGradient id="light"><stop stop-color="#ffcf63" stop-opacity=".75"/><stop offset="1" stop-color="#ffab29" stop-opacity="0"/></radialGradient>
<radialGradient id="teal"><stop stop-color="#4affae" stop-opacity=".5"/><stop offset="1" stop-color="#26e3bc" stop-opacity="0"/></radialGradient>`;
const css=`@keyframes pulse{0%,100%{opacity:.14}50%{opacity:.74}}
@keyframes blink{0%,55%{opacity:1}56%,100%{opacity:.05}}
@keyframes glint{0%,68%,100%{opacity:.08}78%{opacity:1}84%{opacity:.45}90%{opacity:.9}}
@keyframes wink{0%,60%,100%{opacity:0}63%,80%{opacity:1}}
@keyframes floating{0%{transform:translate(0,0);opacity:0}15%{opacity:.9}78%{opacity:.8}100%{transform:translate(17px,-25px);opacity:0}}`;
function room(){
  let clips=defs+`<radialGradient id="catNap"><stop offset=".65" stop-color="#071815"/><stop offset="1" stop-color="#071815" stop-opacity="0"/></radialGradient><clipPath id="edge"><rect width="808" height="295" rx="10"/></clipPath>
<clipPath id="glass"><path d="M442 0H566V120L537 143H468V101H442ZM589 0H760V159H691L673 123 641 110 598 121H589ZM775 0H808V158H775Z"/></clipPath>
<clipPath id="screen"><path d="M383 113L451 121 456 195 390 202Z"/></clipPath>
<linearGradient id="shade" x2="0" y2="1"><stop stop-color="#071219" stop-opacity="0"/><stop offset=".2" stop-color="#071219"/><stop offset=".84" stop-color="#071219"/><stop offset="1" stop-color="#071219" stop-opacity="0"/></linearGradient>
<linearGradient id="plane"><stop offset=".78" stop-color="#071219"/><stop offset="1" stop-color="#071219" stop-opacity="0"/></linearGradient>
<clipPath id="prompt"><rect class="reveal" width="156" height="32" x="50" y="82"/></clipPath>`;
  let anim=css+`
@keyframes fall{to{transform:translate(-35px,207px)}}
.drop{animation:fall .8s linear infinite}
@keyframes code{to{transform:translateY(-72px)}}
@keyframes steam{0%{transform:translateY(3px);opacity:0}22%{opacity:.65}75%{opacity:.2}100%{transform:translate(-6px,-19px);opacity:0}}
/* The command and the cat share one 12-second clock. The original
   greeting is the fallback when animations are unavailable or disabled. */
@keyframes hello{0%,27%,85%,100%{opacity:1}30%,82%{opacity:0}}
@keyframes shell{0%,30%,82%,100%{opacity:0}33%,79%{opacity:1}}
.hello{animation:hello 12s ease-in-out infinite}
.shell{opacity:0;animation:shell 12s ease-in-out infinite}
@keyframes input{0%,34%{width:0}47%,100%{width:156px}}
@keyframes follow{0%,34%{transform:translateX(-156px)}47%,100%{transform:translateX(0)}}
.reveal{animation:input 12s steps(13,end) infinite}
.follow{animation:follow 12s steps(13,end) infinite}
.cursor{animation:blink 1s steps(1,end) infinite}
/* Pulse the gold light and extend the tips on the pixel grid. */
@keyframes starGlow{0%,100%{opacity:.58}28%,70%{opacity:.11}87%{opacity:.32}}
@keyframes starCore{0%,100%{opacity:1}24%,70%{opacity:.28}}
@keyframes starTips{0%,100%{opacity:1}18%,78%{opacity:0}}
.star-halo{animation:starGlow 3s ease-in-out infinite}
.star-core{animation:starCore 3s ease-in-out infinite}
.star-tips{animation:starTips 3s ease-in-out infinite}
@keyframes peek{
  0%,48%,61%,63%,76%,100%{transform:scaleY(0)}
  51%,60%,64%,73%{transform:scaleY(1)}
}
.peek{transform:scaleY(0);animation:peek 12s steps(4,end) infinite}
@keyframes love{
  0%,52%{opacity:0;transform:translateY(5px) scale(.35)}
  56%{opacity:1;transform:translateY(0) scale(1.12)}
  60%{opacity:1;transform:translateY(-2px) scale(1)}
  69%{opacity:1;transform:translateY(-10px) scale(1)}
  75%,100%{opacity:0;transform:translateY(-17px) scale(.8)}
}
.love{opacity:0;animation:love 12s steps(16,end) infinite}
@keyframes breath{0%,100%{opacity:.18}50%{opacity:.44}}
@keyframes ember{0%{opacity:0;transform:translate(0,6px)}50%{opacity:.7}100%{opacity:0;transform:translate(4px,-10px)}}`;
  let b=`<g clip-path="url(#edge)">
${img('room.png',0,0,808,295)}
<g clip-path="url(#glass)">
${many(92,()=>`<path class="drop" d="M${Math.round(448+rnd()*399)} -17l-${1+Math.round(rnd()*2)} ${5+Math.round(rnd()*12)}" stroke="#b5ffe7" stroke-width="${rnd()>.85?1.5:1}" opacity="${(.12+rnd()*.46).toFixed(2)}" style="animation-duration:${(.65+.75*rnd()).toFixed(2)}s;animation-delay:-${(rnd()*2.8).toFixed(2)}s"/>`)}
${[[481,93],[641,34],[671,51],[731,79],[750,104],[500,129],[661,89],[715,101],[787,100]].map(([x,y],i)=>box(x,y,2,2,i<3?'#ff6940':'#ffe7a4',0,`style="animation:glint ${i<3?2.9:5.1}s -${i*.51}s infinite"`)).join('')}
</g>
<ellipse cx="525" cy="80" rx="58" ry="50" fill="url(#light)" style="animation:pulse 4.5s infinite"/>
<ellipse cx="416" cy="169" rx="87" ry="76" fill="url(#teal)" style="animation:breath 3.5s infinite"/>
<g clip-path="url(#screen)">
<path d="M379 111L460 111V206H379Z" fill="#061a1a"/>
<g transform="matrix(1 .06 .06 1 385 118)"><g style="animation:code 9s steps(12,end) infinite">
${(many(12,i=>`<g transform="translate(${[0,5,10,15,5,5][i%6]} ${i*6})">${box(0,0,4+i%5*2,1.8,i%3?'#49f799':'#b6f28a')}${box(9+i%5*2,0,7+Math.round(rnd()*15),1.8,'#2cc37b')}${i%3===0?box(38,0,8,1.8,'#c3fbad'):''}</g>`)).replace(/^(.+)$/,s=>s+'<g transform="translate(0 72)">'+s+'</g><g transform="translate(0 144)">'+s+'</g>')}
</g></g></g>
<g stroke="#e8eed7" stroke-width="2.3" stroke-linejoin="round" fill="none">
${many(3,i=>`<path d="M367 239v-6l6-5v-4l-9-6v-6l4-4" opacity="0" style="animation:steam 3.9s -${i*1.3}s infinite"/>`)}
</g>
<ellipse transform="translate(505 189) rotate(-39)" rx="28" ry="10" fill="url(#catNap)"/>
${many(3,i=>tx(489,206,12,'Z',accent,'mono',`opacity="0" style="animation:floating 3.9s -${i*1.3}s infinite"`))}
<path d="M489 260h3v-5h5v-2h9v-2h14" fill="none" stroke="#5dddaa" stroke-width="1.5" style="animation:breath 3s ease-in-out infinite"/>
${many(13,i=>box(295+Math.floor(rnd()*402),80+Math.floor(rnd()*201),1.6,1.6,'#ffd788',0,`opacity="0" style="animation:ember ${3+i%4}s -${i*.87}s ease-in-out infinite"`))}
${box(0,41,220,204,'url(#shade)')}
${box(203,109,52,41,'#071219')}
${box(0,190,224,40,'#071219')}
${box(0,70,226,122,'url(#plane)')}
${tx(26,107,23,"Hey, I\u2019m",accent,"mono",'class="hello"')}
<g class="shell">
${tx(26,107,20,"$",accent,"mono")}
<g clip-path="url(#prompt)">${tx(50,107,20,"cat about.txt",accent,"mono",'textLength="156" lengthAdjust="spacingAndGlyphs"')}</g>
<g class="follow">${box(208,91,9,18,accent,0,'class="cursor"')}</g>
</g>
${tx(25,167,74,config.name[1],"#fff7df","pixel",'textLength="198" lengthAdjust="spacingAndGlyphs"')}
<g id="name-star" transform="translate(238 147)" aria-hidden="true">
  <circle class="star-halo" r="21" fill="url(#light)" opacity=".4"/>
  <g shape-rendering="crispEdges">
    <path class="star-tips" fill="#ffdc70" d="M-1 -14h2v3h-2zM-1 11h2v3h-2zM-13 -1h3v2h-3zM10 -1h3v2h-3z"/>
    <path fill="#ffbe49" d="M-1 -11H1V-7H2V-5H4V-3H6V-1H10V1H6V3H4V5H2V7H1V11H-1V7H-2V5H-4V3H-6V1H-10V-1H-6V-3H-4V-5H-2V-7H-1Z"/>
    <path fill="#ffe177" d="M-1 -7H1V-5H2V-3H3V-2H5V-1H7V1H5V2H3V3H2V5H1V7H-1V5H-2V3H-3V2H-5V1H-7V-1H-5V-2H-3V-3H-2V-5H-1Z"/>
    <path class="star-core" fill="#fffbe0" d="M-1 -5H1V-2H2V-1H5V1H2V2H1V5H-1V2H-2V1H-5V-1H-2V-2H-1Z"/>
  </g>
</g>
${tx(27,203,16.4,config.roles[0],accent,"mono")}
<g aria-hidden="true">
${[[460.4,252.9],[478.5,244.9]].map(([x,y])=>`<g transform="translate(${x} ${y}) rotate(-23)"><g class="peek">
<path d="M-6 -1v-3h2v-2h7v1h2v2h1v4H4v2h-8V2h-2Z" fill="#0b0e13"/>
<path d="M-4.6 -1v-2h1v-1.4h6V-3h1.5V1H2v1.2h-5V1H-4.6Z" fill="#ffe58a"/>
<path d="M-2 -4.5H1V1H-2Z" fill="#11141d"/><path d="M-2.5 -3.7H-1V-2h-1.5Z" fill="#fffde9"/>
</g></g>`).join('')}
</g>
<g transform="translate(480 193)"><g class="love"><g transform="scale(1.7) translate(-5 -4.5)">
<path fill="#4d1827" stroke="#351828" stroke-width="1.35" d="M0 1H1V0H4V1H6V0H9V1H10V4H9V5H8V6H7V7H6V8H4V7H3V6H2V5H1V4H0Z"/>
<path fill="#ff787b" d="M0 1H1V0H4V1H6V0H9V1H10V4H9V5H8V6H7V7H6V8H4V7H3V6H2V5H1V4H0Z"/><path fill="#ffccd0" d="M1 1H3V2H2V3H1Z"/>
</g></g></g>
</g>`;
  save('room',svg(808,295,config.name.join(' ')+' • '+config.roles[0],b,anim,['pixel','mono'],clips));
}
function city(){
  let d=defs+`<linearGradient id="fade" x2="0" y2="1"><stop stop-color="${bg}"/><stop offset="1" stop-color="${bg}" stop-opacity="0"/></linearGradient>
<clipPath id="night"><rect width="830" height="189" rx="8"/></clipPath>`;
  let a=css+`@keyframes star{0%,60%,100%{opacity:0;transform:translate(0px,0px)}61%{opacity:1}69%{opacity:0;transform:translate(-94px,36px)}}
@keyframes flight{from{transform:translate(-10px,0px)}to{transform:translate(855px,-12px)}}
@keyframes spark{0%,100%{opacity:.05}40%{opacity:.84}}`;
  let b=`<g clip-path="url(#night)">${img('city.png',0,0,830,189)}
${box(0,0,830,43,'url(#fade)')}
${many(56,i=>box(110+Math.round(616*rnd()),3+Math.round(rnd()*56),i%6?1:1.8,i%6?1:1.8,'#b9ffeb',0,`opacity=".31" style="animation:spark ${2+i%5}s -${i*1.17}s infinite"`))}
<path d="M510 11l-22 8" stroke="#ffeabd" stroke-width="1.5" opacity="0" style="animation:star 9s infinite"/>
<g style="animation:flight 33s linear infinite"><path d="M0 33h6v1H0" fill="#baffff"/><rect width="2" height="2" x="-2" y="33" fill="#ff765d" style="animation:blink 1s infinite"/></g>
${[[85,135],[115,155],[262,178],[334,111],[354,114],[438,119],[472,118],[568,165],[741,152],[770,169]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%2?17:13}" fill="url(#light)" style="animation:pulse ${4+i%5}s -${i*.78}s infinite"/>`).join('')}
${[[264,66],[351,87],[404,69],[497,85],[546,55]].map(([x,y],i)=>box(x,y,2.5,2.5,'#ff6a4f',0,`style="animation:glint 2.75s -${i*.32}s infinite"`)).join('')}</g>`;
  save('skyline',svg(830,189,'Night over the city',b,a,[],d));
}
module.exports=()=>{room();city()};
