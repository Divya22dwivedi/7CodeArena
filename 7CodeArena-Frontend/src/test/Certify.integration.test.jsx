import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
} from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { configureStore } from "@reduxjs/toolkit";

vi.mock("@monaco-editor/react", () => ({
  default: ({ value, onChange }) => (
    <textarea
      aria-label="mock-monaco-editor"
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
    />
  ),
}));

vi.mock("../utils/axiosClient", () => ({
  default: {
    get: vi.fn().mockRejectedValue({ response: { status: 404 } }),
    post: vi.fn().mockRejectedValue({ response: { status: 404 } }),
    put: vi.fn().mockRejectedValue({ response: { status: 404 } }),
    patch: vi.fn().mockRejectedValue({ response: { status: 404 } }),
  },
}));

import Certify from "../components/learningGround/Certify";
import CertifyLearningEngine from "../components/learningGround/CertifyLearningEngine";
import CertifyAssessmentEngine from "../components/learningGround/CertifyAssessmentEngine";
import CertifyCertificationEngine from "../components/learningGround/CertifyCertificationEngine";
import CertifyVerificationEngine from "../components/learningGround/CertifyVerificationEngine";
import CertifyDashboard from "../components/learningGround/CertifyDashboard";
import AdminCertify from "../pages/learningGround/AdminCertify";
import { resetCertifyDemoStore } from "../utils/certifyApi";

function renderCertifyRoute(route) {
  const store = configureStore({
    reducer: {
      auth: (
        state = {
          user: { _id: "u1", username: "testlearner", role: "admin" },
          isAuthenticated: true,
          loading: false,
        }
      ) => state,
    },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="/certify" element={<Certify />} />
          <Route
            path="/certify/learn/:trackId"
            element={<CertifyLearningEngine />}
          />
          <Route
            path="/certify/learn/:trackId/:lessonId"
            element={<CertifyLearningEngine />}
          />
          <Route
            path="/certify/assessment/:assessmentId"
            element={<CertifyAssessmentEngine />}
          />
          <Route
            path="/certify/certificates"
            element={<CertifyCertificationEngine />}
          />
          <Route
            path="/certify/verify"
            element={<CertifyVerificationEngine />}
          />
          <Route
            path="/certify/verify/:certificateId"
            element={<CertifyVerificationEngine />}
          />
          <Route path="/certify/dashboard" element={<CertifyDashboard />} />
          <Route path="/admin/certify" element={<AdminCertify />} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
}

describe("Certify Frontend Integration", () => {
  beforeEach(() => {
    localStorage.clear();
    resetCertifyDemoStore();
  });

  it("renders Certify catalog tracks including C++ and filters by search", async () => {
    renderCertifyRoute("/certify");

    expect(
      await screen.findByText("C++ Programming (Complete Course)")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Algorithms & Data Structures Mastery")
    ).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText("Search tracks...");
    fireEvent.change(searchInput, { target: { value: "C++" } });

    expect(
      screen.getByText("C++ Programming (Complete Course)")
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Algorithms & Data Structures Mastery")
    ).not.toBeInTheDocument();
  });

  it("renders C++ 12-module Mixed Sidebar Accordion UI and evaluates topic MCQs inline", async () => {
    renderCertifyRoute("/certify/learn/cpp-programming");

    expect(
      await screen.findByText("C++ Programming (Complete Course)")
    ).toBeInTheDocument();
    expect(screen.getByText("Step 1 of 15")).toBeInTheDocument();
    expect(
      screen.getByText("1. Introduction to C++, Compilation & Setup")
    ).toBeInTheDocument();
    expect(screen.queryByText(/Topic Flow/i)).not.toBeInTheDocument();

    // Module 1 sub-topics are expanded by default under Module 1 in the left sidebar
    expect(
      screen.getByRole("button", { name: /1\.2\s+What is C\+\+\?/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Next: 1\.1 MCQs/i }));
    expect(await screen.findByText("Step 2 of 15")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Binary \(zeros and ones\)/i })
    );
    expect(await screen.findByText("Correct ✓")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Summary & Task/i }));
    expect(await screen.findByText("Key Points")).toBeInTheDocument();
    expect(screen.getByText("Common Mistakes")).toBeInTheDocument();

    // Clicking Module 2 in the left sidebar expands its sub-topics underneath it
    fireEvent.click(
      screen.getByRole("button", { name: /02_First Program: Namaste Duniya/i })
    );
    const mod2TopicBtn = await screen.findByRole("button", {
      name: /2\.1\s+The program/i,
    });
    expect(mod2TopicBtn).toBeInTheDocument();
    fireEvent.click(mod2TopicBtn);
    expect(
      await screen.findByText("2. First Program: Namaste Duniya")
    ).toBeInTheDocument();
  });

  it("renders all other tracks (DSA, React, Node.js) in the same C++ Mixed Sidebar Accordion flow", async () => {
    renderCertifyRoute("/certify/learn/track-dsa-foundations");

    expect(
      await screen.findByText("Algorithms & Data Structures Mastery")
    ).toBeInTheDocument();
    expect(screen.getByText("Table of Content")).toBeInTheDocument();
    expect(
      screen.getByText("1. Binary Search & Boundary Invariants")
    ).toBeInTheDocument();
    expect(screen.queryByText(/Topic Flow/i)).not.toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: /1\.1\s+Why Loop Invariants Prevent Off-by-One Bugs/i,
      })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Next: 1\.1 MCQs/i }));
    fireEvent.click(
      await screen.findByRole("button", {
        name: /avoids signed 32-bit integer overflow/i,
      })
    );
    expect(await screen.findByText("Correct ✓")).toBeInTheDocument();

    cleanup();

    renderCertifyRoute("/certify/learn/track-react-frontend");
    expect(
      await screen.findByText("Frontend Developer (React)")
    ).toBeInTheDocument();
    expect(
      screen.getByText("1. React Fiber & Reconciliation Pipeline")
    ).toBeInTheDocument();
    cleanup();

    renderCertifyRoute("/certify/learn/track-nodejs-backend");
    expect(
      await screen.findByText("Node.js & Distributed APIs")
    ).toBeInTheDocument();
    expect(
      screen.getByText("1. Node.js Event Loop & Non-Blocking I/O")
    ).toBeInTheDocument();
  });

  it("verifies valid and revoked credentials", async () => {
    renderCertifyRoute("/certify/verify/7CA-CERT-9F4A2C8B1E");

    expect(
      await screen.findByText("Valid 7CodeArena Credential")
    ).toBeInTheDocument();
    expect(screen.getByText("7CodeArena Learner")).toBeInTheDocument();

    fireEvent.click(screen.getByText("7CA-CERT-REV0K3D99 (Revoked)"));
    await waitFor(() => {
      expect(screen.getByText("Credential Revoked")).toBeInTheDocument();
    });
  });

  it("supports unified Admin Studio managing all tracks, creating C track, adding/editing modules & topics", async () => {
    renderCertifyRoute("/admin/certify");
    expect(
      await screen.findByText("Certify Admin Console")
    ).toBeInTheDocument();

    fireEvent.change(
      screen.getByPlaceholderText("e.g. C Programming (Complete Course)"),
      { target: { value: "C Programming (Complete Course)" } }
    );
    fireEvent.click(
      screen.getByRole("button", { name: /Create Draft & Add Modules/i })
    );

    expect(
      await screen.findByText("Unified Course Studio")
    ).toBeInTheDocument();

    fireEvent.change(
      screen.getByPlaceholderText("Module title (e.g. Pointers in C)"),
      { target: { value: "Introduction to C" } }
    );
    fireEvent.click(screen.getByRole("button", { name: "Add Module" }));

    expect(await screen.findByText("1. Introduction to C")).toBeInTheDocument();

    // Now add a sub-topic into Module 1 of the new C track
    fireEvent.change(
      screen.getByPlaceholderText("e.g. Variables & Memory Layout"),
      { target: { value: "First printf Program" } }
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Save Topic into Module" })
    );

    expect(
      await screen.findByText(/1\.1\s+First printf Program/i)
    ).toBeInTheDocument();

    // Also switch inside Studio to manage existing DSA track modules in the exact same flow
    fireEvent.change(screen.getByLabelText("Switch Track in Studio"), {
      target: { value: "track-dsa-foundations" },
    });
    expect(
      await screen.findByText("1. Binary Search & Boundary Invariants")
    ).toBeInTheDocument();
    cleanup();
  });

  it("renders Student Dashboard with Profile, Enrolled vs Completed courses, My Certificates, and Milestones", async () => {
    renderCertifyRoute("/certify/dashboard");
    expect(
      await screen.findByText("testlearner's Certify Dashboard")
    ).toBeInTheDocument();

    // Profile, Enrolled vs Completed course stats, and My Certificates inside Dashboard
    expect(
      screen.getByText("Full-Stack & Systems Learner")
    ).toBeInTheDocument();
    expect(screen.getByText("Enrolled Courses")).toBeInTheDocument();
    expect(screen.getByText("Courses Completed")).toBeInTheDocument();
    expect(screen.getByText("7CA-CERT-9F4A2C8B1E")).toBeInTheDocument();
    expect(screen.getByText("Learner Milestones")).toBeInTheDocument();

    // Filter courses by Completed vs All
    fireEvent.click(screen.getByRole("button", { name: /^Completed \(0\)$/i }));
    expect(
      await screen.findByText(/No completed courses yet/i)
    ).toBeInTheDocument();

    // Edit Profile updates student display name
    fireEvent.click(screen.getByRole("button", { name: /Edit Profile/i }));
    const nameInput = screen.getByPlaceholderText("e.g. Divya Dwivedi");
    fireEvent.change(nameInput, { target: { value: "Divya Coder" } });
    fireEvent.click(screen.getByRole("button", { name: /Save Profile/i }));
    expect(
      await screen.findByText("Divya Coder's Certify Dashboard")
    ).toBeInTheDocument();

    // Switching to My Certificates tab inside Dashboard
    fireEvent.click(
      screen.getByRole("button", { name: /^My Certificates$/i })
    );
    expect(
      await screen.findByText(/My Earned & Issued Certificates/i)
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("button", { name: /^Download PDF$/i }).length
    ).toBeGreaterThanOrEqual(1);
    cleanup();

    renderCertifyRoute("/certify/certificates");
    expect(
      await screen.findByRole("heading", { name: "Earned Certificates" })
    ).toBeInTheDocument();
    cleanup();

    renderCertifyRoute("/certify/assessment/assess-dsa-foundations");
    expect(
      await screen.findByText("Algorithms & Data Structures Certification Exam")
    ).toBeInTheDocument();
  });
});
