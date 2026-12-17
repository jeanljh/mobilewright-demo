import { create } from 'zustand';

/** Bumped on each test reset, so navigation starts over from the home screen. */
export const useResets = create<{ count: number }>(() => ({ count: 0 }));
