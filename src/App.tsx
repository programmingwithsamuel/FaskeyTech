import { useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AdminPage } from './pages/AdminPage'
import { BlogPage, PortfolioPage, ProjectPage } from './pages/PortfolioPage'
import { LoginPage } from './pages/LoginPage'
import { usePortfolio } from './hooks/usePortfolio'

type Theme = 'dark' | 'light'

function PortfolioApplication() {
  const portfolio = usePortfolio()
  const [theme, setTheme] = useState<Theme | null>(() => {
    try {
      const savedTheme = localStorage.getItem('faskeytech-theme')
      if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme
    } catch {
      return null
    }
    return null
  })
  const activeTheme = theme ?? (portfolio.content.appearance.theme === 'light' ? 'light' : 'dark')

  useEffect(() => {
    document.documentElement.dataset.theme = activeTheme
    const accent = portfolio.content.appearance.accentColor
    if (typeof accent === 'string' && /^#[\da-f]{6}$/i.test(accent)) {
      document.documentElement.style.setProperty('--accent', accent)
    }
  }, [activeTheme, portfolio.content.appearance.accentColor])

  function toggleTheme() {
    const nextTheme: Theme = activeTheme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
    try {
      localStorage.setItem('faskeytech-theme', nextTheme)
    } catch {
      // The selected theme remains applied for this session.
    }
  }

  useEffect(() => {
    document.title = 'FaskeyTech'
    const description = document.querySelector('meta[name="description"]')
    description?.setAttribute(
      'content',
      'Obiora Samuel is a Computer Science student in Nigeria, learning, building, and exploring artificial intelligence and machine learning.',
    )
  }, [])

  return (
    <Routes>
      <Route
        path="/"
        element={
          <PortfolioPage
            content={portfolio.content}
            loading={portfolio.loading}
            error={portfolio.error}
            onThemeToggle={toggleTheme}
          />
        }
      />
      <Route path="/projects/:id" element={<ProjectPage content={portfolio.content} />} />
      <Route path="/blog/:id" element={<BlogPage content={portfolio.content} />} />
      <Route path="/admin/login" element={<LoginPage />} />
      <Route
        path="/admin"
        element={
          <AdminPage
            content={portfolio.content}
            loading={portfolio.loading}
            saving={portfolio.saving}
            error={portfolio.error}
            onSave={portfolio.save}
          />
        }
      />
      <Route path="*" element={<PortfolioPage content={portfolio.content} loading={portfolio.loading} error={portfolio.error} onThemeToggle={toggleTheme} />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <PortfolioApplication />
    </BrowserRouter>
  )
}

export default App
