// Account Workspace scopes registered saved keys to guest/account and enforces lock.
// This new key is explicitly excluded from cloud sync pending rules review.
import {EXPLORER_LOCAL_KEY} from './account-policy.mjs';
export const blankExplorer=()=>({version:1,appearance:'base',formulation:{goal:'',factors:[],notes:{},safety:false,path:''},missions:{},history:[],skillEvents:[],gear:null});
export function readExplorer(storage){
 const raw=storage.getItem(EXPLORER_LOCAL_KEY);
 if(raw===null)return blankExplorer();
 const v=JSON.parse(raw);
 if(!v||v.version!==1||!v.formulation||!v.missions||!Array.isArray(v.history))throw Error('Saved Explorer record needs review');
 return {...v,skillEvents:Array.isArray(v.skillEvents)?v.skillEvents:[],gear:v.gear||null};
}
export function saveExplorer(storage,value){
 if(!value||value.version!==1)throw Error('Invalid Explorer record');
 storage.setItem(EXPLORER_LOCAL_KEY,JSON.stringify(value));return value;
}
