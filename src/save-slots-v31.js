function bindSaveSlots(p){
 p.saves=p.saves||{campaign:null,survival:null};p.lastMode=['campaign','survival'].includes(p.lastMode)?p.lastMode:'campaign';
 Object.defineProperty(p,'battle',{configurable:true,enumerable:false,get(){return this.saves[this.lastMode]||this.saves[this.lastMode==='campaign'?'survival':'campaign']||null},set(value){if(value){this.lastMode=value.mode;this.saves[value.mode]=value}else this.saves[this.lastMode]=null}});return p;
}
function savedOperation(mode,p=profile){const b=p.saves?.[mode];return b&&!b.result&&!b.settled?b:null}
function clearOperation(mode){profile.saves[mode]=null}
