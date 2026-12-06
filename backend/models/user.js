

const { getDB } = require("../config/db");

const  create  = async (userData) => {
  const db = getDB();
  const result = await db.collection("users").insertOne(userData);
  return result;
}


module.exports = { create };