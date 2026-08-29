import { useCollectionsStore } from '@/stores/collections';
import { useFieldsStore } from '@/stores/fields';
import availableLanguages from './available-languages.yaml';
import { i18n, Language, loadedLanguages } from './index';
import { useTranslationStrings } from '@/composables/use-translation-strings';
import { loadDateFNSLocale } from '@/utils/get-date-fns-locale';

export async function setLanguage(lang: Language): Promise<boolean> {
  const collectionsStore = useCollectionsStore();
  const fieldsStore = useFieldsStore();
  const { mergeTranslationStringsForLanguage } = useTranslationStrings();

  let targetLang = lang;
  if (Object.keys(availableLanguages).includes(targetLang) === false) {
    targetLang = 'en-US' as Language;
  }

  if (loadedLanguages.includes(targetLang) === false) {
    try {
      const { default: translations } = await import(`./translations/${targetLang}.yaml`);
      i18n.global.mergeLocaleMessage(targetLang, translations);
      loadedLanguages.push(targetLang);
    } catch (err: any) {
      // eslint-disable-next-line no-console
      console.warn(err);
    }
  }

  i18n.global.locale.value = targetLang;
  (document.querySelector('html') as HTMLElement).setAttribute('lang', targetLang);

  mergeTranslationStringsForLanguage(lang);
  collectionsStore.translateCollections();
  fieldsStore.translateFields();

  await loadDateFNSLocale(lang);

  return true;
}
