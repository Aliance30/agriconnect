import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ProducerDashboard from './pages/ProducerDashboard.jsx'
import MerchantDashboard from './pages/MerchantDashboard.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import ChatPage from './pages/ChatPage.jsx'
import ELearningPage from './pages/ELearningPage.jsx'

const router = createBrowserRouter([
  { path: '/', element: <App /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/producer', element: <ProducerDashboard /> },
  { path: '/merchant', element: <MerchantDashboard /> },
  { path: '/admin', element: <AdminDashboard /> },
  { path: '/chat', element: <ChatPage /> },
  { path: '/e-learning', element: <ELearningPage /> },
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)