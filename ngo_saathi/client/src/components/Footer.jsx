import React from "react";
import Final_Logo from "../assets/Logo/Final_Logo.svg"; // Importing the final logo for the website
import { Link, NavLink } from "react-router-dom"; // Importing NavLink for navigation
import "../CSS/font.css"; // Importing custom fonts
import "../CSS/footer.css"; // Importing custom styles for footer

function Footer() {
  return (
    <div className="bg-[#f9effd] height-full">
      {/* Footer background section with styling */}
      <div className="footer_bg ">
        <div className="footer_bg_one"></div>
        <div className="footer_bg_two"></div>
      </div>

      {/* Main footer content */}
      <div className="w-full h-[385px] px-16 py-20 flex-col justify-start items-center gap-1.5 inline-flex">
        <div className="self-stretch justify-start items-start gap-16 inline-flex">
          <div className="w-[1064px] flex justify-start items-start gap-16">
            
            {/* Logo section */}
            <div>
              <div className="w-[170px] h-[37px] justify-center items-center inline-flex">
                {/* Logo link with scroll to top on click */}
                <NavLink
                  to={"/"}
                  onClick={() => {
                    window.scrollTo(0, 0); // Scrolls to the top of the page when the logo is clicked
                  }}>
                  <img
                    className="ml-[-20px] relative flex-col justify-start items-start flex mix-blend-multiply cursor-pointer"
                    src={Final_Logo} // Logo image
                  />
                </NavLink>
              </div>

              {/* Address information section */}
              <div className="self-stretch h-[137px] flex-col justify-start items-start gap-6 flex">
                <div className="self-stretch h-[46px] flex-col justify-start items-start gap-1 flex">
                  <div className="self-stretch text-black text-sm domine-uniquifier ">
                    Address:
                  </div>
                  <div className="self-stretch text-black text-sm handlee-regular ">
                    4th Puliya, C.H.B, Jodhpur, 342001, Rajasthan, India{" "}
                  </div>
                </div>
              </div>
            </div>

            {/* Contact information section */}
            <div className="self-stretch h-[67px] flex-col justify-start items-start gap-2 flex ml-48 ">
              <div className="self-stretch text-black text-sm domine-uniquifier ">
                Contact:
              </div>
              <div className="self-stretch h-[42px] flex-col justify-start items-start flex">
                <div className="self-stretch text-black text-sm handlee-regular">
                  8003514728 {/* Phone number */}
                </div>
                <div className="self-stretch text-black text-sm handlee-regular">
                  8000215545 {/* Another phone number */}
                </div>
                <div className="self-stretch text-black text-sm handlee-regular leading-[21px]">
                  NGOSathi.Queries@gmail.com {/* Email address */}
                </div>
              </div>
            </div>

            {/* Navigation links section */}
            <div className="grow shrink basis-0 h-[168px] justify-start items-start gap-6 flex ml-40">
              <div className="grow shrink basis-0 flex-col justify-start items-start gap-3 inline-flex cursor-pointer">
                {/* Navigation buttons for Volunteer, Donate, and Contact Us */}
                <div className=" self-stretch text-black text-base font-semibold domine-uniquifier leading-normal">
                  <NavLink target="_blank" to={"/VolunteerPage"}>
                    Volunteer Now {/* Volunteer link */}
                  </NavLink>
                </div>
                <div className=" self-stretch text-black text-base font-semibold domine-uniquifier leading-normal z-0">
                  <NavLink target="_blank" to={"/DonatePage"}>
                    Donate Today {/* Donate link */}
                  </NavLink>
                </div>
                <div className="self-stretch text-black text-base font-semibold domine-uniquifier leading-normal z-0">
                  <NavLink target="_blank" to={"/ContactPage"}>
                    Contact Us {/* Contact Us link */}
                  </NavLink>  
                </div>
                <div className="self-stretch text-black text-base font-semibold domine-uniquifier leading-normal z-0">
                  <NavLink target="_blank" to={"http://localhost:5174/dashboard"}>
                    Ngo Panel {/*Ngo_panel */}
                  </NavLink>  
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer bottom section */}
        <div className=" self-stretch h-[54px] flex-col justify-start items-start gap-8 flex">
          <div className="self-stretch h-px bg-black border border-black" />
          {/* Footer copyright and policy links */}
          <div className="self-stretch justify-between items-start inline-flex cursor-pointer">
            <div className="text-black text-sm font-normal font-['Roboto'] leading-[21px]">
              © 2025 NGO Saathi. All rights reserved.
            </div>
            <div className="justify-start items-start gap-6 flex">
              {/* Links to privacy policy, terms of service, and cookies settings */}
              <div className="text-black text-sm font-normal font-['Roboto'] underline leading-[21px]">
                Privacy Policy
              </div>
              <div className="text-black text-sm font-normal font-['Roboto'] underline leading-[21px]">
                Terms of Service
              </div>
              <div className="text-black text-sm font-normal font-['Roboto'] underline leading-[21px]">
                Cookies Settings
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Footer;
