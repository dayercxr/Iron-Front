                                                                      
function baseDetailGroup(n){return n.type==='air'?1:n.type==='missile'?2:0}
function baseDetailKey(n){return 'detail-base-'+baseDetailGroup(n)+'-'+(Math.floor(clamp(n.level||0,0,6)/2)*2)}
function drawBaseDetails(n,size){sprite(ctx,baseDetailKey(n),0,n.x,n.y,size,size,n.owner)}
