const appointmentEvents = require("../events/appointmentEvents");
const Doctor = require("../models/Doctor");
const NodeCache = require("node-cache");

const cache = new NodeCache({ stdTTL: 60 });

async function getDoctors(req, res, next) {
    try {
        const cached = cache.get("doctors:all");

        if (cached !== undefined) {
            res.setHeader("X-Cache", "HIT");

            return res.status(200).json({
                success: true,
                doctors: cached
            });
        }

        const doctors = await Doctor.find().lean();

        cache.set("doctors:all", doctors);

        res.setHeader("X-Cache", "MISS");

        res.status(200).json({
            success: true,
            doctors
        });
    } catch (error) {
        next(error);
    }
}

async function updateDoctor(req, res, next) {
    try {
        const doctor = await Doctor.findById(req.params.id);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found"
            });
        }

        doctor.isAvailable = !doctor.isAvailable;

        await doctor.save();

        cache.del("doctors:all");

        res.status(200).json({
            success: true,
            doctor
        });
    } catch (error) {
        next(error);
    }
}

module.exports = { getDoctors, updateDoctor };