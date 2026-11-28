"use strict";

const express = require("express");
const path = require("path");
const bodyParser = require("body-parser");
const axios = require("axios");

require("dotenv").config({
  path: path.resolve(__dirname, "credentials/.env"),
});
const { MongoClient, ServerApiVersion } = require("mongodb");
const app = express();

const jobs = require("./routes/jobs");

app.set("view engine", "ejs");
app.set("views", path.resolve(__dirname, "templates"));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static("styles"));

app.use("/jobs", jobs);

app.get("/", (req, res) => {
  res.render("index", { jobs: null, size: 0 });
});

app.get("/test", (req, res) => {
  res.render("job");
});

/* app.get("/test", async (req, res) => {
  try {
    const { data } = await axios.get(
      "https://indeed12.p.rapidapi.com/jobs/search",
      {
        params: {
          query: "software intern",
          location: "chicago",
          page_id: "1",
          locality: "us",
          fromage: "7",
          radius: "50",
          sort: "date",
        },
        headers: {
          "x-rapidapi-key":
            "6590d52e1dmsh293fafc79084957p14f453jsnbf5e80386a6b",
          "x-rapidapi-host": "indeed12.p.rapidapi.com",
        },
        timeout: 30000,
      }
    );

    res.json(data.hits);
  } catch (error) {
    console.error(
      error.response?.status,
      error.response?.data ?? error.message
    );
  }
}); */

console.log(`Web server started and running at http://localhost:3000`);
app.listen(3000);
