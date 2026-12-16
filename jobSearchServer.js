"use strict";

const express = require("express");
const path = require("path");
const bodyParser = require("body-parser");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const app = express();

const jobs = require("./routes/jobs");
const auth = require("./routes/auth");

// require("dotenv").config({
//   path: path.resolve(__dirname, "../credentials/.env"),
// });

app.set("view engine", "ejs");
app.set("views", path.resolve(__dirname, "templates"));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static("styles"));
app.use(cookieParser());
app.use(
  session({
    resave: true,
    saveUninitialized: false,
    secret: process.env.SECRET_STRING, // use .env for secret string
  })
);

app.use("/", auth);
app.use("/jobs", jobs);

app.get("/", (req, res) => {
  res.redirect("/jobs");
});

console.log(`Web server started and running at http://localhost:3000`);
app.listen(3000);
