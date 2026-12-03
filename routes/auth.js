"use strict";

const express = require("express");
const router = express.Router();
const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const saltRounds = 10;

require("dotenv").config({
  path: path.resolve(__dirname, "../credentials/.env"),
});

const uri = process.env.MONGO_CONNECTION_STRING;
const User = require("../model/User");

router.get("/login", (req, res) => {
  if (req.session.user) {
    res.redirect("/jobs");
  } else {
    res.render("login", { errorMessage: "" });
  }
});

router.post("/login", async (req, res) => {
  try {
    await mongoose.connect(uri);
    let filter = { email: req.body.email };
    const user = await User.findOne(filter);

    // If invalid email address, password, or both
    if (!user && !verifyPassword(req.body.password, user?.password)) {
      const variable = {
        errorMessage: "WRONG: Email Address or Password",
      };

      res.render("login", variable);
    } else {
      req.session.user = user.username;
      req.session.jobs = [];
      req.session.savedJobs = [];
      req.session.save();

      res.redirect("/jobs");
    }
  } catch (err) {
    console.error(err);
  } finally {
    mongoose.disconnect();
  }
});

router.get("/signup", (req, res) => {
  if (req.session.user) {
    res.redirect("/jobs");
  } else {
    res.render("signup");
  }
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
    req.session.savedJobs = [];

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
  if (!hashed) {
    return false;
  } else {
    return bcrypt.compareSync(password, hashed);
  }
};

module.exports = router;
