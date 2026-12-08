const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const crypto = require("crypto");
const appointmentEvents = require("../events/appointmentEvents");

async function bookAppointment(req, res, next) {
    try {
        const { doctorId, date, timeSlot, visitType } = req.body;

        const doctor = await Doctor.findById(doctorId);

        if (!doctor || !doctor.isAvailable) {
            return res.status(400).json({
                success: false,
                message: "Doctor is unavailable"
            });
        }

        const appointmentDate = new Date(date);
        appointmentDate.setUTCHours(0, 0, 0, 0);

        const existing = await Appointment.findOne({
            doctorId,
            date: appointmentDate,
            timeSlot,
            status: { $ne: "cancelled" }
        });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Time slot already booked"
            });
        }

        const fee = visitType === "video"
            ? Math.round(doctor.consultationFee * 0.8)
            : doctor.consultationFee;

        const appointmentNo =
            "MS" + Date.now() + crypto.randomBytes(4).toString("hex");

        const appointment = await Appointment.create({
            appointmentNo,
            patientId: req.user.id,
            doctorId,
            date: appointmentDate,
            timeSlot,
            visitType,
            fee,
            status: "booked"
        });

        appointmentEvents.emit("appointment-booked", {
            appointmentNo: appointment.appointmentNo,
            doctorName: doctor.name,
            date: appointment.date,
            timeSlot: appointment.timeSlot
        });

        res.status(201).json({
            success: true,
            message: "Appointment booked successfully",
            appointmentNo: appointment.appointmentNo,
            appointment
        });

    } catch (error) {
        next(error);
    }
}

async function getMyAppointments(req, res, next) {
    try {
        const appointments = await Appointment.find({
            patientId: req.user.id
        })
            .sort({ date: -1 })
            .populate("doctorId", "name specialization");

        res.status(200).json({
            success: true,
            appointments
        });

    } catch (error) {
        next(error);
    }
}

async function cancelAppointment(req, res, next) {
    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found"
            });
        }

        if (appointment.patientId.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You do not own this appointment"
            });
        }

        if (appointment.status !== "booked") {
            return res.status(400).json({
                success: false,
                message: "Only booked appointments can be cancelled"
            });
        }

        appointment.status = "cancelled";

        await appointment.save();

        await appointment.populate(
            "doctorId",
            "name specialization"
        );

        res.status(200).json({
            success: true,
            message: "Appointment cancelled",
            appointment
        });

    } catch (error) {
        next(error);
    }
}

async function updateStatus(req, res, next) {
    try {
        const { status } = req.body;

        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found"
            });
        }

        const transitions = {
            "booked": "checked-in",
            "checked-in": "in-consultation",
            "in-consultation": "completed"
        };

        if (!transitions[appointment.status] ||
            transitions[appointment.status] !== status) {
            return res.status(400).json({
                success: false,
                message: "Invalid status transition"
            });
        }

        appointment.status = status;

        await appointment.save();

        res.status(200).json({
            success: true,
            message: "Status updated successfully",
            appointment
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    bookAppointment,
    getMyAppointments,
    cancelAppointment,
    updateStatus
};