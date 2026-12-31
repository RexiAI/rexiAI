import type { Locale } from '../i18n/dictionary'
import { QUIZ_MESSAGES, type QuizMessages } from '../i18n/quizMessages'

import { updateConsentBannerLocale } from './consentBanner'
import { byId, setText } from './dom'
import { fillCountryOptions } from './quizCountry'

function updateSwitcherButton(
  button: HTMLButtonElement,
  locale: Locale,
  header: QuizMessages['header']
): void {
  const btnLang = button.dataset.lang
  button.setAttribute('aria-pressed', btnLang === locale ? 'true' : 'false')
  button.textContent = btnLang === 'en' ? header.enLabel : header.esLabel
}

function updateSwitcherButtons(locale: Locale, header: QuizMessages['header']): void {
  const switcher = byId('lang-switch')
  if (!switcher) {
    return
  }
  switcher.setAttribute('aria-label', header.langGroupAriaLabel)
  for (const button of switcher.querySelectorAll<HTMLButtonElement>('button[data-lang]')) {
    updateSwitcherButton(button, locale, header)
  }
}

function applyHeaderAndHero(locale: Locale, messages: QuizMessages): void {
  setText(byId('skip-link'), messages.skipToContent)
  const brand = byId('quiz-brand')
  setText(brand, messages.header.brandLabel)
  brand?.setAttribute('aria-label', messages.header.homeAriaLabel)
  updateSwitcherButtons(locale, messages.header)

  setText(byId('quiz-hero-lead'), messages.hero.titleLead)
  setText(byId('quiz-hero-accent'), messages.hero.titleAccent)
  setText(byId('quiz-hero-subtitle'), messages.hero.subtitle)
  setText(byId('progress-eyebrow'), messages.progress.eyebrow)
  byId('progress-bar')?.setAttribute('aria-label', messages.progress.ariaLabel)
  byId('question-options')?.setAttribute('aria-label', messages.optionsAriaLabel)
  setText(byId('back-btn'), messages.backLabel)
}

function applyFormCopy(locale: Locale, form: QuizMessages['leadForm']): void {
  setText(byId('form-title'), form.title)
  setText(byId('form-subtitle'), form.subtitle)
  setText(byId('label-nombre'), form.nameLabel)
  setText(byId('label-email'), form.emailLabel)
  setText(byId('label-telefono'), form.phoneLabel)
  setText(byId('label-country'), form.countryLabel)
  setText(byId('label-empresa'), form.companyLabel)
  setText(byId('form-back'), form.backLabel)
  setText(byId('quiz-submit'), form.submitLabel)
  setText(byId('form-legal-lead'), form.legalLead)
  setText(byId('form-legal-link'), form.legalLink)
  byId('quiz-phone-prefix')?.setAttribute('aria-label', form.phonePrefixAria)
  byId<HTMLInputElement>('quiz-telefono')?.setAttribute('placeholder', form.phonePlaceholder)
  fillCountryOptions(locale, true)
}

function applyExitAndLoadingCopy(messages: QuizMessages): void {
  setText(byId('exit-title'), messages.exit.title)
  setText(byId('exit-body'), messages.exit.body)
  setText(byId('exit-back'), messages.exit.backLabel)
  setText(byId('prep-title'), messages.loading.title)
  const list = byId('pasos')
  if (list) {
    list.replaceChildren(
      ...messages.loading.steps.map((stepText) => {
        const item = document.createElement('li')
        item.textContent = stepText
        return item
      })
    )
  }
}

export function applyStaticQuizCopy(locale: Locale): void {
  const messages = QUIZ_MESSAGES[locale]
  applyHeaderAndHero(locale, messages)
  applyFormCopy(locale, messages.leadForm)
  applyExitAndLoadingCopy(messages)
  updateConsentBannerLocale(locale)
}
