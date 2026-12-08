const mongoose = require("mongoose");

const slots = [
    "09:00", "09:30",
    "10:00", "10:30",
    "11:00", "11:30",
    "12:00", "12:30"
];

function validateAppointment(req, res, next) {
    const { doctorId, date, timeSlot, visitType } = req.body;

    function invalid(message) {
        return res.status(400).json({
            success: false,
            message
        });
    }

    if (!mongoose.isValidObjectId(doctorId)) {
        return invalid("Invalid doctor ID");
    }

    if (!date || isNaN(new Date(date).getTime())) {
        return invalid("Invalid date");
    }

    const appointmentDate = new Date(date);
    appointmentDate.setUTCHours(0, 0, 0, 0);

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (appointmentDate < today) {
        return invalid("Date cannot be in the past");
    }

    if (!slots.includes(timeSlot)) {
        return invalid("Invalid time slot");
    }

    if (!["in-person", "video"].includes(visitType)) {
        return invalid("Invalid visit type");
    }

    req.body.date = appointmentDate;

    next();
}

module.exports = validateAppointment;