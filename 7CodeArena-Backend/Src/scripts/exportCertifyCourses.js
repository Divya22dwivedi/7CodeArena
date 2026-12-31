const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const frontendPath = path.join(
    process.env.USERPROFILE,
    "OneDrive",
    "7CodeArena",
    "Certify-Integration",
    "7CodeArena-Frontend",
    "src",
    "utils"
);

const outputDirectory = path.join(
    __dirname,
    "..",
    "data",
    "certify"
);

function readFile(filename) {
    const filePath = path.join(frontendPath, filename);

    if (!fs.existsSync(filePath)) {
        throw new Error(`File missing: ${filename}`);
    }

    return fs.readFileSync(filePath, "utf8");
}

function prepareSource(filename) {
    return readFile(filename)
        .replace(/^import .*$/gm, "")
        .replace(/^export const /gm, "const ");
}

function exportCourses() {
    try {
        console.log("Starting course export...");

        const source = [
            prepareSource("cppModulesPart1.js"),
            prepareSource("cppModulesPart2.js"),
            prepareSource("standardMixedTracks.js"),
            prepareSource("cppCourseData.js"),
        ].join("\n");

        const apiSource = readFile("certifyApi.js");

        const start = apiSource.indexOf(
            "function buildInitialStore()"
        );

        const end = apiSource.indexOf(
            "function readStore()",
            start
        );

        if (start === -1 || end === -1) {
            throw new Error(
                "Course data function not found"
            );
        }

        const storeSource = apiSource.slice(start, end);

        const script = `
            ${source}
            ${storeSource}

            const store = buildInitialStore();

            ({
                tracks: store.tracks,
                assessments: store.assessments
            });
        `;

        const data = vm.runInNewContext(
            script,
            {},
            { timeout: 5000 }
        );

        let totalModules = 0;

        for (const track of data.tracks) {
            if (!Array.isArray(track.modules)) {
                throw new Error(
                    `Modules missing: ${track.title}`
                );
            }

            for (const [index, mod] of track.modules.entries()) {
                if (
                    !mod.id ||
                    !mod.title ||
                    !mod.topics?.length ||
                    mod.id !== track.lessonOrder[index]
                ) {
                    throw new Error(
                        `Invalid module in ${track.title}`
                    );
                }
            }

            totalModules += track.modules.length;

            console.log(
                `${track.title}: ${track.modules.length} modules`
            );
        }

        if (data.tracks.length !== 5 || totalModules !== 21) {
            throw new Error(
                "Unexpected course or module count"
            );
        }

        fs.mkdirSync(outputDirectory, {
            recursive: true,
        });

        const outputFile = path.join(
            outputDirectory,
            "certifyCourses.json"
        );

        fs.writeFileSync(
            outputFile,
            JSON.stringify(data, null, 2),
            "utf8"
        );

        console.log("-----------------------------");
        console.log("Export successful");
        console.log("Total Courses:", data.tracks.length);
        console.log("Total Modules:", totalModules);
        console.log(
            "Total Assessments:",
            Object.keys(data.assessments || {}).length
        );
        console.log("File saved:", outputFile);

    } catch (error) {
        console.error("Export failed:", error.message);
        process.exitCode = 1;
    }
}

exportCourses();