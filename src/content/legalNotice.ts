// Legal notice (LSSI-CE art. 10), served at /legal and /aviso-legal.
// Identity comes from LEGAL_ENTITY (VITE_LEGAL_* env); never hard-code it here.
import type { Locale } from '../i18n/dictionary'

import { hasNif, LEGAL_ENTITY } from './legalEntity'

export interface LegalSection {
  id: string
  heading: string
  paragraphs: readonly string[]
}

export interface LegalNoticeDoc {
  title: string
  identityHeading: string
  labels: { holder: string; address: string; contact: string; nif: string }
  holderValue: string
  sections: readonly LegalSection[]
  backHome: string
}

export { hasNif, LEGAL_ENTITY }

const es: LegalNoticeDoc = {
  title: 'Aviso legal',
  identityHeading: 'Datos del titular',
  labels: { holder: 'Titular', address: 'Domicilio', contact: 'Contacto', nif: 'NIF' },
  holderValue: `${LEGAL_ENTITY.name}, autónomo`,
  sections: [
    {
      id: 'objeto',
      heading: 'Objeto del sitio web',
      paragraphs: [
        'www.rexi-ai.com ofrece información sobre los servicios de ciberseguridad DLP (Microsoft 365) y automatización segura de procesos de RexiAI, y permite reservar sesiones técnicas con el titular.',
      ],
    },
    {
      id: 'propiedad-intelectual',
      heading: 'Propiedad intelectual e industrial',
      paragraphs: [
        'Los contenidos, el diseño, el logotipo y el código del sitio son titularidad de su responsable o se usan con licencia. Queda prohibida su reproducción o distribución sin autorización expresa.',
      ],
    },
    {
      id: 'responsabilidad',
      heading: 'Responsabilidad',
      paragraphs: [
        'El titular procura que la información sea correcta y esté actualizada, pero no garantiza la ausencia de errores ni la disponibilidad ininterrumpida del sitio, y no responde de los daños derivados de su uso ni del contenido de enlaces de terceros.',
      ],
    },
  ],
  backHome: 'Volver',
}

const en: LegalNoticeDoc = {
  title: 'Legal notice',
  identityHeading: 'Owner details',
  labels: { holder: 'Owner', address: 'Address', contact: 'Contact', nif: 'Tax ID (NIF)' },
  holderValue: `${LEGAL_ENTITY.name}, self-employed (autónomo)`,
  sections: [
    {
      id: 'objeto',
      heading: 'Purpose of the website',
      paragraphs: [
        'www.rexi-ai.com provides information about RexiAI’s Microsoft 365 DLP cybersecurity and secure process automation services, and lets visitors book technical sessions with the owner.',
      ],
    },
    {
      id: 'propiedad-intelectual',
      heading: 'Intellectual and industrial property',
      paragraphs: [
        'The content, design, logo and code of the site belong to its owner or are used under licence. Reproduction or distribution without express permission is prohibited.',
      ],
    },
    {
      id: 'responsabilidad',
      heading: 'Liability',
      paragraphs: [
        'The owner works to keep the information accurate and up to date but does not guarantee it is error-free or that the site is always available, and is not liable for damage arising from its use or from third-party links.',
      ],
    },
  ],
  backHome: 'Back',
}

export const legalNotice: Record<Locale, LegalNoticeDoc> = { es, en }
