import { useState, useCallback, useEffect } from "react";
import { 
  translateText as apiTranslateText, 
  translateBatch as apiTranslateBatch, 
  detectLanguage as apiDetectLanguage,
  getSupportedLanguages as apiGetSupportedLanguages,
  isLanguageSupported as apiIsLanguageSupported,
  isRTLLanguage as apiIsRTLLanguage,
  getRTLLanguages as apiGetRTLLanguages
} from "@/lib/translation";

export const useTranslate = () => {
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState(null);
  const [supportedLanguages, setSupportedLanguages] = useState({});
  useEffect(() => {
    try {
      const languages = apiGetSupportedLanguages();
      setSupportedLanguages(languages);
    } catch (error) {
      console.error('Failed to load supported languages:', error);
      setSupportedLanguages({
        'en': 'English',
        'ar': 'Arabic',
      });
    }
  }, []);

  const translateBatch = useCallback(async (texts, targetLanguage, sourceLanguage = 'auto') => {
    if (!texts || texts.length === 0 || !targetLanguage) {
      setError("Texts array and target language are required");
      return null;
    }

    if (targetLanguage === sourceLanguage) {
      return texts; 
    }

    if (!apiIsLanguageSupported(targetLanguage)) {
      setError(`Unsupported target language: ${targetLanguage}`);
      return null;
    }

    setIsTranslating(true);
    setError(null);

    try {
      const results = await apiTranslateBatch(texts, targetLanguage, sourceLanguage);
      const translations = results.map(result => result.translated);
      const failures = results.filter(result => !result.success);
      if (failures.length > 0) {
        console.warn(`${failures.length} translations failed`, failures);
      }

      return translations;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Batch translation failed';
      setError(errorMessage);
      console.error('Batch translation error:', err);
      return null;
    } finally {
      setIsTranslating(false);
    }
  }, []);

  // Translate single text
  const translate = useCallback(async (text, targetLanguage, sourceLanguage = 'auto') => {
    if (!text || !targetLanguage) {
      setError("Text and target language are required");
      return null;
    }

    if (targetLanguage === sourceLanguage) {
      return text; // No translation needed
    }

    if (!apiIsLanguageSupported(targetLanguage)) {
      setError(`Unsupported target language: ${targetLanguage}`);
      return null;
    }

    setIsTranslating(true);
    setError(null);

    try {
      const result = await apiTranslateText(text, targetLanguage, sourceLanguage);
      
      if (!result.success) {
        throw new Error(result.error || 'Translation failed');
      }

      return result.translatedText;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Translation failed';
      setError(errorMessage);
      console.error('Translation error:', err);
      return null;
    } finally {
      setIsTranslating(false);
    }
  }, []);

  // Detect language of given text
  const detectLanguage = useCallback(async (text) => {
    if (!text) {
      setError("Text is required for language detection");
      return null;
    }

    setIsTranslating(true);
    setError(null);

    try {
      const result = await apiDetectLanguage(text);
      
      if (!result.success) {
        throw new Error(result.error || 'Language detection failed');
      }

      return {
        language: result.language,
        confidence: result.confidence,
        isReliable: result.isReliable,
        languageName: supportedLanguages[result.language] || 'Unknown'
      };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Language detection failed';
      setError(errorMessage);
      console.error('Language detection error:', err);
      return null;
    } finally {
      setIsTranslating(false);
    }
  }, [supportedLanguages]);

  const getSupportedLanguages = useCallback(() => {
    return supportedLanguages;
  }, [supportedLanguages]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const isLanguageSupported = useCallback((languageCode) => {
    return apiIsLanguageSupported(languageCode);
  }, []);
  const getRTLLanguages = useCallback(() => {
    return apiGetRTLLanguages();
  }, []);

  // Check if language is RTL
  const isRTLLanguage = useCallback((languageCode) => {
    return apiIsRTLLanguage(languageCode);
  }, []);

  return {
    translate,
    translateBatch,
    detectLanguage,
    getSupportedLanguages,
    isLanguageSupported,
    isRTLLanguage,
    getRTLLanguages,
    isTranslating,
    error,
    clearError,
    supportedLanguages,
  };
};
