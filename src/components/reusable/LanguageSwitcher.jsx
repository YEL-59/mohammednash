"  ";

import { useState, useEffect } from "react";
import { Globe, ChevronDown, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/context/TranslationContext";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

const LanguageSwitcher = ({ className = "" }) => {
  const { currentLanguage, setCurrentLanguage, isTranslating, languages } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleLanguageChange = (langCode) => {
    setIsOpen(false);
    const selectedLanguage = languages.find((lang) => lang.code === langCode);
    if (selectedLanguage) {
      setCurrentLanguage(selectedLanguage);

      // query params update kora
      const params = new URLSearchParams(searchParams.toString());
      params.set("lang", langCode);
      router.push(`${pathname}?${params.toString()}`);
    }
  };

  if (!isMounted) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className={`flex items-center gap-2 ${className}`}
            disabled={true}
          >
            <Globe className="h-4 w-4" />
            <span>EN</span>
            <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
      </DropdownMenu>
    );
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={`flex items-center gap-2 ${className}`}
          disabled={isTranslating}
        >
          <Globe className="h-4 w-4" />
          <span>{currentLanguage.code.toUpperCase()}</span>
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40 z-[1000] bg-white">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => handleLanguageChange(lang.code)}
            className="cursor-pointer flex items-center gap-2"
          >
            <span className="text-lg">{lang.flag}</span>
            <span className="flex-1">{lang.name}</span>
            {currentLanguage.code === lang.code && (
              <Check className="h-4 w-4 text-green-600" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageSwitcher;
