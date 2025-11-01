import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import user_signup_details from "../Models/User_Credentials.js";

const signup = async (req, res) => {
  try {
    const { Username, Gmail, Password, ConfirmPassword } = req.body;

    // // Validate required fields
    // if (!Username || !Gmail || !Password || !ConfirmPassword) {
    //   return res.status(400).json({ message: "All required fields must be provided." });
    // }

    // // Validate password match
    // if (Password !== ConfirmPassword) {
    //   return res.status(400).json({ message: "Passwords do not match." });
    // }

    // Hash the password
    const HashPassword = await bcryptjs.hash(Password, 10);

    // Check if the user already exists
    const existingUser = await user_signup_details.findOne({ Gmail });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists with this Gmail." });
    }

    // Create a new user
    const createdUser = new user_signup_details({
      Username,
      Gmail,
      Password: HashPassword,
    });

    await createdUser.save();

    // Respond with the created user's details
    res.status(201).json({
      message: "User created successfully!",
      user: {
        _id: createdUser._id,
        Username: createdUser.Username,
        Gmail: createdUser.Gmail,
      },
    });
  } catch (error) {
    console.error("Error: " + error.message);
    res.status(500).json({ message: "An error occurred while creating the user." });
  }
};


const login = async (req, res) => {
  try {
    const { Username, Gmail, Password } = req.body;

    // Validate input
    if (!Username && !Gmail) {
      return res.status(400).json({ message: "Please provide Username or Gmail." });
    }
    if (!Password) {
      return res.status(400).json({ message: "Password is required." });
    }

    // Find the user
    const existingUser = await user_signup_details.findOne({
      $or: [{ Username }, { Gmail }],
    });

    if (!existingUser) {
      return res.status(401).json({ message: "Invalid login details." });
    }

    // Validate password
    const isPasswordValid = await bcryptjs.compare(Password, existingUser.Password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid login details." });
    }

    // Create a JWT token
    const token = jwt.sign(
      { id: existingUser._id, Username: existingUser.Username },
      process.env.JWT_SECRET || 'your_secret_key', // Use a secret key from the environment variables
      { expiresIn: '1h' } // Token expiration time
    );

    // Respond with success message and token
    return res.status(200).json({
      message: "Login Successfully",
      user: {
        _id: existingUser._id,
        Username: existingUser.Username,
        Gmail: existingUser.Gmail,
      },
      token, // Include the JWT token in the response
    });
  } catch (error) {
    console.error("Error during login:", error.message);
    res.status(500).json({ message: "An error occurred during login." });
  }
};
export { signup, login };
