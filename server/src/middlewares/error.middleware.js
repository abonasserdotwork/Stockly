const notFound = (req, res, next) => {
    const error = new Error("Not found");
    res.status(404);
    next(error);
};

const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    const errorStatus = err.statusCode || err.status;
    const statusCode = Number.isInteger(errorStatus) && errorStatus >= 400 && errorStatus < 600
        ? errorStatus
        : res.statusCode >= 400 && res.statusCode < 600
            ? res.statusCode
            : 500;
    const isProduction = process.env.NODE_ENV === "production";

    if (statusCode >= 500) {
        console.error("Unhandled request error:", {
            method: req.method,
            path: req.path,
            error: err,
        });
    }

    res.status(statusCode === 400 ? 200 : statusCode);
    res.json({
        success: false,
        message: isProduction
            ? "Something went wrong. Please try again later."
            : err.message,
        ...(isProduction ? {} : { stack: err.stack }),
    });
};

module.exports = { notFound, errorHandler };
