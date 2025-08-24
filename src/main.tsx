
import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { ThemeProvider, CssBaseline, Container } from '@mui/material'
import theme from './theme'
import AppLayout from './pages/AppLayout'
import Login from './pages/Login'
import Viewer from './pages/Viewer'
import Edit from './pages/Edit'
import { initDemoData } from './storage'
import './styles.css'

// Initialize demo data
initDemoData()

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <Login /> },
      { path: '/login', element: <Login /> },
      { path: '/v/:code', element: <Viewer /> },
      { path: '/edit', element: <Edit /> },
    ],
  },
])

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <RouterProvider router={router} />
    </ThemeProvider>
  </React.StrictMode>,
)
