# AC-037-01: Typed ES/EN Quiz Dictionary & Locale Resolver

## AC-037-01 — Typed ES/EN dictionary parity and unchanged Spanish questions
Given the exported `QUIZ_MESSAGES` map (`{ es: QUIZ_ES, en: QUIZ_EN }`)
When inspecting both `QUIZ_MESSAGES.es` and `QUIZ_MESSAGES.en`
Then both locales define non-empty strings for `documentTitle`, `skipToContent`, `header`, `hero`, `progress`, `backLabel`, `exit`, `leadForm`, `loading` (3 steps), `consent`, and `pixel`
And both locales contain all 5 question IDs (`entorno`, `ia_confidencial`, `normativa_brechas`, `empleados`, `urgencia`) with all 20 exact option `value` keys
And every Spanish question `title` and option `label` in `QUIZ_MESSAGES.es.questions` matches the existing Spanish wording in `QUIZ_QUESTIONS` verbatim
And every English question `title` and option `label` in `QUIZ_MESSAGES.en.questions` is non-empty and distinct from the Spanish wording where applicable.

## AC-037-02 — Locale resolution precedence (`?lang=` > `localStorage` > `'es'`)
Given `localStorage` has `rexi-locale` set to `'es'`
When `resolveQuizLocale()` runs with URL `?lang=en`
Then it returns `'en'`
When `resolveQuizLocale()` runs with no `?lang=` parameter and `localStorage` `rexi-locale` set to `'en'`
Then it returns `'en'`
When `resolveQuizLocale()` runs with no `?lang=` parameter and no `rexi-locale` in `localStorage`
Then it returns `'es'`.

## AC-037-03 — Invalid locale values fall back cleanly
Given URL `?lang=fr` and `localStorage` `rexi-locale` set to `'de'`
When `resolveQuizLocale()` runs
Then it does not throw and returns `'es'`
When URL has `?lang=invalid` and `localStorage` `rexi-locale` is `'en'`
Then it ignores the invalid URL parameter and returns `'en'`.

## AC-037-04 — Applying locale syncs storage, URL, `<html lang>`, and `<title>` without reload
Given the current URL is `https://www.rexi-ai.com/quiz?utm_source=meta&utm_campaign=dlp#top`
When `applyQuizLocale('en')` runs
Then `localStorage.getItem('rexi-locale')` is `'en'`
And `window.location.search` contains `lang=en` while preserving `utm_source=meta`, `utm_campaign=dlp`, and `#top`
And `document.documentElement.lang` is `'en'`
And `document.title` equals `QUIZ_MESSAGES.en.documentTitle`.
