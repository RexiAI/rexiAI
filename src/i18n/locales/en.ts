import type { Dictionary } from '../dictionary'

import { enLanding } from './en/landing'
import { enSupport } from './en/support'

export const en: Dictionary = { ...enLanding, ...enSupport }
