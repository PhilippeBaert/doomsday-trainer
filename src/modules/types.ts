import type { ComponentType } from 'react'

export interface TrainingModule {
  /** Used in the URL hash and as the localStorage prefix. */
  id: string
  title: string
  description: string
  Component: ComponentType
}
