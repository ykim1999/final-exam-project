"use strict";

const express = require("express");
const router = express.Router();
const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const axios = require("axios");

const saltRounds = 10;

// require("dotenv").config({
//   path: path.resolve(__dirname, "../credentials/.env"),
// });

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
    if (
      user == null ||
      verifyPassword(req.body.password, user?.password) == false
    ) {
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

    const existedUserName = await User.findOne({ username: req.body.username });
    const existedEmail = await User.findOne({ email: req.body.email });

    if (existedUserName || existedEmail) {
      res.redirect("/signup");
    } else {
      await User.create({
        username: req.body.username,
        email: req.body.email,
        password: getHashedPassword(req.body.password, saltRounds),
      });

      req.session.user = req.body.username;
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

router.post("/saved", async (req, res) => {
  const id = req.body.job_id;
  try {
    const { data } = await axios.get(
      `https://indeed12.p.rapidapi.com/job/${id}`,
      {
        headers: {
          "x-rapidapi-key": process.env.API_KEY,
          "x-rapidapi-host": "indeed12.p.rapidapi.com",
        },
      }
    );

    let isDuplicate = false;

    req.session.savedJobs.forEach((job) => {
      if (id === job.id) {
        isDuplicate = true;
      }
    });

    if (!isDuplicate) {
      const savedJob = {
        id: id,
        company_name: data.company.name,
        title: data.job_title,
        location: data.location,
      };

      // Store into the session
      req.session.savedJobs.push(savedJob);
    }

    res.redirect("/jobs");
  } catch (error) {
    console.error(error);
  }
});

router.get("/saved", (req, res) => {
  if (req.session.user === undefined) {
    res.redirect("/login");
  } else {
    const variables = {
      jobs: req.session.savedJobs,
      size: req.session.savedJobs.length,
    };

    res.render("saveJob", variables);
  }
});

router.get("/profile", async (req, res) => {
  if (req.session.user) {
    try {
      await mongoose.connect(uri);
      let filter = { username: req.session.user };
      const user = await User.findOne(filter);

      const variables = {
        fullName: user.fullName ?? "",
        username: user.username,
        email: user.email,
        university: user.university ?? "",
        major: user.major ?? "",
        year: user.year ?? "",
      };

      res.render("profile", variables);
    } catch (err) {
      console.error(err);
    } finally {
      mongoose.disconnect();
    }
  } else {
    res.redirect("/login");
  }
});

router.post("/profile", async (req, res) => {
  try {
    await mongoose.connect(uri);
    const filter = { username: req.session.user };
    const newValues = {
      fullName: req.body.fullName,
      username: req.body.username,
      email: req.body.email,
      university: req.body.university,
      major: req.body.major,
      year: req.body.year,
    };
    const update = { $set: newValues };

    await User.updateOne(filter, update);

    req.session.user = req.body.username; // change session id if change

    res.redirect("/profile");
  } catch (err) {
    console.error(err);
  } finally {
    mongoose.disconnect();
  }
});

router.post("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/login");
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
