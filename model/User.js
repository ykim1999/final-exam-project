const mongoose = require("mongoose");

const usersSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
    },
    password: {
        type: String,
        required: true,
    },
    university: {
        type: String,
        required: true,
    },
    major: {
        type: String,
        required: true,
    }
})

const User = mongoose.model("User", usersSchema);
module.exports = User;