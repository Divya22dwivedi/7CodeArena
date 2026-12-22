import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Award, CheckCircle2, Download, Lock, X } from "lucide-react";
import { jsPDF } from "jspdf";
import { CPP_COURSE_META } from "../../../data/cppCourse";

export default function CertificateModal({
  isOpen,
  onClose,
  completedModulesCount,
  totalModules,
  overallPercent,
  stats,
}) {
  const user = useSelector((state) => state.auth?.user);
  const defaultName =
    user?.fullName ||
    user?.name ||
    (user?.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : "") ||
    user?.username ||
    "7CodeArena Learner";

  const [learnerName, setLearnerName] = useState(defaultName);

  if (!isOpen) return null;

  const isCompleted = completedModulesCount >= totalModules;

  const handleDownloadPdf = (isPreview = false) => {
    const cleanName = learnerName.trim() || "7CodeArena Learner";
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "pt",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // Background & double border
    doc.setFillColor(248, 250, 252);
    doc.rect(0, 0, pageWidth, pageHeight, "F");

    doc.setDrawColor(15, 76, 129);
    doc.setLineWidth(8);
    doc.rect(24, 24, pageWidth - 48, pageHeight - 48);

    doc.setDrawColor(14, 165, 233);
    doc.setLineWidth(2);
    doc.rect(38, 38, pageWidth - 76, pageHeight - 76);

    // Header badge
    doc.setFillColor(15, 76, 129);
    doc.roundedRect(pageWidth / 2 - 115, 70, 230, 32, 16, 16, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("7CODEARENA CERTIFICATION", pageWidth / 2, 90, { align: "center" });

    // Title
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(34);
    doc.text(
      isPreview ? "Certificate Preview" : "Certificate of Completion",
      pageWidth / 2,
      152,
      { align: "center" }
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(14);
    doc.setTextColor(71, 85, 105);
    doc.text("This is proudly presented to", pageWidth / 2, 195, { align: "center" });

    // Recipient name
    doc.setFont("helvetica", "bold");
    doc.setFontSize(32);
    doc.setTextColor(15, 76, 129);
    doc.text(cleanName, pageWidth / 2, 245, { align: "center" });

    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(1.5);
    doc.line(pageWidth / 2 - 180, 260, pageWidth / 2 + 180, 260);

    // Description
    doc.setFont("helvetica", "normal");
    doc.setFontSize(14);
    doc.setTextColor(51, 65, 85);
    doc.text(
      "for successfully completing the comprehensive curriculum of",
      pageWidth / 2,
      298,
      { align: "center" }
    );

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(15, 23, 42);
    doc.text(CPP_COURSE_META.title, pageWidth / 2, 336, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `12 Modules  •  ${CPP_COURSE_META.totalExamples} Code Examples  •  ${CPP_COURSE_META.totalMcqs} MCQs  •  ${CPP_COURSE_META.totalConceptQs} Concept Questions  •  ${CPP_COURSE_META.totalCodingQs} Coding Problems`,
      pageWidth / 2,
      368,
      { align: "center" }
    );

    // Stats strip
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(110, 398, pageWidth - 220, 52, 10, 10, "F");
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(
      `Modules Completed: ${completedModulesCount}/${totalModules} (${overallPercent}%)   |   MCQs Solved: ${stats.solvedMcqs}/${CPP_COURSE_META.totalMcqs}   |   Coding & Tasks: ${stats.completedCoding}/${CPP_COURSE_META.totalCodingQs}`,
      pageWidth / 2,
      429,
      { align: "center" }
    );

    // Footer signatures
    const today = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text("7CodeArena Learning Ground", 150, 515, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text("Platform Verification", 150, 532, { align: "center" });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(today, pageWidth - 150, 515, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text("Date of Issue", pageWidth - 150, 532, { align: "center" });

    const fileSlug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    doc.save(`7codearena-cpp-certificate-${fileSlug}.pdf`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-[#0a2540] via-[#0e3a5f] to-[#0f5b78] px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white/15">
              <Award className="w-5 h-5 text-sky-200" />
            </div>
            <div>
              <h2 className="font-bold text-lg">C++ Programming Certificate</h2>
              <p className="text-xs text-sky-100/80">
                {completedModulesCount} of {totalModules} modules completed ({overallPercent}%)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
            aria-label="Close certificate modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Certificate visual card preview */}
          <div className="border-2 border-[#0f4c81]/30 rounded-xl p-6 bg-gradient-to-br from-slate-50 via-white to-sky-50 text-center space-y-2 relative overflow-hidden">
            <span className="inline-block text-[11px] font-extrabold tracking-widest uppercase px-3 py-1 rounded-full bg-[#0f4c81] text-white">
              7CodeArena • Verified Skill Track
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 pt-1">
              Certificate of Completion
            </h3>
            <p className="text-xs text-slate-500">Presented to</p>
            <p className="text-2xl font-black text-[#0f4c81]">
              {learnerName.trim() || "7CodeArena Learner"}
            </p>
            <p className="text-xs text-slate-600">
              for mastering <span className="font-bold text-slate-900">{CPP_COURSE_META.title}</span>
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-2 text-[11px] text-slate-600">
              <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200">
                Modules: {completedModulesCount}/12
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200">
                MCQs: {stats.solvedMcqs}/{CPP_COURSE_META.totalMcqs}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200">
                Concept Qs: {stats.reviewedCqs}/{CPP_COURSE_META.totalConceptQs}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200">
                Coding Qs: {stats.completedCoding}/{CPP_COURSE_META.totalCodingQs}
              </span>
            </div>
          </div>

          {/* Learner name input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5">
              Name on Certificate
            </label>
            <input
              type="text"
              value={learnerName}
              onChange={(e) => setLearnerName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
            />
          </div>

          {!isCompleted ? (
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
              <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <p>
                Complete all 4 parts (Concepts, MCQs, Concept Qs, and Coding & Assignment) in all{" "}
                <span className="font-bold">12 modules</span> to unlock your official certificate. You can still download a progress preview PDF anytime.
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              Congratulations! All 12 modules are complete. Your official PDF certificate is unlocked.
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Close
            </button>

            {isCompleted ? (
              <button
                type="button"
                onClick={() => handleDownloadPdf(false)}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#0f4c81] hover:bg-[#0c3d68] text-white text-sm font-bold shadow-sm cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download Certificate PDF
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleDownloadPdf(true)}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-sm font-bold shadow-sm cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download Preview PDF
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
