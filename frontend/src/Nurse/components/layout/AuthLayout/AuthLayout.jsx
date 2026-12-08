import { FaUserNurse } from 'react-icons/fa'
import { GiHospitalCross } from 'react-icons/gi'
// LATER: add your logo, then use the <img> shown below
// import logo from '../../../assets/images/logo.svg'
import './AuthLayout.css'

function AuthLayout({ children }) {
  return (
    <div className="auth-layout">
      <header className="auth-layout__header">
        {/* Temporary text logo. Replace with:
            <img src={logo} alt="LUX Healthcare Hospital" className="auth-layout__logo" /> */}
        <div className="auth-layout__brand">
          <span className="auth-layout__brand-mark">
            <GiHospitalCross aria-hidden="true" />
          </span>
          <span>LUX Healthcare Hospital</span>
        </div>

        <span className="auth-layout__divider" aria-hidden="true" />

        <div className="auth-layout__portal">
          <FaUserNurse className="auth-layout__portal-icon" aria-hidden="true" />
          <span className="auth-layout__portal-text">Nurse Portal</span>
        </div>
      </header>

      <main className="auth-layout__main">{children}</main>
    </div>
  )
}

export default AuthLayout