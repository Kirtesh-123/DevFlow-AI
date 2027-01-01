import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";

const API_URL = "https://devflow-ai-6oe8.onrender.com/api";

function AIProjector() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);

  const [projectType, setProjectType] = useState("existing");
  const [projectId, setProjectId] = useState("");
  const [customProjectName, setCustomProjectName] = useState("");

  const [requirement, setRequirement] = useState("");
  const [responseMode, setResponseMode] = useState("without-code");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [plan, setPlan] = useState(null);
  const [planProject, setPlanProject] = useState(null);

  const [expandedSections, setExpandedSections] = useState({
    requirementAnalysis: true,
    fileImpactMap: true,
    implementationPlan: true,
    riskCheck: false,
    testingPlan: false,
    codeExamples: false,
  });

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Check unauthorized error
  const handleUnauthorized = (error) => {
    if (error.response?.status === 401) {
      logout();
      navigate("/login");
      return true;
    }

    return false;
  };

  // Load projects
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setProjectsLoading(true);

        const response = await axios.get(`${API_URL}/projects`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const projectList = response.data.projects || [];

        setProjects(projectList);

        if (projectList.length > 0) {
          setProjectId(projectList[0]._id);
        }
      } catch (error) {
        const isUnauthorized = handleUnauthorized(error);

        if (!isUnauthorized) {
          setError(
            error.response?.data?.message || "Failed to load your projects.",
          );
        }
      } finally {
        setProjectsLoading(false);
      }
    };

    if (token) {
      fetchProjects();
    } else {
      setProjectsLoading(false);
    }
  }, [token]);

  // Open or close result section
  const toggleSection = (section) => {
    setExpandedSections((previous) => {
      return {
        ...previous,
        [section]: !previous[section],
      };
    });
  };

  // Generate AI plan
  const handleGeneratePlan = async (e) => {
    e.preventDefault();

    setError("");
    setPlan(null);
    setPlanProject(null);

    if (!requirement.trim()) {
      setError("Please enter your project requirement.");
      return;
    }

    if (projectType === "existing" && !projectId) {
      setError("Please select an existing project.");
      return;
    }

    if (projectType === "custom" && !customProjectName.trim()) {
      setError("Please enter a custom project name.");
      return;
    }

    const requestData = {
      requirement: requirement.trim(),
      responseMode,
    };

    if (projectType === "existing") {
      requestData.projectId = projectId;
    }

    if (projectType === "custom") {
      requestData.customProjectName = customProjectName.trim();
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/ai-projector/generate`,
        requestData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setPlan(response.data.plan);
      setPlanProject(response.data.project);

      setExpandedSections({
        requirementAnalysis: true,
        fileImpactMap: true,
        implementationPlan: true,
        riskCheck: false,
        testingPlan: false,
        codeExamples: false,
      });
    } catch (error) {
      const isUnauthorized = handleUnauthorized(error);

      if (!isUnauthorized) {
        setError(
          error.response?.data?.message ||
            "Unable to generate AI plan. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Show list items
  const renderList = (items, emptyMessage) => {
    if (!Array.isArray(items) || items.length === 0) {
      return <p className="text-sm text-[#998D83]">{emptyMessage}</p>;
    }

    return (
      <ul className="space-y-3">
        {items.map((item, index) => {
          let itemText = item;

          if (typeof item !== "string") {
            itemText = item.title || item.description || JSON.stringify(item);
          }

          return (
            <li
              key={index}
              className="flex items-start gap-3 text-sm leading-6 text-[#65564B]"
            >
              <span className="mt-1 text-[#A87956]">✦</span>
              <span>{itemText}</span>
            </li>
          );
        })}
      </ul>
    );
  };

  // Show result section
  const renderSection = (title, sectionKey, children) => {
    const isExpanded = expandedSections[sectionKey];

    return (
      <div className="overflow-hidden rounded-2xl border border-[#EEE5DC] bg-white shadow-sm">
        <button
          type="button"
          onClick={() => toggleSection(sectionKey)}
          className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-[#FBF8F5]"
        >
          <span className="font-bold text-[#49392F]">{title}</span>

          <span className="text-xl text-[#A87956]">
            {isExpanded ? "−" : "+"}
          </span>
        </button>

        {isExpanded && (
          <div className="border-t border-[#F1EAE3] px-5 py-5">{children}</div>
        )}
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#faf9f6]">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <main className="min-w-0 flex-1">
        <Header
          title="AI Projector"
          userName={user?.name}
          onLogout={handleLogout}
          onMenuClick={() => setSidebarOpen(true)}
          guideKey="ai-projector"
        />

        <div className="p-5 md:p-8">
          {/* PAGE INTRO */}
          <div className="mb-8">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#EADCCF] bg-[#F8F1EB] px-3 py-1.5 text-xs font-bold text-[#8B5E3C]">
              <span>✧</span>
              AI POWERED PLANNING
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-[#392B23] md:text-3xl">
              Turn your idea into a plan.
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#998D83]">
              Describe what you want to build. AI Projector will analyze your
              requirement and prepare a structured implementation roadmap.
            </p>
          </div>

          {/* INPUT WORKSPACE */}
          <div className="rounded-3xl border border-[#EEE5DC] bg-white p-5 shadow-[0_8px_30px_rgba(70,50,35,0.04)] md:p-7">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-[#49392F]">
                Project Configuration
              </h2>

              <p className="mt-1 text-sm text-[#A3978D]">
                Select your project and explain your requirement.
              </p>
            </div>

            <form onSubmit={handleGeneratePlan}>
              {/* PROJECT TYPE */}
              <div className="mb-5">
                <label className="mb-3 block text-sm font-semibold text-[#59483B]">
                  Choose Project
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setProjectType("existing")}
                    className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                      projectType === "existing"
                        ? "border-[#A87956] bg-[#F8F1EB] ring-2 ring-[#EADCCF]"
                        : "border-[#EEE5DC] hover:bg-[#FBF8F5]"
                    }`}
                  >
                    <span className="text-xl">▣</span>

                    <p className="mt-2 text-sm font-bold text-[#49392F]">
                      Existing Project
                    </p>

                    <p className="mt-1 text-xs text-[#998D83]">
                      Use a project from your workspace.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setProjectType("custom")}
                    className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                      projectType === "custom"
                        ? "border-[#A87956] bg-[#F8F1EB] ring-2 ring-[#EADCCF]"
                        : "border-[#EEE5DC] hover:bg-[#FBF8F5]"
                    }`}
                  >
                    <span className="text-xl">✧</span>

                    <p className="mt-2 text-sm font-bold text-[#49392F]">
                      Custom Project
                    </p>

                    <p className="mt-1 text-xs text-[#998D83]">
                      Plan something new.
                    </p>
                  </button>
                </div>
              </div>

              {/* EXISTING PROJECT */}
              {projectType === "existing" && (
                <div className="mb-5">
                  <label className="mb-2 block text-sm font-semibold text-[#59483B]">
                    Select Existing Project
                  </label>

                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    disabled={projectsLoading || projects.length === 0}
                    className="w-full cursor-pointer rounded-xl border border-[#E8DED5] bg-[#FFFEFC] px-4 py-3 text-sm text-[#59483B] outline-none transition focus:border-[#A87956] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {projectsLoading && (
                      <option value="">Loading projects...</option>
                    )}

                    {!projectsLoading && projects.length === 0 && (
                      <option value="">No projects available</option>
                    )}

                    {!projectsLoading &&
                      projects.map((project) => (
                        <option key={project._id} value={project._id}>
                          {project.name}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              {/* CUSTOM PROJECT */}
              {projectType === "custom" && (
                <div className="mb-5">
                  <label className="mb-2 block text-sm font-semibold text-[#59483B]">
                    Custom Project Name
                  </label>

                  <input
                    type="text"
                    value={customProjectName}
                    onChange={(e) => setCustomProjectName(e.target.value)}
                    placeholder="e.g. AI Study Planner"
                    className="w-full rounded-xl border border-[#E8DED5] px-4 py-3 text-sm text-[#49392F] outline-none transition focus:border-[#A87956]"
                  />
                </div>
              )}

              {/* REQUIREMENT */}
              <div className="mb-6">
                <label className="mb-2 block text-sm font-semibold text-[#59483B]">
                  Your Requirement
                </label>

                <textarea
                  value={requirement}
                  onChange={(e) => setRequirement(e.target.value)}
                  placeholder="Describe what you want to build or add to your project. Explain the expected functionality, users and important details..."
                  rows={7}
                  className="w-full resize-y rounded-2xl border border-[#E8DED5] bg-[#FFFEFC] px-4 py-4 text-sm leading-6 text-[#49392F] outline-none transition placeholder:text-[#B6AAA0] focus:border-[#A87956]"
                />

                <p className="mt-2 text-right text-xs text-[#A3978D]">
                  {requirement.length} characters
                </p>
              </div>

              {/* RESPONSE MODE */}
              <div className="mb-6">
                <label className="mb-3 block text-sm font-semibold text-[#59483B]">
                  Response Mode
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setResponseMode("without-code")}
                    className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                      responseMode === "without-code"
                        ? "border-[#A87956] bg-[#F8F1EB] ring-2 ring-[#EADCCF]"
                        : "border-[#EEE5DC] hover:bg-[#FBF8F5]"
                    }`}
                  >
                    <span className="text-lg">☷</span>

                    <p className="mt-2 text-sm font-bold text-[#49392F]">
                      Without Code
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#998D83]">
                      Get analysis, planning and testing guidance.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setResponseMode("with-code")}
                    className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                      responseMode === "with-code"
                        ? "border-[#A87956] bg-[#F8F1EB] ring-2 ring-[#EADCCF]"
                        : "border-[#EEE5DC] hover:bg-[#FBF8F5]"
                    }`}
                  >
                    <span className="text-lg">{"</>"}</span>

                    <p className="mt-2 text-sm font-bold text-[#49392F]">
                      With Code
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#998D83]">
                      Include code examples with implementation guidance.
                    </p>
                  </button>
                </div>
              </div>

              {/* ERROR */}
              {error && (
                <div className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  <span>{error}</span>

                  <button
                    type="button"
                    onClick={() => setError("")}
                    className="cursor-pointer font-bold"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* GENERATE BUTTON */}
              <button
                type="submit"
                disabled={loading || projectsLoading}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#8B5E3C] px-6 py-4 text-sm font-bold text-white shadow-[0_6px_18px_rgba(139,94,60,0.20)] transition hover:bg-[#5C3B28] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="animate-spin">◌</span>
                    Analyzing Your Requirement...
                  </>
                ) : (
                  <>
                    <span>✧</span>
                    Generate AI Plan
                  </>
                )}
              </button>

              <p className="mt-3 text-center text-xs text-[#A3978D]">
                AI Projector generates a plan. It does not automatically modify
                your project files.
              </p>
            </form>
          </div>

          {/* GENERATED RESULT */}
          {plan && (
            <div className="mt-8 space-y-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <div className="mb-1 text-xs font-bold uppercase tracking-widest text-[#A87956]">
                    AI GENERATED RESULT
                  </div>

                  <h2 className="text-2xl font-extrabold text-[#392B23]">
                    Your Implementation Roadmap
                  </h2>

                  <p className="mt-1 text-sm text-[#998D83]">
                    Project: {planProject?.name || customProjectName}
                  </p>
                </div>

                <span className="w-fit rounded-full border border-[#EADCCF] bg-[#F8F1EB] px-3 py-2 text-xs font-bold text-[#8B5E3C]">
                  {responseMode === "with-code" ? "WITH CODE" : "WITHOUT CODE"}
                </span>
              </div>

              {/* REQUIREMENT ANALYSIS */}
              {renderSection(
                "01. Requirement Analysis",
                "requirementAnalysis",
                <div className="space-y-4">
                  <p className="text-sm leading-7 text-[#65564B]">
                    {plan.requirementAnalysis?.summary ||
                      "No summary provided."}
                  </p>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-xl bg-[#FBF8F5] p-4">
                      <h4 className="mb-3 text-sm font-bold text-[#49392F]">
                        Key Features
                      </h4>

                      {renderList(
                        plan.requirementAnalysis?.keyFeatures,
                        "No key features provided.",
                      )}
                    </div>

                    <div className="rounded-xl bg-[#FBF8F5] p-4">
                      <h4 className="mb-3 text-sm font-bold text-[#49392F]">
                        Technical Requirements
                      </h4>

                      {renderList(
                        plan.requirementAnalysis?.technicalRequirements,
                        "No technical requirements provided.",
                      )}
                    </div>
                  </div>
                </div>,
              )}

              {/* FILE IMPACT MAP */}
              {renderSection(
                "02. File Impact Map",
                "fileImpactMap",
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="rounded-xl border border-[#EADCCF] bg-[#FBF8F5] p-4">
                    <h4 className="mb-3 text-sm font-bold text-[#8B5E3C]">
                      Existing Files to Modify
                    </h4>

                    {renderList(
                      plan.fileImpactMap?.existingFilesToModify,
                      "No existing files listed.",
                    )}
                  </div>

                  <div className="rounded-xl border border-[#EADCCF] bg-[#FBF8F5] p-4">
                    <h4 className="mb-3 text-sm font-bold text-[#8B5E3C]">
                      New Files to Create
                    </h4>

                    {renderList(
                      plan.fileImpactMap?.newFilesToCreate,
                      "No new files listed.",
                    )}
                  </div>
                </div>,
              )}

              {/* IMPLEMENTATION PLAN */}
              {renderSection(
                "03. Implementation Plan",
                "implementationPlan",
                <div className="space-y-4">
                  {Array.isArray(plan.implementationPlan) &&
                  plan.implementationPlan.length > 0
                    ? plan.implementationPlan.map((step, index) => (
                        <div
                          key={index}
                          className="flex gap-4 rounded-xl border border-[#F0E9E2] p-4"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F3E9DF] text-sm font-bold text-[#8B5E3C]">
                            {index + 1}
                          </div>

                          <div className="min-w-0 flex-1">
                            <h4 className="font-bold text-[#49392F]">
                              {step.title}
                            </h4>

                            <p className="mt-1 text-sm leading-6 text-[#81746A]">
                              {step.description}
                            </p>

                            {step.files?.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-2">
                                {step.files.map((file, fileIndex) => (
                                  <span
                                    key={fileIndex}
                                    className="rounded-lg bg-[#F8F1EB] px-2.5 py-1 text-xs font-medium text-[#8B5E3C]"
                                  >
                                    {file}
                                  </span>
                                ))}
                              </div>
                            )}

                            {step.estimatedTime && (
                              <p className="mt-2 text-xs font-semibold text-[#A87956]">
                                Estimated time: {step.estimatedTime}
                              </p>
                            )}
                          </div>
                        </div>
                      ))
                    : renderList([], "No implementation steps provided.")}
                </div>,
              )}

              {/* RISK CHECK */}
              {renderSection(
                "04. Risk Check",
                "riskCheck",
                <div className="space-y-4">
                  {Array.isArray(plan.riskCheck) && plan.riskCheck.length > 0
                    ? plan.riskCheck.map((risk, index) => (
                        <div
                          key={index}
                          className="rounded-xl border border-[#F0E9E2] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="font-bold text-[#49392F]">
                              {risk.title}
                            </h4>

                            <span className="rounded-full bg-[#F8F1EB] px-3 py-1 text-xs font-bold text-[#8B5E3C]">
                              {risk.severity || "Not specified"}
                            </span>
                          </div>

                          <p className="mt-2 text-sm leading-6 text-[#81746A]">
                            {risk.description}
                          </p>

                          {risk.mitigation && (
                            <p className="mt-3 text-sm text-[#65564B]">
                              <strong>Mitigation:</strong> {risk.mitigation}
                            </p>
                          )}
                        </div>
                      ))
                    : renderList([], "No risks provided.")}
                </div>,
              )}

              {/* TESTING PLAN */}
              {renderSection(
                "05. Testing Plan",
                "testingPlan",
                <div className="space-y-4">
                  {Array.isArray(plan.testingPlan) &&
                  plan.testingPlan.length > 0
                    ? plan.testingPlan.map((test, index) => (
                        <div
                          key={index}
                          className="rounded-xl border border-[#F0E9E2] p-4"
                        >
                          <h4 className="font-bold text-[#49392F]">
                            {test.title}
                          </h4>

                          <p className="mt-2 text-sm leading-6 text-[#81746A]">
                            {test.description}
                          </p>

                          {test.expectedResult && (
                            <p className="mt-3 text-sm text-[#65564B]">
                              <strong>Expected Result:</strong>{" "}
                              {test.expectedResult}
                            </p>
                          )}
                        </div>
                      ))
                    : renderList([], "No testing steps provided.")}
                </div>,
              )}

              {/* CODE EXAMPLES */}
              {responseMode === "with-code" &&
                renderSection(
                  "06. Code Examples",
                  "codeExamples",
                  <div className="space-y-5">
                    {Array.isArray(plan.codeExamples) &&
                    plan.codeExamples.length > 0 ? (
                      plan.codeExamples.map((example, index) => (
                        <div
                          key={index}
                          className="overflow-hidden rounded-xl border border-[#E8DED5]"
                        >
                          <div className="flex items-center justify-between gap-3 bg-[#F8F1EB] px-4 py-3">
                            <div>
                              <p className="text-sm font-bold text-[#49392F]">
                                {example.fileName ||
                                  `Code Example ${index + 1}`}
                              </p>

                              <p className="mt-1 text-xs text-[#998D83]">
                                {example.language || "Code"}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                navigator.clipboard.writeText(
                                  example.code || "",
                                )
                              }
                              className="cursor-pointer rounded-lg border border-[#EADCCF] bg-white px-3 py-2 text-xs font-semibold text-[#8B5E3C] hover:bg-[#F8F1EB]"
                            >
                              Copy Code
                            </button>
                          </div>

                          <pre className="overflow-x-auto bg-[#302820] p-4 text-xs leading-6 text-[#F8F1EB]">
                            <code>{example.code || ""}</code>
                          </pre>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-[#998D83]">
                        No code examples were generated.
                      </p>
                    )}
                  </div>,
                )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default AIProjector;
