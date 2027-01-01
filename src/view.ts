/** Fit the playable view to the device without shrinking phone-sized objects. */
export function gameView(width:number,height:number){
 const compact=width<=760||(height<=540&&width<=1100);
 const zoom=compact?Math.min(width/480,height/530,1.4):Math.min(width/600,height/690,1.4);
 return {compact,zoom,playerX:compact?.22:.27,cameraLead:Math.min(105,height*.13/zoom),cameraRate:compact?4:2.5};
}

export function homeView(width:number,height:number){
 const {compact}=gameView(width,height),landscape=width>height;
 if(landscape&&width<=1100&&height<=820){
  return {compact,x:width*.28,y:height*.55,size:Math.min(200,width*.23,height*.31)};
 }
 return {
  compact,
  x:width*(compact&&landscape?.66:.5),
  y:height*(landscape?(compact?(height<=380?.35:.39):.43):.405),
  size:Math.min(230,width*.38,height*(landscape?.3:.23))
 };
}

/** World-space bounds include sprite margins; wide displays never expose a cleanup edge. */
export function worldViewport(width:number,height:number){
 const view=gameView(width,height),left=width*view.playerX/view.zoom,right=width*(1-view.playerX)/view.zoom;
 return{left,right,retireBehind:Math.max(250,left+220/view.zoom),generateAhead:Math.max(1900,right+600/view.zoom),updateAhead:Math.max(1200,right+240/view.zoom)};
}
