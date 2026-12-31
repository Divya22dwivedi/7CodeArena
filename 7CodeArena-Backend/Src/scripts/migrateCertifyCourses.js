require("dotenv").config();

const mongoose = require("mongoose");
const fs = require("node:fs");
const path = require("node:path");

const CertifyTrack = require(
    "../models/certifyTrackModel"
);

const CertifyLesson = require(
    "../models/certifyLessonModel"
);

const filePath = path.join(
    __dirname,
    "../data/certify/certifyCourses.json"
);

const applyMigration = process.argv.includes("--apply");

// Convert frontend difficulty into MongoDB enum
function normalizeDifficulty(value) {
    const difficulty = String(value).toLowerCase();

    if (difficulty.startsWith("beginner")) {
        return "beginner";
    }

    if (difficulty.includes("advanced")) {
        return "advanced";
    }

    return "intermediate";
}

// Convert topic paragraphs into lesson content
function buildContent(mod) {
    const blocks = [];
    let order = 1;

    for (const topic of mod.topics || []) {
        if (topic.title) {
            blocks.push({
                type: "heading",
                content: topic.title,
                order: order++,
            });
        }

        for (const paragraph of topic.paragraphs || []) {
            if (
                typeof paragraph === "string" &&
                paragraph.trim()
            ) {
                blocks.push({
                    type: "paragraph",
                    content: paragraph,
                    order: order++,
                });
            }
        }
    }

    return blocks;
}

async function migrateCourses() {
    try {
        console.log("Starting Certify migration...");

        const data = JSON.parse(
            fs.readFileSync(filePath, "utf8")
        );

        const tracks = data.tracks;

        if (!Array.isArray(tracks) || tracks.length !== 5) {
            throw new Error("Expected 5 courses");
        }

        const uri = process.env.DB_CONNECTION_STRING;

        if (
            !uri ||
            !/^mongodb:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/[^/?]+(?:\?.*)?$/i.test(uri)
        ) {
            throw new Error(
                "Only local MongoDB with a database name is allowed"
            );
        }

        await mongoose.connect(uri, {
            autoIndex: false,
            autoCreate: false,
        });

        console.log("MongoDB connected");
        console.log("Database:", mongoose.connection.name);

        // Temporary local testing account reference
        const creatorId = new mongoose.Types.ObjectId();

        const migrationPlan = [];

        let totalModules = 0;

        for (const course of tracks) {
            console.log("\nChecking:", course.title);

            const existing = await CertifyTrack.findOne({
                slug: course.slug,
                version: course.version || 1,
            }).lean();

            const trackId =
                existing?._id || new mongoose.Types.ObjectId();

            const lessons = [];

            for (const [index, mod] of course.modules.entries()) {
                const lesson = new CertifyLesson({
                    trackId,

                    frontendModuleId: mod.id,

                    moduleKey: mod.id,

                    moduleTitle: mod.title,

                    title: mod.title,

                    slug: mod.id,

                    description:
                        mod.topicsCoveredSummary || "",

                    order: index + 1,

                    moduleNumber: mod.number || index + 1,

                    slugPrefix: mod.slugPrefix || "",

                    topicsCoveredSummary:
                        mod.topicsCoveredSummary || "",

                    learningObjectives:
                        mod.learningObjectives || [],

                    keyPoints: mod.keyPoints || [],

                    commonMistakes:
                        mod.commonMistakes || [],

                    content: buildContent(mod),

                    // Preserve full original module
                    sourceModule: mod,

                    createdBy: creatorId,
                });

                await lesson.validate();

                lessons.push(lesson);

                totalModules++;
            }

            const track = new CertifyTrack({
                _id: trackId,

                frontendTrackId: course._id,

                title: course.title,

                slug: course.slug,

                description: course.summary || "",

                thumbnail: course.thumbnail || "",

                version: course.version || 1,

                difficulty: normalizeDifficulty(
                    course.difficulty
                ),

                difficultyLabel: course.difficulty,

                category: course.category,

                badge: course.badge,

                language: course.language,

                estimatedHours:
                    course.estimatedHours || 0,

                learningMode: "mixed",

                prerequisiteTexts:
                    course.prerequisites || [],

                status: course.status,

                lessonOrder: lessons.map(
                    (lesson) => lesson._id
                ),

                assessmentId: null,

                createdBy: creatorId,

                publishedAt:
                    course.status === "published"
                        ? new Date()
                        : null,
            });

            await track.validate();

            const moduleIds = new Set(
                lessons.map((lesson) => lesson.frontendModuleId)
            );

            if (moduleIds.size !== lessons.length) {
                throw new Error(
                    `Duplicate modules in ${course.title}`
                );
            }

            if (existing) {
                console.log("Already exists — skipping insert");
            }

            migrationPlan.push({
                track,
                lessons,
                existing: Boolean(existing),
            });

            console.log("Modules:", lessons.length);
            console.log("Validation passed");
        }

        if (totalModules !== 21) {
            throw new Error("Expected 21 modules");
        }

        console.log("\n==========================");
        console.log("Courses validated:", tracks.length);
        console.log("Modules validated:", totalModules);
        console.log("==========================");

        // Dry run is the default
        if (!applyMigration) {
            console.log("DRY RUN SUCCESSFUL");
            console.log("No data inserted into MongoDB");
            return;
        }

        let insertedTracks = 0;
        let insertedLessons = 0;

        for (const item of migrationPlan) {
            if (item.existing) {
                continue;
            }

            const { track, lessons } = item;

            try {
                await CertifyLesson.insertMany(lessons);

                await track.save();

                insertedTracks++;
                insertedLessons += lessons.length;

                console.log("Inserted:", track.title);
            } catch (error) {
                const savedTrack = await CertifyTrack.exists({
                    _id: track._id,
                });

                if (!savedTrack) {
                    await CertifyLesson.deleteMany({
                        trackId: track._id,
                        _id: {
                            $in: lessons.map((l) => l._id),
                        },
                    });
                }

                throw error;
            }
        }

        console.log("\nMigration completed");
        console.log("Courses inserted:", insertedTracks);
        console.log("Modules inserted:", insertedLessons);

    } catch (error) {
        console.error("Migration failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
        console.log("MongoDB disconnected");
    }
}

migrateCourses();