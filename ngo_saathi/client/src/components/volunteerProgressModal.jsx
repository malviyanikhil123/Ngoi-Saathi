import React, { useEffect } from "react"; // Import React and the useEffect hook
import { NavLink, useLocation } from "react-router-dom"; // Import NavLink and useLocation for navigation and location tracking
import CloseIcon from '@mui/icons-material/Close'; // Import the CloseIcon from Material UI
import '../CSS/Navbar.css'; // Import custom CSS for Navbar styling
import '../CSS/Font.css'; // Import custom font styling

function VolunteerProgressModal({ isOpen, onClose }) {
    const location = useLocation(); // Track the current location in the app

    // Disable scrolling when the modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden'; // Prevent scrolling when modal is open
        } else {
            document.body.style.overflow = 'auto'; // Restore scrolling when modal is closed
        }
        return () => {
            document.body.style.overflow = 'auto'; // Ensure scrolling is restored when the component is unmounted
        };
    }, [isOpen]); // Re-run the effect when the 'isOpen' state changes

    if (!isOpen) return null; // If modal is not open, return nothing (i.e., don't render modal)

    return (
        <div>
            {/* Modal Content */}
            {
                <div className="flex justify-center mt-14">
                    <div
                        className="bg-white rounded-lg py-12 px-8 w-96 relative nav-shadow"
                        onClick={(e) => e.stopPropagation()} // Prevent modal from closing when clicking inside it
                    >
                        <h2 className="text-2xl underline text-center text-gray-800 quintessential-regular">
                            This Page is Under Development
                        </h2>
                        <p className="text-center text-lg text-gray-700 mt-4 im-fell-great-primer-sc-regular">
                            This page is currently under development, and we are working hard to bring it to you as soon as possible.
                        </p>
                        <p className="text-center text-lg text-gray-700 mt-4 im-fell-great-primer-sc-regular">
                            We’re building something special for our volunteers, and your support makes a huge difference.
                            Please stay tuned for updates!
                        </p>
                        <p className="text-center text-lg text-gray-700 mt-4 im-fell-great-primer-sc-regular">
                            Thank you for your patience and understanding!
                        </p>

                        {/* Close Button Positioned in Top Right Corner */}
                        <NavLink
                            to="/" // Navigate to home page
                            onClick={onClose} // Close the modal when the link is clicked
                            className="absolute top-4 right-4 text-black" // Position the close icon in the top-right corner
                        >
                            <CloseIcon /> {/* Close icon component */}
                        </NavLink>
                    </div>
                </div>
            }
        </div>
    );
}

export default VolunteerProgressModal; // Export the component
