                                                                                
                                                                             
function loadResearchPreview(){
 const im=$('researchPreview'),id=im?.dataset?.portrait,token=ART.dialogToken;if(!id)return;const source=RESEARCH_PREVIEWS[id];
 if(source){im.decoding='async';im.src=source;im.dataset.finish='standard';queueResearchPreviewWarm(id,token);return}
 ensureModelArt(id).then(()=>{if(token===ART.dialogToken&&$('researchPreview')===im&&im.dataset.portrait===id)im.src=vehiclePortrait(id)}).catch(()=>{});
}
function queueResearchPreviewWarm(id,token){
 const state=queueResearchPreviewWarm,serial=state.serial=(state.serial||0)+1;if(state.pending&&window.cancelIdleCallback)window.cancelIdleCallback(state.pending);
 const run=()=>{state.pending=null;if(serial!==state.serial||token!==ART.dialogToken)return;const local=TREE_VIEW.layout?.nodes||[],at=local.findIndex(n=>researchPayload(n.t)?.id===id),ids=local.slice(Math.max(0,at+1),Math.max(0,at+1)+4).map(n=>researchPayload(n.t)?.id).filter(id=>id&&RESEARCH_PREVIEWS[id]).slice(0,2),cache=state.cache||(state.cache=new Map());
  for(const id of ids){if(cache.has(id))continue;const image=new Image();image.decoding='async';image.src=RESEARCH_PREVIEWS[id];image.decode?.().catch(()=>{});cache.set(id,image);while(cache.size>3)cache.delete(cache.keys().next().value)}
 };if(window.requestIdleCallback)state.pending=window.requestIdleCallback(run,{timeout:180});else setTimeout(run,80);
}
