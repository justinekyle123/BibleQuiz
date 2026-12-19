import type { AppLanguage, BibleQuestion } from './types';
import { getLocalizedQuestionFields, type QuestionTranslation } from './i18n';
import { TRANSLATIONS_A } from './questionTranslationsA';
import { TRANSLATIONS_B } from './questionTranslationsB';

export const QUESTION_TRANSLATIONS: Record<
  string,
  { tl: QuestionTranslation; ceb: QuestionTranslation }
> = {
  ...TRANSLATIONS_A,
  ...TRANSLATIONS_B,
};

export function getLocalizedQuestion(question: BibleQuestion, lang: AppLanguage) {
  return getLocalizedQuestionFields(question, lang, QUESTION_TRANSLATIONS);
}
