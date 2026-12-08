require("dotenv").config();

const mongoose = require("mongoose");
const Doctor = require("./models/Doctor");
const User = require("./models/User");
const Appointment = require("./models/Appointment");

async function seed() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        await Promise.all([
            User.init(),
            Doctor.init(),
            Appointment.init()
        ]);

        const doctors = [
            {
                name: "Dr. Mehta",
                specialization: "Cardiology",
                consultationFee: 500,
                isAvailable: true
            },
            {
                name: "Dr. Shah",
                specialization: "Dermatology",
                consultationFee: 800,
                isAvailable: true
            },
            {
                name: "Dr. Patel",
                specialization: "Orthopedics",
                consultationFee: 1000,
                isAvailable: false
            }
        ];

        for (const doctor of doctors) {
            await Doctor.updateOne(
                { name: doctor.name },
                { $set: doctor },
                { upsert: true, runValidators: true }
            );
        }

        console.log("Doctors seeded successfully");
        console.log(await Doctor.find());
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seed();