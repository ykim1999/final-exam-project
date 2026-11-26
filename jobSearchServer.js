"use strict";

const express = require("express");
const path = require("path");
const bodyParser = require("body-parser");

require("dotenv").config({
  path: path.resolve(__dirname, "credentials/.env"),
});
const { MongoClient, ServerApiVersion } = require("mongodb");
const app = express();

app.set("view engine", "ejs");
app.set("views", path.resolve(__dirname, "templates"));
app.use(bodyParser.urlencoded({ extended: false }));

app.use(express.static("styles"));

app.get("/", (req, res) => {
  res.render("index");
});

console.log(`Web server started and running at http://localhost:3000`);
app.listen(3000);
