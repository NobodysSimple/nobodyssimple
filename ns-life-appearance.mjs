// Cosmetic, device-local, account-separated choices. No clinical inference.
import {SKIN_TONES,skinColor,skinImageAttributes,skinPickerMarkup} from './ns-life-skin-tones.mjs';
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
export const SPRITES=Object.freeze([{id:'custom',label:'Custom outfit'},...EXISTING_SPRITES.map(id=>({id:'built-'+id,label:spriteLabel(id),src:'ns-character-'+id+'.webp'})),...UPLOADED_SPRITES.map(id=>({id:'pack-'+id,label:spriteLabel(id),src:encodeURIComponent(UPLOADED_SPRITE_FILES[id])}))]);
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
const ink='#292a23',palette={sage:'#8ca77b',ochre:'#dfb76a',rose:'#cd9383',tan:'#b99161',green:'#73936c',brown:'#a47b51'};
export function avatarMarkup(value){
 const g=cleanAppearance(value),cream=skinColor(g.skin);
 const sprite=SPRITES.find(s=>s.id===g.sprite);if(sprite?.src)return '<img class="life-avatar-art life-sprite-art" src="'+sprite.src+'"'+skinImageAttributes(g.skin,sprite.id,sprite.src)+' alt="'+sprite.label+'" width="240" height="300">';
 if(Object.keys(g).filter(k=>k!=='scene'&&k!=='banner'&&k!=='sprite'&&k!=='skin').every(k=>g[k]===DEFAULT_APPEARANCE[k]))return '<img class="life-avatar-art" src="ns-character-base.webp"'+skinImageAttributes(g.skin,'built-base','ns-character-base.webp')+' alt="Your Nobody character" width="240" height="300">';
 // The same rounded, black-outlined Nobody silhouette, with independent cosmetic layers.
 const sit=g.pose==='sitting',wave=g.pose==='wave',lower=sit?'M91 177Q67 191 51 213Q40 232 65 236L108 232Q120 230 125 216Q130 230 142 232L185 236Q210 232 199 213Q183 191 159 177Z':'M91 174L85 236Q82 251 101 253Q117 255 119 241L125 218L131 241Q133 255 149 253Q168 251 165 236L159 174Z';
 const armLeft=wave?'M96 143Q77 142 66 121L58 97Q54 88 46 94Q40 99 44 115L51 143Q60 167 80 174L96 164Z':'M97 145Q70 155 65 187Q62 203 72 204Q83 205 87 187L102 164Z';
 const armRight='M153 145Q180 155 185 187Q188 203 178 204Q167 205 163 187L148 164Z';
 const shirt=g.outfit==='plain'?'':g.outfit==='explorer'?'<path d="M92 142L110 145 125 171 140 145 158 142 163 184Q125 196 87 184Z" fill="#b99161"/><path d="M125 172v17M98 170h12v10H98m42-10h12v10h-12" fill="none" stroke-width="2"/>':g.outfit==='garden'?'<path d="M95 148L106 145 111 164H139L144 145 155 148 163 190Q125 201 87 190Z" fill="#839c73"/><rect x="113" y="169" width="24" height="15" rx="3" fill="#aec19a" stroke-width="2"/>':'<path d="M93 143Q125 157 157 143L164 190Q125 198 86 190Z" fill="#d4a18a"/><path d="M89 183Q125 192 161 183" fill="none" stroke-width="2"/>';
 const hat=g.hat==='sunhat'?'<path d="M56 70Q65 25 124 26Q180 26 193 70L206 83Q209 94 189 94L62 94Q40 94 44 85Z" fill="#e0bd80"/><path d="M62 72Q124 83 191 72" stroke="#a77e4e" fill="none" stroke-width="5"/>':g.hat==='beanie'?'<path d="M57 79Q57 25 125 24Q193 25 193 79Z" fill="#8da77f"/><rect x="53" y="72" width="144" height="18" rx="8" fill="#b1c5a1"/><circle cx="125" cy="23" r="10" fill="#b1c5a1"/>':g.hat==='flower'?'<g transform="translate(178 52)" stroke-width="2"><circle cx="0" cy="-10" r="8" fill="#fff9e8"/><circle cx="10" cy="0" r="8" fill="#fff9e8"/><circle cx="0" cy="10" r="8" fill="#fff9e8"/><circle cx="-10" cy="0" r="8" fill="#fff9e8"/><circle r="6" fill="#edbe66"/></g>':'';
 const shoes=g.shoes==='none'?'':sit?'<path d="M52 213Q43 223 53 234L86 234 84 217Z M198 213Q207 223 197 234L164 234 166 217Z" fill="'+palette[g.shoes]+'"/>':'<path d="M86 232L84 248Q100 260 118 248L120 234Z M130 234L132 248Q150 260 166 248L164 232Z" fill="'+palette[g.shoes]+'"/>';
 const accessory=g.accessory==='book'?'<g transform="translate(170 181) rotate(-12)" stroke-width="2.5"><rect width="30" height="38" rx="3" fill="#78916b"/><path d="M5 5h20v29H5Z" fill="#fff6df"/><path d="M9 12h12m-12 7h12m-12 7h8" fill="none"/></g>':g.accessory==='lantern'?'<g transform="translate(170 185)" stroke-width="2.5"><path d="M4 4V-1a9 9 0 0 1 18 0v5M0 5h26l-4 28H4Z" fill="#b99161"/><rect x="7" y="10" width="12" height="18" rx="2" fill="#f7d17a"/></g>':g.accessory==='sprout'?'<g transform="translate(170 190)" stroke-width="2.5"><path d="M12 15V0M12 8Q-2 8 0-5Q12-5 12 8M12 4Q12-10 25-8Q25 4 12 4" fill="#8da77b"/><path d="M2 15h20l-3 19H5Z" fill="#d5a47c"/></g>':'';
 return '<svg class="life-avatar-art life-vector-avatar" viewBox="0 0 250 285" role="img" aria-label="Your customised Nobody character"><ellipse cx="125" cy="260" rx="63" ry="8" fill="#516747" opacity=".17"/><g stroke="'+ink+'" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">'+(g.pack==='none'?'':'<rect x="59" y="140" width="61" height="72" rx="19" fill="'+palette[g.pack]+'"/><path d="M67 174h20v25H67Z" fill="#e1c697" stroke-width="2.5"/>')+'<path d="'+lower+'" fill="'+cream+'"/><path d="'+armLeft+'" fill="'+cream+'"/><path d="'+armRight+'" fill="'+cream+'"/><path d="M97 135Q83 153 87 185Q125 204 163 185Q167 153 153 135Z" fill="'+cream+'"/>'+shirt+(g.pack==='none'?'':'<path d="M96 145L105 179M154 145L145 179" fill="none" stroke="'+palette[g.pack]+'" stroke-width="7"/>')+'<ellipse cx="125" cy="86" rx="70" ry="61" fill="'+cream+'"/><ellipse cx="108" cy="92" rx="5" ry="10" fill="'+ink+'" stroke="none"/><ellipse cx="145" cy="92" rx="5" ry="10" fill="'+ink+'" stroke="none"/>'+hat+(g.scarf==='none'?'':'<path d="M91 141Q125 151 159 141L156 156 139 160 151 185 136 188 124 162 111 158 94 155Z" fill="'+palette[g.scarf]+'" stroke-width="3"/>')+shoes+accessory+'</g></svg>';
}

/** The banner portrait uses the same saved character, not a second avatar setting. */
export function portraitMarkup(value){
 return avatarMarkup(value).replace('viewBox="0 0 250 285"','viewBox="36 5 178 178"').replace(/role="img" aria-label="Your customised Nobody character"/,'aria-hidden="true" focusable="false"').replace('alt="Your Nobody character"','alt=""');
}

export function spritePickerMarkup(value,packReady=true){
 const g=cleanAppearance(value),chosen=g.sprite;
 const available=SPRITES.filter(s=>s.id==='custom'||s.id.startsWith('built-')||(packReady&&s.id.startsWith('pack-')));
 return skinPickerMarkup(g.skin)+'<section class="life-sprite-picker" aria-label="Choose your character"><h2>Character collection</h2><p>Choose a complete illustrated character, or keep your custom outfit.</p><div class="life-sprite-grid">'+available.map(s=>'<button type="button" data-life-sprite="'+s.id+'" aria-pressed="'+String(chosen===s.id)+'">'+(s.src?'<img src="'+s.src+'"'+skinImageAttributes(g.skin,s.id,s.src)+' loading="lazy" alt="" width="80" height="90">':'<span class="life-custom-sprite-icon" aria-hidden="true">✧</span>')+'<span>'+s.label+'</span></button>').join('')+'</div></section>';
}
export async function spritePackReady(){return true;}
