const mongoose = require("mongoose");
mongoose.connect("mongodb://127.0.0.1:27017/agrisales", { serverSelectionTimeoutMS: 5000 })
    .then(() => {
        console.log("SUCCESS: Connected to MongoDB");
        process.exit(0);
    })
    .catch(err => {
        console.error("FAILURE: Could not connect to MongoDB:", err.message);
        process.exit(1);
    });
