// Lengths are measured along the outside rail to the common corner.
function bendGeometry(w,a,b,degrees,side){
 if(![w,a,b,degrees].every(Number.isFinite)||Math.min(w,a,b)<0.01||Math.max(w,a,b)>1000000||![1,-1].includes(side)||degrees<=0||degrees>=180)return null;
 const r=degrees*Math.PI/180,c=Math.cos(r),s=Math.sin(r),d=w*Math.tan(r/2);
 if(!Number.isFinite(d+a+b))return null;
 if(Math.min(a,b)<d-1e-9)return {min:d};
 const after=b-d/2, before=a-d/2;
 return {c,s,d,X:side*after*s,Y:before+after*c,inner:[Math.max(0,a-d),Math.max(0,b-d)],
  cut:{side:side===1?'B':'A',h:a,left:Math.max(0,a-d),right:Math.min(a+b,a+d)},blank:a+b};
}
if(typeof module!=='undefined')module.exports=bendGeometry;
else (()=>{
const copy={
 mode:['Довільний кут','Dowolny kąt','Произвольный угол','Custom angle'],
 outer:['Зовнішній борт','Bok zewnętrzny','Внешний борт','Outer side'],
 before:['До повороту','Przed zakrętem','До поворота','Before turn'],
 after:['Після повороту','Za zakrętem','После поворота','After turn'],
 angle:['Кут повороту','Kąt skrętu','Угол поворота','Turn angle'],
 centers:['Середини торців','Środki końców','Середины торцов','End midpoints'],
 units:['Розміри в мм','Wymiary w mm','Размеры в мм','Dimensions in mm'],
 invalid:['Введіть додатні розміри','Podaj dodatnie wymiary','Введите положительные размеры','Enter positive dimensions'],
 min:['Мінімум до і після повороту','Minimum przed i za zakrętem','Минимум до и после поворота','Minimum before and after turn']
};
const tr=k=>copy[k][['ua','pl','ru','en'].indexOf(language)];
const mode=$('toolMode'),direction=$('bs'),form=document.createElement('section');
mode.add(new Option(tr('mode'),'bend'));
form.id='bendForm';form.hidden=true;
const input=(id,n)=>`<label><span id="${id}Title"></span><input id="${id}" type="text" inputmode="decimal" value="${n}"></label>`;
form.innerHTML=`<div class="bendPair">${input('bendWidth',100)}<div><span id="bendTurn"></span><div id="turnButtons" role="group" aria-labelledby="bendTurn"><button type="button"></button><button type="button"></button></div></div></div>
<h3 id="outer"></h3><div class="bendPair">${input('before',500)}${input('after',450)}</div>
<label class="position-label"><span id="bendCaption"></span><output id="bendValue"></output><input id="degrees" type="range" min="1" max="179" value="60" step="1"></label>`;
direction.parentElement.after(form);
const buttons=[...$('turnButtons').children];
buttons.forEach((el,i)=>el.onclick=()=>{direction.selectedIndex=i;window.calc()});
form.oninput=()=>window.calc();
const original=window.calc;
window.calc=function(){
 const active=mode.value==='bend';
 mode.querySelector('[value=bend]').textContent=tr('mode');
 form.hidden=!active;direction.parentElement.hidden=active;
 if(!active)return original();
 document.querySelector('section[data-a]').hidden=true;$('bypassForm').hidden=true;
 // Refresh shared controls when changing languages without rendering the other modes.
 localizeTrayControls();
 const side=+direction.value,right=side===1,alpha=+$('degrees').value;
 const teal='#5eead4',gold='#fbbf24',outside=right?teal:gold,inside=right?gold:teal;
 $('bendWidthTitle').textContent=t('Ширина, мм');
 $('bendTurn').textContent=direction.previousElementSibling.textContent;
 buttons.forEach((el,i)=>{el.textContent=direction.options[i].textContent;el.setAttribute('aria-pressed',direction.selectedIndex===i)});
 $('outer').textContent=tr('outer')+(right?' A':' B');$('outer').style.color=outside;
 for(const k of ['before','after'])$(k+'Title').textContent=tr(k)+', '+t('мм');
 $('bendCaption').textContent=tr('angle');$('bendValue').textContent=alpha+'°';
 $('degrees').setAttribute('aria-valuetext',alpha+'°');
 const [w,a,b]=['bendWidth','before','after'].map(id=>{
  const raw=$(id).value.trim();return /^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(raw)?Number(raw.replace(',','.')):NaN;
 });
 const g=bendGeometry(w,a,b,alpha,side);
 if(!g||g.min!==undefined){
  $('out').innerHTML='<section role="alert" class="err">'+(!g?tr('invalid')+" (0.01–1000000 "+t("мм")+")":tr('min')+' '+String(Math.ceil((g.min-1e-9)*100)/100)+" "+t("мм"))+'</section>';return;
 }
 const {c,s,d,X,Y,inner,cut,blank}=g;
 // Work in right-turn coordinates, then reflect x only, never the glyphs.
 const endX=Math.abs(X),ox=endX-w*c/2,ix=endX+w*c/2,oy=Y+w*s/2,iy=Y-w*s/2;
 const top=Math.max(a,oy),bottom=Math.min(0,iy);
 const scale=Math.min(234/(Math.max(w/2,ox,ix)+w/2),284/(top-bottom));
 const x0=157-(Math.max(w/2,ox,ix)-w/2)*scale/2,y0=320+bottom*scale;
 const flip=v=>right?v:348-v,px=v=>x0+scale*v,py=v=>y0-scale*v;
 const l=px(-w/2),h=px(w/2),k=py(a),m=py(inner[0]),ex=px(endX),ey=py(Y);
 const outerPath=`M${l} ${y0}V${k}L${px(ox)} ${py(oy)}`;
 const innerPath=`M${h} ${y0}V${m}L${px(ix)} ${py(iy)}`;
 const text=(x,y,v,color='#eef5fa',angle=0,size=16)=>`<text transform="translate(${flip(x)} ${y}) rotate(${angle===-90?-90:side*angle})" fill="${color}" font-size="${size}">${v}</text>`;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const busy=[],labels=[];
 function place(x,y,val,color,angle=0,size=16){
  const rad=angle*Math.PI/180,half=String(val).length*size*.33+3;
  const dx=Math.abs(Math.cos(rad))*half+Math.abs(Math.sin(rad))*10,dy=Math.abs(Math.sin(rad))*half+Math.abs(Math.cos(rad))*10;
  for(let r=0;r<400;r+=10)for(let i=0;i<12;i++){
   const u=clamp(x+r*Math.cos(i*Math.PI/6),dx+2,302-dx),v=clamp(y+r*Math.sin(i*Math.PI/6),dy+3,350-dy);
   if(busy.some(([a,b,w,h])=>Math.abs(u-a)<w+dx&&Math.abs(v-b)<h+dy))continue;
   busy.push([u,v,dx,dy]);
   if(Math.hypot(u-x,v-y)>24)labels.push(`<path d="M${flip(x)} ${y}L${flip(u)} ${v}" stroke="${color}" opacity=".75"/>`);
   labels.push(text(u,v,val,color,angle,size));return;
  }
 }
 place(x0,y0+18,t('Початок'),'white',0,14);
 place(ex,py(oy)-19,t('Кінець'),'white',0,14);
 place(l-16,(y0+k)/2,f(a),outside,-90);
 place(h+16,(y0+m)/2,f(inner[0]),inside,-90);
 const rot=alpha-90;
 place((l+px(ox))/2-17*c,(k+py(oy))/2-17*s,f(b),outside,rot);
 place((h+px(ix))/2+17*c,(m+py(iy))/2+17*s,f(inner[1]),inside,rot);
 const radius=Math.min(42,b*scale*.45,k-5),half=alpha*Math.PI/360;
 place(l+62*Math.sin(half),k-62*Math.cos(half),alpha+'°','white',0,15);
 const arrow=Math.min(34,(a-d/2)*scale*.55);
 $('out').innerHTML=`<section id="bendPlan"><div class="drawing-head"><h2>${t('Вид згори')}</h2><small>${tr('units')}</small></div>
 <svg class="drawing-canvas" role="img" aria-label="${tr('mode')} ${alpha}° · ${direction.selectedOptions[0].textContent}" viewBox="0 0 348 385">
 <g transform="${right?'':'translate(348 0) scale(-1 1)'}" fill="none">
 <path d="M${x0} ${y0}H316 M${ex} ${ey}H316 M${x0} ${y0}V371 M${ex} ${ey}V371" stroke="#819bab" stroke-dasharray="4 4"/>
 <path d="M310 ${ey}V${y0} M305 ${ey}h10 M305 ${y0}h10 M${x0} 365H${ex} M${x0} 360v10 M${ex} 360v10" stroke="#d5e5ee"/>
 <path d="${outerPath}L${px(ix)} ${py(iy)}L${h} ${m}V${y0}Z" fill="#324957" stroke="#eaf1f5"/>
 <path d="${outerPath}" stroke="${outside}" stroke-width="2.5"/><path d="${innerPath}" stroke="${inside}" stroke-width="2.5"/>
 <path d="M${x0} ${y0}V${py(a-d/2)}L${ex} ${ey}" stroke="#b8ced8" stroke-dasharray="6 5"/>
 ${arrow>12?`<path d="M${x0} ${y0-arrow*.5}v-${arrow}m-5 6 5-6 5 6" stroke="white" stroke-width="2"/>`:''}
 <path d="M${l} ${k}V${Math.max(4,k-80)} M${l} ${k-radius}A${radius} ${radius} 0 0 1 ${l+radius*s} ${k-radius*c}" stroke="white" stroke-width="1.5"/>
 <circle cx="${x0}" cy="${y0}" r="5" fill="white"/><circle cx="${ex}" cy="${ey}" r="5" fill="white"/></g>
 ${labels.join('')}${text(328,clamp((y0+ey)/2,59,315),'Y = '+f(Y),'white',-90)}${text((x0+ex)/2,365,'X = '+f(X))}</svg>
 <div class="drawing-key"><span class="key-a">${t('Борт A')}</span><span class="key-b">${t('Борт B')}</span><span>● ${tr('centers')}</span></div></section>${trayPattern(w,blank,[cut])}`;
 bindPatternZoom();
};
window.calc();
})();
