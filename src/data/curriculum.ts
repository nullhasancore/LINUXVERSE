import { MODULES_PART_1 } from './modules/part1';
import { MODULES_PART_2 } from './modules/part2';
import { MODULES_PART_3 } from './modules/part3';
import { MODULES_PART_4 } from './modules/part4';
import { Lesson, Module } from '../types/linux';

export const CURRICULUM_MODULES: Module[] = [
  ...MODULES_PART_1,
  ...MODULES_PART_2,
  ...MODULES_PART_3,
  ...MODULES_PART_4,
];

export const ALL_LESSONS: Lesson[] = CURRICULUM_MODULES.flatMap((m) => m.lessons);

export function getLessonById(id: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.id === id);
}

export function getModuleById(id: string): Module | undefined {
  return CURRICULUM_MODULES.find((m) => m.id === id);
}

export function getAdjacentLessons(lessonId: string): { prev: Lesson | null; next: Lesson | null } {
  const idx = ALL_LESSONS.findIndex((l) => l.id === lessonId);
  return {
    prev: idx > 0 ? ALL_LESSONS[idx - 1] : null,
    next: idx >= 0 && idx < ALL_LESSONS.length - 1 ? ALL_LESSONS[idx + 1] : null,
  };
}
