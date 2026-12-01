"use strict";

const express = require("express");
const router = express.Router();
const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const session = require("express-session");
const cookieParser = require("cookie-parser");

const saltRounds = 10;

require("dotenv").config({
  path: path.resolve(__dirname, "../credentials/.env"),
});

const uri = process.env.MONGO_CONNECTION_STRING;
const User = require("../model/User");

app.use(cookieParser());
app.use(
  session({
    resave: true,
    saveUninitialized: false,
    secret: process.env.SECRET_STRING, // use .env for secret string
  })
);

router.get("/login", (req, res) => {
  res.render("login");
});

router.post("/login", async (req, res) => {});

router.get("/signup", (req, res) => {
  res.render("signup");
});

router.post("/signup", async (req, res) => {
  try {
    await mongoose.connect(uri);
    await User.create({
      username: req.body.username,
      email: req.body.email,
      password: getHashedPassword(req.body.password, saltRounds),
      university: req.body.university,
      major: req.body.major,
    });

    req.session.user = req.body.username;
    req.session.jobs = [];
    req.session.save();

    res.redirect("/jobs");

  } catch (err) {
    console.error(err);
  } finally {
    mongoose.disconnect();
  }
});

const getHashedPassword = (password, saltRounds) => {
  const salt = bcrypt.genSaltSync(saltRounds);
  return bcrypt.hashSync(password, salt);
};

const verifyPassword = (password, hashed) => {
  return bcrypt.compareSync(password, hashed);
};

module.exports = router;
