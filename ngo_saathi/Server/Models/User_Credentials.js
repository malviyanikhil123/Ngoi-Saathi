import mongoose from "mongoose";

// const usersignup = new mongoose.Schema({
//     Username: {
//         type: String,
//         required: true,
//         unique: true // Ensures no duplicate usernames
//     },
//     Gmail: {
//         type: String,
//         required: true,
//         unique: true // Ensures no duplicate emails
//     },
//     Password: {
//         type: String,
//         required: true
//     }


// });

const UserSchema = new mongoose.Schema({
    clerkId: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    name: { type: String },
});

const user_details = mongoose.model("User_Credentials", UserSchema);

export default user_details;