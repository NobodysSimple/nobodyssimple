// Shared ownership preserves every old deep link; aliases resolve only new wrapper routes.
export const explorerOwner=name=>{
 if(['explorer','questionnaires','big-five','systems','personality'].includes(name))return 'explorer';
 if(['journey','learn','lifestyle','simplyfocus','lab'].includes(name))return 'journey';
 if(['world','blog','writing','watch','post','discussion','profile','discussion-moderation'].includes(name))return 'world';
 if(['inventory','guide','tools','tool','play','guided','maps','urge-pause'].includes(name))return 'inventory';
 if(['search','account','messages','team','community','volunteer','about','install'].includes(name))return '';
 return 'home';
};
export function explorerAlias(name,id,rest=[]){
 const suffix=rest.length?'/'+rest.map(x=>encodeURIComponent(decodeSafe(x))).join('/'):'';
 if(name==='journey'&&id==='learn')return '#learn'+suffix;
 if(name==='journey'&&id==='today')return '#lifestyle'+suffix;
 if(name==='world'&&id==='community')return '#discussion'+suffix;
 if(name==='inventory'&&id==='guide')return '#guide'+suffix;
 return '';
}
function decodeSafe(s){try{return decodeURIComponent(s);}catch{return '';}}
