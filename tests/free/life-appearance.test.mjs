import test from 'node:test';
import assert from 'node:assert/strict';
import {avatarMarkup,cleanAppearance,readAppearance,saveAppearance,DEFAULT_APPEARANCE} from '../../ns-life-appearance.mjs';
test('cosmetics are independently saved by account, invalid options are replaced',()=>{const m=new Map(),s={getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)};saveAppearance(s,'a',{hat:'sunhat',pose:'wave',scene:'meadow'});assert.equal(readAppearance(s,'a').hat,'sunhat');assert.equal(readAppearance(s,'b').hat,'none');assert.equal(cleanAppearance({hat:'<script>'}).hat,'none');assert.match(avatarMarkup(DEFAULT_APPEARANCE),/ns-character-base.webp/);assert.match(avatarMarkup(readAppearance(s,'a')),/<svg/);assert.notEqual(avatarMarkup({pose:'wave'}),avatarMarkup({pose:'sitting'}));});
