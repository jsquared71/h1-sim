import { create } from 'zustand';
import type { SimState, TeleopCommand } from '../shared/messages';
export const defaultTeleop: TeleopCommand = { vx:0, vy:0, wz:0, speed:1 };
type Store={state?:SimState; teleop:TeleopCommand; console:string[]; setState:(s:SimState)=>void; setTeleop:(t:TeleopCommand)=>void};
export const useSimStore=create<Store>(set=>({teleop:defaultTeleop,console:[],setState:(s)=>set(x=>({state:s,console:[...x.console,...s.logs].slice(-80)})),setTeleop:(teleop)=>set({teleop})}));
