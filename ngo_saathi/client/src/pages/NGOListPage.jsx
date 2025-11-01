import React, { useEffect, useState } from "react"; // Importing React and hooks for component state and side effects
import Header_Section_Image from "../assets/Image/NGOListPageImage/Header_Section_Image.png"; // Importing the header section image
import icon1 from "../assets/Image/NGOListPageImage/icon1.png"; // Importing an icon for the page
import FilterAltIcon from "@mui/icons-material/FilterAlt"; // Importing a Material UI filter icon
import ArrowRightIcon from "@mui/icons-material/ArrowRight"; // Importing a right arrow icon from Material UI
import ArrowLeftIcon from "@mui/icons-material/ArrowLeft"; // Importing a left arrow icon from Material UI
import SearchIcon from "@mui/icons-material/Search"; // Importing a search icon
import "../CSS/NGOListPage.css"; // Importing the custom CSS file for the page
import axios from "axios"; // Importing axios for making API requests
import { useNavigate } from "react-router-dom"; // Importing useNavigate hook from React Router for navigation

function NGOListPage() {
  // State hooks for managing various states of the application
  const [selectedCategories, setSelectedCategories] = useState([]); // Store selected categories for filtering
  const [NGOsData, setNGOsData] = useState([]); // Store fetched NGO data
  const [currentIndex, setCurrentIndex] = useState(0); // Store the current index for pagination
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false); // Toggle filter menu visibility
  const [filterOptions, setfilterOptions] = useState([]); // Store available filter options for categories
  const [searchQuery, setSearchQuery] = useState(""); // Store the current search query
  const [currentPage, setCurrentPage] = useState(1); // Store the current page number for pagination
  const [totalPages, setTotalPages] = useState(0); // Store the total number of pages for pagination
  const [filters, setFilters] = useState({
    // Store filter options for active status and volunteer opportunities
    activeStatus: false,
    volunteerOpportunities: false,
  });

  // UseNavigate hook for navigation between pages
  const navigate = useNavigate();

  // Number of items to show per page in the NGO list
  const itemsPerPage = 6;

  // API base URL for making requests
  const API_BASE_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:7773";

  // Helper function to ensure image URLs are absolute
  const getFullImageUrl = (url) => {
    if (!url) return null;
    
    // If it's a base64 image, return as is
    if (url && url.startsWith('data:image/')) return url;
    
    // If already an absolute URL, return as is
    if (url.startsWith('http')) return url;
    
    // If it starts with a slash, append to API base URL
    if (url.startsWith('/')) {
      return `${API_BASE_URL}${url}`;
    }
    
    // Otherwise, add slash and append to API base URL
    return `${API_BASE_URL}/${url}`;
  };

  // Function to fetch NGO data based on search query, pagination, and filters
  const fetchNGOListPageData = async (query = "", page = 1, limit = 6) => {
    try {
      // Make API request to fetch NGO data
      const { data } = await axios.get(`${API_BASE_URL}/ngo/getallngos`, {
        params: { query, page, limit },
      });

      // Set state with fetched data
      setNGOsData(data.ngos);
      setTotalPages(data.totalPages);
      setCurrentPage(data.currentPage);

      // Set filter options based on available NGO categories
      setfilterOptions([
        ...new Set(data.ngos.map((ngo) => ngo.categories).flat()),
      ]);
    } catch (error) {
      console.error("Error fetching NGO data:", error.message); // Log any error while fetching data
    }
  };

  // Handle search input change
  const handleSearchChange = (e) => {
    const query = e.target.value; // Get the query from input field
    setSearchQuery(query); // Set the search query in state
  };

  // Handle search form submission
  const handleSearchSubmit = () => {
    setCurrentPage(1); // Reset to first page on search submit
    fetchNGOListPageData(searchQuery, 1, itemsPerPage); // Fetch data based on search query
  };

  // Fetch NGO data on initial page load
  useEffect(() => {
    fetchNGOListPageData();
  }, []); // Empty dependency array to run only on component mount

  // Filter NGOs based on selected categories and filters for active status and volunteer opportunities
  const filteredNGOs = NGOsData.filter((ngo) => {
    const categoryMatch =
      selectedCategories.length > 0
        ? ngo.categories.some((category) =>
          selectedCategories.includes(category)
        )
        : true;

    const activeStatusMatch = filters.activeStatus
      ? ngo.activeStatus === true
      : true;

    const volunteerOpportunitiesMatch = filters.volunteerOpportunities
      ? ngo.volunteerOpportunities.isAvailable === true
      : true;

    return categoryMatch && activeStatusMatch && volunteerOpportunitiesMatch;
  });

  // Pagination: calculate starting index for the current page and slice the NGOs for the current page
  const startIndex = currentIndex * itemsPerPage;
  const paginatedNGOs = filteredNGOs.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Handle filter change when a category is selected or deselected
  const handleFilterChange = (category) => {
    if (selectedCategories.includes(category)) {
      setSelectedCategories((prev) => prev.filter((item) => item !== category)); // Deselect category
    } else {
      setSelectedCategories((prev) => [...prev, category]); // Select category
    }
    setCurrentPage(1); // Reset to first page when filter changes
  };

  // Handle filter toggle for active status and volunteer opportunities
  const handleToggleFilter = (filterName) => {
    setFilters((prev) => ({
      ...prev,
      [filterName]: !prev[filterName], // Toggle the selected filter
    }));
  };

  // Navigate to the next page if not already on the last page
  const handleNextClick = () => {
    if (currentPage < totalPages) {
      fetchNGOListPageData(searchQuery, currentPage + 1, itemsPerPage); // Fetch data for the next page
    }
  };

  // Navigate to the previous page if not already on the first page
  const handlePreviousClick = () => {
    if (currentPage > 1) {
      fetchNGOListPageData(searchQuery, currentPage - 1, itemsPerPage); // Fetch data for the previous page
    }
  };

  // Toggle visibility of the filter menu
  const toggleFilterMenu = () => {
    setIsFilterMenuOpen((prev) => !prev); // Toggle the filter menu open/close state
  };

  // Navigate to the individual NGO profile page when an NGO is clicked
  const handleNGOClick = (registrationNumber) => {
    navigate(`/NGOProfilePage/${registrationNumber}`); // Navigate to the NGO profile page
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearchSubmit();
    }
  };

  return (
    <div className="ngo-list-page">
      {/* Header Section */}
      <div className="mt-28"></div>
      <div className="ngo-header">
        <div className="header-content ">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="md:w-1/2 text-center md:text-left mb-8 md:mb-0">
              <h1 className="header-title">
                Discover NGOs
              </h1>
              <p className="header-subtitle">
                Explore impactful NGOs working in education, healthcare, and
                social welfare to make a difference in our communities.
              </p>
            </div>
            
            <div className="md:w-1/2 flex justify-center md:justify-end relative">
              <div className="header-image w-full max-w-md">
                <img
                  src={Header_Section_Image}
                  alt="NGO volunteers helping community"
                  className="w-full h-auto object-cover"
                />
              </div>
              
              <img 
                src={icon1} 
                alt="" 
                className="header-decoration w-20 absolute top-0 right-0 md:top-10 md:right-10" 
              />
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar Section */}
      <div className="search-container">
        <div className="mainbox">
          <input
            className="search_input"
            placeholder="Search NGOs by name, category, or location..."
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            onKeyPress={handleKeyPress}
          />
          
          <button
            className="search-button"
            onClick={handleSearchSubmit}
            aria-label="Search"
          >
            <SearchIcon className="search_icon" />
          </button>
        </div>
      </div>

      <div className="main-content">
        <div className="filter-section">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-bold text-2xl text-primary-dark quintessential-regular">
              {filteredNGOs.length > 0 ? `Found ${filteredNGOs.length} NGOs` : "No NGOs Found"}
            </h2>
            
            <div className="relative">
              <button
                onClick={toggleFilterMenu}
                className="filter-button"
              >
                <FilterAltIcon />
                Filter Options
              </button>
              
              {isFilterMenuOpen && (
                <div className="filter-menu">
                  <h3>Filter by Category</h3>
                  
                  <div className="filter-options">
                    {filterOptions.map((option, index) => (
                      <div
                        key={index}
                        className="filter-option"
                      >
                        <input
                          type="checkbox"
                          id={`filter-${option}`}
                          value={option}
                          onChange={() => handleFilterChange(option)}
                          checked={selectedCategories.includes(option)}
                        />
                        <label htmlFor={`filter-${option}`}>{option}</label>
                      </div>
                    ))}
                  </div>
                  
                  <div className="filter-divider"></div>
                  
                  <div className="space-y-3">
                    <div className="filter-option">
                      <input
                        type="checkbox"
                        id="filter-activeStatus"
                        onChange={() => handleToggleFilter("activeStatus")}
                        checked={filters.activeStatus}
                      />
                      <label htmlFor="filter-activeStatus">Active NGOs Only</label>
                    </div>
                    
                    <div className="filter-option">
                      <input
                        type="checkbox"
                        id="filter-volunteerOpportunities"
                        onChange={() => handleToggleFilter("volunteerOpportunities")}
                        checked={filters.volunteerOpportunities}
                      />
                      <label htmlFor="filter-volunteerOpportunities">
                        Volunteer Opportunities Available
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* NGO Cards Container */}
          {filteredNGOs.length > 0 ? (
            <div className="ngo-cards-container">
              {paginatedNGOs.map((ngo, index) => (
                <div
                  key={index}
                  onClick={() => handleNGOClick(ngo.registrationNumber)}
                  id="ngos-cards"
                >
                  <img
                    src={getFullImageUrl(ngo.ngo_card_img) || 'https://source.unsplash.com/random/400x300/?charity'}
                    alt={`${ngo.name} gallery`}
                    className="card-bg"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://source.unsplash.com/random/400x300/?charity';
                    }}
                  />
                  
                  {/* Card hover content */}
                  <div className="card-hover-content">
                    <img
                      src={getFullImageUrl(ngo.images?.logo) || getFullImageUrl(ngo.ngo_card_img) || 'https://source.unsplash.com/random/100x100/?logo'}
                      alt={`${ngo.name} logo`}
                      className="card-logo"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://source.unsplash.com/random/100x100/?logo';
                      }}
                    />
                    
                    <h3 className="card-title">{ngo.name}</h3>
                    
                    <p className="card-description">
                      {ngo.shortDescription || ngo.shortdescriptoin}
                    </p>
                    
                    <p className="card-established">
                      <strong>Est. {ngo.establishedYear}</strong>
                    </p>
                    
                    <div className="card-categories">
                      {ngo.categories.slice(0, 3).map((category, idx) => (
                        <span key={idx} className="category-tag">
                          {category}
                        </span>
                      ))}
                    </div>
                    
                    <div className="card-action">
                      <button className="view-profile-btn">
                        View Profile
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-results">
              <h3>No NGOs Found</h3>
              <p>
                We couldn't find any NGOs matching your search criteria. Please try
                different keywords or filters.
              </p>
            </div>
          )}
          
          {/* Pagination Controls */}
          {filteredNGOs.length > 0 && (
            <div className="pagination-controls">
              <button
                className="pagination-button"
                onClick={handlePreviousClick}
                disabled={currentPage === 1}
              >
                <ArrowLeftIcon />
                Previous
              </button>
              
              <span className="text-lg font-semibold im-fell-great-primer-sc-regular">
                Page {currentPage} of {totalPages}
              </span>
              
              <button
                className="pagination-button"
                onClick={handleNextClick}
                disabled={currentPage === totalPages}
              >
                Next
                <ArrowRightIcon />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default NGOListPage;
