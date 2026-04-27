
import wordsCore from "./data/words-core.json";
import langFr from "./data/lang-fr.json";
import langDe from "./data/lang-de.json";
import langEs from "./data/lang-es.json";
import quizzesData from "./data/quizzes.json";

export interface Word {
  word: string;
  meaning: string;
  example: string;
  pronunciation: string;
  translations: {
    french: string;
    german: string;
    spanish: string;
  };
  difficulty: string;
  category: string;
}

export interface QuizQuestion {
  word: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
}

export interface PredefinedQuiz {
  id: string;
  title: string;
  questions: QuizQuestion[];
}

export function getFullVocabulary(): Word[] {
  return wordsCore.words.map((w: any) => ({
    ...w,
    translations: {
      french: (langFr as any)[w.word] || "",
      german: (langDe as any)[w.word] || "",
      spanish: (langEs as any)[w.word] || "",
    },
  }));
}

export function getPredefinedQuizzes(): PredefinedQuiz[] {
  return quizzesData.predefinedQuizzes;
}

export function findWordByTerm(term: string): Word | undefined {
  const vocab = getFullVocabulary();
  return vocab.find(w => w.word.toLowerCase() === term.toLowerCase());
}
