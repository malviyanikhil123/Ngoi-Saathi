import user_signup_details from "../Models/User_Credentials.js";

export const saveUser = async (req, res) => {
    const { clerkId, email, name } = req.body;

    ("Received request with data:", { clerkId, email, name });

    try {
        let user = await user_signup_details.findOne({ clerkId });

        if (!user) {
            user = new user_signup_details({ clerkId, email, name });
            await user.save();
            ("New user saved to MongoDB:", user);
        } else {
            ("User already exists in MongoDB:", user);
        }

        res.status(200).json({ message: "User stored successfully", user });
    } catch (error) {
        console.error("Error saving user:", error);
        res.status(500).json({ message: "Server error", error });
    }
};
