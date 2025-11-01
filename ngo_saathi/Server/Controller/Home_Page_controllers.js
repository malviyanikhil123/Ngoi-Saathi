import sendThankYouEmail from "../Utils/sendThankYouEmail.js";
import {
  Testimonial_card_details,
  cta_section_details,
} from "../Models/Home_Page.js";

export const HomePage = async (req, res) => {
  try {
    const Testimonial_section_data = await Testimonial_card_details.find(); // Fetch all documents
    res.status(200).json({
      Testimonial_section_data,
    }); // Send the data as a response
  } catch (error) {
    console.error("Error while fetching HomePage data:", error.message);
    res.status(500).json({ error: "Internal Server Error" }); 
  }
};

export const newsletter = async (req, res) => {
  try {
    const { email } = req.body;

    // Check if the email already exists in the database
    const existingEmail = await cta_section_details.findOne({ newsletter_email: email });

    if (existingEmail) {
      // If email exists, return an appropriate message
      return res.status(200).json({ message: 'This email is already subscribed.' });
    }

    // Save the new email in the database
    const newEmail = new cta_section_details({ newsletter_email: email });
    await newEmail.save();

    // Send the thank you email
    await sendThankYouEmail(email);

    res.status(200).json({ message: 'Thank you for subscribing!' });
  } catch (error) {
    console.error('Error while subscribing to newsletter:', error.message);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};





