import React, { useEffect, useState } from "react"; // Import React and hooks (useEffect, useState)
import "../CSS/HomePage.css"; // Import the custom CSS for styling the homepage
import "../CSS/Font.css"; // Import custom font styles
import Carousel from "../components/Carousel"; // Import Carousel component for image slideshow
import { NavLink, useLocation } from "react-router-dom"; // Import NavLink from react-router for navigation
import find from "../assets/Image/HomePageImage/find.png"; // Import the 'find' image used in the page
import Card from "../components/homestorites"; // Import Card component for displaying stories
import empower1 from "../assets/Image/HomePageImage/Support_cause_section/image1.png"; // Import image for support cause section
import empower2 from "../assets/Image/HomePageImage/Support_cause_section/image2.png"; // Import another image for the support cause section
import empower3 from "../assets/Image/HomePageImage/Support_cause_section/image3.png"; // Import third image for the support cause section
import SearchIcon from "@mui/icons-material/Search"; // Import Search icon from Material UI
import toast, { Toaster } from "react-hot-toast"; // Import toast notifications for user alerts
import axios from "axios"; // Import axios for making HTTP requests
import { useUser } from "@clerk/clerk-react";
import "../CSS/scrollanimation.css"

function HomePage() {
   const location = useLocation(); 
  
    React.useEffect(() => {
      () => {
        window.scrollTo(0, 0);
      }
    }, [location.pathname])

  const [email, setEmail] = useState(''); // State variable to store email input
  const { user } = useUser(); // Get the user object from the ClerkProvider

  const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:7773"; // API base URL

  const handleEmailChange = (e) => {  // Function to handle email input change
    setEmail(e.target.value); // Update email state on input change
  };

  const handleSubmit = async (e) => { // Function to handle form submission
    e.preventDefault(); // Prevent default form submission

    try {
      // Make a POST request to store the email in the database
      const response = await axios.post(`${API_BASE_URL}/newsletter`, { email });

      // Check the response message and show the appropriate toast
      if (response.data.message === 'This email is already subscribed.') {
        toast.error(response.data.message);
      } else {
        toast.success(response.data.message);
      }
    } catch (error) {
      console.error('Error submitting email:', error);
      toast.error('An error occurred. Please try again.');
    }
  };

  const [userInfo, setUserInfo] = useState(null);

  useEffect(() => {
    if (!user) return;

    ("User fetched from Clerk:", user);

    const fetchData = async () => {
      try {
        // Set user info in state
        setUserInfo({
          clerkId: user.id,
          email: user.primaryEmailAddress?.emailAddress || "No Email",
          name: user.fullName || "No Name",
        });

        ("Sending user data to backend:", {
          clerkId: user.id,
          email: user.primaryEmailAddress?.emailAddress,
          name: user.fullName,
        });

        // Send user info to the backend
        const response = await axios.post(`${API_BASE_URL}/auth`, {
          clerkId: user.id,
          email: user.primaryEmailAddress?.emailAddress,
          name: user.fullName,
        });

        ("Response from backend:", response.data);
      } catch (error) {
        console.error("Error sending data:", error);
      }
    };

    fetchData();
  }, [user]);

  return (
    <div className="w-full max-w-full overflow-x-hidden bg-[#f9effd] scrollanimation" id="top">
      <div className="block w-full">
        <Carousel /> {/* Carousel component to display a slideshow of images */}
      </div>
      {/* FeatureList */}
      <Toaster position="top-center" reverseOrder={false} /> {/* Toast notifications to show messages */}
      <div className="FeatureList w-full">
        <div className="w-full px-4 sm:px-8 md:px-16 py-12 md:py-20 lg:py-28 flex flex-col justify-start items-center gap-10 md:gap-16 lg:gap-20">
          <div className="w-full md:w-4/5 lg:w-3/4 xl:w-2/3 text-black text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-[56px] font-bold leading-tight md:leading-[67.20px] mb-4 quintessential-regular text-center relative">
            <div className="block">
              Find NGOs Near You and Support Their Causes
              <img
                src={find}
                alt=""
                className="size-12 sm:size-16 md:size-20 lg:size-24 absolute -top-10 md:-top-[110px] left-0 sm:left-1/4 md:left-8 lg:-left-8 xl:-left-32 xl:-top-4"
              />
            </div>
          </div>
          <div className="w-full flex flex-col justify-start items-start gap-10 md:gap-16">
            <div className="w-full flex flex-col md:flex-row justify-center items-center md:items-start gap-10 md:gap-6 lg:gap-12">
              {/* Feature Card 1 */}
              <div className="w-full md:w-1/3 flex flex-col justify-start items-center gap-6 md:gap-8">
                <div className="w-full px-4 sm:px-0">
                  <img className="w-full h-auto rounded-lg" src={empower1} alt="Volunteer opportunities" />
                </div>
                <div className="w-full px-4 sm:px-6 md:px-2 h-auto flex flex-col justify-start items-center gap-6 md:gap-8">
                  <div className="w-full">
                    <div className="w-full flex flex-col justify-start items-start gap-3 md:gap-4">
                      <div className="w-full text-black leading-tight md:leading-[27px] im-fell-great-primer-sc-regular font-bold text-lg sm:text-xl text-center">
                        Discover Volunteer Opportunities That Make a Difference
                      </div>
                      <div className="w-full text-black text-base sm:text-lg font-normal leading-tight md:leading-[27px] im-fell-great-primer-sc-regular mt-1 text-justify">
                        NGO Sathi provides a comprehensive platform to connect
                        NGOs with potential supporters, volunteers, and donors.
                      </div>
                    </div>
                  </div>
                  <div className="w-full flex justify-center items-center mt-2 md:mt-0">
                    <NavLink
                      to={"/NGOListPage#ngos-cards"}
                      onClick={() => {
                        window.scrollTo(0, 0);
                      }}
                    >
                      <div className="flex justify-center items-center">
                        <button className="text-base sm:text-lg w-28 sm:w-32 h-10 sm:h-12 rounded-lg relative overflow-hidden group z-10 duration-1000 button_color">
                          <span className="absolute bg-[#6448a0] w-36 h-36 rounded-full group-hover:scale-100 scale-0 -z-10 -left-2 -top-10 group-hover:duration-500 duration-700 origin-center transform transition-all"></span>
                          <span className="absolute bg-[#9c7edc] w-36 h-36 -left-2 -top-10 rounded-full group-hover:scale-100 scale-0 -z-10 group-hover:duration-700 duration-500 origin-center transform transition-all"></span>
                          <p className="self-stretch font-bold im-fell-great-primer-sc-regular">
                            Learn More
                          </p>
                        </button>
                      </div>
                    </NavLink>
                  </div>
                </div>
              </div>
              {/* Feature Card 2 */}
              <div className="w-full md:w-1/3 flex flex-col justify-start items-center gap-6 md:gap-8">
                <div className="w-full px-4 sm:px-0">
                  <img className="w-full h-auto rounded-lg" src={empower2} alt="Donate to causes" />
                </div>
                <div className="w-full px-4 sm:px-6 md:px-2 h-auto flex flex-col justify-start items-center gap-6 md:gap-8">
                  <div className="w-full">
                    <div className="w-full flex flex-col justify-start items-start gap-3 md:gap-4">
                      <div className="w-full text-black leading-tight md:leading-[27px] im-fell-great-primer-sc-regular font-bold text-lg sm:text-xl text-center">
                        Donate to Causes That Align with Your Values
                      </div>
                      <div className="w-full text-black text-base sm:text-lg font-normal leading-tight md:leading-[27px] im-fell-great-primer-sc-regular mt-1 text-justify">
                        Make a positive impact by supporting NGOs and their
                        initiatives. Your donation can make a real difference in
                        the lives of those in need.
                      </div>
                    </div>
                  </div>
                  <div className="w-full flex justify-center items-center mt-2 md:mt-0">
                    <NavLink
                      to={"/DonatePage#donetion-crads"}
                      onClick={() => {
                        window.scrollTo(0, 0);
                      }}
                    >
                      <div className="flex justify-center items-center">
                        <button className="text-base sm:text-lg w-28 sm:w-32 h-10 sm:h-12 rounded-lg relative overflow-hidden group z-10 duration-1000 button_color">
                          <span className="absolute bg-[#6448a0] w-36 h-36 rounded-full group-hover:scale-100 scale-0 -z-10 -left-2 -top-10 group-hover:duration-500 duration-700 origin-center transform transition-all"></span>
                          <span className="absolute bg-[#9c7edc] w-36 h-36 -left-2 -top-10 rounded-full group-hover:scale-100 scale-0 -z-10 group-hover:duration-700 duration-500 origin-center transform transition-all"></span>
                          <p className="self-stretch font-bold im-fell-great-primer-sc-regular">
                            Donate
                          </p>
                        </button>
                      </div>
                    </NavLink>
                  </div>
                </div>
              </div>
              {/* Feature Card 3 */}
              <div className="w-full md:w-1/3 flex flex-col justify-start items-center gap-6 md:gap-8">
                <div className="w-full px-4 sm:px-0">
                  <img className="w-full h-auto rounded-lg" src={empower3} alt="Connect with NGOs" />
                </div>
                <div className="w-full px-4 sm:px-6 md:px-2 h-auto flex flex-col justify-start items-center gap-6 md:gap-8">
                  <div className="w-full">
                    <div className="w-full flex flex-col justify-start items-start gap-3 md:gap-4">
                      <div className="w-full text-black leading-tight md:leading-[27px] im-fell-great-primer-sc-regular font-bold text-lg sm:text-xl text-center">
                        Connect with NGOs and Make a Difference in Your Community
                      </div>
                      <div className="w-full text-black text-base sm:text-lg font-normal leading-tight md:leading-[27px] im-fell-great-primer-sc-regular mt-1 text-justify">
                        Join forces with NGOs to create positive change in your
                        community. Together, we can make a lasting impact.
                      </div>
                    </div>
                  </div>
                  <div className="w-full flex justify-center items-center mt-2 md:mt-0">
                    <NavLink
                      to={"/VolunteerPage"}
                      onClick={() => {
                        window.scrollTo(0, 0);
                        toast.error(
                          "Work in Progress! Please check back later..."
                        );
                      }}
                    >
                      <div className="flex justify-center items-center">
                        <button className="text-base sm:text-lg w-28 sm:w-32 h-10 sm:h-12 rounded-lg relative overflow-hidden group z-10 duration-1000 button_color">
                          <span className="absolute bg-[#6448a0] w-36 h-36 rounded-full group-hover:scale-100 scale-0 -z-10 -left-2 -top-10 group-hover:duration-500 duration-700 origin-center transform transition-all"></span>
                          <span className="absolute bg-[#9c7edc] w-36 h-36 -left-2 -top-10 rounded-full group-hover:scale-100 scale-0 -z-10 group-hover:duration-700 duration-500 origin-center transform transition-all"></span>
                          <p className="self-stretch font-bold im-fell-great-primer-sc-regular">
                            Get Involved
                          </p>
                        </button>
                      </div>
                    </NavLink>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Testimonial */}
      <div className="Testimonial w-full">
        {/* First Testimonial Section */}
        <div className="w-ful px-4 sm:px-8 md:px-16 py-8 md:py-12 flex flex-col justify-start items-center gap-8 md:gap-20">
          <div className="w-full md:w-4/5 lg:w-3/4 xl:w-2/3 flex flex-col justify-start items-center gap-6 md:gap-8">
            {/* Testimonial Text */}
            <div className="justify-start items-start gap-1 inline-flex" />
            <div className="w-full">
              <div className="w-full text-black text-lg sm:text-xl md:text-2xl font-normal leading-tight md:leading-[27px] im-fell-great-primer-sc-regular text-center">
                <p className="first-letter:text-2xl sm:first-letter:text-3xl md:first-letter:text-4xl">
                  NGO Sathi has been a game-changer for our organization. It has
                  allowed us to easily connect with supporters, volunteers, and
                  donors, and has significantly increased our visibility and
                  impact.
                </p>
              </div>
            </div>

            {/* Author Info (Gaj Singh Ji) */}
            <div className="w-full flex justify-center">
              <div className="flex items-center gap-3 sm:gap-5">
                <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full" />
                <div className="flex flex-col justify-start items-start">
                  <div className="text-black text-base sm:text-lg md:text-xl leading-tight md:leading-[27px] im-fell-great-primer-sc-regular font-bold">
                    Gaj Singh Ji
                  </div>
                  <div className="text-black text-sm sm:text-base md:text-lg font-normal leading-tight md:leading-[27px] im-fell-great-primer-sc-regular">
                    Maharaja of Jodhpur
                  </div>
                </div>
                <div className="w-[40px] h-[0px] mb-6 sm:mb-10 origin-top-left rotate-90 border border-black"></div>
                <div className="w-[80px] sm:w-[120px] h-12 relative" />
              </div>
            </div>
          </div>
        </div>

        {/* Latest Stories Section */}
        <div className="w-full px-4 sm:px-8 md:px-16 py-12 md:py-20 lg:py-28 flex flex-col justify-start items-center md:items-start gap-10 md:gap-20">
          <div className="w-full">
            <div className="w-full flex flex-col justify-start items-center md:items-start gap-4">
              {/* Title for Latest Stories */}
              <div className="flex justify-center md:justify-start items-center">
                <div className="text-black underline font-bold text-3xl sm:text-4xl md:text-5xl leading-normal tulpen-one-regular tracking-wide">
                  Latest
                </div>
              </div>

              {/* Subtitle for Volunteer Stories */}
              <div className="w-full flex flex-col justify-start items-center md:items-start gap-4 md:gap-6">
                <div className="w-full text-black text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-[56px] font-bold leading-tight md:leading-[67.20px] quintessential-regular underline text-center md:text-left">
                  Stories from Volunteers
                </div>
                <div className="w-full text-black leading-tight md:leading-[27px] im-fell-great-primer-sc-regular text-lg sm:text-xl md:text-2xl text-center md:text-left">
                  <p className="first-letter:text-2xl sm:first-letter:text-3xl md:first-letter:text-4xl">
                    Read inspiring stories from volunteers making a difference.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Card Component to Display Stories */}
          <div className="w-full h-[300px] flex flex-col justify-start items-center gap-10 md:gap-16">
            <Card />
          </div>
        </div>
      </div>
      {/* CTA (Call to Action) Section */}
      <div className="w-full">
        <div id="cta" className="CTA w-full">
          {/* Main Container for CTA */}
          <div className="w-full px-4 sm:px-8 md:px-16 py-12 md:py-20 lg:py-28 flex flex-col justify-start items-center">
            {/* Card for Newsletter Subscription */}
            <div className="w-full flex justify-center items-center p-4 sm:p-8 md:p-16">
              <div className="w-full md:w-5/6 lg:w-3/4 xl:w-2/3 flex flex-col justify-center items-center gap-4 duration-500 ease-in-out hover:scale-105 hover:shadow-xl hover:shadow-gray-600/50 rounded-3xl p-5 md:p-8 lg:p-10 bg-[#f9effd]">
                {/* Text and Info Section */}
                <div className="w-full flex flex-col justify-center items-center md:items-start gap-6 md:gap-8">
                  <div className="w-full flex flex-col justify-start items-center md:items-start gap-4 md:gap-7">
                    {/* Title of the Section */}
                    <div className="w-full text-[#5d3a9e] text-2xl sm:text-3xl md:text-4xl lg:text-[45px] font-bold leading-tight md:leading-[67.20px] quintessential-regular text-center md:text-left">
                      Stay Informed with Our Newsletter
                    </div>

                    {/* Description of the Newsletter */}
                    <div className="w-full text-[#5d3a9e] text-base sm:text-lg md:text-xl font-normal leading-tight md:leading-[27px] im-fell-great-primer-sc-regular text-center md:text-left">
                      Sign up for our newsletter to receive the latest updates and
                      news.
                    </div>
                  </div>

                  {/* Input Section for Email & Subscribe Button */}
                  <div className="w-full flex flex-col sm:flex-row justify-center md:justify-start items-center gap-4 mt-4 md:mt-9">
                    {/* Email Input Field with Search Icon */}
                    <div className="w-full sm:w-auto border border-black rounded-3xl flex items-center pr-4 overflow-hidden text-[#3e275b] bg-[#d3c2fc] im-fell-great-primer-sc-regular">
                      <input
                        id="emailInput"
                        className="outline-none w-full sm:w-[20vw] p-2 pl-4 text-base sm:text-lg md:text-xl font-normal leading-tight md:leading-[27px] text-[#3e275b] bg-[#d3c2fc] rounded-lg im-fell-great-primer-sc-regular"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={handleEmailChange}
                      />
                      <SearchIcon className="" />
                    </div>
                    <button
                      className="w-full sm:w-auto group/button relative inline-flex items-center justify-center overflow-hidden rounded-md button_color backdrop-blur-lg px-4 sm:px-6 py-2 text-base font-semibold transition-all duration-300 ease-in-out hover:scale-110 hover:shadow-xl hover:shadow-gray-600/50 border im-fell-great-primer-sc-regular"
                      onClick={handleSubmit}
                    >
                      <span className="text-base sm:text-lg">Subscribe</span>
                      <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-13deg)_translateX(-100%)] group-hover/button:duration-1000 group-hover/button:[transform:skew(-13deg)_translateX(100%)]">
                        <div className="relative h-full w-10 bg-white/20"></div>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
