// Shared timings, in seconds. Kept free of imports so the director can be tested without installing anything.
// eraser swap, from its start
export const E={penIn:.72,toEr:1.02,erUp:1.12,on:1.72,off:2.95,erIn:3.5,toPen:3.8,penUp:3.88,end:4.75};
// arrival: four steps, a wave, then notepad and pen
export const STEP=.4,LEN=.185,T={walkEnd:4*STEP,waveUp:1.5,waveOn:1.95,waveOff:3.0,reach:3.0,grab:3.5,pull:3.62,held:4.5};
