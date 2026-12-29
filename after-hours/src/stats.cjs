const {svg,tx,img,heading,save,box,line,accent,white,dim,bg}=require('./svg.cjs');
const colors={HTML:'#f06435',TypeScript:'#458ee7',CSS:'#8c69e3',JavaScript:'#f6de63',EJS:'#bf366b',SCSS:'#dc74a7',Python:'#4583af',Rust:'#df996b',Java:'#d5704e'};
module.exports=function(data){
 const css=`
 @keyframes fill{from{transform:scaleX(.72)}to{transform:scaleX(1)}}
 @keyframes shine{0%,62%{transform:translateX(-130px)}92%,100%{transform:translateX(510px)}}
 @keyframes fire{0%,100%{transform:scale(1)}36%{transform:scale(.96,1.08)}67%{transform:scale(1.05,.92)}}
 @keyframes float{0%,100%{transform:translateY(1px)}50%{transform:translateY(-4px)}}
 @keyframes star{0%,65%,100%{opacity:0}80%{opacity:1}}
 .fire{transform-origin:28px 54px;animation:fire 1s ease infinite}
 .star{animation:star 3.2s linear infinite}
 .drift{animation:float 3.5s ease-in-out infinite}`;
 const defs=`<filter id="blackKey" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 1.5 2 1 0 -0.55"/></filter><clipPath id="bar"><rect x="4" y="64" width="449" height="15" rx="7.5"/></clipPath>
 <linearGradient id="shine"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".44"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
 const words=data.languages.map(a=>a.join(' ')+'%').join(', ');
 // Use smaller headings only in this split panel. Keep the other sections unchanged.
 const panelTitle=(symbol,label,x)=>`<g transform="translate(${x} 5) scale(.9)">${heading(symbol,label,0,0)}</g>`;
 let bars='',labels='',left=4;
 const col=i=>colors[data.languages[i][0]]||['#ffaf79','#4391ed','#c2a1ff','#fdd959','#dd4e74','#42cbb2'][i];
 data.languages.forEach(([lang,v],i)=>{
   let w=449*v/100;
   bars+=box(left,64,i===5?Math.max(1,454-left):w+.5,15,col(i));left+=w;
   // Two 210-unit columns with a 29-unit gutter, aligned to the ends of the bar.
   const x=i<3?4:243, y=117+i%3*36;
   const name=lang.length>12?lang.slice(0,11)+'…':lang;
   labels+=`<circle cx="${x+7}" cy="${y-6}" r="7" fill="${col(i)}"/>`+tx(x+23,y,18.6,name,white)+tx(x+210,y,17.4,v.toFixed(2)+'%',dim,'mono','text-anchor="end"');
 });
 const first=panelTitle('layers','Languages',4)+`<g clip-path="url(#bar)"><g style="animation:fill 1.25s ease-out">${bars}</g>${box(-95,64,90,15,'url(#shine)',0,'style="animation:shine 8.4s ease infinite"')}</g>`+labels;
 let second=panelTitle('chart','GitHub stats',3);
 const info=[['commit',data.total,'Contributions'],['flame',data.current,'Current streak'],['cup',data.longest,'Longest streak']];
 info.forEach(([icon,n,title],i)=>{
   let x=67+i*162;
   second+=`<g transform="translate(${x} 87) scale(.85) translate(-29 -29)"><g class="${i===1?'fire':'drift'}" style="animation-delay:-${i*.8}s">${img(icon+'.png',0,0,58,58,'filter="url(#blackKey)"')}
     ${i===2?'<path class="star" d="M54 2v14M47 9h14M0 29h10M5 24v10" stroke="#fff4b9" stroke-width="3"/>':''}</g></g>`;
   second+=tx(x,156,39,Number(n).toLocaleString('en-US'),'#fff7e4','title','text-anchor="middle"')+tx(x,188,18.5,title,'#cbd8df','title','text-anchor="middle"');
 });
 const description=info.map(e=>e[2]+' '+e[1]).join(', ')+'. '+words;
 const card=box(4,1,992,1.3,line)+`<g transform="translate(0 30)">${first}${box(485,0,1.3,195,line)}<g transform="translate(520 0)">${second}</g></g>`;
 save('activity',svg(1000,238,description,card,css,['title','mono'],defs));
 save('activity-small',svg(500,462,description,`<g transform="translate(20 14)">${first}</g>${box(20,234,460,1.2,line)}<g transform="translate(20 256)">${second}</g>`,css,['title','mono'],defs));
};
