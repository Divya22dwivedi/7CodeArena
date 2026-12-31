require("dotenv").config();

const mongoose = require("mongoose");

const CertifyTrack = require(
    "../models/certifyTrackModel"
);

const seedCertifyTracks = async () => {
    try {
        const uri = process.env.DB_CONNECTION_STRING;

        if (
            !uri ||
            !/^mongodb:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(uri)
        ) {
            throw new Error(
                "Seeding is allowed only on local MongoDB."
            );
        }

        await mongoose.connect(uri);

        console.log("MongoDB connected successfully");

        const existingTrack = await CertifyTrack.findOne({
            slug: "c-programming",
            version: 1
        });

        if (existingTrack) {
            console.log("C Programming track already exists");
            console.log("Status:", existingTrack.status);
            return;
        }

        const track = await CertifyTrack.create({
            title: "C Programming",

            slug: "c-programming",

            description:
                "Master C programming from fundamentals to advanced concepts through interactive lessons, visualizations and practical coding exercises.",

            thumbnail: "",

            version: 1,

            difficulty: "beginner",

            status: "published",

            prerequisites: [],

            lessonOrder: [],

            assessmentId: null,

            // Temporary creator ID for local testing only
            createdBy: new mongoose.Types.ObjectId(),

            publishedAt: new Date()
        });

        console.log("Track created successfully");
        console.log("Track ID:", track._id);
        console.log("Title:", track.title);
        console.log("Status:", track.status);

    } catch (error) {
        console.error("Seeding failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
        console.log("MongoDB disconnected");
    }
};

seedCertifyTracks();