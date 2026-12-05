/* Danh mục mô phỏng. Thứ tự lớp 10 bám theo SGK Vật lí 10 – Kết nối tri thức với cuộc sống. */
import type { Sim } from './types';
import measurement from './measurement';
import displacement from './displacement';
import velocity from './velocity';
import motionGraph from './motion-graph';
import uniformAccel from './uniform-accel';
import freeFall from './free-fall';
import projectile from './projectile';
import forces from './forces';
import inertia from './inertia';
import newton2 from './newton2';
import newton3 from './newton3';
import tension from './tension';
import friction from './friction';
import drag from './drag';
import torque from './torque';
import workPower from './work-power';
import energy from './energy';
import collision from './collision';
import circular from './circular';
import spring from './spring';
import pressure from './pressure';
import pendulum from './pendulum';
import waves from './waves';
import ohm from './ohm';
import refraction from './refraction';
import gas from './gas';
import { bioSims } from './bio';

export const sims = [
  measurement, displacement, velocity, motionGraph, uniformAccel, freeFall, projectile,
  forces, inertia, newton2, newton3, tension, friction, drag, torque,
  workPower, energy, collision, circular, spring, pressure,
  pendulum, waves, ohm, refraction, gas,
] as unknown as Sim[];

/** Mọi mô phỏng của mọi môn. `sims` ở trên chỉ gồm Vật lí (giữ nguyên cho các trang, đề, thực nghiệm Vật lí). */
export const allSims = [...sims, ...bioSims];
export const simById: Record<string, Sim> = Object.fromEntries(allSims.map((s) => [s.id, s]));
/** Các mô phỏng cùng môn với một mô phỏng. */
export const sameSubject = (s: Sim) => (s.subject === 'biology' ? bioSims : sims);
export { bioSims };
export type { Sim } from './types';
