/* Bảng tra: mã mô phỏng → hàm dựng cảnh 3D. Mô phỏng không có ở đây chỉ hiển thị 2D. */
import type { View3D } from './kit';
import { measurement, displacement, velocity, motionGraph, uniformAccel, freeFall, projectile } from './kinematics';
import { forces, inertia, newton2, newton3, tension, friction, drag, torque } from './dynamics';
import { workPower, energy, collision, circular } from './energy';
import { spring, pressure, gas } from './matter';
import { pendulum, waves, ohm, refraction } from './waves-elec';

export const views3d: Record<string, View3D> = {
  measurement, displacement, velocity, 'motion-graph': motionGraph, 'uniform-accel': uniformAccel, 'free-fall': freeFall, projectile,
  forces, inertia, newton2, newton3, tension, friction, drag, torque,
  'work-power': workPower, energy, collision, circular,
  spring, pressure, gas,
  pendulum, waves, ohm, refraction,
};
