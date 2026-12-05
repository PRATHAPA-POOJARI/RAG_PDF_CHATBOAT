const { MongoClient } = require("mongodb");

const client = new MongoClient(process.env.MONGO_URI);

let db;

const connectDB = async () => {
    try {
        await client.connect();

        db = client.db();

        console.log("MongoDB Connected Successfully!");

    } catch (error) {
        console.log(error);
        throw error;
    }
};

const getDB = () => {
    return db;
};

module.exports = { connectDB, getDB };