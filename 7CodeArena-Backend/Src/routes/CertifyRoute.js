const express = require("express");

const certifyRouter = express.Router();

const userMiddleware = require(
    "../middlewares/userMiddleware"
);

const certifyController = require(
    "../controllers/CertifyController"
);

// ======================================
// PUBLIC ROUTES
// ======================================

// 1. Backend health check
certifyRouter.get(
    "/health",
    certifyController.getHealth
);

// 2. Get all published certification tracks
certifyRouter.get(
    "/tracks",
    certifyController.getAllTracks
);

// 3. Get individual track details
certifyRouter.get(
    "/tracks/:trackId",
    certifyController.getTrackById
);

// ======================================
// AUTHENTICATED ROUTES
// ======================================

// 4. Check authentication status
certifyRouter.get(
    "/me/status",
    userMiddleware,
    certifyController.getAuthStatus
);
// 5. Enroll in certification track
certifyRouter.post(
    "/learning/tracks/:trackId/enroll",
    userMiddleware,
    certifyController.enrollInTrack
);
module.exports = certifyRouter;