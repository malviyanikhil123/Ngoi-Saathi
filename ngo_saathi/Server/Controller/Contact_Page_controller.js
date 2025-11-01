import connect_section from "../Models/Contact_Page.js";
import sendEmail from "../Utils/UserContectMessage.js"; // Import the email function

export const saveMessage = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Save to database
    const newMessage = new connect_section({ name, email, message });
    await newMessage.save();

    // Send email notification
    sendEmail(name, email, message);

    res.status(201).json({
      message: "Thank you for reaching out! Your message has been received.",
      data: newMessage,
    });

  } catch (error) {
    console.error("Error saving contact message:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export default saveMessage;
