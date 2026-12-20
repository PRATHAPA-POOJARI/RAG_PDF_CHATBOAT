
// const dns = require("dns");
// dns.setServers(["8.8.8.8", "8.8.4.4"]);
// const mongoose = require("mongoose");

// const connectDB = async () => {
//     try {
//         await mongoose.connect(process.env.MONGO_URI, {
//             dbName: "RAG",
//         });

//         console.log("MongoDB Connected Successfully!");

//     } catch (error) {
//         console.error("MongoDB Connection Failed:", error.message);
//         throw error;
//     }
// };

// module.exports = connectDB;


const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();
const mongoose = require("mongoose");

const connectDB = async () => {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is not set. Check your .env file.");
    }
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            dbName: "RAG",
        });

        console.log("MongoDB Connected Successfully!");

    } catch (error) {
        console.error("MongoDB Connection Failed:", error.message);
        throw error;
    }
};

const uri = process.env.MONGO_URI || "";
console.log("length:", uri.length);
console.log("starts with:", JSON.stringify(uri.slice(0, 22)));
console.log("ends with:", JSON.stringify(uri.slice(-25)));
console.log("@ count:", (uri.match(/@/g) || []).length);
console.log("has space:", /\s/.test(uri));
console.log("has < or >:", /[<>]/.test(uri));
module.exports = connectDB;