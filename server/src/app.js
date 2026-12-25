require("dotenv").config();
const express = require("express");
const cors = require("cors");
const PORT = process.env.PORT || 5000;
const clientOrigin = process.env.CLIENT_URL?.trim().replace(/\/+$/, "") || "http://localhost:5173";
const app = express();
const { uploadsDirectory } = require("./utils/uploadPaths");
const { apiRateLimit } = require("./middlewares/rateLimit.middleware");

//MIDDLEWARES
const { notFound, errorHandler } = require("./middlewares/error.middleware");
const cookieParser = require("cookie-parser");
const { connectDB } = require("./config/db.config");

app.set("trust proxy", 1);
app.use(cors({
    origin: clientOrigin,
    credentials: true,
}));
app.use("/api", apiRateLimit);
app.use(express.json());
app.use(cookieParser());
app.use(
    "/uploads",
    express.static(uploadsDirectory)
);

//routes
const apiRouter = express.Router();
const authRoutes = require("./routes/auth.routes.js");
const { authenticateAPI } = require("./middlewares/auth.middleware.js");


app.use("/api", apiRouter);

apiRouter.use(authenticateAPI);
apiRouter.use(async (_req, _res, next) => {
    await connectDB();
    next();
});

apiRouter.get("/health", (req, res) => {
    res.status(200).json({ message: "Server is healthy" });
});

apiRouter.use("/auth", authRoutes);
apiRouter.use("/categories", require("./routes/category.routes.js"));
apiRouter.use("/products", require("./routes/product.routes.js"));
apiRouter.use("/suppliers", require("./routes/supplier.routes.js"));
apiRouter.use("/sales", require("./routes/saleOrder.routes.js"));
apiRouter.use("/dashboard", require("./routes/dashboard.routes.js"));
apiRouter.use("/stock", require("./routes/stock.routes.js"));
apiRouter.use("/reports", require("./routes/report.routes.js"));
apiRouter.use("/profile", require("./routes/profile.routes.js"));
apiRouter.use("/notifications", require("./routes/notification.routes.js"));

//ERROR HANDLING MIDDLEWARES
app.use(notFound);
app.use(errorHandler);
 
//STARTING SERVER

async function startServer() {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
        });
    } catch (err) {
        console.log("Cannot Connect to Database");
        throw new Error(err.message);
    }
}

module.exports = app;

if (require.main === module) {
    startServer();
}