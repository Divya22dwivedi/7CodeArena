const CertifyTrack = require("../models/certifyTrackModel");
const CertifyLesson = require("../models/certifyLessonModel");
const certifyLearningService = require(
    "../services/certify/certifyLearningService"
);

// 1. Health Check
const getHealth = (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Certify backend is running"
    });
};

// 2. Authentication Status
const getAuthStatus = (req, res) => {
    return res.status(200).json({
        success: true,
        message: "User authenticated successfully",
        authenticated: true
    });
};

// 3. Get Published Tracks
const getAllTracks = async (req, res) => {
    try {
        const tracks = await CertifyTrack.find({
            status: "published"
        })
            .select(
                "title slug description thumbnail version " +
                "difficulty difficultyLabel lessonOrder " +
                "publishedAt category badge language " +
                "estimatedHours learningMode prerequisiteTexts"
            )
            .sort({ createdAt: -1 })
            .lean();

        const formattedTracks = tracks.map((track) => ({
            _id: track._id,

            title: track.title,

            slug: track.slug,

            summary: track.description || "",

            description: track.description || "",

            thumbnail: track.thumbnail || "",

            version: track.version,

            difficulty:
                track.difficultyLabel || track.difficulty,

            category:
                track.category || "Skill Certification",

            badge: track.badge || "CERT",

            language: track.language || "",

            learningMode: track.learningMode || "classic",

            estimatedHours: track.estimatedHours ?? 0,

            prerequisites: track.prerequisiteTexts || [],

            lessonCount: track.lessonOrder?.length || 0,

            publishedAt: track.publishedAt,

            // Connect these in upcoming steps
            enrolled: false,

            completedLessons: 0,

            assessment: null
        }));

        return res.status(200).json({
            success: true,
            count: formattedTracks.length,
            tracks: formattedTracks
        });

    } catch (error) {
        console.error(
            "Track listing error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to fetch certification tracks"
        });
    }
};

// 4. Get individual track details
const getTrackById = async (req, res) => {
    try {
        const { trackId } = req.params;

        const query = /^[a-fA-F0-9]{24}$/.test(trackId)
            ? { _id: trackId }
            : { slug: trackId };

        const track = await CertifyTrack.findOne({
            ...query,
            status: "published"
        })
            .sort({ version: -1 })
            .lean();

        if (!track) {
            return res.status(404).json({
                success: false,
                message: "Track not found"
            });
        }

        const lessons = await CertifyLesson.aggregate([
            {
                $match: {
                    trackId: track._id,
                    _id: { $in: track.lessonOrder }
                }
            },
            {
                $project: {
                    title: 1,
                    moduleKey: 1,
                    moduleNumber: 1,
                    frontendModuleId: 1,
                    order: 1,
                    topics: {
                        $map: {
                            input: {
                                $ifNull: [
                                    "$sourceModule.topics",
                                    []
                                ]
                            },
                            as: "topic",
                            in: {
                                title: "$$topic.title"
                            }
                        }
                    }
                }
            }
        ]);

        const lessonMap = new Map(
            lessons.map((lesson) => [
                String(lesson._id),
                lesson
            ])
        );

        const orderedLessons = track.lessonOrder
            .map((id) => lessonMap.get(String(id)))
            .filter(Boolean);

        const modules = orderedLessons.map((lesson) => ({
            id: lesson.frontendModuleId || lesson.moduleKey,
            number: lesson.moduleNumber || lesson.order,
            title: lesson.title,
            topics: lesson.topics
        }));

        return res.status(200).json({
            success: true,
            track: {
                _id: track._id,
                title: track.title,
                slug: track.slug,
                summary: track.description,
                description: track.description,
                version: track.version,
                badge: track.badge,
                category: track.category,
                language: track.language,
                learningMode: track.learningMode || "classic",
                difficulty:
                    track.difficultyLabel || track.difficulty,
                estimatedHours: track.estimatedHours,
                prerequisites: track.prerequisiteTexts || [],
                lessonCount: orderedLessons.length,
                modules:
                    track.learningMode === "mixed"
                        ? modules
                        : [],
                lessons: orderedLessons,
                assessment: null
            }
        });

    } catch (error) {
        console.error("Track details error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch track details"
        });
    }
};
// 5. Enroll student in a track
const enrollInTrack = async (req, res) => {
    try {
        const userId = req.result?._id;
        const { trackId } = req.params;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }

        if (!/^[a-fA-F0-9]{24}$/.test(trackId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid track ID"
            });
        }

        const result =
            await certifyLearningService.enrollInTrack({
                userId: String(userId),
                trackId
            });

        return res.status(200).json({
            success: true,
            message: "Enrollment successful",
            data: result
        });

    } catch (error) {
        console.error("Enrollment error:", error.message);

        const status = error.statusCode || error.status;

        if ([400, 401, 403, 404, 409].includes(status)) {
            return res.status(status).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Enrollment failed"
        });
    }
};


module.exports = {
    getHealth,
    getAuthStatus,
    getAllTracks,
    getTrackById,
    enrollInTrack
};