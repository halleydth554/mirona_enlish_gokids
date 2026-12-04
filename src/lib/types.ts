export type Role = 'student' | 'teacher';
export interface Profile { id: string; full_name: string | null; class_name: string | null; role: Role }
export type ExerciseType = 'mcq' | 'fill' | 'reorder' | 'video';
export interface Exercise {
  id: string; unit: number; lesson: number; position: number;
  type: ExerciseType; title: string; instruction: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content: any;
}
export interface GradeResult { score: number; total: number; key: (string | number)[] }
