import { useCallback, useEffect, useState } from 'react'
import { defaultPortfolio } from '../data/defaultPortfolio'
import { isPortfolioData } from '../lib/portfolioValidation'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { PortfolioData } from '../types'

interface UsePortfolioResult {
  content: PortfolioData
  loading: boolean
  saving: boolean
  configured: boolean
  error: string | null
  save: (nextContent: PortfolioData) => Promise<void>
  reload: () => Promise<void>
}

export function usePortfolio(): UsePortfolioResult {
  const [content, setContent] = useState<PortfolioData>(defaultPortfolio)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    if (!supabase) {
      setContent(defaultPortfolio)
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    const { data, error: queryError } = await supabase
      .from('portfolio_content')
      .select('content')
      .eq('id', 1)
      .maybeSingle()

    if (queryError) {
      setError(`Could not load portfolio content: ${queryError.message}`)
      setContent(defaultPortfolio)
    } else if (data?.content) {
      if (isPortfolioData(data.content)) {
        setContent(data.content)
      } else {
        setError('The saved Supabase portfolio content is invalid. Showing the starter portfolio instead.')
        setContent(defaultPortfolio)
      }
    } else {
      setContent(defaultPortfolio)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    void Promise.resolve().then(reload)
  }, [reload])

  const save = useCallback(async (nextContent: PortfolioData) => {
    if (!supabase) {
      throw new Error('Supabase is not configured. Add the project URL and anon key.')
    }

    setSaving(true)
    setError(null)
    const { error: saveError } = await supabase
      .from('portfolio_content')
      .upsert({ id: 1, content: nextContent })

    setSaving(false)
    if (saveError) {
      setError(`Could not save portfolio content: ${saveError.message}`)
      throw saveError
    }
    setContent(nextContent)
  }, [])

  return {
    content,
    loading,
    saving,
    configured: isSupabaseConfigured,
    error,
    save,
    reload,
  }
}
