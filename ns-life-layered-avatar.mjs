// Fitted asset atlas: each frame uses the exact same pose canvas. No generic avatar replacement.
import {skinColor,hydrateSkinImages,toneImage} from './ns-life-skin-tones.mjs';
import {fallbackLibrary,fallbackPose,renderFallback,POSE_BOUNDS} from './ns-life-wardrobe-fallback.mjs';
export const GEAR_KEYS=Object.freeze(['hat','scarf','outfit','pack','shoes','accessory']);
export const GEAR_DEFAULTS=Object.freeze({hat:'none',scarf:'none',outfit:'plain',pack:'none',shoes:'none',accessory:'none'});
const safeId=s=>typeof s==='string'&&/^[a-z0-9-]+$/.test(s);
const classicAliases={wave:'waving',meditate:'meditating',shield:'shielding'};
export function poseId(g){if(g.sprite?.startsWith('pack-'))return g.sprite.slice(5);if(g.sprite==='custom')return ({standing:'base',wave:'waving',sitting:'sitting'}[g.pose]||'base');if(g.sprite?.startsWith('built-')){const id=g.sprite.slice(6),pose=classicAliases[id]||id;return POSE_BOUNDS[pose]?'classic-'+pose:null;}return null;}
function fallbackFor(id){return fallbackPose(id?.replace(/^classic-/,''));}
export function compatibleGear(manifest,g,key,value){return value===GEAR_DEFAULTS[key]||Boolean((manifest?.poses?.[poseId(g)]||fallbackFor(poseId(g)))?.frames?.[key+':'+value]);}
// Derive the visible equipment, never overwrite the user's saved wardrobe when a pose hides it.
export function supportedAppearance(manifest,g){return {...g,...Object.fromEntries(GEAR_KEYS.map(k=>[k,compatibleGear(manifest,g,k,g[k])?g[k]:GEAR_DEFAULTS[k]]))};}
export function hiddenGear(manifest,g){return GEAR_KEYS.filter(k=>g[k]!==GEAR_DEFAULTS[k]&&!compatibleGear(manifest,g,k,g[k]));}
let manifestPromise;
export function loadCharacterLibrary(){
 if(!manifestPromise)manifestPromise=fetch('character-library/manifest.json?v=wardrobe-3',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('No library');return r.json();}).then(m=>{
  if(m.version!==1||!m.poses||typeof m.poses!=='object')throw Error('Invalid library');
  const poses={};
  for(const [id,p] of Object.entries(m.poses)){
   if(!safeId(id)||p.atlas!==id+'.png'||!Number.isInteger(p.width)||!Number.isInteger(p.height)||p.width<1||p.height<1||p.width>1024||p.height>1024||!p.frames?.base||!p.frames?.skin)continue;
   const frames={};for(const [key,f] of Object.entries(p.frames))if(/^(base|skin|(?:hat|scarf|outfit|pack|shoes|accessory):[a-z0-9-]+)$/.test(key)&&Array.isArray(f)&&f.length===4&&f.every(Number.isInteger)&&f[0]>=0&&f[1]>=0&&f[2]===p.width&&f[3]===p.height&&f[0]+f[2]<=4096&&f[1]+f[3]<=4096)frames[key]=f;
   if(frames.base&&frames.skin)poses[id]={...p,frames};
  }
  return {version:1,poses:{...fallbackLibrary().poses,...poses}};
 }).catch(()=>fallbackLibrary());
 return manifestPromise;
}
export function layerAttributes(g){const id=poseId(g);if(!id)return '';return ' data-life-pose="'+id+'"'+GEAR_KEYS.map(k=>' data-gear-'+k+'="'+(safeId(g[k])?g[k]:GEAR_DEFAULTS[k])+'"').join('');}
const atlases=new Map(),renders=new Map();
function atlasImage(path){
 if(atlases.has(path))return atlases.get(path);
 const result=new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Missing atlas'));img.src='character-library/'+path+'?v=wardrobe-2';});
 atlases.set(path,result);if(atlases.size>12)atlases.delete(atlases.keys().next().value);result.catch(()=>atlases.delete(path));return result;
}
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
export function tintMaskedPixels(data,mask,tone){
 if(tone==='original')return data;
 const hex=skinColor(tone),target=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),ref=[249,239,225];
 for(let p=0;p<data.length;p+=4){if(!data[p+3])continue;const weight=mask[p]/255;for(let k=0;k<3;k++)data[p+k]=Math.round(Math.max(0,Math.min(255,data[p+k]+weight*(target[k]-ref[k]))));}
 return data;
}
async function composite(p,tone,gear){
 const key=JSON.stringify([p.atlas,tone,gear]);if(renders.has(key))return renders.get(key);
 const work=(async()=>{
  const img=await atlasImage(p.atlas),{width:w,height:h,frames}=p,base=canvas(w,h),out=canvas(w,h),mask=canvas(w,h);
  const b=base.getContext('2d',{willReadFrequently:true}),o=out.getContext('2d'),m=mask.getContext('2d',{willReadFrequently:true});
  const draw=(ctx,f)=>{if(f)ctx.drawImage(img,...f,0,0,w,h);};
  draw(b,frames.base);
  if(tone!=='original'){draw(m,frames.skin);const pixels=b.getImageData(0,0,w,h);tintMaskedPixels(pixels.data,m.getImageData(0,0,w,h).data,tone);b.putImageData(pixels,0,0);}
  draw(o,frames['pack:'+gear.pack]);o.drawImage(base,0,0);
  for(const k of ['outfit','shoes','scarf','hat','accessory'])draw(o,frames[k+':'+gear[k]]);
  return out.toDataURL('image/png');
 })();renders.set(key,work);if(renders.size>45)renders.delete(renders.keys().next().value);work.catch(()=>renders.delete(key));return work;
}
/** Only actual avatar/portrait loads an atlas. Lazy gallery thumbnails use the lightweight skin fallback. */
export function hydrateCharacterImages(root){
 if(!root)return;
 for(const img of root.querySelectorAll('img[data-life-pose]')){
  if(img.dataset.layerStarted)continue;img.dataset.layerStarted='true';
  const tone=img.dataset.lifeSkin||'original',gear=Object.fromEntries(GEAR_KEYS.map(k=>[k,img.getAttribute('data-gear-'+k)||GEAR_DEFAULTS[k]]));
  // Mark to stop the fallback recolour from racing the atlas.
  img.dataset.skinStarted='true';
  const fallback=()=>{if(!img.isConnected)return;img.dataset.skinStarted='';hydrateSkinImages(img.parentElement);};
  loadCharacterLibrary().then(m=>{
   if(!img.isConnected)return;const id=img.dataset.lifePose,p=m?.poses?.[id]||fallbackFor(id);
   if(!p){fallback();return;}
   // Always use the same padded pose canvas, including the unmodified original, so equipping an item does not resize the character.
   const src=img.dataset.skinSource||img.getAttribute('src'),pose=id.replace(/^classic-/,'');
   const local=()=>renderFallback(src,pose,tone,gear);
   const task=p.fallback?local():composite(p,tone,gear).catch(local);
   task.then(url=>{if(img.isConnected){img.src=url;img.dataset.layerStatus='ready';}}).catch(()=>{img.dataset.layerStatus='error';fallback();});
  }).catch(fallback);
 }
 hydrateSkinImages(root);
}

export async function renderCharacterSource(img){
 const tone=img.dataset.lifeSkin||'original',id=img.dataset.lifePose,src=img.dataset.skinSource||img.getAttribute('src');
 const gear=Object.fromEntries(GEAR_KEYS.map(k=>[k,img.getAttribute('data-gear-'+k)||GEAR_DEFAULTS[k]]));
 if(!id)return tone==='original'?src:toneImage(src,tone,img.dataset.skinSprite||'built-base');
 const m=await loadCharacterLibrary(),p=m?.poses?.[id]||fallbackFor(id),pose=id.replace(/^classic-/,'');
 if(!p)return tone==='original'?src:toneImage(src,tone,img.dataset.skinSprite||'built-base');
 const local=()=>renderFallback(src,pose,tone,gear);return p.fallback?local():composite(p,tone,gear).catch(local);
}
