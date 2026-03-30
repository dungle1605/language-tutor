/**
 * Course data types for the French A1→B1 curriculum.
 */

export type CourseLevel = 'A1' | 'A2' | 'B1';

export type LessonId = string; // e.g. "unit1-lesson1"

export interface VocabItem {
  word: string;
  translation: string;
  example: string; // example sentence using the word
}

export interface Lesson {
  id: LessonId;
  titleFr: string;
  titleEn: string;
  level: CourseLevel;
  vocabulary: VocabItem[];
  keyPhrases: string[];
  grammarFocus: string;
  starterPrompt: string; // AI uses this to open the lesson
  pronunciationFocus: string; // one word to highlight pronunciation
}

export interface Unit {
  id: string; // e.g. "unit1"
  titleFr: string;
  titleEn: string;
  level: CourseLevel;
  lessons: Lesson[];
}
