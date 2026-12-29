import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

const ROOT = process.cwd()

function read(rel: string): string {
  return readFileSync(path.resolve(ROOT, rel), 'utf8')
}

function walk(dir: string): string[] {
  const abs = path.resolve(ROOT, dir)
  if (!existsSync(abs)) return []
  return readdirSync(abs).flatMap((entry) => {
    const rel = path.join(dir, entry)
    if (statSync(path.resolve(ROOT, rel)).isDirectory()) return walk(rel)
    return [rel]
  })
}

function backupFiles(): string[] {
  const pages = [
    'src/pages/Quiz.tsx',
    'src/pages/Quiz.css',
    'src/pages/QuizHeader.css',
    'src/pages/QuizForm.css',
    'src/pages/Resultado.tsx',
    'src/pages/Resultado.css',
    'src/pages/ResultadoEmbed.css',
    'src/pages/ResultViews.tsx',
    'src/pages/useQuizFlow.ts',
    'src/pages/quizFlowState.ts',
    'src/pages/quizSubmission.ts',
    'src/pages/usePendingIdempotencyKey.ts',
  ]
  return [
    ...pages,
    ...walk('src/components/quiz'),
    ...walk('src/domain').filter((file) => /\/quiz[^/]*\.ts$/.test(file)),
    'src/domain/metaPixelLoader.ts',
    'src/i18n/quizCopy.ts',
    'src/i18n/quizQuestionsEn.ts',
    'src/i18n/resultCopy.ts',
    'src/i18n/resultNotQualifiedCopy.ts',
  ].sort()
}

describe('AC-035 Task 1 — inventario y copia en anteriores/', () => {
  it('AC-035-01 — el inventario lista el contrato vigente con referencias ruta:línea válidas', () => {
    const doc = read('docs/migracion-quiz/01-inventario-actual.md')
    const required = [
      'entorno',
      'ia_confidencial',
      'normativa_brechas',
      'horas_manuales',
      'empleados',
      'rol',
      'menos_20',
      '40',
      '997407506556234',
      'PageView',
      'InitiateCheckout',
      'VeCalendario',
      'rexi_cookie_consent',
      '/api/quiz-submit',
      '/api/quiz-noencaja',
      'Idempotency-Key',
      'diag_result',
      'diag_attrib',
      'daniel-bueno-pacheco/30min',
      'attendeePhoneNumber',
      'horas_anuales',
      'disqualify_reason',
      'utm_source',
      'query_params',
      'event_source_url',
      'mensaje',
    ]
    for (const token of required) {
      expect(doc, token).toContain(token)
    }
    expect(doc).toMatch(/tel[eé]fono.*obligatorio.*encaja/is)
    const refs = [...doc.matchAll(/((?:src|api)\/[\w./-]+\.(?:ts|tsx)):(\d+)/g)]
    expect(refs.length).toBeGreaterThan(30)
    for (const [, file, line] of refs) {
      const abs = path.resolve(ROOT, file)
      expect(existsSync(abs), file).toBe(true)
      const lines = readFileSync(abs, 'utf8').split('\n').length
      expect(Number(line), `${file}:${line}`).toBeLessThanOrEqual(lines)
    }
  })

  it('AC-035-02 — la copia en anteriores/ es idéntica byte a byte y .vercelignore la excluye', () => {
    const files = backupFiles()
    expect(files.length).toBeGreaterThan(30)
    for (const rel of files) {
      const original = readFileSync(path.resolve(ROOT, rel))
      const copyPath = path.resolve(ROOT, 'anteriores', rel)
      expect(existsSync(copyPath), rel).toBe(true)
      expect(readFileSync(copyPath).equals(original), rel).toBe(true)
    }
    expect(read('.vercelignore')).toContain('anteriores/')
  })

  it('AC-035-03 — nada importa anteriores/ y no entra en el bundle', () => {
    const scanned = [
      ...walk('src').filter((file) => !file.includes('__tests__')),
      ...walk('api'),
      'quiz.html',
      'resultado.html',
      'gracias.html',
      'vite.config.ts',
    ]
    for (const rel of scanned) {
      if (!existsSync(path.resolve(ROOT, rel))) continue
      const source = read(rel)
      expect(source, rel).not.toMatch(/from\s+['"][^'"]*anteriores\//)
      expect(source, rel).not.toMatch(/import\s*\(\s*['"][^'"]*anteriores\//)
      expect(source, rel).not.toMatch(/src=\s*['"][^'"]*anteriores\//)
      expect(source, rel).not.toMatch(/href=\s*['"][^'"]*anteriores\//)
    }
    const dist = walk('dist')
    expect(dist.filter((file) => file.includes('anteriores'))).toEqual([])
  })
})
