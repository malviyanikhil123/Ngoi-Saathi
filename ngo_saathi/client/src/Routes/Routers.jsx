import React from 'react'
import { Route, Routes, Navigate } from 'react-router-dom'
import HomePage from '../pages/HomePage'
import AboutPage from '../pages/AboutPage'
import DonatePage from '../pages/DonatePage'
import VolunteerPage from '../pages/VolunteerPage'
import FAQPage from '../pages/FAQsPage'
import ContactPage from '../pages/ContactPage'
import NGOListPage from '../pages/NGOListPage'
import NGOProfilePage from '../pages/NGOProfilePage'

function Routers() {
  return (
    <div>
      <Routes>
        <Route path='/' element={<HomePage />} />
        <Route path='/AboutPage' element={<AboutPage />} />
        <Route path='/NGOProfilePage/:registrationNumber' element={<NGOProfilePage />} />
        <Route 
          path='/ngo/:registrationNumber' 
          element={<Navigate to={location => `/NGOProfilePage/${location.pathname.split('/').pop()}`} replace />} 
        />
        <Route 
          path='/test-ngo-profile/:registrationNumber' 
          element={
            <div style={{ padding: '50px', textAlign: 'center' }}>
              <h2>Test NGO Profile Page</h2>
              <p>Registration Number: <strong>{window.location.pathname.split('/').pop()}</strong></p>
              <p>This is a test page to verify routing is working correctly.</p>
              <a href={`/NGOProfilePage/${window.location.pathname.split('/').pop()}`}>
                Go to actual NGO Profile
              </a>
            </div>
          } 
        />
        <Route path='/DonatePage' element={<DonatePage />} />
        <Route path='/VolunteerPage' element={<VolunteerPage />} />
        <Route path='/FAQPage' element={<FAQPage />} />
        <Route path='/ContactPage' element={<ContactPage />} />
        <Route path='/NGOListPage' element={<NGOListPage />} />
      </Routes>
    </div>
  )
}

export default Routers
