import { collectionLabels } from '../data/defaultPortfolio'
import type { EditableRecord, PortfolioData } from '../types'

const collectionKeys = Object.keys(collectionLabels) as (keyof PortfolioData)[]

function isEditableRecord(value: unknown): value is EditableRecord {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  return Object.values(value as Record<string, unknown>).every((field) =>
    field === null
    || typeof field === 'string'
    || typeof field === 'number'
    || typeof field === 'boolean'
    || (Array.isArray(field) && field.every((entry) => typeof entry === 'string')),
  )
}

export function isPortfolioData(value: unknown): value is PortfolioData {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const record = value as Record<string, unknown>
  const singletons = ['profile', 'about', 'appearance']
  return singletons.every((key) => isEditableRecord(record[key]))
    && collectionKeys.every((key) =>
      Array.isArray(record[key]) && record[key].every(isEditableRecord),
    )
}
