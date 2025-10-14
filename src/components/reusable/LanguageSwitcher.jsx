import { useState, useEffect } from "react";
import { Globe, ChevronDown, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";

const languages = [
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "ar", name: "العربية", flag: "🇸🇦" },
];

const LanguageSwitcher = ({ className = "" }) => {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isChanging, setIsChanging] = useState(false);

  useEffect(() => {
    setIsMounted(true);

    // Check if there's a lang parameter in URL on mount
    const urlLang = searchParams.get('lang');
    if (urlLang && (urlLang === 'en' || urlLang === 'ar')) {
      if (urlLang !== i18n.language) {
        i18n.changeLanguage(urlLang);
        localStorage.setItem('language', urlLang);
      }
    } else {
      // If no lang parameter, add current language to URL
      const currentLang = localStorage.getItem('language') || i18n.language;
      const params = new URLSearchParams(searchParams);
      params.set('lang', currentLang);
      navigate(`${location.pathname}?${params.toString()}`, { replace: true });
    }
  }, []);

  // Add lang parameter to URL whenever location changes
  useEffect(() => {
    if (isMounted) {
      const urlLang = searchParams.get('lang');
      if (!urlLang || (urlLang !== i18n.language)) {
        const params = new URLSearchParams(searchParams);
        params.set('lang', i18n.language);
        navigate(`${location.pathname}?${params.toString()}`, { replace: true });
      }
    }
  }, [location.pathname, isMounted]);

  useEffect(() => {
    // Set document direction based on language
    if (isMounted) {
      document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = i18n.language;

      // Ensure URL always has lang parameter
      const urlLang = searchParams.get('lang');
      if (urlLang !== i18n.language) {
        const params = new URLSearchParams(searchParams);
        params.set('lang', i18n.language);
        navigate(`${location.pathname}?${params.toString()}`, { replace: true });
      }
    }
  }, [i18n.language, isMounted]);

  const handleLanguageChange = async (langCode) => {
    if (isChanging || langCode === i18n.language) return;

    setIsOpen(false);
    setIsChanging(true);

    try {
      await i18n.changeLanguage(langCode);
      localStorage.setItem('language', langCode);

      // Update document direction
      document.documentElement.dir = langCode === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = langCode;

      // Update URL with lang query parameter
      const params = new URLSearchParams(searchParams);
      params.set('lang', langCode);
      navigate(`${location.pathname}?${params.toString()}`, { replace: true });
    } catch (error) {
      console.error('Failed to change language:', error);
    } finally {
      setIsChanging(false);
    }
  };

  if (!isMounted) return null;

  const currentLanguage = languages.find(lang => lang.code === i18n.language) || languages[0];

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={`h-9 px-3 gap-2 hover:bg-accent hover:text-accent-foreground ${className}`}
          disabled={isChanging}
        >
          <Globe className="h-4 w-4" />
          <span className="hidden sm:inline-block">
            {currentLanguage.name}
          </span>
          <span className="sm:hidden">{currentLanguage.flag}</span>
          <ChevronDown
            className={`h-3 w-3 transition-transform duration-200 ${isOpen ? "rotate-180" : ""
              }`}
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[180px] bg-white">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => handleLanguageChange(lang.code)}
            className="cursor-pointer flex items-center justify-between gap-2"
            disabled={isChanging}
          >
            <span className="flex items-center gap-2">
              <span>{lang.flag}</span>
              <span>{lang.name}</span>
            </span>
            {i18n.language === lang.code && (
              <Check className="h-4 w-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageSwitcher;
