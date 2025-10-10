// components/TranslatedText.js - Component for individual text translation
"  ";

import { useState, useEffect } from "react";
import { useLanguage } from "@/context/TranslationContext";

const TranslatedText = ({
  text,
  fallback,
  className = "",
  showLoading = false,
  children
}) => {
  const [translatedText, setTranslatedText] = useState(text);
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const { currentLanguage, translateContent } = useLanguage();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    const translate = async () => {
      if (!text || currentLanguage.code === "en") {
        setTranslatedText(text);
        return;
      }

      setIsLoading(true);
      try {
        const translated = await translateContent(text, "en");
        setTranslatedText(translated || text);
      } catch (error) {
        console.error("Translation failed:", error);
        setTranslatedText(text);
      } finally {
        setIsLoading(false);
      }
    };

    translate();
  }, [text, currentLanguage.code, translateContent, isMounted]);
  if (!isMounted) {
    return (
      <span className={className}>
        {text || fallback || children}
      </span>
    );
  }

  if (isLoading && showLoading) {
    return (
      <span className={`${className} animate-pulse bg-gray-200 rounded`}>
        {text}
      </span>
    );
  }

  return (
    <span className={className}>
      {translatedText || fallback || children || text}
    </span>
  );
};

export default TranslatedText;