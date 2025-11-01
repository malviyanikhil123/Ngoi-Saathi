// Importing necessary modules and assets
import React, { useState } from "react"; // React library for building the component
import "../CSS/Font.CSS"; // Importing custom CSS for fonts
import Header_Image from "../assets/Image/ContactPageImage/Header_Image.png"; // Importing header image for the contact page
import Section1_Image from "../assets/Image/ContactPageImage/Section1_Image.png"; // Importing image for Section 1
import Section2_Image from "../assets/Image/ContactPageImage/Section2.png"; // Importing image for Section 2
import { NavLink, useNavigate } from "react-router-dom"; // Importing NavLink for navigation and useNavigate for programmatic navigation
import connectimg from "../assets/Image/ContactPageImage/connection.png"; // Importing image for connection section
import axios from "axios"; // Importing Axios for making API requests
import toast from "react-hot-toast"; // Importing toast for showing alerts

function ContactPage() {

  const [name, setname] = useState(''); // State variable to store the name value
  const [email, setemail] = useState(''); // State variable to store the email value  
  const [message, setmessage] = useState(''); // State variable to store the message value

  // Using React Router's useNavigate hook to enable navigation between pages
  const Navigate = useNavigate();

  const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:7773"; // Base URL for the backend API

  // Functions to handle the form submission
  const handleNameChange = (e) => {
    setname(e.target.value); // Updating the name state variable with the input value
  };
  const handleEmailChange = (e) => {
    setemail(e.target.value); // Updating the email state variable with the input value
  };
  const handleMessageChange = (e) => {
    setmessage(e.target.value); // Updating the message state variable with the input value
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // Preventing the default form submission behavior
    try {
      // Make a POST request to store the name, email, message in the database
      const response = await axios.post(`${API_BASE_URL}/contact`, { name, email, message });
      if (response.status === 201) { // Checking if the response status is 201
        toast.success("Thank you for reaching out! Your message has been received."); // Showing an alert on successful submission
        Navigate("/"); // Navigating back to the home page after successful submission
      }
      else {
        toast.error("Something went wrong. Please try again!"); // Showing an alert if there is an error
      }
      (response.data); // Logging the response data to the console

    } catch (error) {
      (error); // Logging any errors to the console
    }
  }

  return (
    <div className="w-[98.9vw] bg-[#f9effd]">
      {/* Header Section */}
      <div className="ContactHeader">
        <div className="w-full h-[342px] px-16 py-40 flex justify-start items-start gap-20">
          {/* Left Content */}
          <div className="h-[238px] flex-col justify-start items-start gap-8 flex">
            {/* Title Section */}
            <div className="self-stretch h-[158px] flex-col justify-start items-start gap-4 flex">
              <div className="justify-start items-center inline-flex">
                {/* Connect Title */}
                <div className="text-black underline font-bold text-5xl leading-normal tulpen-one-regular -mt-4 tracking-wide ">
                  Connect
                  {/* Image Icon */}
                  <img
                    src={connectimg}
                    alt=""
                    className="size-12 ml-24 -mt-[65px]"
                  />
                </div>
              </div>
              <div className="self-stretch h-[118px] flex-col justify-start items-start gap-6 flex">
                {/* Subheading */}
                <div className="self-stretch text-black text-[56px] font-bold leading-[67.20px] mb-4 quintessential-regular underline text-left">
                  Your Connection Matters
                </div>
                {/* Description */}
                <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular font-bold text-xl text-pretty">
                  <p className="first-letter:font-bold first-letter:text-4xl">
                    Let's work together — reach out for more insights.
                  </p>
                </div>
              </div>
            </div>
            {/* Action Button Section */}
            <div className="flex gap-10 mt-14">
              {/* Newsletter Button with Smooth Scroll */}
              <NavLink
                to="/#cta"
                onClick={() => {
                  const ctaElement = document.querySelector("#cta");
                  if (ctaElement) {
                    ctaElement.scrollIntoView({ behavior: "smooth" });
                  }
                }}
              >
                <button
                  className="font-sans flex justify-center gap-2 items-center mx-auto shadow-xl text-lg bg-[#0A0D2D] backdrop-blur-md lg:font-semibold isolation-auto before:absolute before:w-full before:transition-all before:duration-700 before:hover:w-full before:-left-full before:hover:left-0 before:rounded-full before:bg-[#9c7edc] hover:text-#3e275b before:-z-10 before:aspect-square before:hover:scale-200 before:hover:duration-500 relative z-10 px-4 py-2 overflow-hidden border-2 rounded-full group button_color"
                  type="button"
                >
                  {/* Button Text */}
                  Our News Letter
                  {/* Icon inside Button */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 16 19"
                    className="w-8 h-8 justify-end bg-gray-50 group-hover:rotate-90 group-hover:bg-gray-50 text-gray-50 ease-linear duration-300 rounded-full border border-gray-700 group-hover:border-gray-700 p-2 rotate-45"
                  >
                    <path
                      className="fill-gray-800 group-hover:fill-gray-800"
                      d="M7 18C7 18.5523 7.44772 19 8 19C8.55228 19 9 18.5523 9 18H7ZM8.70711 0.292893C8.31658 -0.0976311 7.68342 -0.0976311 7.29289 0.292893L0.928932 6.65685C0.538408 7.04738 0.538408 7.68054 0.928932 8.07107C1.31946 8.46159 1.95262 8.46159 2.34315 8.07107L8 2.41421L13.6569 8.07107C14.0474 8.46159 14.6805 8.46159 15.0711 8.07107C15.4616 7.68054 15.4616 7.04738 15.0711 6.65685L8.70711 0.292893ZM9 18L9 1H7L7 18H9Z"
                    ></path>
                  </svg>
                </button>
              </NavLink>
              <div className="flex items-center gap-4">
                {/* Link to Instagram profile */}
                <NavLink
                  target="_"
                  to={"https://www.instagram.com/ngo_sathi_/"}
                  className="social-button"
                >
                  {/* Button for Instagram icon */}
                  <button className="relative w-12 h-12 rounded-full group">
                    {/* Background floater effect on hover */}
                    <div className="floater w-full h-full absolute top-0 left-0 bg-pink-400 rounded-full duration-300 group-hover:-top-8 group-hover:shadow-2xl"></div>

                    {/* Icon container with border and center alignment */}
                    <div className="icon relative z-10 w-full h-full flex items-center justify-center border-2 border-pink-400 rounded-full">
                      {/* SVG Icon for Instagram */}
                      <svg
                        fill="none"
                        viewBox="0 0 22 22"
                        height="22"
                        width="22"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        {/* Instagram logo path */}
                        <path
                          d="M21.94 6.46809C21.8884 5.2991 21.6994 4.49551 21.4285 3.79911C21.1492 3.05994 20.7194 2.39818 20.1564 1.84802C19.6062 1.28932 18.9401 0.855163 18.2094 0.580194C17.5091 0.309437 16.7096 0.120336 15.5407 0.0688497C14.363 0.0128932 13.9891 0 11.0022 0C8.01527 0 7.64141 0.0128932 6.46808 0.064466C5.29914 0.116039 4.49551 0.305225 3.79932 0.57581C3.05994 0.855163 2.39818 1.28494 1.84802 1.84802C1.28932 2.39813 0.855377 3.06428 0.580193 3.7949C0.309437 4.49551 0.120379 5.2948 0.0688496 6.4637C0.0129362 7.64141 0 8.01527 0 11.0022C0 13.9891 0.0129362 14.363 0.0644659 15.5363C0.116039 16.7053 0.305225 17.5089 0.576025 18.2053C0.855377 18.9444 1.28932 19.6062 1.84802 20.1564C2.39818 20.7151 3.06432 21.1492 3.79494 21.4242C4.49547 21.6949 5.29476 21.884 6.46391 21.9355C7.63702 21.9873 8.0111 22 10.998 22C13.9849 22 14.3588 21.9873 15.5321 21.9355C16.7011 21.884 17.5047 21.695 18.2009 21.4242C18.9321 21.1415 19.5961 20.7091 20.1505 20.1548C20.7048 19.6005 21.1373 18.9365 21.42 18.2053C21.6906 17.5047 21.8798 16.7052 21.9314 15.5363C21.9829 14.363 21.9958 13.9891 21.9958 11.0022C21.9958 8.01527 21.9914 7.64137 21.94 6.46809ZM19.9588 15.4503C19.9114 16.5248 19.731 17.105 19.5805 17.4918C19.2109 18.4502 18.4502 19.2109 17.4918 19.5805C17.105 19.731 16.5206 19.9114 15.4503 19.9586C14.29 20.0103 13.942 20.023 11.0066 20.023C8.07118 20.023 7.71881 20.0103 6.56259 19.9586C5.48816 19.9114 4.90796 19.731 4.52117 19.5805C4.04425 19.4043 3.61014 19.1249 3.25772 18.7596C2.89242 18.4029 2.61306 17.9731 2.43677 17.4961C2.28635 17.1094 2.10589 16.5248 2.05874 15.4547C2.007 14.2943 1.99428 13.9461 1.99428 11.0107C1.99428 8.07535 2.007 7.72298 2.05874 6.56698C2.10589 5.49254 2.28635 4.91235 2.43677 4.52555C2.61306 4.04842 2.89241 3.61439 3.26211 3.26189C3.61865 2.89658 4.04842 2.61723 4.52555 2.44115C4.91235 2.29073 5.49692 2.11023 6.56697 2.06291C7.72736 2.01134 8.07556 1.99844 11.0107 1.99844C13.9505 1.99844 14.2985 2.01134 15.4547 2.06291C16.5292 2.11027 17.1093 2.29069 17.4961 2.44111C17.9731 2.61723 18.4072 2.89658 18.7596 3.26189C19.1249 3.61865 19.4042 4.04842 19.5805 4.52555C19.731 4.91235 19.9114 5.49671 19.9587 6.56698C20.0103 7.72736 20.0232 8.07535 20.0232 11.0107C20.0232 13.9461 20.0104 14.29 19.9588 15.4503Z"
                          className="group-hover:fill-[#171543] fill-white duration-300"
                        ></path>
                        {/* Inner Instagram logo path */}
                        <path
                          d="M11.0026 5.35054C7.88252 5.35054 5.35107 7.88182 5.35107 11.0021C5.35107 14.1223 7.88252 16.6536 11.0026 16.6536C14.1227 16.6536 16.6541 14.1223 16.6541 11.0021C16.6541 7.88182 14.1227 5.35054 11.0026 5.35054ZM11.0026 14.668C8.97844 14.668 7.33654 13.0264 7.33654 11.0021C7.33654 8.97774 8.97844 7.33609 11.0025 7.33609C13.0269 7.33609 14.6685 8.97774 14.6685 11.0021C14.6685 13.0264 13.0268 14.668 11.0026 14.668ZM18.1971 5.12706C18.1971 5.85569 17.6063 6.44646 16.8775 6.44646C16.1489 6.44646 15.5581 5.85569 15.5581 5.12706C15.5581 4.39833 16.1489 3.80774 16.8775 3.80774C17.6063 3.80774 18.1971 4.39829 18.1971 5.12706Z"
                          className="group-hover:fill-[#171543] fill-white duration-300"
                        ></path>
                      </svg>
                    </div>
                  </button>
                </NavLink>
                <NavLink
                  target="_" // Open the link in a new tab
                  to={"https://x.com/NGO_Sathi_"} // URL of the X (formerly Twitter) profile
                  className="social-button" // Class for styling the social button
                >
                  <button className="relative w-12 h-12 rounded-full group">
                    {/* The button container with width, height, and rounded corners */}
                    <div className="floater w-full h-full absolute top-0 left-0 bg-black rounded-full duration-300 group-hover:-top-8 group-hover:shadow-2xl"></div>
                    {/* The "floater" effect that moves and adds shadow on hover */}

                    <div className="icon relative z-10 w-full h-full flex items-center justify-center border-2 border-black rounded-full">
                      {/* Icon container with flex alignment */}
                      <svg
                        fill="none"
                        viewBox="0 0 22 22"
                        height="22"
                        width="22"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M12.8115 9.3155L20.8253 0H18.9263L11.9679 8.08852L6.41015 0H0L8.40433 12.2313L0 22H1.89914L9.24745 13.4583L15.1168 22H21.5269L12.811 9.3155H12.8115ZM10.2103 12.339L9.35878 11.1211L2.58343 1.42964H5.5004L10.9682 9.25094L11.8197 10.4689L18.9272 20.6354H16.0102L10.2103 12.3395V12.339Z"
                          className="group-hover:fill-[#171543] fill-white duration-300"
                        ></path>
                      </svg>
                    </div>
                  </button>
                </NavLink>
                <NavLink
                  target="_" // Open the link in a new tab
                  to={
                    "https://www.facebook.com/profile.php?id=61565035542400&sk=about"
                  } // URL of the Facebook profile
                  className="social-button" // Class for styling the social button
                >
                  <button className="relative w-12 h-12 rounded-full group">
                    {/* The button container with width, height, and rounded corners */}
                    <div className="floater w-full h-full absolute top-0 left-0 bg-blue-500 rounded-full duration-300 group-hover:-top-8 group-hover:shadow-2xl"></div>
                    {/* The "floater" effect that moves and adds shadow on hover */}

                    <div className="icon relative z-10 w-full h-full flex items-center justify-center border-2 border-blue-500 rounded-full">
                      {/* Icon container with flex alignment */}
                      <svg
                        fill="none"
                        viewBox="0 0 13 22"
                        height="22"
                        width="13"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M7.71289 22H4.1898C3.60134 22 3.12262 21.5213 3.12262 20.9328V12.9863H1.06717C0.478672 12.9863 0 12.5074 0 11.9191V8.514C0 7.9255 0.478672 7.44683 1.06717 7.44683H3.12262V5.74166C3.12262 4.05092 3.6535 2.6125 4.65773 1.58207C5.6665 0.546992 7.07627 0 8.7346 0L11.4214 0.00438281C12.0089 0.00537109 12.4868 0.484086 12.4868 1.07151V4.23311C12.4868 4.82157 12.0083 5.30028 11.4199 5.30028L9.61091 5.30093C9.05919 5.30093 8.91868 5.41153 8.88864 5.44543C8.83914 5.50172 8.78023 5.66062 8.78023 6.09954V7.4467H11.284C11.4725 7.4467 11.6551 7.49319 11.812 7.58076C12.1506 7.76995 12.3611 8.12762 12.3611 8.51417L12.3597 11.9193C12.3597 12.5074 11.881 12.9861 11.2926 12.9861H8.78019V20.9328C8.78023 21.5213 8.30139 22 7.71289 22ZM4.41233 20.7103H7.49031V12.4089C7.49031 12.016 7.81009 11.6964 8.20282 11.6964H11.07L11.0712 8.73662H8.20265C7.80991 8.73662 7.49031 8.41706 7.49031 8.02411V6.09959C7.49031 5.59573 7.54153 5.0227 7.92185 4.59198C8.38144 4.07133 9.10568 4.01126 9.61056 4.01126L11.1971 4.01057V1.29375L8.73357 1.28975C6.06848 1.28975 4.41238 2.99574 4.41238 5.7417V8.02407C4.41238 8.4168 4.09277 8.73658 3.7 8.73658H1.28975V11.6964H3.7C4.09277 11.6964 4.41238 12.016 4.41238 12.4089L4.41233 20.7103Z"
                          className="group-hover:fill-[#171543] fill-white duration-300"
                        ></path>
                      </svg>
                    </div>
                  </button>
                </NavLink>
                <NavLink
                  target="_" // Opens the link in a new tab
                  to={"https://www.linkedin.com/in/ngo-sathi/ "} // Link to the Facebook profile
                  className="social-button" // CSS class for styling the button
                >
                  <button className="relative w-12 h-12 rounded-full group">
                    {/* Button container with relative positioning and circular shape */}
                    <div className="floater w-full h-full absolute top-0 left-0 bg-blue-500 rounded-full duration-300 group-hover:-top-8 group-hover:shadow-2xl"></div>
                    {/* The floater effect: changes position and adds shadow on hover */}

                    <div className="icon relative z-10 w-full h-full flex items-center justify-center border-2 border-blue-500 rounded-full">
                      {/* Icon container: centers the SVG icon and adds blue border styling */}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        width="24"
                        height="24"
                        className="text-white group-hover:text-black" // Default white, black on hover
                        fill="none"
                      >
                        <path
                          d="M4.5 9.5H4C3.05719 9.5 2.58579 9.5 2.29289 9.79289C2 10.0858 2 10.5572 2 11.5V20C2 20.9428 2 21.4142 2.29289 21.7071C2.58579 22 3.05719 22 4 22H4.5C5.44281 22 5.91421 22 6.20711 21.7071C6.5 21.4142 6.5 20.9428 6.5 20V11.5C6.5 10.5572 6.5 10.0858 6.20711 9.79289C5.91421 9.5 5.44281 9.5 4.5 9.5Z"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M6.5 4.25C6.5 5.49264 5.49264 6.5 4.25 6.5C3.00736 6.5 2 5.49264 2 4.25C2 3.00736 3.00736 2 4.25 2C5.49264 2 6.5 3.00736 6.5 4.25Z"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M12.326 9.5H11.5C10.5572 9.5 10.0858 9.5 9.79289 9.79289C9.5 10.0858 9.5 10.5572 9.5 11.5V20C9.5 20.9428 9.5 21.4142 9.79289 21.7071C10.0858 22 10.5572 22 11.5 22H12C12.9428 22 13.4142 22 13.7071 21.7071C14 21.4142 14 20.9428 14 20L14.0001 16.5001C14.0001 14.8433 14.5281 13.5001 16.0879 13.5001C16.8677 13.5001 17.5 14.1717 17.5 15.0001V19.5001C17.5 20.4429 17.5 20.9143 17.7929 21.2072C18.0857 21.5001 18.5572 21.5001 19.5 21.5001H19.9987C20.9413 21.5001 21.4126 21.5001 21.7055 21.2073C21.9984 20.9145 21.9985 20.4432 21.9987 19.5006L22.0001 14.0002C22.0001 11.515 19.6364 9.50024 17.2968 9.50024C15.9649 9.50024 14.7767 10.1531 14.0001 11.174C14 10.5439 14 10.2289 13.8632 9.995C13.7765 9.84686 13.6531 9.72353 13.505 9.63687C13.2711 9.5 12.9561 9.5 12.326 9.5Z"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </button>
                </NavLink>
              </div>
            </div>
          </div>
          <div className="absolute right-20 top-12">
            <img src={Header_Image} alt="" />
          </div>
        </div>
      </div>
      {/* Section1 */}
      <div className="ContactSection1">
        {/* Outer container for the section, with padding, margin, and flex layout */}
        <div className="w-full h-[869px] px-16 py-28 my-10 flex-col justify-start items-start gap-20 inline-flex">
          {/* Title and description container */}
          <div className="h-[109px] flex-col justify-start items-start gap-4 flex absolute right-60 mt-10">
            <div className="justify-start items-center inline-flex"></div>
            <div className="self-stretch h-[109px] flex-col justify-start items-start gap-6 flex">
              {/* Main title text: Contact Information */}
              <div className="self-stretch text-black text-[56px] font-bold leading-[67.20px] mb-4 quintessential-regular underline text-left">
                Contact Information
              </div>
              {/* Subtitle text */}
              <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular font-bold text-xl text-pretty underline">
                <p className="first-letter:font-bold first-letter:text-4xl">
                  For any inquiries or support, please reach out to us.
                </p>
              </div>
            </div>
          </div>

          {/* Contact details container */}
          <div className="self-stretch justify-start items-start gap-20 inline-flex">
            {/* Email, Phone, and Office details in separate containers */}
            <div className="w-[400px] flex justify-start items-start gap-32 absolute -bottom-[550px]">
              {/* Email section */}
              <div className="self-stretch h-[140px] flex-col justify-start items-start gap-4 flex">
                <div className="w-8 h-8 relative" />
                <div className="block">
                  <div className="self-stretch h-[92px] flex-col justify-start items-start gap-2 flex">
                    <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular font-bold text-2xl text-pretty underline">
                      Email
                    </div>
                    <div className="self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular mt-1">
                      Send us an email today!
                    </div>
                    <div className="self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular -mt-1">
                      ngosathi.queries@gmail.com
                    </div>
                  </div>
                </div>
              </div>

              {/* Phone section */}
              <div className="self-stretch h-[140px] flex-col justify-start items-start gap-4 flex">
                <div className="w-40 h-8 relative" />
                <div className="block">
                  <div className="self-stretch h-[92px] flex-col justify-start items-start gap-2 flex">
                    <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular font-bold text-2xl text-pretty underline">
                      Phone
                    </div>
                    <div className="self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular mt-2 w-[179px]">
                      Call us for assistance.
                    </div>
                    <div className="self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular -mt-1">
                      +91 8003514728
                    </div>
                  </div>
                </div>
              </div>

              {/* Office section */}
              <div className="self-stretch h-[148px] flex-col justify-start items-start gap-4 flex">
                <div className="w-8 h-8 relative" />
                <div className="block">
                  <div className="self-stretch h-[100px] flex-col justify-start items-start gap-10 flex">
                    <div className="self-stretch h-[60px] flex-col justify-start items-start gap-2 flex">
                      <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular font-bold text-2xl text-pretty underline">
                        Office
                      </div>
                      <div className="self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular mt-2">
                        4th Puliya, C.H.B, Jodhpur, #42001, Rajasthan, India
                      </div>
                    </div>
                    <div className="flex-col justify-start items-start gap-4 flex">
                      <div className="w-[133px] justify-center items-center gap-2 ">
                        <div className="self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular mt-14">
                          Get Directions
                        </div>
                        <div className="w-6 h-6 relative" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Description section about NGO Saathi */}
            <div className="w-[40vw] flex flex-col gap-3 absolute right-36 top-[680px]">
              <div className="block">
                <div className="self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular mt-12 text-justify">
                  We at NGO Saathi are committed to making a positive impact in
                  our communities. Whether you have questions, suggestions, or
                  wish to join hands with us, we’re here to help. Your voice and
                  actions matter, and together, we can create meaningful change.
                </div>
              </div>
              <div className="block">
                <div className="'self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular -mt-2 text-justify">
                  Be part of a movement that’s transforming lives and fostering
                  hope across communities. Whether it’s through volunteering,
                  donations, or simply spreading the word, every contribution
                  brings us closer to achieving our shared goals.
                </div>
              </div>
              <div className="block">
                <div className="'self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular -mt-2 text-justify">
                  At NGO Saathi, we believe in the power of community and the
                  strength of collective action. Whether you're looking to give
                  back or need support for a cause close to your heart, we’re here
                  to listen, guide, and collaborate. Every connection and effort
                  counts, building a brighter and better future for all.
                </div>
              </div>
            </div>

            {/* Image section */}
            <div className="absolute left-20 top-[550px]">
              <img src={Section1_Image} alt="" />
            </div>
          </div>
        </div>
      </div>

      {/* Section2 */}
      <div id="contact-section">
        <div className="flex">
          {/* Main container for Section2 */}
          <div className="w-[1440px] h-[756px] px-16 py-28 flex-col gap-20 inline-flex">
            {/* Heading and Subheading for Get in Touch */}
            <div className="h-[69px] flex-col justify-start ml-36 items-center gap-4 flex">
              <div className="self-stretch h-[109px] flex-col gap-6 flex">
                <div className="block">
                  <div className="self-stretch text-black text-[56px] font-bold leading-[67.20px] mb-4 quintessential-regular underline text-left">
                    Get in Touch
                  </div>
                </div>
                <div className="block">
                  <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular font-bold text-xl text-pretty">
                    <p>
                      Got a question or need help? Write to us below and hit
                      Submit!
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form Section */}
            <div className="block">
              <div className="h-[553px] w-[300px] ml-36 flex-col justify-start items-center gap-4 flex duration-500 ease-in-out hover:scale-110 hover:shadow-xl hover:shadow-gray-600/50 rounded-3xl p-5 mt-9 bg-[#f9effd] ">
                {/* Name Input Field */}
                <div className="self-stretch h-20 flex-col justify-start items-start gap-2 flex ">
                  <label className="self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular mt-2">
                    Name
                  </label>
                  <input
                    placeholder="Enter your name"
                    value={name} // Value of the name input field
                    onChange={handleNameChange} // Function to handle name input
                    className="self-stretch p-3 border border-black text-[#3e275b] bg-[#d3c2fc] rounded-lg im-fell-great-primer-sc-regular "
                  />
                </div>

                {/* Email Input Field */}
                <div className="self-stretch h-20 flex-col justify-start items-start gap-2 flex">
                  <label className="self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular mt-2">
                    Email
                  </label>
                  <input
                    placeholder="Enter your email"
                    value={email} // Value of the email input field
                    onChange={handleEmailChange} // Function to handle email input
                    className="self-stretch p-3 border border-black text-[#3e275b] bg-[#d3c2fc] rounded-lg im-fell-great-primer-sc-regular"
                  />
                </div>

                {/* Message Textarea Field */}
                <div className="self-stretch h-[170px] flex-col justify-start items-start gap-2 flex">
                  <label className="self-stretch text-[#3e275b] text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular mt-2">
                    Message
                  </label>
                  <textarea
                    className="self-stretch h-[130px] p-3 border border-black text-[#3e275b] text-base font-normal leading-normal resize-none bg-[#d3c2fc] rounded-lg im-fell-great-primer-sc-regular"
                    placeholder="Enter your message..."
                    value={message} // Value of the message textarea field
                    onChange={handleMessageChange} // Function to handle message input   
                  ></textarea>
                </div>

                {/* Checkbox for Terms Agreement */}
                <div className="self-stretch h-[37px] pb-4 justify-start items-center gap-2 inline-flex">
                  <input
                    type="checkbox"
                    className="w-[18px] h-[18px] relative bg-white border border-black"
                  />
                  <NavLink
                    to={""}
                    className="self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular -mt-0.5"
                  >
                    I agree to the Terms
                  </NavLink>
                </div>

                {/* Submit Button */}
                <button
                  onClick={handleSubmit} // Function to handle form submission
                  className="text-xl w-32 h-12 rounded-lg relative overflow-hidden group z-10  duration-1000 button_color">
                  <span className="absolute bg-[#6448a0] w-36 h-36 rounded-full group-hover:scale-100 scale-0 -z-10 -left-2 -top-10 group-hover:duration-500 duration-700 origin-center transform transition-all"></span>
                  <span className="absolute bg-[#9c7edc] w-36 h-36 -left-2 -top-10 rounded-full group-hover:scale-100 scale-0 -z-10 group-hover:duration-700 duration-500 origin-center transform transition-all"></span>
                  <p className="self-stretch text-lg font-bold leading-[27px] space-y-4 im-fell-great-primer-sc-regular">
                    Submit
                  </p>
                </button>
              </div>
            </div>
          </div>

          {/* Image Section */}
          <div className="block"></div>
          <div className="">
            <img
              src={Section2_Image}
              alt=""
              className="absolute right-36 top-[1450px] block"
            />
          </div>
        </div>
      </div>
      {/* FAQ Section */}
      <div className="ContactFAQ">
        <div className="w-full h-[310px] px-16 py-28 flex-col justify-start items-center gap-20 inline-flex">
          {/* Container for the FAQ content */}
          <div className="h-[1074px] flex-col justify-start items-center gap-20 flex">

            {/* FAQ Title and Description */}
            <div className="h-[109px] flex-col justify-start items-center gap-6 flex">

              {/* FAQ Link to FAQPage */}
              <NavLink
                to={"/FAQPage"}
                className="hover:underline self-stretch text-black text-[56px] font-bold leading-[67.20px] mb-4 quintessential-regular text-center block"
                onClick={() => {
                  window.scrollTo(0, 0); // Scroll to the top when the link is clicked
                }}
              >
                FAQs
              </NavLink>

              {/* Brief Description of FAQs */}
              <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular font-bold text-xl text-pretty">
                <p className="first-letter:font-bold first-letter:text-4xl block">
                  Find answers to commonly asked questions about contacting us
                  and getting support.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ContactPage;
