import type { Tone } from '../types';

export const toneSurface: Record<Tone, string> = {
  sage: 'bg-[#dfe9d9]',
  butter: 'bg-[#f4e7bd]',
  blush: 'bg-[#f3dcd5]',
  sky: 'bg-[#dbe8ea]',
  sand: 'bg-[#ece1ce]',
  lilac: 'bg-[#e5dfeb]',
  peach: 'bg-[#f4dfcc]',
  mint: 'bg-[#d9ebe2]',
};

export const toneInk: Record<Tone, string> = {
  sage: 'text-[#3d6449]',
  butter: 'text-[#7a6127]',
  blush: 'text-[#9a5642]',
  sky: 'text-[#3f6670]',
  sand: 'text-[#6f5a3c]',
  lilac: 'text-[#665376]',
  peach: 'text-[#87552f]',
  mint: 'text-[#386a58]',
};

export const tonePair: Record<Tone, string> = {
  sage: 'bg-[#dfe9d9] text-[#3d6449]',
  butter: 'bg-[#f4e7bd] text-[#7a6127]',
  blush: 'bg-[#f3dcd5] text-[#9a5642]',
  sky: 'bg-[#dbe8ea] text-[#3f6670]',
  sand: 'bg-[#ece1ce] text-[#6f5a3c]',
  lilac: 'bg-[#e5dfeb] text-[#665376]',
  peach: 'bg-[#f4dfcc] text-[#87552f]',
  mint: 'bg-[#d9ebe2] text-[#386a58]',
};
