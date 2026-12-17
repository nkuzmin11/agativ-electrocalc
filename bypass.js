(() => {
'use strict';
const formulas = (w,offset,run,side,total,position) => {
 if (![w,offset,run,total,position].every(Number.isFinite) || Math.max(w,offset,run,total)>100000 || Math.min(w,offset,run,total)<0.01 || position<0 || position>1 || ![-1,1].includes(side)) return {error:'inputs'};
 const r=Math.PI/4, c=w/2*Math.tan(r/2);
 // The run is measured along the shorter straight edge facing the obstacle.
 const q=offset, diag=offset*Math.SQRT2, plateau=run+2*c, min=2*q+plateau+2*c;
 if(total<min-1e-10)return {error:'short',min};
 const extra=Math.max(0,total-min), leadStart=c+extra*position, leadEnd=c+extra*(1-position);
 const blank=leadStart+leadEnd+2*diag+plateau+8*c;
 const ys=side*offset, points=[[0,0],[leadStart,0],[leadStart+q,ys],[leadStart+q+plateau,ys],[total-leadEnd,0],[total,0]];
 const headings=[0,side*r,0,-side*r,0];
 const rail=sgn=>points.map(([x,y],i)=>{
  const a=headings[Math.max(0,i-1)], b=headings[Math.min(i,4)], mid=(a+b)/2, s=sgn*w/(2*Math.cos((b-a)/2));
  return [x-s*Math.sin(mid),y+s*Math.cos(mid)];
 });
 const A=rail(-1), B=rail(1), openings=[side,-side,-side,side];
 let hinge=leadStart+c;
 const cuts=openings.map((turn,i)=>{
  const h=hinge; hinge+=([diag,plateau,diag][i]??0)+2*c;
  return {h,left:h-2*c,right:h+2*c,side:turn===1?'B':'A'};
 });
 return {w,c,min,leadStart,leadEnd,run,offset,q,diag,plateau,total,blank,points,A,B,cuts};
};
if(typeof module!=='undefined'&&module.exports){module.exports=formulas;return;}
const copy={
 title:['Обхід перешкоди','Obejście przeszkody','Обход препятствия','Obstacle bypass'],
 mode:['Режим','Tryb','Режим','Mode'], offsetMode:['Зміщення лотка','Przesunięcie koryta','Смещение лотка','Tray offset'],
 width:['Ширина лотка','Szerokość koryta','Ширина лотка','Tray width'],
 shiftInput:['Зміщення по краю лотка','Przesunięcie po krawędzi koryta','Смещение по краю лотка','Offset measured at the tray edge'],
 run:['Протяжність зміщення','Długość przesuniętego odcinka','Длина смещённого участка','Bypass run'],
 setside:['Обійти','Obejdź','Обойти','Bypass on the'],
 right:['Праворуч','Z prawej','Справа','Right'],left:['Ліворуч','Z lewej','Слева','Left'],
 hint:['Заміри по борту ближче до перешкоди, із запасом. Згини по 45°.', 'Wymiary po burcie od strony przeszkody, z zapasem. Zagięcia po 45°.', 'Размеры по борту со стороны препятствия, с запасом. Сгибы по 45°.', 'Measure at the obstacle-facing edge, including clearance. Bends are 45° each.'],
 invalid:['Введи додатні розміри.','Wpisz dodatnie wymiary.','Введи положительные размеры.','Enter positive dimensions.'],
 top:['Обхід · вид згори','Obejście · widok z góry','Обход · вид сверху','Bypass · top view'],
 drawing:['Обхід перешкоди згори. Виділено відрізок, по якому міряємо протяжність зміщення.','Obejście przeszkody z góry. Zaznaczono odcinek pomiaru długości przesunięcia.','Обход препятствия сверху. Выделен участок, по которому измеряется длина смещения.','Obstacle bypass, top view. The highlighted edge is the measured bypass run.'],
 along:['Монтажна довжина','Długość montażowa','Монтажная длина','Installed length'],
 pos:['Положення обходу','Położenie obejścia','Положение обхода','Bypass position'],
 short:['Замала монтажна довжина. Мінімум:', 'Za mała długość montażowa. Minimum:', 'Недостаточная монтажная длина. Минимум:', 'Installed length too short. Minimum:'],
 leftEnd:['Початок','Początek','Начало','Start'],
 rightEnd:['Кінець','Koniec','Конец','End'],
 shift:['Бокове зміщення','Przesunięcie boczne','Боковое смещение','Lateral offset'],
 cut:['Викрійка 4 вирізів','Szablon 4 wycięć','Выкройка 4 вырезов','Four-cut pattern'],
 marks:['Усі розміри між сусідніми мітками, мм. Червоним — вирізи.','Wszystkie wymiary między sąsiednimi znacznikami, mm. Czerwone — wycięcia.','Все размеры между соседними метками, мм. Красным — вырезы.','All lengths between consecutive marks, mm. Red = notches.'],
 precise:['Точні мітки початку й кінця', 'Dokładne znaczniki początku i końca', 'Точные метки начала и конца', 'Exact start and end marks'],
 cutDrawing:['Пряма заготовка з чотирма V-вирізами. Порядок від лівого торця.','Prosty odcinek z czterema wycięciami V. Kolejność od lewej krawędzi.','Прямая заготовка с четырьмя V-вырезами. Порядок от левого края.','Flat blank with four V-notches, numbered from the left end.'],
 segments:['Довжини між стиками','Długości między zagięciami','Длины между стыками','Lengths between bends']
};
const tr=k=>copy[k][({ua:0,pl:1,ru:2,en:3})[$('language').value]??0];
const txt=k=>tr(k)||k;
const fields=[['width','bw',200],['shiftInput','bShift',185],['run','bRun',170],['along','bLength',1000]];
const labels=fields.map(([name,id,value])=>`<label><span data-b="${name}"></span><input id="${id}" type="number" step="any" inputmode="decimal" value="${value}" min="0.01"></label>`).join('');
const existing=document.querySelector('section[aria-label]');
existing.before(Object.assign(document.createElement('label'),{className:'tool-mode',innerHTML:'<span data-b="mode"></span><select id="toolMode"><option value="offset" data-b="offsetMode"></option><option value="bypass" data-b="title"></option></select>'}));
const form=document.createElement('section');form.id='bypassForm';form.hidden=true;
form.innerHTML=`<div class="grid">${labels}<label><span data-b="setside"></span><select id="bs"><option value="1" data-b="right"></option><option value="-1" data-b="left"></option></select></label>
 <label class="position-label"><span data-b="pos"></span> <output id="bPct" for="bPosition">50%</output><input id="bPosition" type="range" min="0" max="100" step="1" value="50"></label></div>
 <small id="bEnds" class="hint" hidden></small><small data-b="hint" class="hint"></small>`;
existing.after(form);
function localize(){
 document.querySelectorAll('[data-b]').forEach(n=>{
   const dimension=fields.some(([name])=>name===n.dataset.b);
   n.textContent=txt(n.dataset.b)+(dimension?', '+t('мм'):'');
 });
 form.setAttribute('aria-label',tr('title'));
}
const originalCalc=window.calc;
window.calc=function(){
 const bypass=$('toolMode').value==='bypass';
 localize();
 existing.hidden=bypass;form.hidden=!bypass;
 if(!bypass){originalCalc();return;}
 const ids=['bw','bShift','bRun','bs','bLength'];
 const values=ids.map(id=>$(id).value.trim()===''?NaN:Number($(id).value));
 const pos=+$('bPosition').value;
 $('bPct').textContent=pos+'%';
 const g=formulas(...values,pos/100);
 $('bEnds').hidden=!!g.error;
 if(!g.error){
  const starts=g.leadStart-g.c, ends=g.leadEnd-g.c;
  $('bEnds').textContent=`${tr('leftEnd')}: ${mm(starts)} · ${tr('rightEnd')}: ${mm(ends)}`;
  $('bPosition').setAttribute('aria-valuetext',`${pos}% · ${$('bEnds').textContent}`);
 }else $('bPosition').removeAttribute('aria-valuetext');

 if(g.error){
  const min=g.min?Math.ceil(g.min*100-1e-9)/100:null;
  $('out').innerHTML=`<section class="err" role="status">${g.error==='short'?tr('short')+' '+mm(min)+'.':tr('invalid')}</section>`;return;
 }
 const {w,c,run,offset,total,blank,points,A,B,cuts}=g;
 const ymin=Math.min(...A.map(v=>v[1]),...B.map(v=>v[1])), ymax=Math.max(...A.map(v=>v[1]),...B.map(v=>v[1]));
 const measuredEdge=values[3]===1?A:B;
 const scale=Math.min(304/total,117/(ymax-ymin)), X=x=>220+(x-total/2)*scale, Y=y=>149+(y-(ymin+ymax)/2)*scale;
 const xy=([x,y])=>X(x)+','+Y(y), pairs=a=>a.map(xy).join(' ');
 // SVG dimension lines project from the measured edge; the text always uses physical mm.
 const dimH=(id,x1,y1,x2,y2,y,value,color='#d9e8ef',desc='')=>{
  const mid=(x1+x2)/2, label=mm(value);
  return `<g id="${id}" data-mm="${value}" aria-label="${desc}: ${label}" fill="${color}">
   <path d="M${x1} ${y1} V${y} M${x2} ${y2} V${y}" stroke="${color}" opacity=".45"/>
   <path d="M${x1} ${y} H${x2} M${x1} ${y-4} v8 M${x2} ${y-4} v8" stroke="${color}"/>
   <text x="${mid}" y="${y-6}" text-anchor="middle" paint-order="stroke" stroke="#111e29" stroke-width="3" font-size="15" font-weight="700">${label}</text>
  </g>`;
 };
 const dimV=(id,x1,y1,x2,y2,x,value,color='#d9e8ef',desc='')=>{
  const mid=(y1+y2)/2, xt=x+(x<210?-7:15), label=mm(value);
  return `<g id="${id}" data-mm="${value}" aria-label="${desc}: ${label}" fill="${color}">
   <path d="M${x1} ${y1} H${x} M${x2} ${y2} H${x}" stroke="${color}" opacity=".45"/>
   <path d="M${x} ${y1} V${y2} M${x-4} ${y1} h8 M${x-4} ${y2} h8" stroke="${color}"/>
   <text x="${xt}" y="${mid}" transform="rotate(-90 ${xt} ${mid})" text-anchor="middle" paint-order="stroke" stroke="#111e29" stroke-width="3" font-size="15" font-weight="700">${label}</text>
  </g>`;
 };
 const numbers=cuts.map((_,i)=>`<line x1="${X(A[i+1][0])}" y1="${Y(A[i+1][1])}" x2="${X(B[i+1][0])}" y2="${Y(B[i+1][1])}" stroke="#eaf1f5" stroke-dasharray="3 2"/><circle cx="${X(points[i+1][0])}" cy="${Y(points[i+1][1])}" r="8" fill="#eaf1f5"/><text x="${X(points[i+1][0])}" y="${Y(points[i+1][1])}" dominant-baseline="central" text-anchor="middle" fill="#101923" font-weight="800" font-size="10">${i+1}</text>`).join('');
 const short=n=>n.toLocaleString(LOCALES[language],{maximumFractionDigits:1});
 const shortmm=n=>short(n)+' '+t('мм');
 const S=Math.min(344/blank,76/w), start=210-blank*S/2, xp=x=>start+x*S, ay=116-w*S/2, by=116+w*S/2;
 const upper=cuts.map((v,i)=>[v,i]).filter(([v])=>v.side==='A'), lower=cuts.map((v,i)=>[v,i]).filter(([v])=>v.side==='B');
 const notch=(v,i)=>{const edge=v.side==='A'?ay:by, tip=v.side==='A'?by:ay;return `<path id="notch${i+1}" d="M${xp(v.left)} ${edge} L${xp(v.h)} ${tip} L${xp(v.right)} ${edge} Z" fill="url(#obCutHatch)" stroke="#fb7185" stroke-width="1.5"/>`;};
 const notches=cuts.map(notch).join('');
 const chain=(side,entries)=>{
  const top=side==='A', edge=top?ay:by, baseline=top?59:173, labelY=top?29:207;
  const railColor=top?'#5eead4':'#fbbf24';
  const boundaries=[0,...entries.flatMap(([v])=>[v.left,v.right]),blank];
  const parts=boundaries.slice(1).map((right,i)=>{
   const left=boundaries[i], len=Math.max(0,right-left), label=short(len), x1=xp(left),x2=xp(right), mid=(x1+x2)/2;
   return {i,left,right,len,label,x1,x2,mid,x:mid,hw:(label.length*8.6+6)/2,color:i%2?'#fda4af':railColor};
  });
  // Fit labels left to right with enough room. A short dimension uses a small leader.
  let cursor=8;
  for(const p of parts){p.x=Math.max(p.mid,cursor+p.hw);cursor=p.x+p.hw+5;}
  cursor=412;
  for(const p of [...parts].reverse()){p.x=Math.min(p.x,cursor-p.hw);cursor=p.x-p.hw-5;}
  let guides=boundaries.map(n=>`<path d="M${xp(n)} ${edge} V${baseline} m0 -4 v8" stroke="${railColor}" stroke-width="1" opacity=".65"/>`).join('');
  return `<g id="patChain${side}">${guides}${parts.map(p=>`<g id="chain${side}${p.i}" data-mm="${p.len}" data-from="${p.left}" data-to="${p.right}" fill="${p.color}">
    <path d="M${p.x1} ${baseline} H${p.x2}" stroke="${p.color}" stroke-width="1.7"/>
    <path d="M${p.mid} ${baseline} L${p.x} ${labelY+(top?9:-14)}" stroke="${p.color}" opacity=".72" fill="none" stroke-width="1"/>
    <text x="${p.x}" y="${labelY}" text-anchor="middle" font-size="16" font-weight="800" paint-order="stroke" stroke="#111e29" stroke-width="3">${p.label}</text>
  </g>`).join('')}</g>`;
 };
 const labelsOnPattern=chain('A',upper)+chain('B',lower);
 const markList=cuts.map((v,i)=>`<div class="cut-step"><b class="key-${v.side.toLowerCase()}">${i+1} · ${t('Борт '+v.side)}</b><span id="obCut${i+1}" data-left="${v.left}" data-right="${v.right}">${f(v.left)} – ${f(v.right)}</span></div>`).join('');
 const lengths=points.slice(1).map((_,i)=>[A,B].map(rail=>Math.hypot(rail[i+1][0]-rail[i][0],rail[i+1][1]-rail[i][1])));
 const rows=lengths.map(([a,b],i)=>`<tr><td>${i} → ${i+1}</td><td>${f(a)}</td><td>${f(b)}</td></tr>`).join('');
 // Put rail measurements parallel to their own segment, separated from nearby labels.
 const occupied=[];
 const segmentDims=[A,B].map((rail,j)=>rail.slice(1).map((p,i)=>{
  const a=rail[i], x0=X((p[0]+a[0])/2),y0=Y((p[1]+a[1])/2);
  // A zero-length end segment still has a horizontal direction.
  const dx=p[0]-a[0], dy=p[1]-a[1], theta=Math.hypot(dx,dy)<1e-8?0:Math.atan2(dy,dx);
  const cos=Math.cos(theta), sin=Math.sin(theta), side=j===0?-1:1;
  const value=lengths[i][j], label=f(value), color=j===0?'#5eead4':'#fbbf24';
  const fontsize=15, tw=label.length*8.4+3, th=15;
  const hw=(Math.abs(tw*cos)+Math.abs(th*sin))/2, hh=(Math.abs(tw*sin)+Math.abs(th*cos))/2;
  let best=null, score=Infinity;
  for(const pad of [15,25,36,47,59,71,84,97])for(const along of [0,-15,15,-30,30,-44,44]){
   const x=x0-side*sin*pad+cos*along, y=y0+side*cos*pad+sin*along;
   const box=[x-hw,y-hh,x+hw,y+hh];
   if(box[0]<42||box[2]>400||box[1]<56||box[3]>247)continue;
   const hits=occupied.filter(b=>box[0]<b[2]+2&&box[2]>b[0]-2&&box[1]<b[3]+2&&box[3]>b[1]-2).length;
   const cost=hits*500+(pad-15)*1.5+Math.abs(along)*2;
   if(cost<score){score=cost;best={x,y,pad,along,box};}
  }
  if(!best)best={x:x0,y:y0+side*15,pad:15,along:0,box:[x0-hw,y0+side*15-hh,x0+hw,y0+side*15+hh]};
  occupied.push(best.box);
  const {x,y,pad,along}=best;
  const leader=pad>15||along!==0||Math.hypot(dx,dy)*scale<29;
  return `<g id="seg${j===0?'A':'B'}${i}" data-mm="${value}" aria-label="${j===0?'A':'B'} ${i}–${i+1}: ${mm(value)}">
    ${leader?`<path d="M${x0} ${y0} L${x} ${y}" stroke="${color}" stroke-width="1" opacity=".6" stroke-dasharray="2 2"/>`:''}
    <text x="${x}" y="${y}" transform="rotate(${theta*180/Math.PI} ${x} ${y})" text-anchor="middle" dominant-baseline="central" fill="${color}" paint-order="stroke" stroke="#111e29" stroke-width="4" font-size="${fontsize}" font-weight="800">${label}</text>
  </g>`;
 }).join('')).join('');
 const shiftFrom=measuredEdge[5], shiftTo=measuredEdge[3];
 $('out').innerHTML=`<section id="obstacleResult"><div class="drawing-head"><h2>${tr('top')}</h2><a href="#pattern" class="pattern-link">${t('До викрійки ↓')}</a></div>
 <div class="metrics"><div><small>${tr('along')}</small><strong>${mm(total)}</strong></div><div><small>${tr('shift')}</small><strong>${mm(offset)}</strong></div><div><small>${tr('run')}</small><strong>${mm(run)}</strong></div></div>
 <svg class="drawing-canvas" viewBox="0 0 440 309" role="img" aria-label="${tr('drawing')}">
  <line x1="${X(0)}" y1="${Y(0)}" x2="${X(total)}" y2="${Y(0)}" stroke="#91a9b5" stroke-dasharray="4 4"/>
  <polygon points="${pairs(A.concat([...B].reverse()))}" fill="#355164"/>
  <polyline points="${pairs(A)}" fill="none" stroke="#5eead4" stroke-width="1.6"/><polyline points="${pairs(B)}" fill="none" stroke="#fbbf24" stroke-width="1.6"/>
  <path id="measuredRun" d="M${xy(measuredEdge[2])} L${xy(measuredEdge[3])}" fill="none" stroke="#fda4af" stroke-width="3"/>
  ${numbers}<text x="${X(0)}" y="${Y(0)-w*scale/2-5}" fill="#eaf1f5" font-size="12">0 →</text><text x="${X(total)}" y="${Y(0)-w*scale/2-5}" text-anchor="end" fill="#eaf1f5" font-size="12">5</text>
  ${dimH('planLength',X(0),Y(B[0][1]),X(total),Y(B[5][1]),294,total,'#d9e8ef',tr('along'))}
  ${dimV('planWidth',X(0),Y(A[0][1]),X(0),Y(B[0][1]),31,w,'#d9e8ef',tr('width'))}
  ${dimV('planOffset',X(shiftFrom[0]),Y(shiftFrom[1]),X(shiftTo[0]),Y(shiftTo[1]),408,offset,'#5eead4',tr('shift'))}
  ${dimH('planRun',X(measuredEdge[2][0]),Y(measuredEdge[2][1]),X(measuredEdge[3][0]),Y(measuredEdge[3][1]),values[3]===1?41:263,run,'#fda4af',tr('run'))}
  <text id="planAngle" x="20" y="24" fill="#d9e8ef" font-size="14" font-weight="700">4 × 45°</text><text x="421" y="24" text-anchor="end" fill="#d9e8ef" font-size="13">${t('мм')}</text>
  ${segmentDims}
 </svg><div class="drawing-key"><span class="key-a">${t('Борт A')}</span><span class="key-b">${t('Борт B')}</span><span style="color:#fda4af">━ ${tr('run')}: ${mm(run)}</span></div>
 <details><summary>${tr('segments')} · ${t('мм')}</summary><table><thead><tr><th></th><th>${t('Борт A')}</th><th>${t('Борт B')}</th></tr></thead><tbody>${rows}</tbody></table></details></section>
 <section class="pattern-box" id="pattern"><h2>${tr('cut')}</h2>
 <div class="zoom-controls" role="group" aria-label="${t('Масштаб викрійки')}"><button type="button" id="zoomOut" aria-label="${t('Зменшити масштаб')}">−</button><output id="zoomValue">100%</output><button type="button" id="zoomIn" aria-label="${t('Збільшити масштаб')}">+</button><button type="button" id="zoomReset">${t('Вписати')}</button></div>
 <div id="drawingWindow" class="drawing-window" role="region" aria-label="${t('Прокручувана викрійка')}" tabindex="0">
 <svg id="drawingCanvas" class="drawing-canvas" viewBox="0 0 420 257" role="img" aria-label="${tr('cutDrawing')}">
 <defs><pattern id="obCutHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#663143"/><path d="M0 0 V6" stroke="#fb7185" stroke-width="2"/></pattern></defs>
 <rect x="${start}" y="${ay}" width="${blank*S}" height="${w*S}" fill="#314858" stroke="#d5e5ee"/><path d="M${start} ${ay} H${xp(blank)}" stroke="#5eead4"/><path d="M${start} ${by} H${xp(blank)}" stroke="#fbbf24"/>${notches}
 ${labelsOnPattern}
 <text x="${start-7}" y="${ay-5}" fill="#5eead4" font-size="14" font-weight="800" text-anchor="end">A</text>
 <text x="${start-7}" y="${by+12}" fill="#fbbf24" font-size="14" font-weight="800" text-anchor="end">B</text>

 <g id="patLength" data-mm="${blank}" fill="#d9e8ef">
  <path d="M${start} ${by} V245 M${xp(blank)} ${by} V245" stroke="#d9e8ef" opacity=".4"/>
  <path d="M${start} 245 H${xp(blank)} M${start} 241 v8 M${xp(blank)} 241 v8" stroke="#d9e8ef"/>
  <text x="210" y="238" text-anchor="middle" font-weight="800" stroke="#111e29" stroke-width="3" paint-order="stroke" font-size="16">${shortmm(blank)}</text>
 </g></svg></div>
 <small id="zoomHint" class="hint" hidden>${t('Гортай викрійку пальцем.')}</small>
 <small>${tr('marks')}</small>
 <details><summary>${tr('precise')}</summary><p>${t('Заготовка:')} <strong id="blankLength">${mm(blank)}</strong> · ${t('Кожен V-виріз:')} ${mm(4*c)}</p><div class="cut-list">${markList}</div></details>
 <small>${t('Теоретична викрійка без припусків. Перед різанням звір розміри на лотку.')}</small></section>`;
 $('zoomIn').onclick=()=>applyZoom(zoomIndex+1,true);
 $('zoomOut').onclick=()=>applyZoom(zoomIndex-1,true);
 $('zoomReset').onclick=()=>applyZoom(0,false);
 applyZoom(zoomIndex,false);
};
$('toolMode').addEventListener('change',()=>{zoomIndex=0;window.calc();});
form.addEventListener('input',()=>window.calc());
window.calc();
})();
