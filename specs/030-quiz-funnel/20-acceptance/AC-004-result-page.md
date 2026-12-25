# Task 4: Result page (`/resultado`) — Cal.com embed, VSL & no-encaja branch

## AC-030-17 — Missing or invalid diag_result redirects to /quiz
Given `localStorage.diag_result` is absent (or contains invalid JSON)
When the user visits `/resultado`
Then the page redirects to `/quiz` without rendering a broken report

## AC-030-18 — Qualified result renders impact metrics, Cal.com embed, and fires VeCalendario
Given `localStorage.diag_result` holds a qualified (`encaja: true`) diagnosis with `horasAnuales: 576`
When `/resultado` mounts
Then the page displays annual manual hours (`576`), equivalent working days (`72`), and the 4 exposure categories
And it renders a Cal.com iframe pointing to the configured `VITE_CALENDAR_EMBED_URL` (default `https://cal.com/daniel-bueno-pacheco-zysyj2?embed=true`) with the promise text *"Gratuita · 15–30 min · Diagnóstico DLP en 10 días (modo lectura, auditor CISSP)"*
And `fbq('trackCustom', 'VeCalendario', ...)` is called once

## AC-030-19 — VSL block renders only when VITE_VSL_EMBED_URL is configured
Given a qualified `localStorage.diag_result`
When `VITE_VSL_EMBED_URL` is empty
Then no VSL iframe or empty video placeholder is rendered
And when `VITE_VSL_EMBED_URL` is set to a valid `https:` URL
Then the VSL iframe is rendered with that URL

## AC-030-20 — Non-qualified result hides calendar, skips VeCalendario, and explains why
Given `localStorage.diag_result` holds a non-qualified (`encaja: false`) diagnosis due to `<20 empleados`
When `/resultado` mounts
Then no Cal.com iframe is rendered and `VeCalendario` is not fired
And the page explains the `<20 empleados` reason and shows practical improvement steps

## AC-030-21 — Non-qualified follow-up form submits to webhook or succeeds cleanly when unset
Given a non-qualified result on `/resultado`
When the user fills and submits the *"¿Aun así quieres que lo miremos?"* form
Then if `VITE_QUIZ_NOENCAJE_WEBHOOK_URL` is set, a POST JSON request is sent and a confirmation message is displayed
And if `VITE_QUIZ_NOENCAJE_WEBHOOK_URL` is empty, the confirmation message is displayed without error
