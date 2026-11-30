// Observe real display callbacks, not a setInterval-driven animation clock.
// 60fps is a target (16.67ms), not a forced or guaranteed hardware rate.
export const FRAME_TARGET_MS=1000/60
export function frameWindow(intervals){
 if(!intervals.length)return {mean:0,late:0,slow:false,healthy:false}
 const mean=intervals.reduce((sum,ms)=>sum+ms,0)/intervals.length
 const late=intervals.filter(ms=>ms>25).length/intervals.length
 return {mean,late,slow:mean>20||late>.2,healthy:mean<=18.5&&late<.08}
}
export function nextMotionBudget(state,stats){
 const bad=stats.slow?state.bad+1:0
 const good=stats.healthy?state.good+1:0
 const pressure=state.pressure?good<4:bad>=2
 return {bad:pressure!==state.pressure?0:bad,good:pressure!==state.pressure?0:good,pressure}
}
export function attachMotionBudget(root,doc){
 const win=doc.defaultView
 if(!win?.requestAnimationFrame)return ()=>{}
 let frame=null,timer=null,previous=null,intervals=[],disposed=false
 let state={bad:0,good:0,pressure:false}
 const reduced=win.matchMedia?.('(prefers-reduced-motion: reduce)')
 function stop(){
  if(frame!==null)win.cancelAnimationFrame(frame)
  if(timer!==null)win.clearTimeout(timer)
  frame=null;timer=null;previous=null;intervals=[]
 }
 function schedule(ms){
  if(disposed||doc.hidden||reduced?.matches)return
  timer=win.setTimeout(()=>{timer=null;frame=win.requestAnimationFrame(sample)},ms)
 }
 function sample(time){
  frame=null
  if(disposed||doc.hidden||reduced?.matches){stop();return}
  if(previous!==null&&time>previous)intervals.push(time-previous)
  previous=time
  if(intervals.length<60){frame=win.requestAnimationFrame(sample);return}
  state=nextMotionBudget(state,frameWindow(intervals))
  if(state.pressure)root.setAttribute('data-motion-pressure','')
  else root.removeAttribute('data-motion-pressure')
  previous=null;intervals=[]
  schedule(state.pressure?8000:3500)
 }
 function visibility(){stop();if(!doc.hidden)schedule(600)}
 doc.addEventListener('visibilitychange',visibility)
 reduced?.addEventListener?.('change',visibility)
 schedule(600)
 return()=>{disposed=true;stop();root.removeAttribute('data-motion-pressure');doc.removeEventListener('visibilitychange',visibility);reduced?.removeEventListener?.('change',visibility)}
}
