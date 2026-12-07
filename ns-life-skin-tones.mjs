// Independent cosmetic colours; no ethnicity is assigned to a complexion.
export const SKIN_TONES=Object.freeze([["original","Original cream","#fbf2df"],["porcelain","Very light rose","#f5ddd4"],["fair-neutral","Very light neutral","#f0d3b7"],["fair-golden","Light golden","#e9c39d"],["light-olive","Light olive","#d7b98e"],["medium-neutral","Medium neutral","#c79c78"],["medium-warm","Medium warm","#bb8b60"],["medium-olive","Medium olive","#a88d64"],["tan","Tan golden","#a8754f"],["brown-warm","Warm brown","#986444"],["brown-neutral","Neutral brown","#805a46"],["deep-warm","Deep warm brown","#704530"],["deep-neutral","Deep neutral brown","#573d34"],["rich-deep","Rich deep brown","#402d28"]]);

export function skinColor(id){return SKIN_TONES.find(t=>t[0]===id)?.[2]||SKIN_TONES[0][2];}
const ramp=(a,b,x)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const byte=v=>Math.round(Math.max(0,Math.min(255,v)));
const isCandidate=(r,g,b,a)=>a>100&&r>=165&&g>=145&&b>=120&&r-g>=2&&r-g<=27&&g-b>=4&&g-b<=28&&r-b<=46;
const matchingSkin=(r,g,b)=>ramp(1,5,r-g)*ramp(3,8,g-b)*(1-ramp(25,43,r-g))*(1-ramp(27,44,g-b));
// Preserve distinct pale props: the white theatrical mask, sailor hat, compass face and book pages.
function protectedComponent(sprite,c,w,h){
 const x=c.sx/c.n/w,y=c.sy/c.n/h,area=c.n/(w*h),rw=(c.maxx-c.minx+1)/w,rh=(c.maxy-c.miny+1)/h;
 if(sprite==='pack-masking'&&x>.62&&y<.48&&c.meanWarm<11)return true;
 if(sprite==='pack-sailor'&&y<.34&&area<.09)return true;
 if(sprite==='pack-compass'&&x>.64&&y>.45&&y<.65&&area<.012)return true;
 if(['pack-reading','pack-reading2','pack-teaching','pack-stacking'].includes(sprite)&&area<.004&&Math.min(rw,rh)<.065)return true;
 if(sprite==='pack-stacking'&&x>.65&&area<.004)return true;
 return false;
}
/** Recolour the connected cream regions, retain alpha, dark linework, and other hues.
 * The original image always remains available. This is not a whole-image colour filter.
 */
export function recolorPixels(data,w,h,tone,sprite=''){
 if(tone==='original'||!SKIN_TONES.some(t=>t[0]===tone))return data;
 const target=rgb(skinColor(tone)),n=w*h,mark=new Uint8Array(n),queue=new Int32Array(n),keep=new Uint8Array(n);
 for(let i=0;i<n;i++){const p=i*4;if(isCandidate(data[p],data[p+1],data[p+2],data[p+3]))mark[i]=1;}
 const minArea=Math.max(12,Math.round(n*.0005));
 for(let i=0;i<n;i++){
  if(mark[i]!==1)continue;
  let len=1,at=0;queue[0]=i;mark[i]=2;
  const c={n:0,sx:0,sy:0,minx:w,miny:h,maxx:0,maxy:0,meanWarm:0};
  while(at<len){
   const j=queue[at++],x=j%w,y=Math.floor(j/w),p=j*4;
   c.n++;c.sx+=x;c.sy+=y;c.minx=Math.min(c.minx,x);c.maxx=Math.max(c.maxx,x);c.miny=Math.min(c.miny,y);c.maxy=Math.max(c.maxy,y);c.meanWarm+=data[p]-data[p+2];
   if(x>0&&mark[j-1]===1){mark[j-1]=2;queue[len++]=j-1;}
   if(x<w-1&&mark[j+1]===1){mark[j+1]=2;queue[len++]=j+1;}
   if(y>0&&mark[j-w]===1){mark[j-w]=2;queue[len++]=j-w;}
   if(y<h-1&&mark[j+w]===1){mark[j+w]=2;queue[len++]=j+w;}
  }
  c.meanWarm/=c.n;
  if(c.n<minArea||protectedComponent(sprite,c,w,h))continue;
  for(let k=0;k<len;k++)keep[queue[k]]=1;
 }
 // Recolour a one-pixel warm anti-aliased fringe without touching black contours.
 for(let i=0;i<n;i++){
  const p=i*4,r=data[p],g=data[p+1],b=data[p+2],a=data[p+3];
  if(!a)continue;
  let strength=keep[i]?1:0;
  if(!strength&&mark[i]===0&&r>75&&g>65){
   const x=i%w,y=Math.floor(i/w);
   const adjacent=(x>0&&keep[i-1])||(x<w-1&&keep[i+1])||(y>0&&keep[i-w])||(y<h-1&&keep[i+w]);
   if(adjacent)strength=matchingSkin(r,g,b)*ramp(75,175,r);
  }
  if(!strength)continue;
  // Preserve local lightness and subtle colour variation instead of flattening the artwork.
  const lum=(r*.3+g*.59+b*.11),delta=(lum-241)*.72;
  for(let k=0;k<3;k++){const source=data[p+k],value=target[k]+delta;data[p+k]=byte(source+(value-source)*strength);}
 }
 return data;
}
const cache=new Map();
function toneImage(src,tone,sprite){
 const key=src+'|'+tone;
 if(cache.has(key))return cache.get(key);
 const promise=new Promise((resolve,reject)=>{
  const img=new Image();
  img.onload=()=>{
   try{
    const ratio=Math.min(1,640/Math.max(img.naturalWidth,img.naturalHeight)),canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));
    const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,canvas.width,canvas.height);
    const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
    recolorPixels(pixels.data,canvas.width,canvas.height,tone,sprite);ctx.putImageData(pixels,0,0);
    resolve(canvas.toDataURL('image/png'));
   }catch(err){reject(err);}
  };
  img.onerror=()=>reject(Error('Sprite could not be loaded.'));
  img.src=src;
 });
 cache.set(key,promise);
 if(cache.size>100)cache.delete(cache.keys().next().value);
 promise.catch(()=>{if(cache.get(key)===promise)cache.delete(key);});
 return promise;
}
/** Called after rendering a character, portrait or picker. Hidden lazy thumbnails wait for load. */
export function hydrateSkinImages(root){
 if(!root)return;
 for(const img of root.querySelectorAll('img[data-life-skin]')){
  const tone=img.dataset.lifeSkin;if(tone==='original'||img.dataset.skinStarted)continue;
  img.dataset.skinStarted='true';
  const render=()=>{const src=img.dataset.skinSource||img.getAttribute('src');if(!src)return;
   toneImage(src,tone,img.dataset.skinSprite||'').then(result=>{if(img.isConnected&&img.dataset.lifeSkin===tone)img.src=result;}).catch(()=>{img.dataset.skinStarted='';});
  };
  if(img.complete&&img.naturalWidth)render();else img.addEventListener('load',render,{once:true});
 }
}
export function skinImageAttributes(tone,sprite,src){
 return ' data-life-skin="'+tone+'" data-skin-sprite="'+sprite+'" data-skin-source="'+src+'"';
}
export function skinPickerMarkup(tone){
 return '<section class="life-skin-picker" aria-label="Skin tone"><h2>Skin tone</h2><p>Choose a complexion that feels right for you. Every character is available in every tone.</p><div class="life-skin-swatches" role="group" aria-label="Skin tone choices">'+SKIN_TONES.map(([id,label,color])=>'<button type="button" class="life-skin-swatch" data-life-tone="'+id+'" aria-label="'+label+'" title="'+label+'" aria-pressed="'+String(tone===id)+'" style="--tone:'+color+'"><span aria-hidden="true">'+(tone===id?'✓':'')+'</span></button>').join('')+'</div><p class="life-tone-name">Selected: '+(SKIN_TONES.find(t=>t[0]===tone)?.[1]||SKIN_TONES[0][1])+'</p></section>';
}
