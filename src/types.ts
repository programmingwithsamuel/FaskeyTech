export type ContentValue = string | number | boolean | string[] | null

export type EditableRecord = Record<string, ContentValue>

export interface PortfolioData {
  profile: EditableRecord
  about: EditableRecord
  skills: EditableRecord[]
  projects: EditableRecord[]
  experience: EditableRecord[]
  education: EditableRecord[]
  certificates: EditableRecord[]
  gallery: EditableRecord[]
  services: EditableRecord[]
  testimonials: EditableRecord[]
  blog: EditableRecord[]
  socialLinks: EditableRecord[]
  appearance: EditableRecord
}

export type CollectionKey = Exclude<
  keyof PortfolioData,
  'profile' | 'about' | 'appearance'
>
