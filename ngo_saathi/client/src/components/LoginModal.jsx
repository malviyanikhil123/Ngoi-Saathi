import React, { useState } from "react"; // Import React and useState
import { Modal } from "@mui/material"; // Import Modal from Material UI
import AlternateEmailOutlinedIcon from "@mui/icons-material/AlternateEmailOutlined"; // Import Email icon
import LockOpenIcon from "@mui/icons-material/LockOpen"; // Import Lock icon
import LoginRoundedIcon from "@mui/icons-material/LoginRounded"; // Import Login icon
import { NavLink } from "react-router-dom"; // Import NavLink
import Logo from "../assets/Logo/image.png"; // Import Logo
import GoogleIcon from "../assets/Logo/google-icon.png"; // Import Google icon
import CloseIcon from "@mui/icons-material/Close"; // Import Close icon
import { useForm } from "react-hook-form"; // Import useForm for form handling
import VisibilityIcon from '@mui/icons-material/Visibility'; // Import Visibility icon
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'; // Import VisibilityOff icon
import toast, { Toaster } from "react-hot-toast"; // Import toast notifications for user alerts
import axios from "axios"; // Import axios for making HTTP requests


const LoginModal = ({ isOpen, onClose, openSignUpModal }) => { // LoginModal component

  const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:7773"; // Backend API URL

  const [passwordType, setpasswordType] = useState("password"); // Password visibility state

  // Hook for form handling
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    const userInfo = {
      Gmail: data.email,
      Password: data.password,
    };

    try {
      const response = await axios.post(`${API_BASE_URL}/login`, userInfo);

      if (response.status === 200) {
        toast.success("Login successful!");
        localStorage.setItem("token", response.data.token);

        onClose(); // Close the login modal
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to log in.");
    }
  };

  // Watch email or password field values
  (watch("example"));

  // Toggle visibility of the password
  const handleTogglePassword = () => {
    setpasswordType(passwordType === "password" ? "text" : "password");
  };

  // If modal is not open, return null (no modal to display)
  if (!isOpen) return null;

  return (
    <Modal open={isOpen} onClose={onClose}>
      <div className="flex justify-center items-center min-h-screen bg-cover bg-center">
        <div className="w-[420px] bg-transparent border-2 border-white/20 backdrop-blur-xl shadow-lg text-white rounded-lg p-8 relative">
          {/* Login Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="">
            {/* Logo and Title */}
            <NavLink
              to={"/"}
              className="flex items-center justify-center gap-4 mb-6 text-2xl font-semibold text-gray-900 dark:text-white"
            >
              <img className="w-10 h-10 mr-2 " src={Logo} alt="logo" />
              <h1 className="text-3xl font-bold text-center mb-1.5 im-fell-great-primer-sc-regular text-[#ffffff]">
                Login
              </h1>
              <LoginRoundedIcon className="text-[#ffffff]" />
            </NavLink>

            {/* Email Input */}
            <div className="relative w-full h-12 mb-10 im-fell-great-primer-sc-regular">
              <input
                type="email"
                placeholder="example@email.com"
                className="w-full h-full bg-transparent border-2 border-white/20 rounded-full text-white text-lg px-4 pr-12 outline-none placeholder-white mb-2 im-fell-great-primer-sc-regular"
                {...register("email", {
                  required: "Email is required", // Email validation
                  pattern: {
                    value: /^\S+@\S+$/i,
                    message: "Invalid email format", // Pattern check for valid email
                  },
                })}
              />
              {errors.email && (
                <span className="text-white p-2">{errors.email.message}</span> // Error message for invalid email
              )}
              <div className="absolute top-2.5 right-5">
                <AlternateEmailOutlinedIcon /> {/* Email icon */}
              </div>
            </div>

            {/* Password Input */}
            <div className="relative w-full h-12 mb-10 im-fell-great-primer-sc-regular">
              <input
                type={passwordType}
                placeholder="Password"
                className="w-full h-full bg-transparent border-2 border-white/20 rounded-full text-white text-lg px-4 pr-12 outline-none placeholder-white mb-2 im-fell-great-primer-sc-regular"
                {...register("password", {
                  required: "Password is required", // Password validation
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters long", // Minimum length check
                  },
                })}
              />
              {errors.password && (
                <span className="text-white p-2">
                  {errors.password.message} {/* Error message for invalid password */}
                </span>
              )}
              <div
                className="absolute top-2.5 right-5"
                onClick={handleTogglePassword} // Toggle password visibility
                role="button"
                aria-label={passwordType === "password" ? "Show Password" : "Hide Password"}
              >
                {passwordType === "password" ? <VisibilityOffIcon /> : <VisibilityIcon />} {/* Show/Hide password icon */}
              </div>
            </div>

            {/* Remember Me and Forgot Password */}
            <div className="flex justify-between items-center text-sm mb-4 im-fell-great-primer-sc-regular">
              <label className="flex items-center">
                <input type="checkbox" className="accent-white mr-2" />
                Remember me
              </label>
              <a href="#" className="text-white hover:underline im-fell-great-primer-sc-regular">
                Forgot password? {/* Forgot password link */}
              </a>
            </div>

            {/* Submit Button */}
            <button
              class="text-xl w-56 h-10 rounded-full relative overflow-hidden group z-10  duration-1000 bg-[#939292] ml-16 border mt-3 mb-3 "
            >
              <span class="absolute bg-[#1a1919] w-60 h-32 rounded-full group-hover:scale-100 scale-0 -z-10 -left-2 -top-10 group-hover:duration-500 duration-700 origin-center transform transition-all"></span>
              <span class="absolute bg-[#504d4d] w-60 h-32 -left-2 -top-10 rounded-full group-hover:scale-100 scale-0 -z-10 group-hover:duration-700 duration-500 origin-center transform transition-all"></span>
              <p className="self-stretch text-xl font-bold leading-[27px] space-y-4 im-fell-great-primer-sc-regular text-[#f9f9f9] tracking-wider  ">
                Login {/* Button text */}
              </p>
            </button>

            {/* Divider for Google login */}
            <div className="flex items-center">
              <hr className="w-44"></hr>
              <div className="ml-3 mr-3 mb-1 text-white im-fell-great-primer-sc-regular">or</div>
              <hr className="w-44"></hr>
            </div>
            <div className="ml-6 cursor-pointer mt-3">
              <div className="flex justify-center gap-6 border rounded-lg py-2.5 w-[20vw] hover:bg-slate-900/10">
                <img className="h-6" src={GoogleIcon} alt="" /> {/* Google icon */}
                <span className="text-white im-fell-great-primer-sc-regular">Continue With Google</span>
              </div>
            </div>

            {/* Signup Link */}
            <div className="text-sm text-center mt-6 im-fell-great-primer-sc-regular">
              <p>
                Don't have an account?{" "}
                <button
                  className="font-semibold text-white hover:underline"
                  onClick={() => {
                    onClose(); // Close login modal
                    openSignUpModal(); // Open signup modal
                  }}
                >
                  Sign Up {/* Sign up link */}
                </button>
              </p>
            </div>
          </form>

          {/* Close Button */}
          <button
            onClick={() => {
              onClose(); // Close modal
              reset(); // Reset form fields
            }}
            className="absolute top-[20px] right-[20px] text-white"
          >
            <CloseIcon /> {/* Close icon */}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default LoginModal;
