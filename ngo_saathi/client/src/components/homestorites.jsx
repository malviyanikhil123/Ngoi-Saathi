import React, { useEffect, useState, useRef } from "react";
import styled from "styled-components";
import axios from "axios";

// The Card component displays volunteer stories with continuous scrolling animation
const Card = () => {
  // State to hold volunteer story data
  const [volunteerStoryData, setVolunteerStoryData] = useState([]);
  
  // State to track if the slider is being hovered
  const [isHovered, setIsHovered] = useState(false);
  
  // Reference to the slider container
  const sliderRef = useRef(null);
  
  // Reference to store the interval for auto-sliding
  const slideIntervalRef = useRef(null);

  // Base URL for API calls
  const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:7773";

  // Logging the backend URL for debugging
  ("Backend URL:", API_BASE_URL);

  // Function to fetch volunteer story data from the backend API
  const fetchHomePageData = async () => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/volunteerStory`);
      const testimonialData = Array.isArray(data.Testimonial_section_data)
        ? data.Testimonial_section_data
        : [];
      // Set the fetched data to the state
      setVolunteerStoryData(testimonialData);
    } catch (error) {
      console.error("Error while fetching HomePage data:", error.message);
    }
  };

  // Handle mouse enter to pause animation
  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  // Handle mouse leave to resume animation
  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  // useEffect hook to fetch data when the component mounts
  useEffect(() => {
    fetchHomePageData();
  }, []);

  return (
    <StyledWrapper>
      <div 
        className="carousel-container"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div className={`carousel-track ${isHovered ? 'paused' : ''}`} ref={sliderRef}>
          {/* First set of cards */}
          {volunteerStoryData.map((item, index) => (
            <div className="card" key={`first-${index}`}>
              {/* Card image */}
              <div className="card__img">
                <img
                  src={item.testimonial_content.user_profile_img}
                  alt=""
                  className="img h-[130px] w-[250px] rounded-xl"
                />
              </div>
              <div className="card__descr-wrapper">
                {/* User name */}
                <p className="card__title charm-bold mt-5">{item.testimonial_content.user_name}</p>
                {/* User role */}
                <p className="card__descr itim-regular mt-4 underline text-lg">
                  {item.testimonial_content.user_role}
                </p>
                {/* Testimonial description */}
                <p className="card__descr itim-regular mt-4">
                  {item.testimonial_content.Description}
                </p>
              </div>
            </div>
          ))}
          
          {/* Duplicate set of cards for seamless looping */}
          {volunteerStoryData.map((item, index) => (
            <div className="card" key={`second-${index}`}>
              {/* Card image */}
              <div className="card__img">
                <img
                  src={item.testimonial_content.user_profile_img}
                  alt=""
                  className="img h-[130px] w-[250px] rounded-xl"
                />
              </div>
              <div className="card__descr-wrapper">
                {/* User name */}
                <p className="card__title charm-bold mt-5">{item.testimonial_content.user_name}</p>
                {/* User role */}
                <p className="card__descr itim-regular mt-4 underline text-lg">
                  {item.testimonial_content.user_role}
                </p>
                {/* Testimonial description */}
                <p className="card__descr itim-regular mt-4">
                  {item.testimonial_content.Description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </StyledWrapper>
  );
};

// Styled components for the Card component
const StyledWrapper = styled.div`
  width: 100vw;
  margin-left: calc(-50vw + 50%);
  padding-bottom: 60px;

  .heading-container {
    margin-top: 30px;
  }

  .button_color {
    background-color: #e7d7f7;
  }

  .carousel-container {
    width: 100%;
    overflow: hidden;
    margin: 20px 0 40px 0;
    position: relative;
  }

  .carousel-track {
    display: flex;
    width: fit-content;
    animation: scroll 30s linear infinite;
    padding: 20px 0;
  }

  .carousel-track.paused {
    animation-play-state: paused;
  }

  @keyframes scroll {
    0% {
      transform: translateX(0);
    }
    100% {
      transform: translateX(-50%);
    }
  }

  .card {
    --font-color: #323232;
    --bg-color: rgb(235 199 250);
    width: 250px;
    height: 380px;
    border-radius: 20px;
    background: var(--bg-color);
    box-shadow: -9px 9px 18px #5a5a5a, 9px -9px 18px #ffffff;
    display: flex;
    flex-direction: column;
    transition: 0.4s;
    position: relative;
    margin: 0 20px;
    flex-shrink: 0;
  }

  .card:hover {
    transform: scale(1.05);  // Scale up the card on hover
    box-shadow: 0px 0px 15px 3px #5a5a5a;
    z-index: 10;
  }

  .card__img {
    width: 100%;
    height: 35%;
    border-radius: 20px 20px 0 0;
    margin-top: 3px;
  }

  .card__descr-wrapper {
    padding: 15px;
    display: grid;
  }

  .card__title {
    color: var(--font-color);
    text-align: center;
    margin-top: 25px;
  }

  .card__descr {
    color: var(--font-color);
    text-align: left;
    margin-top: 20px;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
  }
`;

export default Card;
