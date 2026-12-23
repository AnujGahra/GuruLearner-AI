export type Language = 'ENGLISH' | 'HINDI' | 'HINGLISH';
export type Student = {id: string; email: string; displayName: string; language: Language};
export const languages: {value: Language; label: string; detail: string}[] = [
  {value: 'ENGLISH', label: 'English', detail: 'English explanations'},
  {value: 'HINDI', label: 'हिन्दी', detail: 'Hindi explanations'},
  {value: 'HINGLISH', label: 'Hinglish', detail: 'Hindi + English'},
];
