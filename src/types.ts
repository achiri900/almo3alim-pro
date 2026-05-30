export type SchoolType = 'pioneer' | 'normal';

export type Level = '1' | '2' | '3' | '4' | '5' | '6';

export type Subject = 'arabic' | 'french' | 'math' | 'science' | 'islamic' | 'social';

export type ContentType = 'jadada' | 'exercises' | 'exam' | 'lesson' | 'mindmap';

export interface MindMapNode {
  id: string;
  label: string;
  description?: string;
  x?: number;
  y?: number;
  children?: MindMapNode[];
}

export interface GeneratedContent {
  id: string;
  title: string;
  type: ContentType;
  schoolType: SchoolType;
  level: Level;
  subject: Subject;
  prompt: string;
  resultText: string;
  mindMapData?: MindMapNode; // For mindmaps
  createdAt: string;
}

export interface SavedItem extends GeneratedContent {
  isFavorite: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  createdAt: string;
}

export interface SmartSuggestion {
  id: string;
  level: Level;
  subject: Subject;
  type: ContentType;
  title: string;
  description: string;
}
