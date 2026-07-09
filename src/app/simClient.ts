import type { SimCommand, SimState } from '../shared/messages';

export class SimClient {
  private readonly worker: Worker;

  constructor(onState: (state: SimState) => void) {
    this.worker = new Worker(new URL('../sim/worker.ts', import.meta.url), {
      type: 'module',
    });
    this.worker.onmessage = (event: MessageEvent<SimState>) => onState(event.data);
  }

  send(command: SimCommand) {
    this.worker.postMessage(command);
  }
}
