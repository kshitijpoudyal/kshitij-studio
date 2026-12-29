import { MotionConfig } from 'framer-motion'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import '@fontsource-variable/anek-latin/wdth.css'
import '@fontsource/anek-devanagari/devanagari-400.css'
import './styles.css'
import Layout from './Layout'
import { ContactPage, Home, NotFound, Project, Work } from './pages'

const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      children: [
        { path: '/', element: <Home /> },
        { path: '/work', element: <Work /> },
        { path: '/work/:id', element: <Project /> },
        { path: '/contact', element: <ContactPage /> },
        { path: '/about', element: <Navigate to="/#about" replace /> },
        { path: '*', element: <NotFound /> },
      ],
    },
  ],
  { basename: '/v2' },
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <RouterProvider router={router} />
    </MotionConfig>
  </StrictMode>,
)
