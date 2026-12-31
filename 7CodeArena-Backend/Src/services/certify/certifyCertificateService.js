// ========================================
// 7CODEARENA CERTIFY
// CERTIFICATE SERVICE
// ========================================

const PDFDocument = require("pdfkit");

const QRCode = require("qrcode");

const CertifyCertificate = require(
  "../../models/certifyCertificateModel"
);

const CertifyAttempt = require(
  "../../models/certifyAttemptModel"
);

const CertifyTrack = require(
  "../../models/certifyTrackModel"
);

const CertifyAssessment = require(
  "../../models/certifyAssessmentModel"
);

const CertifyEnrollment = require(
  "../../models/certifyEnrollmentModel"
);

const {
  validateObjectId,
  validateCertificateId,
  validateCertificateRevocation,
  validatePagination,
} = require("../../utils/certifyValidator");

// ========================================
// CONSTANTS
// ========================================

const CERTIFICATE_STATUS = Object.freeze({
  ISSUED: "issued",
  REVOKED: "revoked",
});

const CERTIFICATE_ISSUER = "7CodeArena";

// ========================================
// ERROR HANDLER
// ========================================

function createCertificateError(
  message,
  statusCode = 400,
  code = "CERTIFY_CERTIFICATE_ERROR"
) {
  const error = new Error(message);

  error.name = "CertifyCertificateError";
  error.status = statusCode;
  error.statusCode = statusCode;
  error.code = code;

  return error;
}

// ========================================
// NORMALIZE OBJECT ID
// ========================================

function normalizeId(value, field) {
  return validateObjectId(
    String(value ?? ""),
    field
  );
}

// ========================================
// FORMAT CERTIFICATE DATE
// ========================================

function formatCertificateDate(date) {
  const value = new Date(date);

  if (!Number.isFinite(value.getTime())) {
    throw createCertificateError(
      "Invalid certificate date."
    );
  }

  return new Intl.DateTimeFormat(
    "en-GB",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }
  ).format(value);
}

// ========================================
// VALIDATE DISPLAY NAME
// ========================================

function validateDisplayName(name) {
  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.trim().length > 150 ||
    /[\u0000-\u001F\u007F]/.test(name)
  ) {
    throw createCertificateError(
      "Invalid certificate holder name."
    );
  }

  return name.trim();
}

// ========================================
// BUILD VERIFICATION URL
// ========================================

function buildVerificationUrl(
  certificateId,
  baseUrl = process.env.CERTIFY_PUBLIC_BASE_URL
) {
  const validId =
    validateCertificateId(certificateId);

  if (!baseUrl) {
    throw createCertificateError(
      "Certificate verification URL is not configured.",
      503,
      "CERTIFY_VERIFICATION_URL_MISSING"
    );
  }

  let parsedUrl;

  try {
    parsedUrl = new URL(baseUrl);
  } catch {
    throw createCertificateError(
      "Invalid verification base URL.",
      500
    );
  }

  const isLocalhost = [
    "localhost",
    "127.0.0.1",
    "[::1]",
  ].includes(parsedUrl.hostname);

  const allowedProtocol =
    parsedUrl.protocol === "https:" ||
    (
      isLocalhost &&
      parsedUrl.protocol === "http:"
    );

  if (
    !allowedProtocol ||
    parsedUrl.username ||
    parsedUrl.password
  ) {
    throw createCertificateError(
      "Invalid certificate verification URL.",
      500
    );
  }

  return new URL(
    `/certify/verify/${encodeURIComponent(validId)}`,
    parsedUrl.origin
  ).toString();
}

// ========================================
// FORMAT PRIVATE CERTIFICATE RESPONSE
// ========================================

function formatCertificate(certificate) {
  if (!certificate) {
    throw createCertificateError(
      "Certificate not found.",
      404
    );
  }

  return {
    certificateId:
      certificate.certificateId,

    trackId:
      String(certificate.trackId),

    assessmentId:
      String(certificate.assessmentId),

    attemptId:
      String(certificate.attemptId),

    displayName:
      certificate.displayNameSnapshot,

    title:
      certificate.titleSnapshot,

    trackVersion:
      certificate.trackVersion,

    assessmentVersion:
      certificate.assessmentVersion,

    issuer:
      certificate.issuer,

    status:
      certificate.status,

    valid:
      certificate.status === "issued",

    issuedAt:
      certificate.issuedAt,

    revokedAt:
      certificate.revokedAt || null,

    verificationPath:
      `/certify/verify/${certificate.certificateId}`,

    downloadAvailable:
      certificate.status === "issued",
  };
}

// ========================================
// VERIFY CERTIFICATE ELIGIBILITY
// ========================================

async function verifyCertificateEligibility({
  userId,
  attemptId,
}) {
  const validUserId = normalizeId(
    userId,
    "userId"
  );

  const validAttemptId = normalizeId(
    attemptId,
    "attemptId"
  );

  const attempt =
    await CertifyAttempt.findOne({
      _id: validAttemptId,

      userId: validUserId,

      status: "passed",
    }).lean();

  if (!attempt) {
    throw createCertificateError(
      "A passed assessment is required.",
      403,
      "CERTIFY_CERTIFICATE_NOT_ELIGIBLE"
    );
  }

  if (
    !attempt.gradedAt ||
    !attempt.score ||
    !Number.isFinite(
      attempt.score.totalMarks
    ) ||
    attempt.score.totalMarks <= 0 ||
    !Number.isFinite(
      attempt.score.obtainedMarks
    ) ||
    attempt.score.obtainedMarks < 0 ||
    attempt.score.obtainedMarks >
      attempt.score.totalMarks
  ) {
    throw createCertificateError(
      "Assessment grading is incomplete.",
      409
    );
  }

  const [
    track,
    assessment,
    enrollment,
  ] = await Promise.all([
    CertifyTrack.findById(
      attempt.trackId
    ).lean(),

    CertifyAssessment.findOne({
      _id: attempt.assessmentId,

      trackId: attempt.trackId,

      version: attempt.assessmentVersion,
    }).lean(),

    CertifyEnrollment.findOne({
      _id: attempt.enrollmentId,

      userId: validUserId,

      trackId: attempt.trackId,

      status: "completed",
    }).lean(),
  ]);

  if (
    !track ||
    !assessment ||
    !enrollment
  ) {
    throw createCertificateError(
      "Certificate eligibility records are incomplete.",
      409
    );
  }

  if (
    !["published", "retired"]
      .includes(track.status) ||
    !["published", "retired"]
      .includes(assessment.status)
  ) {
    throw createCertificateError(
      "Invalid certification version.",
      409
    );
  }

  return {
    userId: validUserId,
    attempt,
    track,
    assessment,
    enrollment,
  };
}

// ========================================
// RESOLVE VERIFIED STUDENT NAME
// ========================================

async function resolveStudentDisplayName({
  userId,
  resolveDisplayName,
}) {
  if (
    typeof resolveDisplayName !== "function"
  ) {
    throw createCertificateError(
      "Student profile integration is unavailable.",
      503,
      "CERTIFY_PROFILE_UNAVAILABLE"
    );
  }

  // This callback must read the name
  // from the existing trusted user profile.

  const displayName =
    await resolveDisplayName({
      userId,
    });

  return validateDisplayName(
    displayName
  );
}

// ========================================
// ISSUE CERTIFICATE
// ========================================

async function issueCertificate({
  userId,
  attemptId,
  resolveDisplayName,
}) {
  const context =
    await verifyCertificateEligibility({
      userId,
      attemptId,
    });

  const {
    attempt,
    track,
    assessment,
  } = context;

  // Prevent duplicate certificates
  // for the same student and track version.

  const existing =
    await CertifyCertificate.findOne({
      userId: context.userId,

      trackId: track._id,
    });

  if (existing) {
    return {
      created: false,

      certificate:
        formatCertificate(existing),
    };
  }

  const displayName =
    await resolveStudentDisplayName({
      userId: context.userId,

      resolveDisplayName,
    });

  let certificate;

  try {
    // certificateId is generated
    // by the existing certificate model.

    certificate =
      await CertifyCertificate.create({
        userId: context.userId,

        trackId: track._id,

        assessmentId: assessment._id,

        attemptId: attempt._id,

        displayNameSnapshot:
          displayName,

        titleSnapshot:
          track.title,

        trackVersion:
          track.version,

        assessmentVersion:
          assessment.version,

        issuer:
          CERTIFICATE_ISSUER,

        status:
          CERTIFICATE_STATUS.ISSUED,

        issuedAt:
          new Date(),
      });
  } catch (error) {
    // Handle concurrent certificate requests.

    if (error.code === 11000) {
      const duplicate =
        await CertifyCertificate.findOne({
          userId: context.userId,

          trackId: track._id,
        });

      if (duplicate) {
        return {
          created: false,

          certificate:
            formatCertificate(duplicate),
        };
      }
    }

    throw error;
  }

  return {
    created: true,

    certificate:
      formatCertificate(certificate),
  };
}

// ========================================
// GET STUDENT CERTIFICATES
// ========================================

async function getMyCertificates({
  userId,
  query = {},
}) {
  const validUserId = normalizeId(
    userId,
    "userId"
  );

  const {
    page,
    limit,
    skip,
  } = validatePagination(query);

  const filter = {
    userId: validUserId,
  };

  const [
    certificates,
    total,
  ] = await Promise.all([
    CertifyCertificate.find(filter)
      .sort({
        issuedAt: -1,
        _id: -1,
      })
      .skip(skip)
      .limit(limit)
      .lean(),

    CertifyCertificate.countDocuments(
      filter
    ),
  ]);

  return {
    certificates:
      certificates.map(
        formatCertificate
      ),

    pagination: {
      page,

      limit,

      total,

      totalPages:
        Math.ceil(total / limit),
    },
  };
}

// ========================================
// GET OWN CERTIFICATE
// ========================================

async function getOwnedCertificate({
  userId,
  certificateId,
}) {
  const validUserId = normalizeId(
    userId,
    "userId"
  );

  const validCertificateId =
    validateCertificateId(
      certificateId
    );

  const certificate =
    await CertifyCertificate.findOne({
      certificateId:
        validCertificateId,

      userId:
        validUserId,
    });

  if (!certificate) {
    throw createCertificateError(
      "Certificate not found.",
      404,
      "CERTIFY_CERTIFICATE_NOT_FOUND"
    );
  }

  return certificate;
}

// ========================================
// GET CERTIFICATE DETAILS
// ========================================

async function getMyCertificate({
  userId,
  certificateId,
}) {
  const certificate =
    await getOwnedCertificate({
      userId,
      certificateId,
    });

  return formatCertificate(
    certificate
  );
}

// ========================================
// PUBLIC CERTIFICATE VERIFICATION
// ========================================

async function verifyCertificate({
  certificateId,
}) {
  const validCertificateId =
    validateCertificateId(
      certificateId
    );

  const certificate =
    await CertifyCertificate.findOne({
      certificateId:
        validCertificateId,
    })
      .select(
        "certificateId titleSnapshot " +
        "issuer issuedAt status revokedAt"
      )
      .lean();

  if (!certificate) {
    throw createCertificateError(
      "Certificate not found.",
      404,
      "CERTIFY_CERTIFICATE_NOT_FOUND"
    );
  }

  const valid =
    certificate.status === "issued";

  // Public response intentionally excludes
  // email, user ID and private profile data.

  return {
    certificateId:
      certificate.certificateId,

    title:
      certificate.titleSnapshot,

    issuer:
      certificate.issuer,

    issuedAt:
      certificate.issuedAt,

    status:
      valid ? "valid" : "revoked",

    valid,

    revokedAt:
      certificate.revokedAt || null,
  };
}

// ========================================
// GENERATE VERIFICATION QR CODE
// ========================================

async function generateCertificateQR({
  certificateId,
  baseUrl,
}) {
  const verificationUrl =
    buildVerificationUrl(
      certificateId,
      baseUrl
    );

  const qrBuffer =
    await QRCode.toBuffer(
      verificationUrl,
      {
        type: "png",

        width: 300,

        margin: 2,

        errorCorrectionLevel: "M",

        color: {
          dark: "#10243A",
          light: "#FFFFFF",
        },
      }
    );

  return {
    verificationUrl,
    qrBuffer,
  };
}

// ========================================
// FIT CERTIFICATE TEXT
// ========================================

function fitText(
  doc,
  text,
  maxWidth,
  initialSize,
  minimumSize
) {
  let size = initialSize;

  doc.fontSize(size);

  while (
    doc.widthOfString(text) > maxWidth &&
    size > minimumSize
  ) {
    size -= 1;

    doc.fontSize(size);
  }

  return size;
}

// ========================================
// GENERATE CERTIFICATE PDF
// ========================================

async function generateCertificatePDF({
  userId,
  certificateId,
  baseUrl,
  fontPath,
}) {
  const certificate =
    await getOwnedCertificate({
      userId,
      certificateId,
    });

  if (certificate.status !== "issued") {
    throw createCertificateError(
      "Revoked certificates cannot be downloaded.",
      403,
      "CERTIFY_CERTIFICATE_REVOKED"
    );
  }

  const {
    verificationUrl,
    qrBuffer,
  } = await generateCertificateQR({
    certificateId:
      certificate.certificateId,

    baseUrl,
  });

  return new Promise(
    (resolve, reject) => {
      const doc = new PDFDocument({
        size: "A4",

        layout: "landscape",

        margin: 0,

        autoFirstPage: true,

        info: {
          Title:
            "7CodeArena Certificate",

          Author:
            CERTIFICATE_ISSUER,

          Subject:
            certificate.titleSnapshot,

          Creator:
            "7CodeArena Certify",
        },
      });

      const chunks = [];

      doc.on("data", (chunk) => {
        chunks.push(chunk);
      });

      doc.on("error", reject);

      doc.on("end", () => {
        resolve({
          certificateId:
            certificate.certificateId,

          filename:
            `${certificate.certificateId}.pdf`,

          contentType:
            "application/pdf",

          buffer:
            Buffer.concat(chunks),

          verificationUrl,
        });
      });

      try {
        const width =
          doc.page.width;

        const height =
          doc.page.height;

        const colors = {
          navy: "#10243A",

          gold: "#C9A34E",

          muted: "#64748B",

          white: "#FFFFFF",

          background: "#FCFBF7",
        };

        // ================================
        // BACKGROUND
        // ================================

        doc
          .rect(0, 0, width, height)
          .fill(colors.background);

        // Outer border

        doc
          .lineWidth(3)
          .strokeColor(colors.navy)
          .rect(
            20,
            20,
            width - 40,
            height - 40
          )
          .stroke();

        // Inner border

        doc
          .lineWidth(1)
          .strokeColor(colors.gold)
          .rect(
            28,
            28,
            width - 56,
            height - 56
          )
          .stroke();

        // ================================
        // BRAND HEADER
        // ================================

        doc
          .font("Helvetica-Bold")
          .fontSize(25)
          .fillColor(colors.navy)
          .text(
            "7CodeArena",
            60,
            53,
            {
              width: width - 120,
              align: "center",
            }
          );

        doc
          .font("Helvetica")
          .fontSize(11)
          .fillColor(colors.muted)
          .text(
            "CERTIFY",
            60,
            86,
            {
              width: width - 120,
              align: "center",
              characterSpacing: 4,
            }
          );

        // Decorative line

        doc
          .strokeColor(colors.gold)
          .lineWidth(1.5)
          .moveTo(width / 2 - 75, 110)
          .lineTo(width / 2 + 75, 110)
          .stroke();

        // ================================
        // CERTIFICATE TITLE
        // ================================

        doc
          .font("Helvetica-Bold")
          .fontSize(32)
          .fillColor(colors.navy)
          .text(
            "CERTIFICATE OF COMPLETION",
            50,
            130,
            {
              width: width - 100,
              align: "center",
            }
          );

        doc
          .font("Helvetica")
          .fontSize(14)
          .fillColor(colors.muted)
          .text(
            "This certificate is awarded to",
            60,
            185,
            {
              width: width - 120,
              align: "center",
            }
          );

        // ================================
        // STUDENT NAME
        // ================================

        const contentWidth =
          width - 160;

        // Optional trusted Unicode font.

        if (fontPath) {
          doc.registerFont(
            "CertificateFont",
            fontPath
          );

          doc.font("CertificateFont");
        } else {
          doc.font("Helvetica-Bold");
        }

        fitText(
          doc,
          certificate.displayNameSnapshot,
          contentWidth,
          36,
          16
        );

        doc
          .fillColor(colors.navy)
          .text(
            certificate.displayNameSnapshot,
            80,
            215,
            {
              width: contentWidth,
              height: 65,
              align: "center",
              ellipsis: true,
            }
          );

        // ================================
        // CERTIFICATION DESCRIPTION
        // ================================

        doc
          .font("Helvetica")
          .fontSize(14)
          .fillColor(colors.muted)
          .text(
            "For successfully completing the learning track " +
            "and passing the certification assessment in",
            90,
            285,
            {
              width: width - 180,
              align: "center",
              lineGap: 5,
            }
          );

        // ================================
        // TRACK TITLE
        // ================================

        doc.font(
          fontPath
            ? "CertificateFont"
            : "Helvetica-Bold"
        );

        fitText(
          doc,
          certificate.titleSnapshot,
          contentWidth,
          28,
          14
        );

        doc
          .fillColor(colors.navy)
          .text(
            certificate.titleSnapshot,
            80,
            337,
            {
              width: contentWidth,
              height: 65,
              align: "center",
              ellipsis: true,
            }
          );

        // ================================
        // FOOTER SEPARATOR
        // ================================

        doc
          .lineWidth(1)
          .strokeColor(colors.gold)
          .moveTo(65, 414)
          .lineTo(width - 65, 414)
          .stroke();

        // ================================
        // ISSUE DATE
        // ================================

        doc
          .font("Helvetica-Bold")
          .fontSize(11)
          .fillColor(colors.navy)
          .text(
            "DATE OF ISSUE",
            65,
            435
          );

        doc
          .font("Helvetica")
          .fontSize(13)
          .text(
            formatCertificateDate(
              certificate.issuedAt
            ),
            65,
            453
          );

        // ================================
        // ISSUER
        // ================================

        doc
          .font("Helvetica-Bold")
          .fontSize(11)
          .text(
            "ISSUED BY",
            65,
            485
          );

        doc
          .font("Helvetica")
          .fontSize(13)
          .text(
            CERTIFICATE_ISSUER,
            65,
            503
          );

        // ================================
        // CERTIFICATE ID
        // ================================

        doc
          .font("Helvetica-Bold")
          .fontSize(10)
          .fillColor(colors.navy)
          .text(
            "CERTIFICATE ID",
            270,
            435,
            {
              width: 280,
              align: "center",
            }
          );

        doc
          .font("Helvetica")
          .fontSize(10)
          .text(
            certificate.certificateId,
            270,
            453,
            {
              width: 280,
              align: "center",
            }
          );

        doc
          .fontSize(10)
          .fillColor(colors.muted)
          .text(
            "Verify this credential online",
            270,
            485,
            {
              width: 280,
              align: "center",
              link: verificationUrl,
              underline: true,
            }
          );

        // ================================
        // VERIFICATION QR CODE
        // ================================

        doc.image(
          qrBuffer,
          width - 155,
          426,
          {
            width: 90,
            height: 90,
          }
        );

        doc
          .font("Helvetica")
          .fontSize(9)
          .fillColor(colors.muted)
          .text(
            "Scan to verify",
            width - 175,
            520,
            {
              width: 130,
              align: "center",
            }
          );

        // ================================
        // FINAL FOOTER
        // ================================

        doc
          .font("Helvetica")
          .fontSize(8)
          .fillColor(colors.muted)
          .text(
            "Certificate validity is determined by the online verification record.",
            55,
            height - 47,
            {
              width: width - 110,
              align: "center",
              lineBreak: false,
            }
          );

        doc.end();
      } catch (error) {
        doc.destroy();

        reject(error);
      }
    }
  );
}

// ========================================
// ADMIN CERTIFICATE LIST
// AUTHORIZED ADMIN SERVICE ONLY
// ========================================

async function getAdminCertificates({
  query = {},
}) {
  const {
    page,
    limit,
    skip,
  } = validatePagination({
    page: query.page,
    limit: query.limit,
  });

  const filter = {};

  if (query.status !== undefined) {
    if (
      !Object.values(CERTIFICATE_STATUS)
        .includes(query.status)
    ) {
      throw createCertificateError(
        "Invalid certificate status."
      );
    }

    filter.status = query.status;
  }

  if (query.trackId !== undefined) {
    filter.trackId = normalizeId(
      query.trackId,
      "trackId"
    );
  }

  if (query.userId !== undefined) {
    filter.userId = normalizeId(
      query.userId,
      "userId"
    );
  }

  const [
    certificates,
    total,
  ] = await Promise.all([
    CertifyCertificate.find(filter)
      .sort({
        issuedAt: -1,
        _id: -1,
      })
      .skip(skip)
      .limit(limit)
      .lean(),

    CertifyCertificate.countDocuments(
      filter
    ),
  ]);

  return {
    certificates:
      certificates.map(
        (certificate) => ({
          ...formatCertificate(
            certificate
          ),

          userId:
            String(certificate.userId),
        })
      ),

    pagination: {
      page,

      limit,

      total,

      totalPages:
        Math.ceil(total / limit),
    },
  };
}

// ========================================
// REVOKE CERTIFICATE
// AUTHORIZED ADMIN SERVICE ONLY
// ========================================

async function revokeCertificate({
  adminId,
  certificateId,
  body,
}) {
  const validAdminId = normalizeId(
    adminId,
    "adminId"
  );

  const validCertificateId =
    validateCertificateId(
      certificateId
    );

  const data =
    validateCertificateRevocation(
      body
    );

  const certificate =
    await CertifyCertificate.findOneAndUpdate(
      {
        certificateId:
          validCertificateId,

        status:
          CERTIFICATE_STATUS.ISSUED,
      },
      {
        $set: {
          status:
            CERTIFICATE_STATUS.REVOKED,

          revokedAt:
            new Date(),

          revokedBy:
            validAdminId,

          revocationReason:
            data.revocationReason,
        },
      },
      {
        new: true,

        runValidators: true,
      }
    );

  if (!certificate) {
    const existing =
      await CertifyCertificate.findOne({
        certificateId:
          validCertificateId,
      });

    if (!existing) {
      throw createCertificateError(
        "Certificate not found.",
        404
      );
    }

    if (
      existing.status ===
      CERTIFICATE_STATUS.REVOKED
    ) {
      return {
        revoked: true,

        alreadyRevoked: true,

        certificate:
          formatCertificate(existing),
      };
    }

    throw createCertificateError(
      "Certificate could not be revoked.",
      409
    );
  }

  return {
    revoked: true,

    alreadyRevoked: false,

    certificate:
      formatCertificate(certificate),
  };
}

// ========================================
// GET STUDENT CERTIFICATE SUMMARY
// ========================================

async function getCertificateSummary({
  userId,
}) {
  const validUserId = normalizeId(
    userId,
    "userId"
  );

  const [
    totalCertificates,
    validCertificates,
    revokedCertificates,
  ] = await Promise.all([
    CertifyCertificate.countDocuments({
      userId: validUserId,
    }),

    CertifyCertificate.countDocuments({
      userId: validUserId,
      status: "issued",
    }),

    CertifyCertificate.countDocuments({
      userId: validUserId,
      status: "revoked",
    }),
  ]);

  return {
    totalCertificates,

    validCertificates,

    revokedCertificates,
  };
}

// ========================================
// EXPORTS
// ========================================

module.exports = {
  CERTIFICATE_STATUS,

  CERTIFICATE_ISSUER,

  createCertificateError,

  formatCertificateDate,

  validateDisplayName,

  buildVerificationUrl,

  formatCertificate,

  verifyCertificateEligibility,

  issueCertificate,

  getMyCertificates,

  getOwnedCertificate,

  getMyCertificate,

  verifyCertificate,

  generateCertificateQR,

  generateCertificatePDF,

  getAdminCertificates,

  revokeCertificate,

  getCertificateSummary,
};