const express = require("express");
const router = express.Router();
const { insertEmployee } = require("../controllers/employeeController");

router.post("/employees", insertEmployee);

module.exports = router;