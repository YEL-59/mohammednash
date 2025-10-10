// context/TranslationContext.js - Updated context with Google Translate
"  ";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { translateText } from "@/lib/translation";

const LanguageContext = createContext(undefined);

export const LanguageProvider = ({ children }) => {
  const languages = [
    { code: "en", name: "English", flag: "🇺🇸" },
    { code: "ar", name: "العربية", flag: "🇸🇦" },
  ];

  // Initialize with default language to prevent hydration mismatch
  const [currentLanguage, setCurrentLanguage] = useState(languages[0]);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationCache, setTranslationCache] = useState({});
  const [isMounted, setIsMounted] = useState(false);

  // Handle client-side hydration
  useEffect(() => {
    setIsMounted(true);
    if (typeof window !== "undefined") {
      const savedLanguage = localStorage.getItem("language");
      if (savedLanguage) {
        try {
          const parsedLanguage = JSON.parse(savedLanguage);
          const validLanguage = languages.find(lang => lang.code === parsedLanguage.code);
          if (validLanguage) {
            setCurrentLanguage(validLanguage);
          }
        } catch (error) {
          console.error("Error parsing saved language:", error);
        }
      }
    }
  }, []);

  useEffect(() => {
    if (isMounted && typeof window !== "undefined") {
      localStorage.setItem("language", JSON.stringify(currentLanguage));
      document.documentElement.dir = currentLanguage.code === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = currentLanguage.code;
    }
  }, [currentLanguage, isMounted]);

  const translateContent = useCallback(async (text, sourceLang = 'en') => {
    const targetLanguage = currentLanguage.code;
    if (sourceLang === targetLanguage) {
      return text;
    }
    const cacheKey = `${sourceLang}-${targetLanguage}-${text.trim()}`;
    if (translationCache[cacheKey]) {
      return translationCache[cacheKey];
    }

    setIsTranslating(true);

    try {
      const result = await translateText(text, targetLanguage, sourceLang);

      if (result.success) {
        setTranslationCache(prev => ({
          ...prev,
          [cacheKey]: result.translatedText
        }));
        return result.translatedText;
      } else {
        console.error("Translation failed:", result.error);
        return text;
      }
    } catch (error) {
      console.error("Translation error:", error);
      return text;
    } finally {
      setIsTranslating(false);
    }
  }, [currentLanguage.code, translationCache]);

  const translatePageContent = useCallback(async () => {
    if (typeof window === "undefined" || !isMounted) return;

    try {
      if (currentLanguage.code === "en") {
        const translatedElements = document.querySelectorAll("[data-original-text]");
        translatedElements.forEach((element) => {
          if (element.dataset.originalText && element.isConnected) {
            try {
              element.textContent = element.dataset.originalText;
              element.removeAttribute("data-translated");
            } catch (error) {
              console.warn("Error restoring original text:", error);
            }
          }
        });
        return;
      }

      const textElements = document.querySelectorAll(
        "p, h1, h2, h3, h4, h5, h6, span, button, a, li, label, figcaption, td, th"
      );

      const translationPromises = Array.from(textElements)
        .filter(element => element.isConnected)
        .map(async (element) => {
          const originalText = element.textContent?.trim();

          if (originalText &&
            originalText.length > 1 &&
            !element.dataset.translated &&
            !element.closest("[data-no-translate]") &&
            !element.closest("script") &&
            !element.closest("style") &&
            !element.closest("noscript") &&
            element.isConnected) { // Double-check element is still connected

            // Store original text
            if (!element.dataset.originalText) {
              element.dataset.originalText = originalText;
            }

            try {
              const translatedText = await translateContent(originalText, "en");
              if (translatedText !== originalText && element.isConnected) {
                element.textContent = translatedText;
                element.dataset.translated = "true";
              }
            } catch (error) {
              console.error("Translation failed for:", originalText, error);
            }
          }
        });

      await Promise.all(translationPromises);
    } catch (error) {
      console.error("Error in translatePageContent:", error);
    }
  }, [translateContent, currentLanguage.code, isMounted]);

  useEffect(() => {
    if (isMounted && typeof window !== "undefined") {
      const timer = setTimeout(() => {
        translatePageContent();
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [currentLanguage.code, translatePageContent, isMounted]);

  return (
    <LanguageContext.Provider
      value={{
        languages,
        currentLanguage,
        setCurrentLanguage,
        translateContent,
        isTranslating,
        translatePageContent,
        isMounted,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};