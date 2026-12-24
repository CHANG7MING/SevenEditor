import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ThemeProvider } from './theme'
import { LandingPage } from './pages/LandingPage'
import { DocsPage } from './pages/DocsPage'
import { PlaygroundPage } from './pages/PlaygroundPage'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export function App() {
  return (
    <ThemeProvider>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage key="en-landing" lang="en" />} />
        <Route path="/zh" element={<LandingPage key="zh-landing" lang="zh" />} />
        <Route path="/docs" element={<DocsPage key="en-docs" lang="en" />} />
        <Route path="/zh/docs" element={<DocsPage key="zh-docs" lang="zh" />} />
        <Route path="/playground" element={<PlaygroundPage key="en-playground" lang="en" />} />
        <Route path="/zh/playground" element={<PlaygroundPage key="zh-playground" lang="zh" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ThemeProvider>
  )
}
