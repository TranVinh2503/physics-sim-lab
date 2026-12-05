/* Danh mục mô phỏng Sinh học 10, 11 (SGK Kết nối tri thức với cuộc sống). */
import type { Sim } from '../types';
import surfaceVolume from './surface-volume';
import cellExplorer from './cell-explorer';
import osmosis from './osmosis';
import enzyme from './enzyme';
import photosynthesis from './photosynthesis';
import respiration from './respiration';
import mitosis from './mitosis';
import meiosis from './meiosis';
import microbeGrowth from './microbe-growth';
import virus from './virus';
import transpiration from './transpiration';
import breathing from './breathing';
import heart from './heart';
import immune from './immune';
import glucose from './glucose';
import nerve from './nerve';
import tropism from './tropism';

export const bioSims = [
  surfaceVolume, cellExplorer, osmosis, enzyme, photosynthesis, respiration, mitosis, meiosis, microbeGrowth, virus,
  /* lớp 11 */
  transpiration, breathing, heart, immune, glucose, nerve, tropism,
] as unknown as Sim[];
