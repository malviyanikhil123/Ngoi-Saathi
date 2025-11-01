import React from "react";
import Slider from "react-slick"; // Importing the Slider component for the carousel
import "slick-carousel/slick/slick.css"; // Importing the CSS for the default slick carousel
import "slick-carousel/slick/slick-theme.css"; // Importing the theme CSS for the slick carousel
import HomeAliceCarouselData from '../Data/HeroAliceCaroueslData'; // Importing the carousel data
import { NavLink } from 'react-router-dom'; // Importing NavLink for navigation
import "../CSS/HomePage.css"; // Importing custom CSS for the HomePage
import '../CSS/Font.css'; // Importing custom fonts
import empower from "../assets/Image/HomePageImage/empowerone.png"; // Importing an image for the carousel slide (Empower image)

function HeroAliceCarousel() {
  // Settings for the slick carousel
  var settings = {
    infinite: true, // Enable infinite scrolling
    speed: 2500, // Set speed for each transition
    autoplay: true, // Enable auto-play
    autoplaySpeed: 2000, // Set the autoplay speed
    pauseOnHover: false, // Disable pausing on hover
    fade: true, // Enable fading transition between slides
    arrows: false // Disable arrows for navigating slides
  };

  return (
    <div className="Header"> {/* Main wrapper for the header */}
      <div className=""> {/* Empty wrapper for layout purposes */}
        <Slider {...settings} className=""> {/* Slick carousel with the settings */}
          {HomeAliceCarouselData.map((image) => ( // Mapping over the carousel data array to render each slide
            <div key={image.id} className="carousel-slide relative mt-32"> {/* Each carousel slide */}
              
              {/* Image */}
              <div className="carousel-image-container w-[99vw] h-[40vw] border rounded-xl ">
                <img
                  className="carousel-image w-full h-full object-cover floating-image "
                  src={image.url} // Image source from the carousel data
                  alt="carousel slide"
                />
              </div>

              {/* Overlay */}
              <div className="carousel-overlay"></div> {/* Overlay for the slide */}

              {/* Overlay Content */}
              <div className="carousel-content w-[70vw] text-justify h-full absolute top-0 left-0 px-16 py-32 flex justify-start items-start gap-20">
                <div className="self-stretch flex flex-col gap-8 mt-44"> {/* Container for text content */}
                  <div className="text-content">
                    <h2 className="text-gray-300/90 text-[56px] font-bold leading-[67.2px] mb-4 quintessential-regular underline text-left">
                      Empowering Change, One NGO at a Time {/* Title text */}
                    </h2>
                    <img
                      src={empower} // Empower image
                      alt="empower"
                      className="size-16 ml-[970px] -mt-32 invert" // Positioning and styling for the image
                    />
                    <p className="text-white text-xl font-normal leading-[27px] space-y-4 im-fell-great-primer-sc-regular mt-24">
                      Discover NGOs across India making a real impact in
                      education, healthcare, environment, and more. Join hands
                      with organizations that are driving social change and
                      contribute to a cause close to your heart. Whether you're
                      looking to volunteer, donate, or collaborate, NGO Sathi is
                      your gateway to meaningful engagement. {/* Description text */}
                    </p>
                  </div>

                  {/* Button */}
                  <div className="flex justify-start items-start">
                    <NavLink
                      to="/AboutPage" // Navigation link to the About page
                      className="button"
                      onClick={() => {
                        window.scrollTo(0, 0) // Scroll to top when the button is clicked
                      }}
                    >
                      <div className="bg-hover"></div> {/* Background hover effect */}
                      <div className="bg-border"></div> {/* Border background */}
                      <div className="text self-stretch leading-[17px] im-fell-great-primer-sc-regular">
                        About US {/* Button text */}
                      </div>
                    </NavLink>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </div>
  );
}

export default HeroAliceCarousel;
