import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import SignIn from './Nurse/pages/authentication/SignIn/SignIn.jsx'
import SignUp from './Nurse/pages/authentication/SignUp/SignUp.jsx'
import ForgotPassword from './Nurse/pages/authentication/ForgotPassword/ForgotPassword.jsx'
import ResetPassword from './Nurse/pages/authentication/ResetPassword/ResetPassword.jsx'

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          success: {
            style: { background: '#e6f9ee', color: '#146c43', border: '1px solid #b7ebcd' },
            iconTheme: { primary: '#22a06b', secondary: '#e6f9ee' },
          },
          error: {
            style: { background: '#fdecec', color: '#b42318', border: '1px solid #f5c2c0' },
            iconTheme: { primary: '#d92d20', secondary: '#fdecec' },
          },
        }}
      />
      <Routes>
        <Route path="/" element={<Navigate to="/signin" replace />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<Navigate to="/signin" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
