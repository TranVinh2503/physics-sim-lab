/* Bảng tra: mã mô phỏng → hàm dựng cảnh 3D. Mô phỏng không có ở đây chỉ hiển thị 2D. */
import type { View3D } from './kit';
import { measurement, displacement, velocity, motionGraph, uniformAccel, freeFall, projectile } from './kinematics';
import { forces, inertia, newton2, newton3, tension, friction, drag, torque } from './dynamics';
import { workPower, energy, collision, circular } from './energy';
import { spring, pressure, gas } from './matter';
import { pendulum, waves, ohm, refraction } from './waves-elec';
import * as bio from './biology';

export const views3d: Record<string, View3D> = {
  measurement, displacement, velocity, 'motion-graph': motionGraph, 'uniform-accel': uniformAccel, 'free-fall': freeFall, projectile,
  forces, inertia, newton2, newton3, tension, friction, drag, torque,
  'work-power': workPower, energy, collision, circular,
  spring, pressure, gas,
  pendulum, waves, ohm, refraction,
  /* Sinh học 10 */
  'surface-volume': bio.surfaceVolume, 'cell-explorer': bio.cellExplorer, osmosis: bio.osmosis, enzyme: bio.enzyme,
  photosynthesis: bio.photosynthesis, respiration: bio.respiration, mitosis: bio.mitosis, meiosis: bio.meiosis,
  'microbe-growth': bio.microbeGrowth, virus: bio.virus,
  transpiration: bio.transpiration, breathing: bio.breathing, heart: bio.heart, immune: bio.immune, glucose: bio.glucose, nerve: bio.nerve, tropism: bio.tropism,
};
