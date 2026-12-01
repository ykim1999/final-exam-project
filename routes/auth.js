"use strict";

const express = require("express");
const router = express.Router();
const path = require("path");
const mongoose = require("mongoose");

require("dotenv").config({
  path: path.resolve(__dirname, "mycredentials/.env"),
});

const uri = process.env.MONGO_CONNECTION_STRING;


router.get("/login", (req, res) => {
  res.render("login");
});

router.post("/login", async (req, res) => {

});

router.get("/signup", (req, res) => {
  res.render("signup");
});

module.exports = router;
