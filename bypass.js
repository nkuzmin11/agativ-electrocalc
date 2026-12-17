(() => {
'use strict';
const formulas = (w,offset,run,side) => {
 if (![w,offset,run].every(Number.isFinite) || Math.max(w,offset,run)>100000 || Math.min(w,offset,run)<0.01 || ![-1,1].includes(side)) return {error:'inputs'};
 const r=Math.PI/4, c=w/2*Math.tan(r/2);
 // The run is measured along the shorter straight edge facing the obstacle.
 const lead=50+c, q=offset, diag=offset*Math.SQRT2;
 const plateau=run+2*c, total=2*lead+2*q+plateau, blank=2*lead+2*diag+plateau+8*c;
 const ys=side*offset, points=[[0,0],[lead,0],[lead+q,ys],[lead+q+plateau,ys],[total-lead,0],[total,0]];
 const headings=[0,side*r,0,-side*r,0];
 const rail=sgn=>points.map(([x,y],i)=>{
  const a=headings[Math.max(0,i-1)], b=headings[Math.min(i,4)], mid=(a+b)/2, s=sgn*w/(2*Math.cos((b-a)/2));
  return [x-s*Math.sin(mid),y+s*Math.cos(mid)];
 });
 const A=rail(-1), B=rail(1), openings=[side,-side,-side,side];
 let hinge=lead+c;
 const cuts=openings.map((turn,i)=>{
  const h=hinge; hinge+=([diag,plateau,diag][i]??0)+2*c;
  return {h,left:h-2*c,right:h+2*c,side:turn===1?'B':'A'};
 });
 return {w,c,lead,run,offset,q,diag,plateau,total,blank,points,A,B,cuts};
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
 shift:['Бокове зміщення','Przesunięcie boczne','Боковое смещение','Lateral offset'],
 cut:['Викрійка 4 вирізів','Szablon 4 wycięć','Выкройка 4 вырезов','Four-cut pattern'],
 cutDrawing:['Пряма заготовка з чотирма V-вирізами. Порядок від лівого торця.','Prosty odcinek z czterema wycięciami V. Kolejność od lewej krawędzi.','Прямая заготовка с четырьмя V-вырезами. Порядок от левого края.','Flat blank with four V-notches, numbered from the left end.'],
 segments:['Довжини між стиками','Długości między zagięciami','Длины между стыками','Lengths between bends']
};
const tr=k=>copy[k][({ua:0,pl:1,ru:2,en:3})[$('language').value]??0];
const txt=k=>tr(k)||k;
const fields=[['width','bw',200],['shiftInput','bShift',185],['run','bRun',170]];
const labels=fields.map(([name,id,value])=>`<label><span data-b="${name}"></span><input id="${id}" type="number" step="any" inputmode="decimal" value="${value}" min="0.01"></label>`).join('');
const existing=document.querySelector('section[aria-label]');
existing.before(Object.assign(document.createElement('label'),{className:'tool-mode',innerHTML:'<span data-b="mode"></span><select id="toolMode"><option value="offset" data-b="offsetMode"></option><option value="bypass" data-b="title"></option></select>'}));
const form=document.createElement('section');form.id='bypassForm';form.hidden=true;
form.innerHTML=`<div class="grid">${labels}<label><span data-b="setside"></span><select id="bs"><option value="1" data-b="right"></option><option value="-1" data-b="left"></option></select></label></div><small data-b="hint" class="hint"></small>`;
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
 const ids=['bw','bShift','bRun','bs'];
 const values=ids.map(id=>$(id).value.trim()===''?NaN:Number($(id).value));
 const g=formulas(...values);
 if(g.error){
  $('out').innerHTML=`<section class="err" role="status">${tr('invalid')}</section>`;return;
 }
 const {w,c,run,offset,total,blank,points,A,B,cuts}=g;
 const ymin=Math.min(...A.map(v=>v[1]),...B.map(v=>v[1])), ymax=Math.max(...A.map(v=>v[1]),...B.map(v=>v[1]));
 const measuredEdge=values[3]===1?A:B;
 const scale=Math.min(384/total,156/(ymax-ymin)), X=x=>210+(x-total/2)*scale, Y=y=>114+(y-(ymin+ymax)/2)*scale;
 const xy=([x,y])=>X(x)+','+Y(y), pairs=a=>a.map(xy).join(' ');
 const numbers=cuts.map((_,i)=>`<line x1="${X(A[i+1][0])}" y1="${Y(A[i+1][1])}" x2="${X(B[i+1][0])}" y2="${Y(B[i+1][1])}" stroke="#eaf1f5" stroke-dasharray="3 2"/><circle cx="${X(points[i+1][0])}" cy="${Y(points[i+1][1])}" r="8" fill="#eaf1f5"/><text x="${X(points[i+1][0])}" y="${Y(points[i+1][1])}" dominant-baseline="central" text-anchor="middle" fill="#101923" font-weight="800" font-size="10">${i+1}</text>`).join('');
 const S=Math.min(378/blank,74/w), start=210-blank*S/2, xp=x=>start+x*S, ay=87-w*S/2, by=87+w*S/2;
 const notches=cuts.map((v,i)=>{
  const top=v.side==='A', edge=top?ay:by, tip=top?by:ay, label=top?27:147;
  return `<path id="notch${i+1}" d="M${xp(v.left)} ${edge} L${xp(v.h)} ${tip} L${xp(v.right)} ${edge} Z" fill="url(#obCutHatch)" stroke="#fb7185" stroke-width="1.5"/><path d="M${xp(v.h)} ${edge} V${label+(top?5:-14)}" stroke="#9baebb" stroke-dasharray="3 3"/><text x="${xp(v.h)}" y="${label}" text-anchor="middle" font-size="13" fill="${top?'#5eead4':'#fbbf24'}">${i+1} · ${v.side}</text>`;
 }).join('');
 const markList=cuts.map((v,i)=>`<div class="cut-step"><b class="key-${v.side.toLowerCase()}">${i+1} · ${t('Борт '+v.side)}</b><span id="obCut${i+1}" data-left="${v.left}" data-right="${v.right}">${f(v.left)} – ${f(v.right)}</span></div>`).join('');
 const rows=points.slice(1).map((_,i)=>{
   const measure=rail=>Math.hypot(rail[i+1][0]-rail[i][0],rail[i+1][1]-rail[i][1]);
   return `<tr><td>${i} → ${i+1}</td><td>${f(measure(A))}</td><td>${f(measure(B))}</td></tr>`;
 }).join('');
 $('out').innerHTML=`<section id="obstacleResult"><div class="drawing-head"><h2>${tr('top')}</h2><a href="#pattern" class="pattern-link">${t('До викрійки ↓')}</a></div>
 <div class="metrics"><div><small>${tr('along')}</small><strong>${mm(total)}</strong></div><div><small>${tr('shift')}</small><strong>${mm(offset)}</strong></div><div><small>${tr('run')}</small><strong>${mm(run)}</strong></div></div>
 <svg class="drawing-canvas" viewBox="0 0 420 233" role="img" aria-label="${tr('drawing')}">
  <line x1="${X(0)}" y1="${Y(0)}" x2="${X(total)}" y2="${Y(0)}" stroke="#91a9b5" stroke-dasharray="4 4"/>
  <polygon points="${pairs(A.concat([...B].reverse()))}" fill="#355164"/>
  <polyline points="${pairs(A)}" fill="none" stroke="#5eead4" stroke-width="1.6"/><polyline points="${pairs(B)}" fill="none" stroke="#fbbf24" stroke-width="1.6"/>
  <path id="measuredRun" d="M${xy(measuredEdge[2])} L${xy(measuredEdge[3])}" fill="none" stroke="#fda4af" stroke-width="3"/>
  ${numbers}<text x="${X(0)}" y="${Y(0)-w*scale/2-5}" fill="#eaf1f5" font-size="12">0 →</text><text x="${X(total)}" y="${Y(0)-w*scale/2-5}" text-anchor="end" fill="#eaf1f5" font-size="12">5</text>
  <path d="M${X(0)} 207 H${X(total)} M${X(0)} 202 v10 M${X(total)} 202 v10" stroke="#b9c9d4"/>
  <text x="210" y="225" text-anchor="middle" fill="#eaf1f5" font-size="13">${mm(total)}</text>
 </svg><div class="drawing-key"><span class="key-a">${t('Борт A')}</span><span class="key-b">${t('Борт B')}</span><span style="color:#fda4af">━ ${tr('run')}: ${mm(run)}</span></div>
 <details><summary>${tr('segments')} · ${t('мм')}</summary><table><thead><tr><th></th><th>${t('Борт A')}</th><th>${t('Борт B')}</th></tr></thead><tbody>${rows}</tbody></table></details></section>
 <section class="pattern-box" id="pattern"><h2>${tr('cut')}</h2><p>${t('Заготовка:')} <strong id="blankLength">${mm(blank)}</strong> · ${t('Кожен V-виріз:')} <strong id="notchWidth">${mm(4*c)}</strong></p>
 <div class="zoom-controls" role="group" aria-label="${t('Масштаб викрійки')}"><button type="button" id="zoomOut" aria-label="${t('Зменшити масштаб')}">−</button><output id="zoomValue">100%</output><button type="button" id="zoomIn" aria-label="${t('Збільшити масштаб')}">+</button><button type="button" id="zoomReset">${t('Вписати')}</button></div>
 <div id="drawingWindow" class="drawing-window" role="region" aria-label="${t('Прокручувана викрійка')}" tabindex="0">
 <svg id="drawingCanvas" class="drawing-canvas" viewBox="0 0 420 167" role="img" aria-label="${tr('cutDrawing')}">
 <defs><pattern id="obCutHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#663143"/><path d="M0 0 V6" stroke="#fb7185" stroke-width="2"/></pattern></defs>
 <rect x="${start}" y="${ay}" width="${blank*S}" height="${w*S}" fill="#314858" stroke="#d5e5ee"/><path d="M${start} ${ay} H${xp(blank)}" stroke="#5eead4"/><path d="M${start} ${by} H${xp(blank)}" stroke="#fbbf24"/>${notches}
 <text x="${start}" y="148" fill="#eaf1f5" text-anchor="end" font-size="12">0</text></svg></div>
 <small id="zoomHint" class="hint" hidden>${t('Гортай викрійку пальцем.')}</small>
 <p>${t('Виріж червоні клини. Мітки в мм від лівого торця (0):')}</p><div class="cut-list">${markList}</div>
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
