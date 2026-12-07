import test from 'node:test';
import assert from 'node:assert/strict';
import {avatarMarkup,cleanAppearance,readAppearance,saveAppearance,DEFAULT_APPEARANCE,OPTIONS,portraitMarkup} from '../../ns-life-appearance.mjs';
test('cosmetics are independently saved by account, invalid options are replaced',()=>{const m=new Map(),s={getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)};saveAppearance(s,'a',{hat:'sunhat',pose:'wave',scene:'meadow'});assert.equal(readAppearance(s,'a').hat,'sunhat');assert.equal(readAppearance(s,'b').hat,'none');assert.equal(cleanAppearance({hat:'<script>'}).hat,'none');assert.match(avatarMarkup(DEFAULT_APPEARANCE),/ns-character-base.webp/);assert.match(avatarMarkup(readAppearance(s,'a')),/<svg/);assert.notEqual(avatarMarkup({pose:'wave'}),avatarMarkup({pose:'sitting'}));});

test('banner is a separate cosmetic, retains the same character and persists safely',()=>{
 assert.equal(OPTIONS.banner.length,8);assert.equal(cleanAppearance({banner:'nope'}).banner,'linen');
 const m=new Map(),s={getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)};
 saveAppearance(s,'a',{banner:'waves',hat:'beanie'});assert.equal(readAppearance(s,'a').banner,'waves');assert.equal(readAppearance(s,'b').banner,'linen');
 assert.equal(avatarMarkup({banner:'ink'}),avatarMarkup(DEFAULT_APPEARANCE));
 assert.match(portraitMarkup(readAppearance(s,'a')),/viewBox="36 5 178 178"/);
});

import {UPLOADED_SPRITES,UPLOADED_SPRITE_FILES,SPRITES,spritePickerMarkup,spritePackReady} from '../../ns-life-appearance.mjs';
test('all 66 uploaded original filenames are selectable without a manifest',async()=>{assert.equal(UPLOADED_SPRITES.length,66);assert.equal(Object.keys(UPLOADED_SPRITE_FILES).length,66);assert.equal(new Set(Object.values(UPLOADED_SPRITE_FILES)).size,66);assert.equal(await spritePackReady(),true);const html=spritePickerMarkup({sprite:'pack-engineering'});for(const id of UPLOADED_SPRITES){assert.ok(html.includes('data-life-sprite="pack-'+id+'"'));assert.ok(avatarMarkup({sprite:'pack-'+id}).includes(encodeURIComponent(UPLOADED_SPRITE_FILES[id])));}assert.match(html,/data-life-sprite="pack-engineering" aria-pressed="true"/);assert.equal(SPRITES.length,95);});

import {SKIN_TONES,recolorPixels,skinColor} from '../../ns-life-skin-tones.mjs';
test('skin choices are independent of sprite and outfit, saved and rendered in the portrait',()=>{
 assert.equal(SKIN_TONES.length,14);assert.equal(cleanAppearance({skin:'not-a-tone'}).skin,'original');
 const g=cleanAppearance({skin:'deep-warm',sprite:'pack-reading',hat:'beanie',banner:'waves'});
 assert.equal(g.sprite,'pack-reading');assert.equal(g.hat,'beanie');
 assert.match(avatarMarkup(g),/data-life-skin="deep-warm"/);assert.match(portraitMarkup(g),/data-life-skin="deep-warm"/);
 assert.match(avatarMarkup({skin:'deep-warm',hat:'beanie'}),new RegExp(skinColor('deep-warm')));
 const m=new Map(),s={getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)};saveAppearance(s,'a',g);assert.equal(readAppearance(s,'a').skin,'deep-warm');assert.equal(readAppearance(s,'b').skin,'original');
});
test('skin recolour preserves transparent, dark and coloured pixels',()=>{
 const w=8,h=8,p=new Uint8ClampedArray(w*h*4);
 for(let i=0;i<w*h;i++)p.set([251,241,228,255],i*4);
 p.set([15,15,15,255],0);p.set([40,155,70,255],4);p.set([251,241,228,0],8);
 recolorPixels(p,w,h,'deep-warm');
 assert.deepEqual([...p.slice(0,12)],[15,15,15,255,40,155,70,255,251,241,228,0]);assert.ok(p[16]<150);
});
