# Translation System Documentation

## Overview

This is a complete translation system for your Next.js application that provides one-click page translation using Google Translate API. The system automatically translates all text content on your pages dynamically.

## Features

- ✅ **One-click page translation** - Translate entire pages with a single click
- ✅ **RTL language support** - Automatic right-to-left layout for Arabic, Hebrew, etc.
- ✅ **Smart caching** - Translations are cached to improve performance
- ✅ **Auto-detection** - Automatically detects source language
- ✅ **Multiple languages** - Supports 30+ languages
- ✅ **Dynamic content** - Handles content added after page load
- ✅ **Fallback handling** - Graceful handling of translation errors

## Setup Instructions

### 1. Get Google Translate API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the "Cloud Translation API"
4. Create credentials (API Key)
5. Copy your API key

### 2. Configure Environment Variables

1. Copy `.env.local.example` to `.env.local`
2. Add your Google Translate API key:

```bash
GOOGLE_TRANSLATE_API_KEY=your_actual_api_key_here
```

### 3. Install Dependencies

The system uses built-in Next.js features and React hooks. No additional dependencies required.

## Usage

### Basic Usage in Components

```jsx
import { useLanguage } from "@/context/TranslationContext";

function MyComponent() {
  const {
    currentLanguage,
    setCurrentLanguage,
    languages,
    translatePageContent,
  } = useLanguage();

  return (
    <div>
      <h1>Welcome to our store</h1>
      <p>This content will be automatically translated!</p>

      {/* Language selector */}
      <select
        value={currentLanguage.code}
        onChange={(e) => {
          const lang = languages.find((l) => l.code === e.target.value);
          setCurrentLanguage(lang);
        }}
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.flag} {lang.name}
          </option>
        ))}
      </select>
    </div>
  );
}
```

### Using Translation Hooks

```jsx
import { useTranslate } from "@/hooks/use-translate";

function TranslationExample() {
  const { translate, translateBatch, isTranslating } = useTranslate();

  const handleTranslate = async () => {
    const result = await translate("Hello World", "es");
    console.log(result); // "Hola Mundo"
  };

  const handleBatchTranslate = async () => {
    const texts = ["Hello", "World", "How are you?"];
    const results = await translateBatch(texts, "fr");
    console.log(results); // ["Bonjour", "Monde", "Comment allez-vous?"]
  };

  return (
    <div>
      <button onClick={handleTranslate} disabled={isTranslating}>
        Translate Single Text
      </button>
      <button onClick={handleBatchTranslate} disabled={isTranslating}>
        Translate Multiple Texts
      </button>
    </div>
  );
}
```

## Supported Languages

The system supports the following languages:

| Code | Language   | RTL |
| ---- | ---------- | --- |
| ar   | Arabic     | ✅  |
| bg   | Bulgarian  |     |
| cs   | Czech      |     |
| da   | Danish     |     |
| de   | German     |     |
| el   | Greek      |     |
| en   | English    |     |
| es   | Spanish    |     |
| et   | Estonian   |     |
| fa   | Persian    | ✅  |
| fi   | Finnish    |     |
| fr   | French     |     |
| he   | Hebrew     | ✅  |
| hi   | Hindi      |     |
| hu   | Hungarian  |     |
| id   | Indonesian |     |
| it   | Italian    |     |
| ja   | Japanese   |     |
| ko   | Korean     |     |
| lt   | Lithuanian |     |
| lv   | Latvian    |     |
| nb   | Norwegian  |     |
| nl   | Dutch      |     |
| pl   | Polish     |     |
| pt   | Portuguese |     |
| ro   | Romanian   |     |
| ru   | Russian    |     |
| sk   | Slovak     |     |
| sl   | Slovenian  |     |
| sv   | Swedish    |     |
| tr   | Turkish    |     |
| uk   | Ukrainian  |     |
| ur   | Urdu       | ✅  |
| zh   | Chinese    |     |

## API Reference

### Context: `useLanguage()`

```jsx
const {
  languages, // Array of available languages
  currentLanguage, // Currently selected language object
  setCurrentLanguage, // Function to change language
  translateContent, // Function to translate single text
  isTranslating, // Boolean indicating if translation is in progress
  translationCache, // Cache object with translations
  clearTranslationCache, // Function to clear cache
  translatePageContent, // Function to translate entire page
  forceRefreshTranslation, // Function to force retranslate page
} = useLanguage();
```

### Hook: `useTranslate()`

```jsx
const {
  translate, // Function to translate single text
  translateBatch, // Function to translate multiple texts
  detectLanguage, // Function to detect language of text
  getSupportedLanguages, // Function to get supported languages
  isLanguageSupported, // Function to check if language is supported
  isRTLLanguage, // Function to check if language is RTL
  getRTLLanguages, // Function to get list of RTL languages
  isTranslating, // Boolean indicating translation status
  error, // Error message if translation fails
  clearError, // Function to clear error state
  supportedLanguages, // Object with supported languages
} = useTranslate();
```

## How It Works

1. **Language Selection**: User selects a language from the available options
2. **Automatic Detection**: System scans the page for translatable text elements
3. **Smart Filtering**: Skips very short text, already translated content, and marked exclusions
4. **Batch Translation**: Groups texts for efficient API calls
5. **Caching**: Stores translations locally to avoid re-translating
6. **Dynamic Updates**: Monitors for new content and translates automatically
7. **Fallback**: Shows original text if translation fails

## Excluding Content from Translation

To prevent specific content from being translated, add the `data-no-translate` attribute:

```jsx
<div data-no-translate>
  <p>This content will NOT be translated</p>
  <span>Brand names, codes, etc.</span>
</div>
```

## Performance Optimization

- **Caching**: Translations are cached in localStorage
- **Batch Processing**: Multiple texts are translated together
- **Smart Detection**: Only translates meaningful text content
- **Debouncing**: Prevents excessive API calls during rapid changes

## Troubleshooting

### Common Issues

1. **API Key Not Working**

   - Verify your API key is correct
   - Check that Cloud Translation API is enabled
   - Ensure billing is set up in Google Cloud

2. **Content Not Translating**

   - Check if content has `data-no-translate` attribute
   - Verify text length is > 2 characters
   - Check browser console for errors

3. **Slow Translation**
   - Clear translation cache if it's too large
   - Check your internet connection
   - Verify API quotas aren't exceeded

### Debug Mode

Add this to see translation activity in console:

```jsx
// In your component
useEffect(() => {
  console.log("Current language:", currentLanguage);
  console.log("Translation cache size:", Object.keys(translationCache).length);
}, [currentLanguage, translationCache]);
```

## Demo Component

Use the `TranslationDemo` component to test the system:

```jsx
import TranslationDemo from "@/components/TranslationDemo";

function TestPage() {
  return (
    <div>
      <h1>Test Translation System</h1>
      <TranslationDemo />
    </div>
  );
}
```

## Security Notes

- Keep your API key secure in environment variables
- Never commit `.env.local` to version control
- Consider rate limiting for production use
- Monitor API usage to avoid unexpected charges

## Support

For issues or questions:

1. Check the browser console for error messages
2. Verify your Google Cloud setup
3. Test with the demo component first
4. Check the network tab for API call failures

---

**Ready to use!** 🎉 Your translation system is now fully configured and ready for one-click page translation.
