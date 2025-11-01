import React, { useState } from 'react'; // Import the useState hook from React
import { Modal } from '@mui/material';  // Import the Modal component from Material-UI
import AlternateEmailOutlinedIcon from '@mui/icons-material/AlternateEmailOutlined';  // Import the AlternateEmailOutlinedIcon component from Material-UI
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'; // Import the PersonOutlineRoundedIcon component from Material-UI  
import { NavLink } from 'react-router-dom'; // Import the NavLink component from React Router
import Logo from '../assets/Logo/image.png'; // Import the logo image
import GoogleIcon from '../assets/Logo/google-icon.png';  // Import the Google icon image
import CloseIcon from '@mui/icons-material/Close';  // Import the CloseIcon component from Material-UI
import { useForm } from 'react-hook-form'; // Import the useForm hook from react-hook-form
import VisibilityIcon from '@mui/icons-material/Visibility'; // Import the VisibilityIcon component from Material-UI
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'; // Import the VisibilityOffIcon component from Material-UI
import toast, { Toaster } from "react-hot-toast"; // Import toast notifications for user alerts
import axios from "axios"; // Import axios for making HTTP requests

const SignUpModal = ({ isOpen, onClose, openLoginModal }) => {

  const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:7773"; // Base URL for the API

  // State variables for controlling the sign-up step and password visibility
  const [signupStep, setsignupStep] = useState(1); // Sign-up step
  const [passwordType, setpasswordType] = useState("password"); // Password visibility

  // Hook to manage the form state and validation
  const {
    register,
    handleSubmit,
    trigger,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    const userInfo = {
      Username: data.Username,
      Gmail: data.email, // Align field names with the backend controller
      Password: data.password, // Align field names with the backend controller
      ConfirmPassword: data.confirmPassword, // Match case sensitivity in the backend
    };

    try {
      ("Sending user data:", userInfo);

      // Send the form data to the server
      const response = await axios.post(`${API_BASE_URL}/signup`, userInfo);

      // Check the response and show appropriate toast messages
      if (response.data.message === "User created successfully!") {
        toast.success(response.data.message);
        onClose(); // Assuming this closes the signup modal
        openLoginModal(); // Assuming this opens the login modal
      } else {
        toast.error(response.data.message);
      }
    } catch (err) {
      console.error("Error occurred:", err.response?.data?.message || err.message);
      toast.error(err.response?.data?.message || "An error occurred while creating the user.");
    }
  };


  // Move to the next step if validation is successful
  const nextStep = async () => {
    const isStepValid = await trigger(['Username', 'email']);
    if (isStepValid) {
      setsignupStep(2);
    }
  };

  // Go back to the previous step
  const backStep = () => {
    if (signupStep === 2) {
      setsignupStep(1);
    }
  };

  // Toggle password visibility
  const handleTogglePassword = () => {
    setpasswordType(passwordType === "password" ? "text" : "password")
  }

  // Return null if the modal is not open
  if (!isOpen) return null;

  return (
    <Modal open={isOpen} onClose={onClose}>
      <div className="flex justify-center items-center min-h-screen bg-cover bg-center">
        <div className="w-[420px] h-[530px] bg-transparent border-2 border-white/20 backdrop-blur-xl shadow-lg text-white rounded-lg p-8 relative">
          <form onSubmit={handleSubmit(onSubmit)}>
            <NavLink
              to={'/'}
              className="flex items-center justify-center gap-4 mb-6 text-2xl font-semibold text-gray-900 dark:text-white"
            >
              <img className="w-10 h-10 mr-2" src={Logo} alt="logo" />
              <h1 className="text-3xl font-bold text-center mb-1.5 im-fell-great-primer-sc-regular text-[#ffffff]">SignUp</h1>
            </NavLink>

            {/* Step 1: Username and Email */}
            {signupStep === 1 && (
              <>
                {/* Username input */}
                <div className="relative w-full h-12 mb-10">
                  <input
                    type="text"
                    placeholder="Username"
                    className="w-full h-full bg-transparent border-2 border-white/20 rounded-full text-white text-lg px-4 pr-12 outline-none placeholder-white mb-2 im-fell-great-primer-sc-regular"
                    {...register('Username', {
                      required: 'Username is required',
                    })}
                  />
                  {errors.Username && (
                    <span className="text-white p-2">{errors.Username.message}</span>
                  )}
                  <div className="absolute top-2.5 right-5">
                    <PersonOutlineRoundedIcon />
                  </div>
                </div>

                {/* Email input */}
                <div className="relative w-full h-12 mb-10">
                  <input
                    type="email"
                    placeholder="name@email.com"
                    className="w-full h-full bg-transparent border-2 border-white/20 rounded-full text-white text-lg px-4 pr-12 outline-none placeholder-white mb-2 im-fell-great-primer-sc-regular"
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^\S+@\S+$/i,
                        message: 'Invalid email format',
                      },
                    })}
                  />
                  {errors.email && (
                    <span className="text-white p-2">{errors.email.message}</span>
                  )}
                  <div className="absolute top-2.5 right-5">
                    <AlternateEmailOutlinedIcon />
                  </div>
                </div>

                {/* Next step button */}
                <button onClick={nextStep} class="text-xl w-56 h-10 rounded-full relative overflow-hidden group z-10  duration-1000 bg-[#939292] ml-16 border mt-2 ">
                  <span class="absolute bg-[#1a1919] w-60 h-32 rounded-full group-hover:scale-100 scale-0 -z-10 -left-2 -top-10 group-hover:duration-500 duration-700 origin-center transform transition-all"></span>
                  <span class="absolute bg-[#504d4d] w-60 h-32 -left-2 -top-10 rounded-full group-hover:scale-100 scale-0 -z-10 group-hover:duration-700 duration-500 origin-center transform transition-all"></span>
                  <p className="self-stretch text-xl font-bold leading-[27px] space-y-4 im-fell-great-primer-sc-regular text-[#f9f9f9] tracking-wider ">
                    Next
                  </p>
                </button>

                {/* Alternative login method */}
                <div className="flex items-center mt-5">
                  <hr className="w-44" />
                  <div className="ml-3 mr-3 mb-1 text-white im-fell-great-primer-sc-regular">or</div>
                  <hr className="w-44" />
                </div>

                {/* Google login button */}
                <div className="ml-6 cursor-pointer mt-3">
                  <div className="flex justify-center gap-6 border rounded-lg py-2.5 w-[20vw] hover:bg-slate-900/10">
                    <img className="h-6 " src={GoogleIcon} alt="" />
                    <span className="text-white im-fell-great-primer-sc-regular">Continue With Google</span>
                  </div>
                </div>

              </>
            )}

            {/* Step 2: Password and Confirm Password */}
            {signupStep === 2 && (
              <>
                {/* Password input */}
                <div className="relative w-full h-12 mb-10">
                  <input
                    type={passwordType}
                    placeholder="Password"
                    className="w-full h-full bg-transparent border-2 border-white/20 rounded-full text-white text-lg px-4 pr-12 outline-none placeholder-white mb-2 im-fell-great-primer-sc-regular"
                    {...register('password', {
                      required: 'Password is required',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters long',
                      },
                    })}
                  />
                  {errors.password && (
                    <span className="text-white p-2">{errors.password.message}</span>
                  )}
                  <div
                    className="absolute top-2.5 right-5"
                    onClick={handleTogglePassword}
                    role="button"
                    aria-label={passwordType === "password" ? "Show Password" : "Hide Password"}
                  >
                    {passwordType === "password" ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </div>
                </div>

                {/* Confirm Password input */}
                <div className="relative w-full h-12 mb-10">
                  <input
                    type={passwordType}
                    placeholder="Confirm Password"
                    className="w-full h-full bg-transparent border-2 border-white/20 rounded-full text-white text-lg px-4 pr-12 outline-none placeholder-white mb-2 im-fell-great-primer-sc-regular"
                    {...register('confirmPassword', {
                      required: 'Confirm Password is required',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters long',
                      },
                    })}
                  />
                  {errors.confirmPassword && (
                    <span className="text-white p-2">{errors.confirmPassword.message}</span>
                  )}
                  <div
                    className="absolute top-2.5 right-5"
                    onClick={handleTogglePassword}
                    role="button"
                    aria-label={passwordType === "password" ? "Show Password" : "Hide Password"}
                  >
                    {passwordType === "password" ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </div>
                </div>

                {/* Sign Up button */}
                <button class="text-xl w-56 h-10 rounded-full relative overflow-hidden group z-10  duration-1000 bg-[#939292] ml-16 border mt-5 ">
                  <span class="absolute bg-[#1a1919] w-60 h-32 rounded-full group-hover:scale-100 scale-0 -z-10 -left-2 -top-10 group-hover:duration-500 duration-700 origin-center transform transition-all"></span>
                  <span class="absolute bg-[#504d4d] w-60 h-32 -left-2 -top-10 rounded-full group-hover:scale-100 scale-0 -z-10 group-hover:duration-700 duration-500 origin-center transform transition-all"></span>
                  <p className="self-stretch text-xl font-bold leading-[27px] space-y-4 im-fell-great-primer-sc-regular text-[#f9f9f9] tracking-wider ">
                    Sign Up
                  </p>
                </button>

                {/* Back button */}
                <button onClick={backStep} class="text-xl w-56 h-10 rounded-full relative overflow-hidden group z-10  duration-1000 bg-[#939292] ml-16 border mt-5">
                  <span class="absolute bg-[#1a1919] w-60 h-32 rounded-full group-hover:scale-100 scale-0 -z-10 -left-2 -top-10 group-hover:duration-500 duration-700 origin-center transform transition-all"></span>
                  <span class="absolute bg-[#504d4d] w-60 h-32 -left-2 -top-10 rounded-full group-hover:scale-100 scale-0 -z-10 group-hover:duration-700 duration-500 origin-center transform transition-all"></span>
                  <p className="self-stretch text-xl font-bold leading-[27px] space-y-4 im-fell-great-primer-sc-regular text-[#f9f9f9] tracking-wider ">
                    Back
                  </p>
                </button>
              </>
            )}
          </form>

          {/* Close button */}
          <div className="absolute top-4 right-4">
            <button onClick={onClose}>
              <CloseIcon className="text-white" />
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default SignUpModal;
