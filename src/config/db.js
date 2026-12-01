const mongoose = require("mongoose");

const connecteDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MONGODB_URI available in db.js:", Boolean(process.env.MONGODB_URI));
        console.log("MongoDB connection successfully");
    }  catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }

    };
     module.exports = connecteDB;
