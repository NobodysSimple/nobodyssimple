import {AVATARS} from './account-policy.mjs';
import {avatarMarkup} from './ns-life-appearance.mjs';
import {renderCharacterSource} from './ns-life-layered-avatar.mjs';
export function validPortrait(v){return typeof v==='string'&&v.length<=60000&&/^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v);}
export function publicAvatar(p={}){return validPortrait(p.avatarData)?p.avatarData:'media/avatars/'+(AVATARS.includes(p.avatarId)?p.avatarId:'base')+'.png';}
export async function characterPortrait(appearance){
 const holder=document.createElement('div');holder.innerHTML=avatarMarkup(appearance);
 const src=await renderCharacterSource(holder.querySelector('img'));
 const image=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Character image unavailable'));i.src=src;});
 for(const size of [256,192,128,96]){const c=document.createElement('canvas');c.width=c.height=size;const f=Math.min(size/image.naturalWidth,size/image.naturalHeight),w=image.naturalWidth*f,h=image.naturalHeight*f;c.getContext('2d').drawImage(image,(size-w)/2,(size-h)/2,w,h);for(const q of [.9,.75,.6]){const v=c.toDataURL('image/webp',q);if(validPortrait(v))return v;}}
 throw Error('Portrait exceeds image limit.');
}
