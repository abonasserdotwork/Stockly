const mongoose = require("mongoose");
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/stockly";

let connectionPromise;

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (!connectionPromise) {
        connectionPromise = mongoose.connect(MONGO_URI)
            .then((connect) => {
                console.log("Connected to Database Successfully");
                return connect.connection;
            })
            .catch((error) => {
                connectionPromise = null;
                console.log("Cannot Connect to Database");
                throw new Error(error.message);
            });
    }

    return connectionPromise;
};


module.exports = { connectDB };