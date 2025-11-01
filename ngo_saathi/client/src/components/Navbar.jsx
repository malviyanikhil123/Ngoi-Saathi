import React, { useState, useEffect, useRef } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import LoginModal from "./LoginModal";
import SignUpModal from "./SignUpModal";
import VolunteerProgressModal from "./volunteerProgressModal";
import Image from "../assets/Logo/Final_Logo_top-2.png";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import "../CSS/Navbar.css";
import toast, { Toaster } from "react-hot-toast";
import { SignInButton, SignOutButton, UserButton, useUser } from "@clerk/clerk-react";

const Navbar = () => {
  // State variables for modal visibility
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSignUpModalOpen, setIsSignUpModalOpen] = useState(false);
  const [isVolunteerModalOpen, setIsVolunteerModalOpen] = useState(false);

  // Get the user object from the ClerkProvider
  const { isSignedIn } = useUser();
  const prevSignedIn = useRef(null); // Store previous signed-in state

  // State for navbar visibility
  const [navbarVisible, setNavbarVisible] = useState(true);
  const lastScrollY = useRef(window.scrollY); // Store last scroll position

  // Hover effect state
  const [isHovered, setIsHovered] = useState(false);
  const [hoverAnimation, setHoverAnimation] = useState("");
  const hoverTimeoutRef = useRef(null); // Used for hover delay
  const hoverDelayRef = useRef(null); // Used for hover delay

  // Mobile menu state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation(); // Track the current location

  // Functions to open and close modals
  const openLoginModal = () => setIsLoginModalOpen(true);
  const closeLoginModal = () => setIsLoginModalOpen(false);
  const openSignUpModal = () => setIsSignUpModalOpen(true);
  const closeSignUpModal = () => setIsSignUpModalOpen(false);
  const openVolunteerModal = () => setIsVolunteerModalOpen(true);
  const closeVolunteerModal = () => setIsVolunteerModalOpen(false);

  // Toggle mobile menu
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  // Close mobile menu when navigating
  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  // Handle navbar visibility based on scroll
  const handleScroll = () => {
    const currentScrollY = window.scrollY;
    if (currentScrollY > lastScrollY.current && currentScrollY > 50) {
      setNavbarVisible(false); // Hide navbar on scroll down
    } else {
      setNavbarVisible(true); // Show navbar on scroll up
    }
    lastScrollY.current = currentScrollY;
  };

  // Add scroll event listener on component mount and remove on unmount
  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Handle mouse enter event for hover animation
  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    if (hoverDelayRef.current) clearTimeout(hoverDelayRef.current);
    setIsHovered(true);
    setHoverAnimation("Fade-in"); // Trigger hover animation
  };

  // Handle mouse leave event for hover animation
  const handleMouseLeave = () => {
    hoverDelayRef.current = setTimeout(() => {
      setHoverAnimation("Fade-out"); // Trigger hover animation out
      hoverTimeoutRef.current = setTimeout(() => {
        setIsHovered(false); // Stop hover animation
      }, 300);
    }, 1000); // Delay to enhance UX
  };

  // Handle volunteer click and toast notification
  const handleVolunteerClick = () => {
    openVolunteerModal(); // Open the volunteer modal
    toast.error("Work in Progress! Please check back later..."); // Display notification
    setTimeout(() => {
      navigate("/VolunteerPage"); // Navigate to the Volunteer page
    }, 500); // Delay for smoother UX
    closeMobileMenu(); // Close mobile menu if open
  };

  useEffect(() => {
    if (prevSignedIn.current === null) {
      // First render, just store the value and return
      prevSignedIn.current = isSignedIn;
      return;
    }

    if (prevSignedIn.current !== isSignedIn) {
      if (isSignedIn) {
        toast.success("Successfully Signed In! 🎉");
      } else {
        toast.success("Signed Out Successfully! 👋");
      }
      prevSignedIn.current = isSignedIn; // Update previous state
    }
  }, [isSignedIn]); // Runs when `isSignedIn` changes

  // Navigation links for the navbar
  const links = [
    { path: "/AboutPage", label: "About Us" },
    { path: "/DonatePage", label: "Donate" },
    { path: "/NGOListPage", label: "NGOs" },
  ];

  // More dropdown links
  const moreLinks = [
    { path: "/VolunteerPage", label: "Volunteer", onClick: handleVolunteerClick },
    { path: "/ContactPage", label: "Contact" },
    { path: "/FAQPage", label: "FAQ" },
  ];

  // Effect to handle volunteer modal reopening on navigation to the Volunteer page
  useEffect(() => {
    if (location.pathname === "/VolunteerPage") {
      openVolunteerModal(); // Open modal if on Volunteer page
    } else {
      closeVolunteerModal(); // Close modal when leaving Volunteer page
    }
  }, [location]);

  return (
    <div
      className={`fixed left-0 right-0 w-full z-50 px-3 sm:px-6 transition-all duration-300 ease-in-out ${
        navbarVisible ? "top-2 sm:top-4 opacity-100" : "-top-24 opacity-0"
      }`}
    >
      <Toaster position="top-center" reverseOrder={false} /> {/* Toast notifications */}
      <div className="flex rounded-xl sm:rounded-3xl justify-between items-center h-16 sm:h-[78px] px-4 md:px-8 lg:px-16 border bg-[#f9effd] nav-shadow max-w-[1600px] mx-auto">
        <NavLink
          to="/"
          onClick={() => {
            window.scrollTo(0, 0); // Scroll to top on clicking logo
            closeMobileMenu(); // Close mobile menu
          }}
        >
          <img
            src={Image}
            alt="Logo"
            className="w-[50px] h-[48px] sm:w-[60px] sm:h-[58px] mix-blend-multiply"
          />
        </NavLink>
        
        {/* Desktop Navigation */}
        <div className="hidden md:flex gap-4 lg:gap-8">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className="text-sm lg:text-base font-medium text-black navigation-btn"
              onClick={() => {
                window.scrollTo(0, 0); // Scroll to top on navigation
              }}
            >
              {link.label}
            </NavLink>
          ))}
          <div
            className="relative"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <div className="flex items-center text-sm lg:text-base font-medium text-black navigation-btn ">
              More
              {isHovered ? (
                <KeyboardArrowDownIcon fontSize="small" /> // Show down arrow on hover
              ) : (
                <KeyboardArrowRightIcon fontSize="small" /> // Show right arrow by default
              )}
            </div>
            {isHovered && (
              <ul
                className={`absolute flex w-[380px] py-4 pl-9 left-0 mt-10 bg-[#f9effd] shadow-2xl rounded-3xl ${hoverAnimation}`}
              >
                {moreLinks.map((link, index) => (
                  <li key={index}>
                    <NavLink
                      to={link.path}
                      className="block py-2 text-black v-navigation-btn"
                      onClick={(e) => {
                        window.scrollTo(0, 0);
                        if (link.onClick) {
                          e.preventDefault();
                          link.onClick();
                        }
                      }}
                    >
                      {link.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        
        {/* Mobile Menu Button and Login/User Button */}
        <div className="flex items-center gap-2 sm:gap-4">
          {isSignedIn ? (
            <UserButton afterSignOutUrl="/" />
          ) : (
            <div className="text-sm sm:text-base lg:text-xl w-20 sm:w-32 h-8 sm:h-12 rounded-full relative overflow-hidden group z-10 duration-1000 button_color border cursor-pointer flex items-center justify-center">
              <span className="absolute bg-[#6448a0] w-36 h-36 rounded-full group-hover:scale-100 scale-0 -z-10 -left-2 -top-10 group-hover:duration-500 duration-700 origin-center transform transition-all"></span>
              <span className="absolute bg-[#9c7edc] w-36 h-36 -left-2 -top-10 rounded-full group-hover:scale-100 scale-0 -z-10 group-hover:duration-700 duration-500 origin-center transform transition-all"></span>
              <div className="font-bold im-fell-great-primer-sc-regular">
                <SignInButton />
              </div>
            </div>
          )}
          
          {/* Mobile Menu Toggle Button */}
          <button 
            className="md:hidden text-black p-1"
            onClick={toggleMobileMenu}
            aria-label="Toggle mobile menu"
          >
            {isMobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 w-full mt-2 bg-[#f9effd] rounded-xl shadow-lg py-4 px-4 z-50 border mx-auto max-w-[calc(100%-24px)] sm:max-w-[calc(100%-48px)]">
          <div className="flex flex-col gap-4">
            {links.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className="text-base font-medium text-black py-2 px-4 hover:bg-[#e9d8f0] rounded-lg transition-colors"
                onClick={() => {
                  window.scrollTo(0, 0);
                  closeMobileMenu();
                }}
              >
                {link.label}
              </NavLink>
            ))}
            
            {/* Mobile More Links */}
            <hr className="border-gray-300 my-1" />
            <p className="text-xs text-gray-500 uppercase px-4 font-semibold">More</p>
            
            {moreLinks.map((link, index) => (
              <NavLink
                key={index}
                to={link.path}
                className="text-base font-medium text-black py-2 px-4 hover:bg-[#e9d8f0] rounded-lg transition-colors"
                onClick={(e) => {
                  window.scrollTo(0, 0);
                  if (link.onClick) {
                    e.preventDefault();
                    link.onClick();
                  } else {
                    closeMobileMenu();
                  }
                }}
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </div>
      )}

      {/* Modal Components */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={closeLoginModal}
        openSignUpModal={openSignUpModal}
      />
      <SignUpModal
        isOpen={isSignUpModalOpen}
        onClose={closeSignUpModal}
        openLoginModal={openLoginModal}
      />
      <VolunteerProgressModal
        isOpen={isVolunteerModalOpen}
        onClose={closeVolunteerModal}
      />
    </div>
  );
};

export default Navbar;
