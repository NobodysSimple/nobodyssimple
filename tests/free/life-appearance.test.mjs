import test from 'node:test';
import assert from 'node:assert/strict';
import {avatarMarkup,cleanAppearance,readAppearance,saveAppearance,DEFAULT_APPEARANCE,OPTIONS,portraitMarkup} from '../../ns-life-appearance.mjs';
test('cosmetics are independently saved by account, invalid options are replaced',()=>{const m=new Map(),s={getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)};saveAppearance(s,'a',{hat:'sunhat',pose:'wave',scene:'meadow'});assert.equal(readAppearance(s,'a').hat,'sunhat');assert.equal(readAppearance(s,'b').hat,'none');assert.equal(cleanAppearance({hat:'<script>'}).hat,'none');assert.match(avatarMarkup(DEFAULT_APPEARANCE),/ns-character-base.webp/);assert.match(avatarMarkup(readAppearance(s,'a')),/ns-character-wave.webp/);assert.notEqual(avatarMarkup({pose:'wave'}),avatarMarkup({pose:'sitting'}));});

test('banner is a separate cosmetic, retains the same character and persists safely',()=>{
 assert.equal(OPTIONS.banner.length,8);assert.equal(cleanAppearance({banner:'nope'}).banner,'linen');
 const m=new Map(),s={getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)};
 saveAppearance(s,'a',{banner:'waves',hat:'beanie'});assert.equal(readAppearance(s,'a').banner,'waves');assert.equal(readAppearance(s,'b').banner,'linen');
 assert.equal(avatarMarkup({banner:'ink'}),avatarMarkup(DEFAULT_APPEARANCE));
 assert.match(portraitMarkup(readAppearance(s,'a')),/data-gear-hat="beanie"/);
});

import {UPLOADED_SPRITES,UPLOADED_SPRITE_FILES,SPRITES,spritePickerMarkup,spritePackReady} from '../../ns-life-appearance.mjs';
test('all 66 uploaded original filenames are selectable without a manifest',async()=>{assert.equal(UPLOADED_SPRITES.length,66);assert.equal(Object.keys(UPLOADED_SPRITE_FILES).length,66);assert.equal(new Set(Object.values(UPLOADED_SPRITE_FILES)).size,66);assert.equal(await spritePackReady(),true);const html=spritePickerMarkup({sprite:'pack-engineering'});for(const id of UPLOADED_SPRITES){assert.ok(html.includes('data-life-sprite="pack-'+id+'"'));assert.ok(avatarMarkup({sprite:'pack-'+id}).includes(encodeURIComponent(UPLOADED_SPRITE_FILES[id])));}assert.match(html,/data-life-sprite="pack-engineering" aria-pressed="true"/);assert.equal(SPRITES.length,95);});

import {SKIN_TONES,recolorPixels,skinColor} from '../../ns-life-skin-tones.mjs';
test('skin choices are independent of sprite and outfit, saved and rendered in the portrait',()=>{
 assert.equal(SKIN_TONES.length,14);assert.equal(cleanAppearance({skin:'not-a-tone'}).skin,'original');
 const g=cleanAppearance({skin:'deep-warm',sprite:'pack-reading',hat:'beanie',banner:'waves'});
 assert.equal(g.sprite,'pack-reading');assert.equal(g.hat,'beanie');
 assert.match(avatarMarkup(g),/data-life-skin="deep-warm"/);assert.match(portraitMarkup(g),/data-life-skin="deep-warm"/);
 assert.match(avatarMarkup({skin:'deep-warm',hat:'beanie'}),/data-gear-hat="beanie"/);
 const m=new Map(),s={getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)};saveAppearance(s,'a',g);assert.equal(readAppearance(s,'a').skin,'deep-warm');assert.equal(readAppearance(s,'b').skin,'original');
});
test('skin recolour preserves transparent, dark and coloured pixels',()=>{
 const w=8,h=8,p=new Uint8ClampedArray(w*h*4);
 for(let i=0;i<w*h;i++)p.set([251,241,228,255],i*4);
 p.set([15,15,15,255],0);p.set([40,155,70,255],4);p.set([251,241,228,0],8);
 recolorPixels(p,w,h,'deep-warm');
 assert.deepEqual([...p.slice(0,12)],[15,15,15,255,40,155,70,255,251,241,228,0]);assert.ok(p[16]<150);
});

import {poseId,compatibleGear,tintMaskedPixels,supportedAppearance} from '../../ns-life-layered-avatar.mjs';
test('fitted clothing never replaces a selected illustrated pose',()=>{
 const g=cleanAppearance({sprite:'pack-reading2',hat:'beanie',skin:'deep-warm'});
 assert.match(avatarMarkup(g),/reading2-Photoroom.png/);assert.match(avatarMarkup(g),/data-life-pose="reading2"/);assert.match(avatarMarkup(g),/data-gear-hat="beanie"/);
 const manifest={poses:{reading2:{frames:{'hat:beanie':[0,0,10,10]}}}};
 assert.equal(compatibleGear(manifest,g,'hat','beanie'),true);
 assert.equal(compatibleGear(manifest,g,'outfit','garden'),false);
 assert.equal(supportedAppearance(manifest,{...g,outfit:'garden'}).sprite,'pack-reading2');
 assert.equal(supportedAppearance(manifest,{...g,outfit:'garden'}).outfit,'plain');
});
test('mask-based tint retains ink, transparency and untinted props',()=>{
 const p=new Uint8ClampedArray([249,239,225,255,12,12,12,255,249,239,225,255,130,125,118,255]);
 const m=new Uint8ClampedArray([255,255,255,255,0,0,0,255,0,0,0,255,128,128,128,255]);
 tintMaskedPixels(p,m,'deep-warm');assert.deepEqual([...p.slice(0,12)],[112,69,48,255,12,12,12,255,249,239,225,255]);assert.ok(p[12]<90);
});

import {hiddenGear} from '../../ns-life-layered-avatar.mjs';
test('hidden items remain selected in saved wardrobe and return on a compatible pose',()=>{
 const g=cleanAppearance({sprite:'pack-miner',hat:'beanie',outfit:'garden',pack:'green'});
 const m={poses:{miner:{frames:{'outfit:garden':[0,0,10,10]}},base:{frames:{'hat:beanie':[0,0,10,10],'outfit:garden':[0,0,10,10],'pack:green':[0,0,10,10]}}}};
 assert.deepEqual(hiddenGear(m,g),['hat','pack']);assert.equal(g.hat,'beanie');assert.equal(g.pack,'green');assert.deepEqual(hiddenGear(m,{...g,sprite:'pack-base'}),[]);
 const v=new Map(),storage={getItem:k=>v.get(k)||null,setItem:(k,x)=>v.set(k,x)};saveAppearance(storage,'a',g);assert.equal(readAppearance(storage,'a').hat,'beanie');
});

import {fallbackLibrary,POSE_BOUNDS} from '../../ns-life-wardrobe-fallback.mjs';
test('built-in fitted wardrobe contains every uploaded pose even without raster atlases',()=>{
 const m=fallbackLibrary();assert.equal(Object.keys(POSE_BOUNDS).length,66);
 for(const id of UPLOADED_SPRITES){const g=cleanAppearance({sprite:'pack-'+id});assert.equal(compatibleGear(m,g,'outfit','cosy'),true);}
 assert.equal(compatibleGear(m,cleanAppearance({sprite:'pack-base'}),'hat','sunhat'),true);
 assert.equal(compatibleGear(m,cleanAppearance({sprite:'pack-miner'}),'hat','sunhat'),false);
});
