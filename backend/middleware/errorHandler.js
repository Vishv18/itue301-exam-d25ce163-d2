function errorHandler(err, req, res, next) {
    if (err.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: Object.values(err.errors)
                .map(e => e.message).join(", "),
            errors: Object.values(err.errors)
                .map(e => e.message)
        });
    }

    if (err.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "Duplicate value already exists"
        });
    }

    if (err.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid ID"
        });
    }

    console.error(err.message);

    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
}

module.exports = errorHandler;