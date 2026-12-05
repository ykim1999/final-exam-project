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
  fullName: {
    type: String,
  },
  university: {
    type: String,
  },
  major: {
    type: String,
  },
  year: {
    type: String,
  },
});

const User = mongoose.model("User", usersSchema);
module.exports = User;
