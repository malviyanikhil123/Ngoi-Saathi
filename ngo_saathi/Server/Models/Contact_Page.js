 import mongoose from "mongoose";

 const connect_section = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now, // Automatically add timestamp
    }
    
});

const contact_section = mongoose.model("contact_section", connect_section)

export default contact_section;