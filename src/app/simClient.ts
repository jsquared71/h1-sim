import type { SimCommand, SimState } from '../shared/messages';
export class SimClient { worker: Worker; constructor(onState:(s:SimState)=>void){ this.worker=new Worker(new URL('../sim/worker.ts', import.meta.url),{type:'module'}); this.worker.onmessage=e=>onState(e.data); } send(cmd:SimCommand){ this.worker.postMessage(cmd); }}
