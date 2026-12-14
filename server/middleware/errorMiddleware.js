
const errorHandler = (err, req, res, next) => {

    // If response has already been sent, pass error to Express
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";

    // Handle MongoDB duplicate key errors
    if (err.code === 11000) {
        statusCode = 409;
        message = "Resource already exists";
    }

    // Handle Mongoose validation errors
    if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors)
            .map((error) => error.message)
            .join(", ");
    }

    // Handle invalid MongoDB ObjectId
    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid resource ID";
    }

    // Don't expose internal error details in production
    if (statusCode === 500 && process.env.NODE_ENV === "production") {
        message = "Internal Server Error";
    }

    console.error(err);

    return res.status(statusCode).json({
        success: false,
        message,
    });
};

module.exports = errorHandler;
