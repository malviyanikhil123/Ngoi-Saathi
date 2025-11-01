import { React, useEffect, useState } from "react"; // Import React and hooks
import DonateImage from "../assets/Image/DonatePageImage/Donate_Page_Header_Image.png"; // Import header image for donate page
import Donate_page_FeatureList_Image from "../assets/Image/DonatePageImage/Donate_page_FeatureList_Image.png"; // Import feature list image
import Together from "../assets/Image/DonatePageImage/Together.png"; // Import "Together" image
import support from "../assets/Image/DonatePageImage/supportus.png"; // Import support image
import PaymentsIcon from "@mui/icons-material/Payments"; // Import payment icon from Material UI
import empower from "../assets/Image/DonatePageImage/empower.png"; // Import empower image
import { NavLink } from "react-router-dom"; // Import NavLink from react-router-dom for navigation
import "../CSS/Donatepage.css"; // Import custom CSS for donate page animations
import listicon from "../assets/Image/DonatePageImage/list_icon.svg"; // Import list icon for feature section
import testing from "../assets/Image/DonatePageImage/testing.webp"; // Import testing image
import stories from "../assets/Image/DonatePageImage/stories.svg"; // Import stories image
import card1 from "../assets/Image/DonatePageImage/img1.jpg"; // Import image for card 1
import card2 from "../assets/Image/DonatePageImage/img2.jpg"; // Import image for card 2
import axios from "axios"; // Import axios for making API requests
import toast, { Toaster } from "react-hot-toast"; // Import toast for notifications
import AddIcon from "@mui/icons-material/Add"; // Import add icon for the button

function DonatePage() {
  const [DonateCards, setDonateCardData] = useState([]); // State to store donation card data
  const [currentPage, setCurrentPage] = useState(1); // State to track current page of donation cards
  const itemsPerPage = 3; // Number of items to display per page

  const API_BASE_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:7773"; // Fetching API base URL from environment variable, fallback to localhost

  console.log("Backend URL:", API_BASE_URL); // Logging the backend URL for debugging

  const fetchDonatePageData = async () => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/donation-cards`); // Fetching donation card data from backend
      console.log('Fetched donation cards:', data);
      
      // Ensure we have an array of donation cards
      const donation_card = Array.isArray(data.donationCards)
        ? data.donationCards
        : []; // Ensuring data.donationCards is an array, otherwise setting it to an empty array
      
      console.log('Donation cards to display:', donation_card.length);
      
      setDonateCardData(donation_card); // Updating the state with fetched donation cards data
    } catch (error) {
      console.error("Error while fetching donation cards:", error.message); // Handling any errors during the fetch
      toast.error("Failed to load donation campaigns");
    }
  };

  useEffect(() => {
    fetchDonatePageData(); // Calling the fetch function when the component mounts
  }, []);

  const totalItems = DonateCards.length; // Total number of donation cards
  const totalPages = Math.ceil(totalItems / itemsPerPage); // Calculating total pages based on items per page

  const handlePrevClick = () => {
    setCurrentPage((prevPage) => Math.max(prevPage - 1, 1)); // Decreasing the current page, ensuring it doesn't go below 1
  };

  const handleNextClick = () => {
    setCurrentPage((prevPage) => Math.min(prevPage + 1, totalPages)); // Increasing the current page, ensuring it doesn't exceed total pages
  };

  const paginatedData = DonateCards.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  ); // Extracting the data for the current page based on the current page number

  console.log(DonateCards); // Logging the donation cards data for debugging

  // Function to handle Add Your Story button click
  const handleAddStoryClick = () => {
    toast.success("This feature is coming soon! Stay tuned for updates.", {
      duration: 3000,
      icon: '🎉',
      style: {
        borderRadius: '10px',
        background: '#f9effd',
        color: '#6448a0',
        border: '1px solid #c4aff0',
      },
    });
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Calculate progress percentage
  const calculateProgress = (raised, target) => {
    if (!target || target === 0) return 0;
    const progress = (raised / target) * 100;
    return Math.min(progress, 100); // Cap at 100%
  };

  return (
    <div className="w-[98.9vw] bg-[#f9effd]">
      <Toaster position="top-center" reverseOrder={false} />
      {/* Header */}
      <div className="block">
        <div className="DonateHeader">
          <div className="w-full h-[500px] px-16 flex justify-start">
            {/* Left Section */}
            <div className="w-[768px] grow shrink basis-0 flex-col justify-start items-start gap-6 flex">
              {/* Heading */}
              <div className="self-stretch mt-32 text-black text-[56px] font-bold leading-[67.20px] mb-4 quintessential-regular underline text-left">
                Make a Difference
              </div>
              {/* Description */}
              <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular font-bold text-xl text-center">
                <p className="first-letter:font-bold first-letter:text-4xl">
                  Your donation can change lives and support causes that matter.
                </p>
              </div>

              {/* Body Text and Contribution List */}
              <div className="self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular -mt-5">
                {/* Paragraph explaining the impact of donations */}
                <p className="text-center">
                  Every contribution, big or small, brings us closer to building a
                  better world. Whether you're empowering education, providing
                  food and shelter, or supporting healthcare initiatives, your
                  generosity fuels hope and creates lasting impact.
                </p>
                {/* Image of people together */}
                <div className="text-center">
                  <img
                    src={Together}
                    alt=""
                    className="size-16 ml-[300px] font-bold"
                  />
                  {/* Subtitle for the list of things the donations will support */}
                  <p className="font-bold text-2xl underline">
                    Together, we can:
                  </p>
                  {/* Unordered list of donation goals */}
                  <ul className="list-inside pl-5 space-y-2 text-justify ml-32 mt-2 leading-6">
                    {[
                      "Bring smiles to underprivileged children.",
                      "Provide medical care to those in need.",
                      "Support sustainable community projects.",
                      "Offer relief during emergencies.",
                    ].map((text, index) => (
                      <li key={index} className="flex items-center gap-2">
                        {/* List icon */}
                        <img src={listicon} alt="list icon" className="w-4 h-4" />
                        {text}
                      </li>
                    ))}
                  </ul>
                </div>
                {/* Call to action paragraph */}
                <p className="text-center mb-10 mt-2">
                  Join us in making a difference. Your kindness can spark a chain
                  of good deeds and transform lives for the better.
                </p>
              </div>
            </div>

            {/* Right Section - Image */}
            <div className="">
              <img className="h-[490px] mt-32" src={DonateImage} alt="" />
            </div>
          </div>
        </div>
      </div>
      {/* FeatureList */}
      <div className="DonateFeatureList mt-20">
        <div
          className="w-full h-[720px] px-16 py-28 flex-col justify-start items-start gap-20 inline-flex
    mt-20"
        >
          {/* Main Feature List Section */}
          <div className="self-stretch justify-start items-center gap-20 inline-flex">
            {/* Feature Image */}
            <div className="block">
              <img
                className="grow shrink basis-0 h-[580px] max-w-full object-contain"
                src={Donate_page_FeatureList_Image}
                alt="Feature List"
              />
            </div>
            {/* Feature Text Section */}
            <div className="grow shrink basis-0 flex-col justify-start items-start gap-8 inline-flex">
              {/* Support Us Section */}
              <div className="self-stretch h-[374px] flex-col justify-start items-start gap-8 flex">
                {/* Title and Icon for 'Support Us' */}
                <div className="self-stretch h-[234px] flex-col justify-start items-start gap-4 flex">
                  <div className="block">
                    <div className="text-black underline font-bold text-5xl leading-normal tulpen-one-regular -mt-20">
                      Support Us
                      <img
                        src={support}
                        alt=""
                        className="size-14 ml-[120px] -mt-16 "
                      />
                    </div>
                  </div>
                  {/* Donation Call to Action */}
                  <div className="self-stretch h-[194px] flex-col justify-start items-start gap-6 flex">
                    <div className="block">
                      <div className="self-stretch text-black text-[56px] font-bold leading-[67.20px] mb-4 quintessential-regular underline text-left">
                        Make a Difference by Donating Today
                      </div>
                    </div>
                    <div className="block">
                      <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular font-bold text-xl text-pretty">
                        <p className="first-letter:font-bold first-letter:text-4xl">
                          When you donate to NGOs through NGO Sathi, you not only
                          support their mission but also enjoy tax deductions.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Tax Benefits and Empower NGOs */}
                <div className="block">
                  <div className="self-stretch h-[108px] flex-col justify-start items-start gap-4 flex">
                    <div className="self-stretch py-2 justify-start items-start gap-6 inline-flex">
                      {/* Tax Benefits Section */}
                      <div className="grow shrink basis-0 flex-col justify-start items-start gap-4 inline-flex">
                        <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular font-bold text-2xl text-pretty underline">
                          Tax Benefits
                          <PaymentsIcon className="ml-5" sx={{ fontSize: 34 }} />
                        </div>
                        <div className="self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular -mt-1">
                          Donate and Get Tax Deductions While Making a Positive
                          Impact.
                        </div>
                      </div>
                      {/* Empower NGOs Section */}
                      <div className="grow shrink basis-0 flex-col justify-start items-start gap-4 inline-flex">
                        <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular font-bold text-2xl text-pretty underline">
                          Empower NGOs
                          <img
                            src={empower}
                            alt=""
                            className="size-12 ml-48 -mt-12"
                          />
                        </div>
                        <div className="self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular -mt-1">
                          Your Donation Helps NGOs Continue Their Vital Work and
                          Achieve Their Goals.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Call to Action Buttons */}
              <div className="block">
                <div className="flex gap-10">
                  {/* Donate for NGO Button */}
                  <div className="group relative flex justify-center items-center text-zinc-600 text-sm font-bold">
                    <NavLink
                      to={"/NGOListPage"}
                      onClick={() => {
                        window.scrollTo(0, 0);
                        {
                          /* Scroll to top on navigation */
                        }
                      }}
                    >
                      <div className="shadow-md flex items-center group-hover:gap-2 bg-gradient-to-br from-[#c4aff0] to-[#c4aff0] p-3 rounded-full cursor-pointer duration-300 ">
                        <svg
                          fill="none"
                          viewBox="0 0 24 24"
                          height="20px"
                          width="20px"
                          xmlns="http://www.w3.org/2000/svg"
                          className="fill-zinc-600"
                        >
                          <path
                            strokeLinejoin="round"
                            strokeLinecap="round"
                            d="M15.4306 7.70172C7.55045 7.99826 3.43929 15.232 2.17021 19.3956C2.07701 19.7014 2.31139 20 2.63107 20C2.82491 20 3.0008 19.8828 3.08334 19.7074C6.04179 13.4211 12.7066 12.3152 15.514 12.5639C15.7583 12.5856 15.9333 12.7956 15.9333 13.0409V15.1247C15.9333 15.5667 16.4648 15.7913 16.7818 15.4833L20.6976 11.6784C20.8723 11.5087 20.8993 11.2378 20.7615 11.037L16.8456 5.32965C16.5677 4.92457 15.9333 5.12126 15.9333 5.61253V7.19231C15.9333 7.46845 15.7065 7.69133 15.4306 7.70172Z"
                          ></path>
                        </svg>
                        <span className="text-[0px] text-#3e275b group-hover:text-sm duration-300 im-fell-great-primer-sc-regular">
                          Donate for NGO
                        </span>
                      </div>
                    </NavLink>
                  </div>
                  {/* About Us Link */}
                  <div className="justify-start items-center gap-6 inline-flex">
                    <div className="justify-center items-center gap-2 flex">
                      <div className="text-#c4aff0 text-2xl leading-normalhover:text-[#3e275b] hover:underline im-fell-great-primer-sc-regular">
                        <NavLink
                          to={"/AboutPage"}
                          onClick={() => {
                            window.scrollTo(0, 0);
                            {
                              /* Scroll to top on navigation */
                            }
                          }}
                        >About Us
                        </NavLink>
                      </div>
                      <div className="w-6 h-6 relative" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Pricing */}
      <div className="block" id="donetion-crads">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 px-36 mt-14 ">
          {paginatedData.map((donationCards, index) => (
            <div className="relative w-[340px] h-[515px] mx-auto my-[50px] bg-white shadow-lg rounded-lg overflow-hidden flex-col justify-start items-start gap-4">
              {/* Rotating Gradient Rings */}
              <div className="ring ring-1"></div>
              <div className="ring ring-2"></div>
              <div className="ring ring-3"></div>

              {/* Blur Glow Effects */}
              <div className="blur blur-1"></div>
              <div className="blur blur-2"></div>

              {/* Card Content */}
              <div className="relative p-6 text-gray-800">
                {/* NGO Image */}
                <img
                  src={donationCards.donation_card.Image_URL}
                  alt={donationCards.donation_card.NGO_Name}
                  className="w-full h-[150px] object-cover rounded-t-lg"
                />

                {/* Category Badge */}
                <div className="absolute top-8 right-8">
                  <span className="bg-purple-100 text-purple-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                    {donationCards.donation_card.Category}
                  </span>
                </div>

                {/* NGO Details */}
                <div className="mt-4">
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    {donationCards.donation_card.NGO_Name}
                  </h3>
                  <p className="text-sm text-gray-600 h-12 overflow-hidden">
                    {donationCards.donation_card.Description}
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">
                      ₹{donationCards.donation_card.Raised_Amount.toLocaleString()}
                    </span>
                    <span className="text-gray-500">
                      of ₹{donationCards.donation_card.Target_Amount.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div 
                      className="bg-gradient-to-r from-purple-400 to-purple-600 h-2.5 rounded-full" 
                      style={{ width: `${calculateProgress(donationCards.donation_card.Raised_Amount, donationCards.donation_card.Target_Amount)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex justify-between mt-4">
                  <a
                    href={donationCards.donation_card.Donation_Link}
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-center bg-gradient-to-r from-purple-500 to-indigo-500 text-white px-4 py-2 rounded-md text-sm font-medium shadow hover:from-purple-600 hover:to-indigo-600 transition duration-300 flex-grow mr-2"
                  >
                    Donate Now
                  </a>
                  <NavLink
                    to={`/NGOProfilePage/${donationCards.registrationNumber}`} 
                    className="text-center border border-purple-500 text-purple-500 px-4 py-2 rounded-md text-sm font-medium hover:bg-purple-50 transition duration-300"
                  >
                    Learn More
                  </NavLink>
                </div>
              </div>

              {/* Footer Section */}
              <div className="-mt-4 text-center text-gray-800 text-xs p-4 bg-gray-100 rounded-b-lg">
                <p className="mt-2 text-sm font-semibold text-gray-900">
                  <span className="text-purple-600">Contact:</span>{" "}
                  {donationCards.donation_card.Contact.Email || 'N/A'}{" "}
                  {donationCards.donation_card.Contact.Phone ? `| ${donationCards.donation_card.Contact.Phone}` : ''}
                </p>
                <p className="mt-2 text-xs">
                  Created: {formatDate(donationCards.donation_card.Created_At)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex justify-center items-center gap-10">
        {/* Previous Button */}
        <button
          onClick={handlePrevClick}
          disabled={currentPage === 1}
          className={`button_color font-bold py-2 pl-5 pr-6 rounded-lg im-fell-great-primer-sc-regular ${currentPage === 1 ? "opacity-50 cursor-not-allowed" : ""
            }`}
        >
          Previous
        </button>

        {/* Page Number */}
        <span className="font-bold im-fell-great-primer-sc-regular">
          Page {currentPage} of {totalPages}
        </span>

        {/* Next Button */}
        <button
          onClick={handleNextClick}
          disabled={currentPage === totalPages}
          className={`button_color font-bold py-2 pl-5 pr-6 rounded-lg im-fell-great-primer-sc-regular ${currentPage === totalPages ? "opacity-50 cursor-not-allowed" : ""
            }`}
        >
          Next
        </button>
      </div>
      {/* Testimonial Section */}
      <div className="DonateTestimonial">
        {/* Main Container with Padding and Flex Layout */}
        <div className="w-full h-[840.89px] px-16 py-28 flex-col justify-start items-start gap-20 inline-flex">

          {/* Heading Section */}
          <div className="h-[109px] w-full flex-col justify-start items-start gap-6 flex">
            {/* Title with Image and Add Story Button */}
            <div className="w-full flex justify-between items-center mb-4">
              <div className="flex items-center">
                <div className="self-stretch text-black text-[56px] font-bold leading-[67.20px] quintessential-regular underline text-left relative">
                  <img src={stories} alt="" className="absolute top-5 -right-20" />
                  Donor Stories
                </div>
              </div>
              
              <div className="justify-center items-center inline-flex">
                <button 
                  onClick={handleAddStoryClick}
                  className="text-xl w-auto px-4 h-12 rounded-lg relative overflow-hidden group z-10 duration-1000 button_color"
                >
                  <span className="absolute bg-[#6448a0] w-72 h-36 rounded-full group-hover:scale-100 scale-0 -z-10 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:duration-500 duration-700 origin-center transform transition-all"></span>
                  <span className="absolute bg-[#9c7edc] w-72 h-36 rounded-full group-hover:scale-100 scale-0 -z-10 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:duration-700 duration-500 origin-center transform transition-all"></span>
                  <div className="flex items-center gap-2">
                    <AddIcon />
                    <p className="self-stretch text-lg font-bold leading-[27px] im-fell-great-primer-sc-regular">
                      Add Your Story
                    </p>
                  </div>
                </button>
              </div>
            </div>
            
            {/* Description Text */}
            <div className="block">
              <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular font-bold text-xl text-pretty">
                <p className="first-letter:font-bold first-letter:text-4xl">
                  Hear from donors and NGOs about the impact of your donations.
                </p>
              </div>
            </div>
          </div>

          {/* Testimonials Container */}
          <div className="self-stretch flex-col justify-start items-start gap-16 flex">
            {/* Testimonial Card Section */}
            <div className="self-stretch justify-center items-start gap-16 inline-flex">

              {/* Testimonial 1 */}
              <div className="w-[50vw]">
                {/* Background Gradient and Image */}
                <div className="block">
                  <div className="mx-36 rounded-2xl bg-gradient-to-b from-royal-blue to-black flex items-center justify-center relative overflow-hidden">
                    <div className="relative w-full max-w-[600px] h-auto mx-auto rounded-2xl bg-gradient-to-b from-[#1A1A40] via-[#312768] to-[#1A1A40] shadow-2xl overflow-hidden transform hover:scale-105 transition-all duration-300 ease-in-out">

                      {/* Decorative Background Pattern */}
                      <div
                        className="absolute inset-0 bg-[url('/path-to-pattern.png')] bg-cover bg-center opacity-10"
                        style={{ mixBlendMode: "overlay" }}
                      ></div>

                      {/* Central Image with Glow */}
                      <div className="relative z-10 flex items-center justify-center p-4">
                        <img
                          src={card1}
                          alt="Royal Design"
                          className=" max-h-[80vh] object-contain rounded-lg filter drop-shadow-[0_10px_20px_rgba(255,223,0,0.8)] .uniform-image"
                        />
                      </div>

                      {/* Outer Glow Border */}
                      <div className="absolute inset-0 border-[4px] border-transparent rounded-2xl bg-gradient-to-r from-gold to-transparent opacity-75"></div>

                      {/* Animated Corner Ornaments */}
                      <div className="absolute top-0 left-0 w-10 h-10 rounded-full bg-gradient-to-br from-[#FFD700] to-transparent blur-lg opacity-50 animate-ping"></div>
                      <div className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-gradient-to-br from-[#FFD700] to-transparent blur-lg opacity-50 animate-ping"></div>
                    </div>
                  </div>
                </div>

                {/* Testimonial Text and Donor Info */}
                <div className="grow shrink basis-0 flex-col justify-start items-start gap-8 inline-flex">
                  <div className="justify-start items-start gap-1 inline-flex" />
                  <div className="block">
                    <div className="self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular -mt-1">
                      Donating to NGO Sathi has been a life-changing experience.
                      I've seen firsthand how my contributions have made a
                      difference in the lives of those in need.
                    </div>
                  </div>
                  {/* Donor's Info */}
                  <div className="block">
                    <div className="justify-start items-center gap-5 inline-flex">
                      <div className="w-14 h-14 rounded-full" />
                      <div className="flex-col justify-start items-start inline-flex">
                        <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular font-bold text-2xl text-pretty underline">
                          Ananya Sharma
                        </div>
                        <div className="self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular mt-2">
                          Supporter, Helping Hands Initiative
                        </div>
                      </div>
                      <div className="w-[61px] h-[0px] origin-top-left rotate-90 border border-black"></div>
                      <div className="w-[120px] h-12 relative" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Testimonial 2 */}
              <div className="w-[50vw]">
                {/* Background Gradient and Image */}
                <div className="block">
                  <div className="mx-36 rounded-2xl bg-gradient-to-b from-royal-blue to-black flex items-center justify-center relative overflow-hidden">
                    <div className="relative w-full max-w-[600px] h-auto mx-auto rounded-2xl bg-gradient-to-b from-[#1A1A40] via-[#312768] to-[#1A1A40] shadow-2xl overflow-hidden transform hover:scale-105 transition-all duration-300 ease-in-out">

                      {/* Decorative Background Pattern */}
                      <div
                        className="absolute inset-0 bg-[url('/path-to-pattern.png')] bg-cover bg-center opacity-10"
                        style={{ mixBlendMode: "overlay" }}
                      ></div>

                      {/* Central Image with Glow */}
                      <div className="relative z-10 flex items-center justify-center p-4">
                        <img
                          src={card2}
                          alt="Royal Design"
                          className=" max-h-[80vh] object-contain rounded-lg filter drop-shadow-[0_10px_20px_rgba(255,223,0,0.8)] .uniform-image image-container"
                        />
                      </div>

                      {/* Outer Glow Border */}
                      <div className="absolute inset-0 border-[4px] border-transparent rounded-2xl bg-gradient-to-r from-gold to-transparent opacity-75"></div>

                      {/* Animated Corner Ornaments */}
                      <div className="absolute top-0 left-0 w-10 h-10 rounded-full bg-gradient-to-br from-[#FFD700] to-transparent blur-lg opacity-50 animate-ping"></div>
                      <div className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-gradient-to-br from-[#FFD700] to-transparent blur-lg opacity-50 animate-ping"></div>
                    </div>
                  </div>
                </div>

                {/* Testimonial Text and Donor Info */}
                <div className="grow shrink basis-0 flex-col justify-start items-start gap-8 inline-flex">
                  <div className="justify-start items-start gap-1 inline-flex" />
                  <div className="block">
                    <div className="self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular -mt-1">
                      I'm incredibly grateful for the work NGO Sathi does. Their
                      dedication and impact are truly inspiring.
                    </div>
                  </div>
                  {/* Donor's Info */}
                  <div className="block">
                    <div className="justify-start items-center gap-5 inline-flex">
                      <div className="w-14 h-14 rounded-full" />
                      <div className="flex-col justify-start items-start inline-flex">
                        <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular font-bold text-2xl text-pretty underline">
                          Rajesh Mehta
                        </div>
                        <div className="self-stretch text-black text-lg font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular mt-2">
                          Donor, Bright Horizons Foundation
                        </div>
                      </div>
                      <div className="w-[61px] h-[0px] origin-top-left rotate-90 border border-black"></div>
                      <div className="w-[120px] h-12 relative" />
                    </div>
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

export default DonatePage;