import { Route, Routes, useLocation } from 'react-router-dom'
import './App.css'
import Routers from './Routes/Routers'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToSection from './components/ScrollToSection'

function App() {

  const location = useLocation()

  // React.useEffect(() => {
  //   () => {
  //     window.scrollTo(0, 0);
  //     console.info('Jai Shree Ram', `location.pathname: ${location.pathname}`); 
  //   }
  // }, [location.pathname])

  return (
    <>
      <Navbar />
      <ScrollToSection />
      <Routes>
        <Route path="/*" element={<Routers />}></Route>
      </Routes>
      <Footer />
    </>
  )
}

export default App
