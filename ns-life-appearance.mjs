// Cosmetic, device-local, account-separated choices. No clinical inference.
import {SKIN_TONES,skinImageAttributes,skinPickerMarkup} from './ns-life-skin-tones.mjs';
import {layerAttributes} from './ns-life-layered-avatar.mjs';
const spriteLabel=id=>({"walzing":"Waltzing","appluading":"Applauding","ashame":"Ashamed","frollicking":"Frolicking","thinking2":"Thinking II","looking2":"Looking II","looking3":"Looking III","reading2":"Reading II","excited2":"Excited II","sit-looking":"Sitting and looking","yippie":"Yippee","base":"Classic Nobody"})[id]||id.replace(/-/g,' ').replace(/^./,c=>c.toUpperCase());
export const UPLOADED_SPRITES=["thinking2","tired","trumpet","waiting","walking","walzing","watering","waving","wow","yippie","affirmed","appluading","ashame","base","bowing","building","comparing","compass","confident","confused","crawling","dancing","drawing","engineering","excited","excited2","fighting","frollicking","gardening","glowing","hiking","huzzah","kissing","lighting","looking","looking2","looking3","lying","mapping","masking","meditating","miner","moon","noting","peeking","pointing","positing","predicting","prideful","radio","reading","reading2","resilient","sailor","shielding","sit-looking","sitting","smelting","solving","stacking","star","still","sulking","teaching","testing","thinking"];
export const EXISTING_SPRITES=["base","building","checklist","compass","confused","drawing","friends","guide","helping","hiking","lantern","mapping","meditate","message","moon","plant","radio","reading","shield","sitting","solving","star","teaching","thinking","waiting","watering","wave","writing"];
export const UPLOADED_SPRITE_FILES=Object.freeze({
 "thinking2": "thinking2-Photoroom.png",
 "tired": "tired-Photoroom.png",
 "trumpet": "trumpet-Photoroom.png",
 "waiting": "waiting.png",
 "walking": "walking.png",
 "walzing": "walzing.png",
 "watering": "watering-Photoroom.png",
 "waving": "waving.png",
 "wow": "wow.png",
 "yippie": "yippie.png",
 "affirmed": "affirmed - Copy.png",
 "appluading": "appluading-Photoroom.png",
 "ashame": "ashame - Copy-Photoroom.png",
 "base": "base - Copy.png",
 "bowing": "bowing - Copy.png",
 "building": "building - Copy-Photoroom.png",
 "comparing": "comparing - Copy.png",
 "compass": "compass - Copy-Photoroom.png",
 "confident": "confident-Photoroom.png",
 "confused": "confused.png",
 "crawling": "crawling.png",
 "dancing": "dancing.png",
 "drawing": "drawing - Copy.png",
 "engineering": "engineering - Copy-Photoroom (1).png",
 "excited": "excited - Copy.png",
 "excited2": "excited2 - Copy-Photoroom.png",
 "fighting": "fighting - Copy-Photoroom.png",
 "frollicking": "frollicking.png",
 "gardening": "gardening-Photoroom.png",
 "glowing": "glowing.png",
 "hiking": "hiking-Photoroom.png",
 "huzzah": "huzzah-Photoroom.png",
 "kissing": "kissing-Photoroom.png",
 "lighting": "lighting-Photoroom.png",
 "looking": "looking.png",
 "looking2": "looking2-Photoroom.png",
 "looking3": "looking3-Photoroom.png",
 "lying": "lying.png",
 "mapping": "mapping.png",
 "masking": "masking-Photoroom.png",
 "meditating": "meditating-Photoroom.png",
 "miner": "miner-Photoroom.png",
 "moon": "moon-Photoroom.png",
 "noting": "noting.png",
 "peeking": "peeking.png",
 "pointing": "pointing.png",
 "positing": "positing.png",
 "predicting": "predicting-Photoroom.png",
 "prideful": "prideful-Photoroom.png",
 "radio": "radio-Photoroom.png",
 "reading": "reading.png",
 "reading2": "reading2-Photoroom.png",
 "resilient": "resilient-Photoroom.png",
 "sailor": "sailor-Photoroom.png",
 "shielding": "shielding-Photoroom.png",
 "sit-looking": "sit-looking.png",
 "sitting": "sitting.png",
 "smelting": "smelting-Photoroom.png",
 "solving": "solving-Photoroom.png",
 "stacking": "stacking-Photoroom.png",
 "star": "star-Photoroom.png",
 "still": "still.png",
 "sulking": "sulking.png",
 "teaching": "teaching-Photoroom.png",
 "testing": "testing-Photoroom.png",
 "thinking": "thinking.png"
});
export const SPRITES=Object.freeze([{id:'custom',label:'Classic character'},...EXISTING_SPRITES.map(id=>({id:'built-'+id,label:spriteLabel(id),src:'ns-character-'+id+'.webp'})),...UPLOADED_SPRITES.map(id=>({id:'pack-'+id,label:spriteLabel(id),src:encodeURIComponent(UPLOADED_SPRITE_FILES[id])}))]);
export const OPTIONS=Object.freeze({
 hat:[['none','None'],['sunhat','Explorer hat'],['beanie','Beanie'],['flower','Flower']],
 scarf:[['none','None'],['sage','Sage scarf'],['ochre','Golden scarf'],['rose','Rose scarf']],
 outfit:[['plain','Classic Nobody'],['explorer','Explorer vest'],['garden','Garden overalls'],['cosy','Cosy jumper']],
 pack:[['none','None'],['tan','Travel backpack'],['green','Green backpack']],
 shoes:[['none','None'],['brown','Walking boots'],['green','Green boots']],
 accessory:[['none','None'],['book','Notepad'],['lantern','Lantern'],['sprout','Little sprout']],
 pose:[['standing','Standing'],['wave','Waving'],['sitting','Sitting']],
 scene:[['countryside','Countryside'],['meadow','Meadow'],['paper','Quiet paper']],
 sprite:SPRITES.map(s=>[s.id,s.label]),
 skin:SKIN_TONES.map(([id,label])=>[id,label]),
 banner:[['linen','Soft linen'],['botanical','Botanical vines'],['constellations','Constellations'],['waves','Japanese waves'],['mountains','Mountain ridges'],['quilt','Patchwork quilt'],['sunrise','Golden sunrise'],['ink','Night garden']]
});
export const LABELS={hat:'Headwear',scarf:'Scarf',outfit:'Outfit',pack:'Backpack',shoes:'Footwear',accessory:'Accessory',pose:'Pose',scene:'Background',banner:'Banner pattern',sprite:'Character sprite',skin:'Skin tone'};
export const DEFAULT_APPEARANCE=Object.freeze(Object.fromEntries(Object.entries(OPTIONS).map(([k,v])=>[k,v[0][0]])));
export function cleanAppearance(value){return Object.fromEntries(Object.entries(OPTIONS).map(([k,v])=>[k,v.some(([id])=>id===value?.[k])?value[k]:v[0][0]]));}
const key=uid=>'ns-life-cosmetics-v1:'+encodeURIComponent(uid||'guest');
export function readAppearance(storage,uid){try{return cleanAppearance(JSON.parse(storage.getItem(key(uid))||'{}'));}catch{return {...DEFAULT_APPEARANCE};}}
export function saveAppearance(storage,uid,value){const safe=cleanAppearance(value);storage.setItem(key(uid),JSON.stringify(safe));return safe;}
export function appearanceFields(keys,value){return keys.map(k=>'<label class="life-gear-slot"><span>'+LABELS[k]+'</span><select data-life-gear="'+k+'">'+OPTIONS[k].map(([id,t])=>'<option value="'+id+'" '+(value[k]===id?'selected':'')+'>'+t+'</option>').join('')+'</select></label>').join('');}
export function avatarMarkup(value){
 const g=cleanAppearance(value),sprite=SPRITES.find(s=>s.id===g.sprite);
 const src=sprite?.src||({wave:'ns-character-wave.webp',sitting:'ns-character-sitting.webp'}[g.pose]||'ns-character-base.webp');
 const id=sprite?.src?sprite.id:({wave:'built-wave',sitting:'built-sitting'}[g.pose]||'built-base');
 return '<img class="life-avatar-art life-sprite-art" src="'+src+'"'+skinImageAttributes(g.skin,id,src)+layerAttributes(g)+' alt="'+(sprite?.src?sprite.label:'Your Nobody character')+'" width="240" height="300">';
}
/** The banner portrait uses the same saved character, not a second avatar setting. */
export function portraitMarkup(value){
 return avatarMarkup(value).replace('viewBox="0 0 250 285"','viewBox="36 5 178 178"').replace(/role="img" aria-label="Your customised Nobody character"/,'aria-hidden="true" focusable="false"').replace('alt="Your Nobody character"','alt=""');
}

export function spritePickerMarkup(value,packReady=true){
 const g=cleanAppearance(value),chosen=g.sprite;
 const available=[...SPRITES.filter(s=>s.id==='custom'),...SPRITES.filter(s=>packReady&&s.id.startsWith('pack-')),...SPRITES.filter(s=>s.id.startsWith('built-'))];
 return skinPickerMarkup(g.skin)+'<section class="life-sprite-picker" aria-label="Choose your character"><h2>Character collection</h2><p>Choose an illustrated pose. Uploaded poses have the fitted wardrobe; classic illustrations are preserved separately.</p><div class="life-sprite-grid">'+available.map(s=>'<button type="button" data-life-sprite="'+s.id+'" aria-pressed="'+String(chosen===s.id)+'">'+(s.src?'<img src="'+s.src+'"'+skinImageAttributes(g.skin,s.id,s.src)+' loading="lazy" alt="" width="80" height="90">':'<span class="life-custom-sprite-icon" aria-hidden="true">✧</span>')+'<span>'+s.label+'</span>'+(s.id.startsWith('built-')?'<small class="life-sprite-classic">Classic art</small>':'')+'</button>').join('')+'</div></section>';
}
export async function spritePackReady(){return true;}
