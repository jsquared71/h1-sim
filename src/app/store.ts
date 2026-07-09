import { create } from 'zustand';
import type { SimState, TeleopCommand } from '../shared/messages';

export const defaultTeleop: TeleopCommand = { vx: 0, vy: 0, wz: 0, speed: 1 };

interface SimStore {
  state?: SimState;
  teleop: TeleopCommand;
  console: string[];
  setState: (state: SimState) => void;
  setTeleop: (teleop: TeleopCommand) => void;
}

export const useSimStore = create<SimStore>((set) => ({
  teleop: defaultTeleop,
  console: [],
  setState: (state) =>
    set((current) => ({
      state,
      console: [...current.console, ...state.logs].slice(-100),
    })),
  setTeleop: (teleop) => set({ teleop }),
}));
