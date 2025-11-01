import { useEffect } from "react"; // Import useEffect hook from React
import { useLocation } from "react-router-dom"; // Import useLocation hook to access the current URL location

function ScrollToSection() {
  const { hash } = useLocation(); // Extract the hash from the current URL, which represents the anchor link (e.g., #section1)

  useEffect(() => {
    // This effect will run whenever the hash in the URL changes
    if (hash) { // Check if there's a hash (i.e., anchor link) in the URL
      const element = document.querySelector(hash); // Select the DOM element corresponding to the hash
      if (element) { // If the element is found
        element.scrollIntoView({ behavior: "smooth" }); // Scroll to the element with a smooth scroll
      }
    }
  }, [hash]); // Dependency array ensures the effect runs when the hash changes

  return null; // This component doesn't render anything, it just handles the scrolling behavior
}

export default ScrollToSection; // Export the component to be used in other parts of the application
