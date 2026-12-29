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
<clipPath id="type"><rect class="type" width="222" height="29" x="28" y="200"/></clipPath>`;
  let anim=css+`
@keyframes fall{to{transform:translate(-35px,207px)}}
.drop{animation:fall .8s linear infinite}
@keyframes code{to{transform:translateY(-72px)}}
@keyframes steam{0%{transform:translateY(3px);opacity:0}22%{opacity:.65}75%{opacity:.2}100%{transform:translate(-6px,-19px);opacity:0}}
@keyframes type{0%,25%,100%{width:222px}30%,33.333%{width:0}42%,57%{width:222px}63%,66.666%{width:0}75%,90%{width:222px}96%,97%{width:0}}
.type{animation:type 14.4s steps(22,end) infinite}
@keyframes role{0%,32.99%{opacity:1}33%,100%{opacity:0}}
.role{opacity:0;animation:role 14.4s steps(1,end) infinite}
.role.first{opacity:1}
@media(prefers-reduced-motion:reduce){.role:not(.first){opacity:0}.first{opacity:1}}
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
${tx(26,96,21,'Hi, I’m',accent,'mono')}
${tx(24,147,56,config.name[0],'#fff7df','pixel','textLength="228" lengthAdjust="spacingAndGlyphs"')}
${tx(24,190,56,config.name[1],'#fff7df','pixel','textLength="162" lengthAdjust="spacingAndGlyphs"')}
${box(194,159,14,31,accent,1,'style="animation:blink 1.12s steps(1,end) infinite"')}
<g clip-path="url(#type)">${config.roles.map((s,i)=>tx(28,222,16.2,s,accent,'mono',`class="role ${i===0?'first':''}" style="animation-delay:-${[0,9.6,4.8][i]}s"`)).join('')}</g>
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
