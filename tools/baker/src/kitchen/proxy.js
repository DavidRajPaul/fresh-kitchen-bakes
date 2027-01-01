// Prototype: there is no second 3D view any more. This hands the form's states to the baker who lives in the kitchen.
export async function createStage(canvas){
 const kitchen=await window.kitchenReady,baker=kitchen.baker;
 return{canvas,get lost(){return false},director:baker.director,
  restart(state){baker.call(state,window.kitchenArrive||0)},
  render(state){baker.say(state)},
  frame(name){kitchen.peek(name==='peek'?canvas:null)},
  pause(){},dispose(){}}
}
