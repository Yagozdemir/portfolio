// The camera, text and keyboard navigation share one normalized timeline.
export const stops = [0,.21,.39,.57,.76,1];
export const cuts = [.14,.30,.48,.66,.86];
export const last = stops.length-1;
export const transitionWidth = .052;
const textTransitionWidth = .031;

export function sceneWipe(progress:number){
  const index=cuts.findIndex(cut=>Math.abs(progress-cut)<textTransitionWidth);
  if(index<0)return null;
  const edge=(progress-cuts[index]+textTransitionWidth)/(2*textTransitionWidth);
  const amount=edge*edge*(3-2*edge);
  return {index, edge:`${amount*100}%`};
}

export function sceneOffset(progress:number,index:number){
  const start=cuts[index-1]??-1;
  const end=cuts[index]??2;
  const falloff=(distance:number)=>{
    const remaining=Math.min(1,Math.max(0,1-distance/transitionWidth));
    return remaining*remaining*(3-2*remaining);
  };
  return falloff(progress-start)-falloff(end-progress);
}
