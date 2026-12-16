const express = require("express");
const axios = require("axios");
const path = require("path");
const router = express.Router();

// require("dotenv").config({
//   path: path.resolve(__dirname, "../credentials/.env"),
// });

router.get("/", (req, res) => {
  if (req.session.user === undefined) {
    res.redirect("/login"); // If the user does not login, redirect to login page
  } else {
    if (req.session.jobs.length === 0) {
      res.render("index", { jobs: null, size: 0 });
    } else {
      const variables = {
        jobs: req.session.jobs,
        size: req.session.jobs.length,
      };

      res.render("index", variables);
    }
  }
});

router.post("/", async (req, res) => {
  const { title, location, type, distance } = req.body;

  try {
    const { data } = await axios.get(
      "https://indeed12.p.rapidapi.com/jobs/search",
      {
        params: {
          query: title,
          location: location,
          radius: distance,
          job_type: type,
        },
        headers: {
          "x-rapidapi-key": process.env.API_KEY,
          "x-rapidapi-host": "indeed12.p.rapidapi.com",
        },
      }
    );

    const variables = {
      jobs: data.hits,
      size: data.hits.length,
    };

    req.session.jobs = [...data.hits];

    res.render("index", variables);
  } catch (error) {
    console.error(error);
  }
});

router.get("/:id", async (req, res) => {
  if (req.session.user === undefined) {
    res.redirect("/login");
  } else {
    const id = req.params.id;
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

      const variables = {
        logo_url: data.company.logo_url ?? "",
        company: data.company.name,
        title: data.job_title,
        location: data.location,
        apply_link: data.company.indeed_absolute_link,
        job_type: data.job_type,
        min_salary: data.salary.min,
        max_salary: data.salary.max,
        creation_date: data.creation_date,
        description: data.description,
      };

      res.render("job", variables);
    } catch (error) {
      console.error(error);
    }
  }
});

module.exports = router;
