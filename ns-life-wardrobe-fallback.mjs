// Pose-relative wearable bounds measured from the 66 expanded wardrobe atlases.
// These lightweight shapes are a fallback when the optional raster atlases have not been installed.
import {recolorPixels} from './ns-life-skin-tones.mjs';
const rows=`
thinking2|-5,-10,108,37;25,47,36,35;32,45,32,9;18,83,64,14;-6,52,31,26;-
tired|10,-17,84,41;11,46,35,38;13,44,29,9;7,85,50,11;-11,51,24,28;37,65,6,6
trumpet|-2,-10,64,33;14,45,31,36;16,43,25,9;12,83,40,14;-8,50,21,26;34,60,9,10
waiting|-1,-12,97,36;32,45,45,35;36,44,43,11;20,87,59,10;-12,51,31,27;41,67,14,11
walking|-3,-10,104,36;28,44,41,31;33,43,37,12;10,87,77,10;-9,49,30,24;44,65,13,10
walzing|-5,-12,110,36;23,47,48,33;27,45,40,8;10,83,85,14;-10,50,32,24;31,47,12,9
watering|2,-11,60,35;10,46,25,37;15,43,23,7;7,82,32,14;-8,47,20,27;20,69,6,8
waving|-3,-12,82,36;24,44,39,37;26,43,37,12;20,88,45,9;-7,52,27,27;12,72,24,22
wow|14,-13,89,38;40,47,35,36;56,47,12,7;27,84,51,13;17,48,24,27;51,68,10,9
yippie|14,-8,72,35;37,49,33,28;40,47,28,7;17,75,50,22;17,50,22,21;39,60,9,10
affirmed|11,-12,73,36;35,61,32,20;-;29,83,45,13;15,49,22,27;47,66,9,10
appluading|-2,-10,80,34;21,46,39,33;24,45,10,6;15,84,55,13;-1,50,27,25;-
ashame|-1,-15,105,38;24,69,40,12;31,45,36,3;6,84,74,13;-11,47,31,24;-
base|-5,-12,108,37;22,44,56,35;30,43,42,12;24,88,60,9;-7,49,31,29;79,71,25,17
bowing|5,-9,78,38;11,50,30,31;14,48,26,8;6,85,36,12;-9,51,21,23;17,49,8,8
building|7,-10,73,40;14,48,28,38;23,45,12,8;7,83,44,12;-2,46,24,28;-
comparing|10,-12,74,35;31,43,39,37;31,43,38,11;29,88,40,9;7,51,26,28;44,67,11,11
compass|5,-11,73,34;27,46,30,37;38,44,17,9;19,84,45,12;-;46,62,9,10
confident|-3,-12,105,36;29,63,43,19;-;14,85,73,11;5,49,29,27;45,67,13,10
confused|-2,-1,79,31;25,53,36,32;26,52,30,8;23,86,47,11;-6,58,25,23;29,53,10,9
crawling|24,-18,79,47;17,43,39,45;29,41,29,17;4,80,49,16;-1,38,26,32;25,49,10,13
dancing|15,-11,74,36;36,44,33,32;36,42,27,9;42,65,53,32;21,50,23,23;39,45,9,9
drawing|-2,-1,88,34;21,54,36,32;23,52,31,8;12,87,50,10;-9,58,25,24;23,69,11,9
engineering|-3,-10,79,36;21,44,37,40;22,42,30,11;18,86,47,11;-11,51,26,30;36,68,11,10
excited|14,7,76,31;33,52,35,24;37,51,29,7;24,79,50,11;19,53,24,18;45,65,10,9
excited2|10,-10,70,31;32,53,30,24;-;18,80,52,16;20,48,20,24;43,65,9,8
fighting|2,-13,82,38;29,45,33,30;45,44,13,7;6,84,73,12;-2,50,24,23;49,58,10,10
frollicking|33,-13,68,48;16,49,33,37;40,47,11,27;-;-;36,68,7,11
gardening|6,-14,80,41;17,44,35,38;26,41,28,10;8,83,47,13;0,43,25,27;31,47,3,3
glowing|-3,-14,72,37;17,47,33,32;19,46,25,8;9,84,47,13;-8,51,23,24;29,65,10,11
hiking|5,-11,80,36;30,47,30,34;47,45,12,4;21,85,49,11;-;-
huzzah|14,2,74,31;30,52,36,32;35,51,29,8;21,85,50,11;12,54,25,24;32,66,11,10
kissing|2,-8,74,36;21,48,34,37;25,45,29,10;13,85,52,10;-10,49,23,27;43,65,10,10
lighting|-2,-6,68,34;15,49,33,35;18,47,28,9;13,85,44,11;-9,52,22,26;37,64,9,10
looking|12,-10,52,26;21,44,35,39;28,41,25,11;13,87,44,10;-8,42,24,28;32,67,9,10
looking2|0,-6,67,31;19,45,30,35;21,43,26,9;15,85,46,12;-7,49,20,26;29,67,9,9
looking3|3,-9,71,36;18,48,36,32;23,46,30,9;9,80,53,16;-11,48,25,24;39,48,10,10
lying|3,-13,56,60;38,51,31,44;36,49,13,32;77,59,19,37;-;39,67,8,14
mapping|3,-10,87,35;46,80,17,3;-;22,86,49,11;-12,52,28,27;-
masking|-2,-8,76,31;18,47,34,35;21,45,28,9;17,85,46,11;-6,50,23,26;40,63,10,9
meditating|4,-15,96,42;29,52,38,29;31,50,34,8;8,79,81,17;0,55,26,23;52,52,7,6
miner|-;32,51,30,31;35,49,25,8;24,85,44,11;8,52,20,23;51,57,8,9
moon|5,-11,71,35;22,45,29,27;25,43,25,6;3,70,62,26;6,47,20,21;25,58,6,7
noting|16,-11,87,35;42,47,34,34;41,44,31,7;37,87,49,10;15,52,25,25;-
peeking|-;11,48,36,33;16,46,30,9;-;-;34,56,10,6
pointing|-4,-11,82,37;21,46,37,37;23,44,29,10;16,86,45,11;-7,54,25,27;37,68,10,10
positing|-3,-11,80,34;24,44,39,37;24,44,37,11;18,88,51,9;-9,50,24,26;34,67,11,10
predicting|-3,-12,106,37;29,44,43,37;34,42,37,8;20,86,62,10;-11,46,31,27;-
prideful|-2,-10,79,34;37,67,30,12;32,47,4,3;34,85,60,11;22,51,25,24;-
radio|-2,-12,76,36;19,45,35,39;21,42,27,11;16,85,49,12;-8,53,24,29;42,62,10,10
reading|-4,0,97,33;22,75,43,10;-;14,86,55,11;-11,55,30,24;-
reading2|-2,-10,92,38;32,48,27,31;28,46,34,4;14,80,75,15;-11,51,26,23;-
resilient|33,-11,66,42;32,45,36,38;45,43,24,19;6,77,45,19;2,26,24,28;46,45,9,12
sailor|-;20,51,34,34;21,49,25,11;18,85,43,11;-2,61,23,25;42,64,9,10
shielding|0,-12,80,35;22,44,33,39;24,42,31,9;7,85,57,11;-11,48,25,29;25,62,11,10
sit-looking|-5,-11,105,39;26,51,45,16;29,49,37,8;19,83,76,14;-1,55,31,23;50,49,13,10
sitting|0,-14,100,40;28,51,44,16;32,49,37,8;11,82,78,15;1,53,30,24;52,50,13,11
smelting|5,-13,81,35;17,44,41,39;29,41,30,12;6,84,44,9;-10,41,28,28;-
solving|22,-12,55,35;35,43,28,38;36,41,25,10;30,82,40,14;0,46,19,29;44,65,9,12
stacking|-2,-11,76,35;18,45,29,36;21,42,27,10;12,87,45,10;3,48,22,27;21,52,8,8
star|5,-11,87,36;29,45,34,38;31,43,31,7;22,84,53,12;-9,48,24,28;-
still|-4,-13,109,37;23,46,52,35;30,44,41,11;21,87,54,10;-8,48,31,27;80,70,25,17
sulking|1,-14,103,42;25,56,45,9;30,52,37,9;8,81,79,15;-12,54,31,23;38,56,3,3
teaching|2,-12,81,36;26,48,32,32;27,46,29,7;18,85,48,12;-10,51,23,24;32,50,4,3
testing|-2,-12,74,35;24,47,34,34;26,46,27,9;16,84,46,12;-5,53,23,25;37,67,10,10
thinking|-3,-11,107,35;31,46,46,36;31,44,40,6;23,86,57,11;8,51,33,27;-
`.trim();
const keys=['hat','outfit','scarf','shoes','pack','accessory'];
export const FALLBACK_OPTIONS=Object.freeze({hat:['sunhat','beanie','flower'],outfit:['explorer','garden','cosy'],scarf:['sage','ochre','rose'],shoes:['brown','green'],pack:['tan','green'],accessory:['book','lantern','sprout']});
export const POSE_BOUNDS=Object.freeze(Object.fromEntries(rows.split('\n').map(row=>{const [id,str]=row.split('|');return [id,Object.fromEntries(str.split(';').map((v,i)=>[keys[i],v==='-'?null:v.split(',').map(Number)]))];})));
export function fallbackPose(id){const boxes=POSE_BOUNDS[id];if(!boxes)return null;const frames={};for(const k of keys)if(boxes[k])for(const v of FALLBACK_OPTIONS[k])frames[k+':'+v]=true;return {fallback:true,boxes,frames};}
export function fallbackLibrary(){return {version:1,fallback:true,poses:Object.fromEntries(Object.keys(POSE_BOUNDS).map(id=>[id,fallbackPose(id)]))};}
const makeCanvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const sourceCache=new Map(),outputCache=new Map();
function loadSource(src){if(sourceCache.has(src))return sourceCache.get(src);const p=new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('Character artwork unavailable'));image.src=src;});sourceCache.set(src,p);if(sourceCache.size>18)sourceCache.delete(sourceCache.keys().next().value);p.catch(()=>sourceCache.delete(src));return p;}
function bounds(data,w,h){let x0=w,y0=h,x1=0,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>96){x0=Math.min(x,x0);y0=Math.min(y,y0);x1=Math.max(x+1,x1);y1=Math.max(y+1,y1);}return x1>x0&&y1>y0?[x0,y0,x1-x0,y1-y0]:[0,0,w,h];}
const ink='#24251f',colors={sage:'#93ad83',ochre:'#d7ae64',rose:'#c98b80',brown:'#95704f',green:'#718e68',tan:'#b3946b',explorer:'#b79b70',garden:'#8fa982',cosy:'#cba38a'};
function paint(ctx,box,key,value,line){
 if(!box||!FALLBACK_OPTIONS[key]?.includes(value))return;
 const [x,y,w,h]=box;if(w<1||h<1)return;
 ctx.save();ctx.translate(x,y);ctx.scale(w,h);
 ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=ink;ctx.lineWidth=Math.min(.16,line/Math.min(w,h));ctx.fillStyle=colors[value]||'#dcc18b';
 const path=(points,fill=ctx.fillStyle,stroke=true)=>{ctx.beginPath();for(const [method,...args] of points)ctx[method](...args);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke)ctx.stroke();};
 const ellipse=(x,y,rx,ry,fill,stroke=true)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();if(stroke)ctx.stroke();};
 const rr=(x,y,w,h,r,fill)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();ctx.stroke();};
 const detail=(pts,color=ink)=>{ctx.beginPath();for(const [m,...a] of pts)ctx[m](...a);ctx.strokeStyle=color;ctx.stroke();ctx.strokeStyle=ink;};
 if(key==='hat'){
  if(value==='sunhat'){path([['moveTo',.14,.73],['quadraticCurveTo',.17,.08,.5,.08],['quadraticCurveTo',.83,.08,.86,.73]],'#e4bf80');path([['moveTo',.12,.67],['quadraticCurveTo',.5,.84,.88,.67],['quadraticCurveTo',1.03,.86,.96,.93],['quadraticCurveTo',.5,1,.04,.93],['quadraticCurveTo',-.03,.86,.12,.67]],'#e6c688');detail([['moveTo',.17,.65],['quadraticCurveTo',.5,.78,.83,.65]],'#a98251');}
  else if(value==='beanie'){path([['moveTo',.12,.77],['quadraticCurveTo',.04,.12,.5,.12],['quadraticCurveTo',.96,.12,.88,.77]],'#91ad86');ellipse(.5,.09,.075,.09,'#c5d2b4');rr(.10,.69,.80,.22,.07,'#bacba9');}
  else{const cx=.78,cy=.47;for(let i=0;i<5;i++){const t=i*Math.PI*2/5;ellipse(cx+Math.cos(t)*.085,cy+Math.sin(t)*.22,.072,.19,'#f8e7cc');}ellipse(cx,cy,.058,.13,'#d8a74e');}
 }else if(key==='outfit'){
  // Only the exposed skin matte inside this pose's fitted torso bounds receives the garment.
  if(value==='garden'){rr(.04,.19,.92,.79,.08,'#8da67b');rr(.15,.03,.18,.46,.03,'#8da67b');rr(.67,.03,.18,.46,.03,'#8da67b');rr(.35,.35,.30,.24,.04,'#adc39d');}
  else if(value==='explorer'){path([['moveTo',.05,.04],['lineTo',.36,.04],['lineTo',.5,.27],['lineTo',.64,.04],['lineTo',.95,.04],['lineTo',1,.95],['lineTo',0,.95]],'#b99b6e');detail([['moveTo',.5,.28],['lineTo',.5,.95]]);rr(.14,.49,.24,.23,.035,'#cbb18a');rr(.62,.49,.24,.23,.035,'#cbb18a');}
  else{path([['moveTo',.08,.06],['quadraticCurveTo',.5,.20,.92,.06],['lineTo',1,.91],['quadraticCurveTo',.5,1,0,.91]],'#cba38a');detail([['moveTo',.04,.84],['quadraticCurveTo',.5,.92,.96,.84]],'#916b55');}
 }else if(key==='scarf'){
  path([['moveTo',.03,.12],['quadraticCurveTo',.5,.42,.97,.12],['lineTo',.93,.72],['quadraticCurveTo',.5,1,.07,.72]],colors[value]);detail([['moveTo',.10,.47],['quadraticCurveTo',.5,.72,.90,.47]],'#f1e0bd');
 }else if(key==='shoes'){
  // Render on exposed foot pixels only, never join two feet across a transparent gap.
  ctx.fillStyle=colors[value];ctx.fillRect(0,0,1,1);detail([['moveTo',0,.79],['lineTo',1,.79]],'#4c4434');
 }else if(key==='pack'){
  rr(.04,.05,.88,.91,.20,colors[value]);rr(.15,.58,.59,.31,.09,'#cfb78d');detail([['moveTo',.16,.60],['lineTo',.73,.60]]);rr(.33,.01,.28,.16,.07,colors[value]);
 }else if(key==='accessory'){
  if(value==='book'){rr(.14,.07,.72,.86,.10,'#78976d');rr(.23,.15,.52,.69,.04,'#fff0d5');detail([['moveTo',.32,.34],['lineTo',.66,.34],['moveTo',.32,.48],['lineTo',.66,.48]]);}
  else if(value==='lantern'){ellipse(.50,.17,.23,.15,'#c0a171');rr(.16,.25,.68,.68,.10,'#b18e5e');rr(.31,.37,.38,.40,.05,'#f7d477');}
  else{detail([['moveTo',.50,.62],['lineTo',.50,.12]],'#426b43');ellipse(.33,.22,.19,.14,'#8fae77');ellipse(.67,.14,.20,.13,'#8fae77');path([['moveTo',.12,.57],['lineTo',.88,.57],['lineTo',.75,.94],['lineTo',.25,.94]],'#cfa07b');}
 }
 ctx.restore();
}
export function renderFallback(src,id,tone,gear){
 const fit=fallbackPose(id);if(!fit)return Promise.reject(Error('No fitted fallback'));
 const key=JSON.stringify([src,id,tone,gear]);if(outputCache.has(key))return outputCache.get(key);
 const work=(async()=>{
  const img=await loadSource(src),scale=Math.min(1,550/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale)),original=makeCanvas(w,h),o=original.getContext('2d',{willReadFrequently:true});
  o.drawImage(img,0,0,w,h);const pixels=o.getImageData(0,0,w,h),[bx,by,bw,bh]=bounds(pixels.data,w,h);
  const pad=Math.ceil(Math.max(bw,bh)*.20),W=bw+2*pad,H=bh+2*pad,base=makeCanvas(W,H),out=makeCanvas(W,H),mask=makeCanvas(W,H),piece=makeCanvas(W,H);
  const b=base.getContext('2d'),dest=out.getContext('2d'),mc=mask.getContext('2d'),pc=piece.getContext('2d');
  const tagged=new Uint8ClampedArray(pixels.data);recolorPixels(tagged,w,h,'rich-deep','pack-'+id);
  const matte=o.createImageData(w,h);
  for(let i=0;i<tagged.length;i+=4){const strength=Math.max(0,pixels.data[i]-tagged[i],pixels.data[i+1]-tagged[i+1],pixels.data[i+2]-tagged[i+2]);matte.data[i+3]=Math.round(Math.min(1,strength/150)*pixels.data[i+3]);}
  const m=makeCanvas(w,h);m.getContext('2d').putImageData(matte,0,0);mc.drawImage(m,pad-bx,pad-by);
  if(tone!=='original'){recolorPixels(pixels.data,w,h,tone,'pack-'+id);o.putImageData(pixels,0,0);}
  b.drawImage(original,pad-bx,pad-by);
  const box=k=>fit.boxes[k]?.map((n,i)=>n*(i%2===0?bw:bh)/100+(i<2?pad:0)),line=Math.max(1.7,bw*.022);
  paint(dest,box('pack'),'pack',gear.pack,line);dest.drawImage(base,0,0);
  for(const k of ['outfit','shoes','scarf','hat','accessory']){
   pc.clearRect(0,0,W,H);paint(pc,box(k),k,gear[k],line);
   if(['outfit','shoes','scarf'].includes(k)){pc.globalCompositeOperation='destination-in';pc.drawImage(mask,0,0);pc.globalCompositeOperation='source-over';}
   dest.drawImage(piece,0,0);
  }
  return out.toDataURL('image/png');
 })();outputCache.set(key,work);if(outputCache.size>45)outputCache.delete(outputCache.keys().next().value);work.catch(()=>outputCache.delete(key));return work;
}
