import { describe, it, expect, beforeEach, vi } from "vitest";
import { HelmetProvider } from "react-helmet-async";
import { Routes, Route } from "react-router";
import { renderWithProviders, screen, fireEvent } from "../../../test/testUtils";
import CertifyPage from "../Certify";
import CppCourseLearnPage from "./CppCourseLearnPage";
import { CPP_MODULES, buildModuleSteps } from "../../../data/cppCourse";

describe("Certify C++ Course Integration", () => {
  beforeEach(() => {
    localStorage.clear();
    window.scrollTo = vi.fn();
  });

  it("includes exact PDF totals: 12 modules, 51 examples, 138 MCQs, 68 concept Qs, 86 coding Qs", () => {
    let examples = 0;
    let mcqs = 0;
    let conceptQs = 0;
    let codingQs = 0;

    CPP_MODULES.forEach((mod) => {
      mod.topics.forEach((topic) => {
        examples += topic.examples?.length || 0;
        mcqs += topic.mcqs?.length || 0;
        conceptQs += topic.conceptQuestions?.length || 0;
        codingQs += topic.codingQuestions?.length || 0;
      });
    });

    expect(CPP_MODULES).toHaveLength(12);
    expect(buildModuleSteps(CPP_MODULES[0])).toHaveLength(15);
    expect(examples).toBe(51);
    expect(mcqs).toBe(138);
    expect(conceptQs).toBe(68);
    expect(codingQs).toBe(86);
  });

  it("renders C++ card on /certify and opens /certify/learn/cpp-programming when clicked", () => {
    renderWithProviders(
      <HelmetProvider>
        <Routes>
          <Route path="/certify" element={<CertifyPage />} />
          <Route
            path="/certify/learn/cpp-programming"
            element={<CppCourseLearnPage />}
          />
        </Routes>
      </HelmetProvider>,
      { route: "/certify" }
    );

    const cardHeading = screen.getByText("C++ Programming (Complete Course)");
    expect(cardHeading).toBeInTheDocument();

    fireEvent.click(screen.getByText("Open Course & Get Certified"));

    expect(screen.getByText("TABLE OF CONTENT")).toBeInTheDocument();
    expect(screen.getByText("MODULE 1 OF 12")).toBeInTheDocument();
    expect(screen.getByText("Step 1 of 15")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /What is a programming language\?/i })
    ).toBeInTheDocument();
  });

  it("supports step navigation, interactive MCQ practice, objectives, and certificate modal", () => {
    renderWithProviders(
      <HelmetProvider>
        <CppCourseLearnPage />
      </HelmetProvider>,
      { route: "/certify/learn/cpp-programming" }
    );

    // Step 1 -> Step 2 (1.1 MCQs)
    fireEvent.click(screen.getByRole("button", { name: /Next: 1\.1 MCQs/i }));
    expect(screen.getByText("Step 2 of 15")).toBeInTheDocument();
    expect(screen.getByText("Computers directly understand:")).toBeInTheDocument();

    // Select correct option (b) Binary (zeros and ones)
    fireEvent.click(screen.getByRole("button", { name: /Binary \(zeros and ones\)/i }));
    expect(screen.getByText(/Correct/i)).toBeInTheDocument();
    expect(
      screen.getByText(/CPU hardware executes binary machine instructions/i)
    ).toBeInTheDocument();

    // Step 2 -> Step 3 (1.2 What is C++?)
    fireEvent.click(screen.getByRole("button", { name: /Next: 1\.2 What is C\+\+/i }));
    expect(screen.getByText("Step 3 of 15")).toBeInTheDocument();

    // Step 3 -> Step 4 (1.2 MCQs & Concept Qs) and reveal Concept Question answer
    fireEvent.click(
      screen.getByRole("button", { name: /Next: 1\.2 MCQs & Concept Qs/i })
    );
    expect(screen.getByText("Step 4 of 15")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Reveal Answer/i }));
    expect(
      screen.getByText(/Game development, real-time systems, system-level development/i)
    ).toBeInTheDocument();

    // Toggle Objectives
    fireEvent.click(screen.getByRole("button", { name: /Objectives/i }));
    expect(screen.getByText(/Learning Objectives • Module 1/i)).toBeInTheDocument();

    // Switch to Module 12 via sidebar
    fireEvent.click(
      screen.getByRole("button", {
        name: /12_Constructors, this, Initialiser List & Destructor/i,
      })
    );
    expect(screen.getByText("MODULE 12 OF 12")).toBeInTheDocument();

    // Open Certificate Modal
    fireEvent.click(screen.getByRole("button", { name: /DOWNLOAD CERTIFICATE/i }));
    expect(screen.getByText("C++ Programming Certificate")).toBeInTheDocument();
    expect(screen.getByText("Certificate of Completion")).toBeInTheDocument();
  });
});
