import mongoose from "mongoose";

const  Testimonial_Card = new mongoose.Schema({
    testimonial_content : {
        Image: {
            type: String
        },
        user_role: {
            type: String
        },
        Description: {
            type: String
        },
        user_profile_img: {
            type: String
        },
        user_name: {
            type: String
        },
    },
})

const Testimonial_card_details = mongoose.model("Tesimonial_Card",Testimonial_Card)

const cta_section = new mongoose.Schema({
  newsletter_email: {
        type: String
    }  
})

const cta_section_details = mongoose.model("NewsLetter_Section",cta_section)

export {Testimonial_card_details,cta_section_details}
