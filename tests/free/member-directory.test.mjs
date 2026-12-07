import test from 'node:test';
import assert from 'node:assert/strict';
import {memberHandle,friendshipAction} from '../../community-policy.mjs';
test('exact username normalization',()=>{assert.equal(memberHandle('@Drew Name'),'drewname');assert.equal(memberHandle('Drew_Name'),'drewname');assert.throws(()=>memberHandle('someone@example.com'));});
test('mutual friendship actions',()=>{const f={senderUid:'a',recipientUid:'b',status:'pending'};assert.equal(friendshipAction(null,'a'),'request');assert.equal(friendshipAction(f,'a'),'cancel');assert.equal(friendshipAction(f,'b'),'accept');assert.equal(friendshipAction({...f,status:'accepted'},'b'),'remove');});
