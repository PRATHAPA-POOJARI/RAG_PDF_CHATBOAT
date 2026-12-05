const { getDB } = require("../config/db");

const employeeSchema = {
  name: {
    type: String,
    required: true,
  },
  age: {
    type: Number,
    required: true,
  },
  role: {
    type: String,
    required: true,
  },

  salary: {
    type: Number,
    required: true,
  },
};
const Employee = () => {
  return getDB().collection("employees");
};

module.exports = { employeeSchema, Employee };
