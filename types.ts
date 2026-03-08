
export enum Subject {
  Linguagens = 'Linguagens, Códigos e suas Tecnologias',
  Humanas = 'Ciências Humanas e suas Tecnologias',
  Natureza = 'Ciências da Natureza e suas Tecnologias',
  Matematica = 'Matemática e suas Tecnologias',
  Redacao = 'Redação e Produção Textual'
}

export type QuizMode = 'daily' | 'simulado' | 'redacao';

export type WeekDay = 'Segunda' | 'Terça' | 'Quarta' | 'Quinta' | 'Sexta' | 'Sábado' | 'Domingo';

export interface User {
  name: string;
  email: string;
  simuladoDay?: WeekDay;
  isBlocked?: boolean;
}

export interface RegisteredProfile {
  name: string;
  email: string;
  isBlocked?: boolean;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  generatedImageUrl?: string;
  isImageLoading?: boolean;
}

export interface SimuladoEntry {
  id: string;
  date: string;
  correct: number;
  total: number;
  percentage: number;
}

export interface Question {
  id: string;
  year: number;
  subject: Subject;
  topic: string;
  statement: string;
  options: string[];
  correctAnswer: number; // Index 0-4
  explanation?: string;
  imageUrl?: string;
  sourceUrl?: string;
}

export interface UserStats {
  totalAnswered: number;
  correctAnswers: number;
  streak: number;
  dailyGoal: number;
  dailyProgress: number;
  lastSimuladoDate?: string;
  simuladoHistory: SimuladoEntry[];
  performancePerSubject: Record<string, { total: number; correct: number }>;
}

export interface QuizResult {
  questions: Question[];
  userAnswers: (number | null)[];
  correctCount: number;
  mode: QuizMode;
}
