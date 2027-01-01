import { useEffect, useState } from "react";
import axios from "axios";

import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";
import { useAuth } from "../context/AuthContext";

const API_URL = "https://devflow-ai-6oe8.onrender.com/api";

const domains = [
  "Web Development",
  "Frontend Development",
  "Backend Development",
  "Full Stack Development",
  "App Development",
  "DSA & Algorithms",
  "Data Structures",
  "Competitive Programming",
  "Data Science",
  "Data Analytics",
  "AI / Machine Learning",
  "Deep Learning",
  "Database Engineering",
  "DevOps & Cloud",
  "Cybersecurity",
  "System Design",
  "Automation",
  "Custom / Other",
];

const technologies = [
  "HTML",
  "CSS",
  "JavaScript",
  "TypeScript",
  "React",
  "Angular",
  "Vue",
  "Node.js",
  "Express.js",
  "Next.js",
  "Java",
  "Python",
  "C",
  "C++",
  "C#",
  "PHP",
  "Go",
  "Rust",
  "Kotlin",
  "Swift",
  "Ruby",
  "SQL",
  "R",
  "Django",
  "Flask",
  "Spring Boot",
  "Flutter",
  "React Native",
  "MongoDB",
  "MySQL",
  "PostgreSQL",
  "Redis",
  "TensorFlow",
  "PyTorch",
  "Pandas",
  "NumPy",
  "Docker",
  "Kubernetes",
  "AWS",
];

function AISection({ title, children }) {
  return (
    <section className="bg-white border border-[#eee7df] rounded-2xl p-5 md:p-7 shadow-sm">
      <h2 className="text-lg md:text-xl font-bold text-[#2c211b] mb-5">
        {title}
      </h2>
      {children}
    </section>
  );
}

function CodeExample({ code, language, fileName }) {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Unable to copy code.");
    }
  };

  return (
    <div className="rounded-xl overflow-hidden border border-[#302b28] bg-[#1e1d1b] mt-4">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#292724]">
        <div>
          {fileName && (
            <p className="text-sm font-semibold text-white">{fileName}</p>
          )}
          <p className="text-xs text-gray-400 mt-1">{language || "Code"}</p>
        </div>

        <button
          type="button"
          onClick={copyCode}
          className="px-3 py-2 rounded-lg bg-[#8b5e3c] hover:bg-[#70472d] text-white text-xs font-semibold cursor-pointer"
        >
          {copied ? "Copied!" : "Copy Code"}
        </button>
      </div>

      <pre className="p-4 overflow-x-auto text-sm leading-7 text-[#e8d9c9]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function DynamicSection({ section, index }) {
  if (!section || typeof section !== "object") {
    return null;
  }

  const title = section.title || `Section ${index + 1}`;
  const content = section.content || "";
  const points = Array.isArray(section.points) ? section.points : [];
  const code = section.code || "";

  if (!content.trim() && points.length === 0 && !code.trim()) {
    return null;
  }

  return (
    <AISection title={title}>
      {content.trim() && (
        <p className="text-sm md:text-base text-gray-700 leading-7 whitespace-pre-wrap">
          {content}
        </p>
      )}

      {points.length > 0 && (
        <div className={`space-y-3 ${content.trim() ? "mt-5" : ""}`}>
          {points.map((point, pointIndex) => {
            let pointText = point;

            if (typeof point !== "string") {
              pointText =
                point?.description ||
                point?.title ||
                point?.name ||
                JSON.stringify(point);
            }

            return (
              <div
                key={pointIndex}
                className="flex gap-3 items-start p-3 rounded-xl bg-[#faf8f5] border border-[#f0ebe5]"
              >
                <span className="w-6 h-6 shrink-0 rounded-lg bg-[#eee5dc] text-[#795238] flex items-center justify-center text-xs font-bold">
                  {pointIndex + 1}
                </span>

                <p className="text-sm text-gray-700 leading-6">{pointText}</p>
              </div>
            );
          })}
        </div>
      )}

      {code.trim() && (
        <CodeExample
          code={code}
          language={section.language}
          fileName={section.fileName}
        />
      )}
    </AISection>
  );
}

function AIResult({ result }) {
  if (!result) {
    return null;
  }

  const sections = Array.isArray(result.sections) ? result.sections : [];

  return (
    <div className="space-y-5 mt-9">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#8b5e3c] uppercase">
            AI Generated Response
          </p>

          <h2 className="text-2xl md:text-3xl font-bold text-[#2c211b] mt-2">
            {result.title || "Your AI Workspace Result"}
          </h2>
        </div>

        <span className="px-3 py-2 rounded-full bg-[#f0e8df] text-[#795238] text-xs font-semibold">
          Completed
        </span>
      </div>

      {result.summary && (
        <div className="p-5 md:p-6 rounded-2xl bg-[#f1e9e1] border border-[#e8d9cb]">
          <p className="text-xs font-bold tracking-wider uppercase text-[#8b5e3c] mb-2">
            Overview
          </p>

          <p className="text-sm md:text-base text-[#49372a] leading-7 whitespace-pre-wrap">
            {result.summary}
          </p>
        </div>
      )}

      <div className="space-y-5">
        {sections.map((section, index) => (
          <DynamicSection key={index} section={section} index={index} />
        ))}
      </div>

      {sections.length === 0 && !result.summary && (
        <div className="p-6 rounded-2xl bg-white border border-[#eee7df] text-center">
          <p className="text-sm text-gray-500">
            No detailed information was generated. Please try again with a more
            specific requirement.
          </p>
        </div>
      )}
    </div>
  );
}

export default function AIAssistant() {
  const { user, logout } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);

  const [domain, setDomain] = useState("Web Development");
  const [selectedTechnologies, setSelectedTechnologies] = useState([
    "JavaScript",
  ]);
  const [customTechnology, setCustomTechnology] = useState("");

  const [workspaceType, setWorkspaceType] = useState("standalone");
  const [projectId, setProjectId] = useState("");
  const [customProjectName, setCustomProjectName] = useState("");

  const [requirement, setRequirement] = useState("");
  const [fileStructure, setFileStructure] = useState("");
  const [responseMode, setResponseMode] = useState("without-code");

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const token = localStorage.getItem("token");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // Load projects
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await axios.get(`${API_URL}/projects`, authConfig);

        const data = response.data.projects || response.data;

        if (Array.isArray(data)) {
          setProjects(data);
        }
      } catch (error) {
        console.error("Project loading error:", error);
      } finally {
        setLoadingProjects(false);
      }
    };

    fetchProjects();
  }, []);

  // Select or remove technology
  const toggleTechnology = (technology) => {
    if (selectedTechnologies.includes(technology)) {
      setSelectedTechnologies(
        selectedTechnologies.filter((item) => item !== technology),
      );
    } else {
      setSelectedTechnologies([...selectedTechnologies, technology]);
    }
  };

  // Add custom technology
  const addCustomTechnology = () => {
    const value = customTechnology.trim();

    if (!value) {
      return;
    }

    const alreadyExists = selectedTechnologies.some(
      (item) => item.toLowerCase() === value.toLowerCase(),
    );

    if (alreadyExists) {
      setCustomTechnology("");
      return;
    }

    setSelectedTechnologies([...selectedTechnologies, value]);
    setCustomTechnology("");
  };

  // Remove technology
  const removeTechnology = (technology) => {
    setSelectedTechnologies(
      selectedTechnologies.filter((item) => item !== technology),
    );
  };

  // Generate AI response
  const handleGenerate = async (e) => {
    e.preventDefault();

    setError("");
    setResult(null);

    if (!requirement.trim()) {
      setError("Please describe what you want to build or solve.");
      return;
    }

    if (selectedTechnologies.length === 0) {
      setError("Please select at least one technology.");
      return;
    }

    if (workspaceType === "existing" && !projectId) {
      setError("Please select an existing project.");
      return;
    }

    if (workspaceType === "custom" && !customProjectName.trim()) {
      setError("Please enter your custom project name.");
      return;
    }

    const payload = {
      domain,
      technology: selectedTechnologies.join(", "),
      workspaceType,
      requirement: requirement.trim(),
      fileStructure: fileStructure.trim(),
      responseMode,
    };

    if (workspaceType === "existing") {
      payload.projectId = projectId;
    }

    if (workspaceType === "custom") {
      payload.customProjectName = customProjectName.trim();
    }

    try {
      setGenerating(true);

      const response = await axios.post(
        `${API_URL}/ai-projector/generate`,
        payload,
        authConfig,
      );

      setResult(response.data.plan);
    } catch (error) {
      console.error("AI generation error:", error);

      const message =
        error.response?.data?.message ||
        "AI generation failed. Please try again.";

      setError(message);
    } finally {
      setGenerating(false);
    }
  };

  // Reset workspace
  const handleReset = () => {
    setResult(null);
    setError("");
    setRequirement("");
    setFileStructure("");
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] flex">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={logout}
      />

      <div className="flex-1 min-w-0">
        <Header
          title="AI Development Workspace"
          userName={user?.name}
          onLogout={logout}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="p-4 md:p-7 lg:p-9 max-w-[1500px] mx-auto">
          {/* HERO */}
          <div className="relative overflow-hidden rounded-3xl bg-[#2b211b] text-white p-6 md:p-9 mb-8">
            <div className="absolute -right-10 -top-16 w-64 h-64 rounded-full bg-[#8b5e3c] opacity-20 blur-3xl" />

            <div className="relative z-10 max-w-3xl">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 text-[#e5c6a9] text-xs font-semibold tracking-wide">
                <span className="w-2 h-2 rounded-full bg-[#c79a73]" />
                UNIVERSAL AI WORKSPACE
              </span>

              <h1 className="text-3xl md:text-4xl font-bold mt-5 leading-tight">
                Think. Plan. Build.
                <span className="block text-[#c69b77]">
                  Any idea. Any technology.
                </span>
              </h1>

              <p className="text-sm md:text-base text-[#d2c5ba] mt-4 leading-7 max-w-2xl">
                Share your idea, problem or development requirement. AI
                understands your intention and prepares a response that fits
                your actual needs.
              </p>
            </div>
          </div>

          <form onSubmit={handleGenerate} className="space-y-6">
            {/* DOMAIN */}
            <AISection title="01. Choose Your Domain">
              <p className="text-sm text-gray-500 mb-4">
                Select the area related to your requirement.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {domains.map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => setDomain(item)}
                    className={`p-3 text-left rounded-xl border text-sm font-medium transition cursor-pointer ${
                      domain === item
                        ? "bg-[#8b5e3c] border-[#8b5e3c] text-white shadow-md"
                        : "bg-[#faf9f6] border-[#eee7df] text-[#4a392d] hover:border-[#b58a68]"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </AISection>

            {/* TECHNOLOGIES */}
            <AISection title="02. Select Technologies">
              <p className="text-sm text-gray-500 mb-4">
                Select all technologies you want to use. You can combine
                languages, frameworks and databases.
              </p>

              <div className="flex flex-wrap gap-2">
                {technologies.map((item) => {
                  const isSelected = selectedTechnologies.includes(item);

                  return (
                    <button
                      type="button"
                      key={item}
                      onClick={() => toggleTechnology(item)}
                      className={`px-4 py-2.5 rounded-xl border text-sm font-medium transition cursor-pointer ${
                        isSelected
                          ? "bg-[#8b5e3c] border-[#8b5e3c] text-white shadow-sm"
                          : "bg-[#faf9f6] border-[#eee7df] text-[#4a392d] hover:border-[#b58a68]"
                      }`}
                    >
                      {isSelected ? "✓ " : "+ "}
                      {item}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5">
                <label className="block text-sm font-semibold text-[#3b2b20] mb-2">
                  Add Custom Technology
                </label>

                <div className="flex flex-col sm:flex-row gap-2 max-w-xl">
                  <input
                    type="text"
                    value={customTechnology}
                    onChange={(e) => setCustomTechnology(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomTechnology();
                      }
                    }}
                    placeholder="Enter technology name..."
                    className="flex-1 px-4 py-3 rounded-xl border border-[#e7ded5] outline-none focus:border-[#8b5e3c] bg-white text-sm"
                  />

                  <button
                    type="button"
                    onClick={addCustomTechnology}
                    className="px-5 py-3 rounded-xl bg-[#8b5e3c] hover:bg-[#70472d] text-white text-sm font-semibold cursor-pointer"
                  >
                    + Add Technology
                  </button>
                </div>
              </div>

              <div className="mt-5 p-4 rounded-xl bg-[#faf8f5] border border-[#eee7df]">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <h3 className="text-sm font-bold text-[#34251c]">
                    Selected Technologies
                  </h3>

                  <span className="text-xs font-semibold text-[#8b5e3c]">
                    {selectedTechnologies.length} selected
                  </span>
                </div>

                {selectedTechnologies.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {selectedTechnologies.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#eee5dc] text-[#68462f] text-xs font-semibold"
                      >
                        {item}

                        <button
                          type="button"
                          onClick={() => removeTechnology(item)}
                          className="font-bold hover:text-red-600 cursor-pointer"
                          aria-label={`Remove ${item}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-500">
                    No technologies selected yet.
                  </p>
                )}
              </div>
            </AISection>

            {/* WORKSPACE TYPE */}
            <AISection title="03. Workspace Type">
              <p className="text-sm text-gray-500 mb-4">
                Choose where this requirement belongs.
              </p>

              <div className="grid md:grid-cols-3 gap-4">
                {[
                  {
                    value: "existing",
                    title: "Existing Project",
                    description:
                      "Work with a project already available in DevFlow AI.",
                    icon: "📁",
                  },
                  {
                    value: "custom",
                    title: "New Custom Project",
                    description: "Plan a new project that you want to create.",
                    icon: "✨",
                  },
                  {
                    value: "standalone",
                    title: "Standalone Workspace",
                    description:
                      "Solve a DSA problem or explore an independent idea.",
                    icon: "⚡",
                  },
                ].map((item) => (
                  <button
                    type="button"
                    key={item.value}
                    onClick={() => {
                      setWorkspaceType(item.value);
                      setProjectId("");
                    }}
                    className={`p-5 rounded-2xl border text-left transition cursor-pointer ${
                      workspaceType === item.value
                        ? "border-[#8b5e3c] bg-[#f5eee8] ring-1 ring-[#8b5e3c]"
                        : "border-[#eee7df] bg-[#faf9f6] hover:border-[#b58a68]"
                    }`}
                  >
                    <span className="text-2xl">{item.icon}</span>

                    <h3 className="font-bold text-[#34251c] mt-3">
                      {item.title}
                    </h3>

                    <p className="text-xs text-gray-500 mt-2 leading-5">
                      {item.description}
                    </p>
                  </button>
                ))}
              </div>

              {workspaceType === "existing" && (
                <div className="mt-5">
                  <label className="block text-sm font-semibold text-[#3b2b20] mb-2">
                    Select Existing Project
                  </label>

                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    disabled={loadingProjects}
                    className="w-full max-w-xl px-4 py-3 rounded-xl border border-[#e7ded5] bg-white outline-none focus:border-[#8b5e3c] text-sm cursor-pointer"
                  >
                    <option value="">
                      {loadingProjects
                        ? "Loading projects..."
                        : "Choose a project"}
                    </option>

                    {projects.map((project) => (
                      <option key={project._id} value={project._id}>
                        {project.name}
                      </option>
                    ))}
                  </select>

                  {!loadingProjects && projects.length === 0 && (
                    <p className="text-xs text-gray-500 mt-2">
                      No projects found. Choose Custom Project or Standalone
                      Workspace instead.
                    </p>
                  )}
                </div>
              )}

              {workspaceType === "custom" && (
                <div className="mt-5">
                  <label className="block text-sm font-semibold text-[#3b2b20] mb-2">
                    New Project Name
                  </label>

                  <input
                    type="text"
                    value={customProjectName}
                    onChange={(e) => setCustomProjectName(e.target.value)}
                    placeholder="e.g. AI Study Planner"
                    className="w-full max-w-xl px-4 py-3 rounded-xl border border-[#e7ded5] bg-white outline-none focus:border-[#8b5e3c] text-sm"
                  />

                  <p className="text-xs text-gray-400 mt-2">
                    This workspace prepares a response. It does not
                    automatically create a project in DevFlow AI.
                  </p>
                </div>
              )}
            </AISection>

            {/* REQUIREMENT */}
            <AISection title="04. Describe Your Requirement">
              <p className="text-sm text-gray-500 mb-4">
                Tell AI what you want to build, solve, understand or improve.
              </p>

              <textarea
                value={requirement}
                onChange={(e) => setRequirement(e.target.value)}
                rows={7}
                placeholder="Example: I want to build an AI Study Planner that creates personalized study schedules..."
                className="w-full p-4 rounded-xl border border-[#e7ded5] bg-[#fdfcfb] outline-none focus:border-[#8b5e3c] text-sm leading-7 resize-y"
              />

              <div className="flex flex-wrap justify-between gap-2 mt-2">
                <p className="text-xs text-gray-400">
                  Describe your actual requirement in your own words.
                </p>

                <p className="text-xs text-gray-400">
                  {requirement.length} characters
                </p>
              </div>
            </AISection>

            {/* FILE STRUCTURE */}
            <AISection title="05. Project File Structure">
              <p className="text-sm text-gray-500 mb-4">
                Optional. Provide your existing project structure when you want
                AI to consider your current files.
              </p>

              <textarea
                value={fileStructure}
                onChange={(e) => setFileStructure(e.target.value)}
                rows={6}
                placeholder={`Example:
src/
  components/
  pages/
  App.jsx
server/
  routes/
  controllers/
  models/
server.js`}
                className="w-full p-4 rounded-xl border border-[#e7ded5] bg-[#fdfcfb] outline-none focus:border-[#8b5e3c] text-sm leading-6 font-mono resize-y"
              />

              <p className="text-xs text-gray-400 mt-2">
                AI only receives the structure you paste here. It cannot
                automatically inspect your VS Code files.
              </p>
            </AISection>

            {/* RESPONSE MODE */}
            <AISection title="06. Choose AI Output">
              <p className="text-sm text-gray-500 mb-4">
                Choose whether you want an explanation or an implementation with
                relevant code.
              </p>

              <div className="grid sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setResponseMode("without-code")}
                  className={`p-5 rounded-2xl border text-left cursor-pointer transition ${
                    responseMode === "without-code"
                      ? "border-[#8b5e3c] bg-[#f5eee8] ring-1 ring-[#8b5e3c]"
                      : "border-[#eee7df] bg-[#faf9f6] hover:border-[#b58a68]"
                  }`}
                >
                  <span className="text-2xl">📋</span>

                  <h3 className="font-bold text-[#34251c] mt-3">
                    Explanation Only
                  </h3>

                  <p className="text-xs text-gray-500 mt-2 leading-5">
                    Get a clear explanation and relevant guidance without source
                    code.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setResponseMode("with-code")}
                  className={`p-5 rounded-2xl border text-left cursor-pointer transition ${
                    responseMode === "with-code"
                      ? "border-[#8b5e3c] bg-[#f5eee8] ring-1 ring-[#8b5e3c]"
                      : "border-[#eee7df] bg-[#faf9f6] hover:border-[#b58a68]"
                  }`}
                >
                  <span className="text-2xl">💻</span>

                  <h3 className="font-bold text-[#34251c] mt-3">
                    Explanation + Code
                  </h3>

                  <p className="text-xs text-gray-500 mt-2 leading-5">
                    Get an explanation with relevant implementation and code
                    examples.
                  </p>
                </button>
              </div>
            </AISection>

            {error && (
              <div className="p-4 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm">
                {error}
              </div>
            )}

            {/* ACTIONS */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-3 rounded-xl border border-[#e7ded5] bg-white text-[#5d4635] font-semibold text-sm hover:bg-[#f5eee8] cursor-pointer"
              >
                Reset Workspace
              </button>

              <button
                type="submit"
                disabled={generating}
                className="px-7 py-3.5 rounded-xl bg-[#8b5e3c] hover:bg-[#70472d] disabled:opacity-60 text-white font-semibold text-sm shadow-lg shadow-[#8b5e3c]/20 cursor-pointer"
              >
                {generating ? "AI is Thinking..." : "Generate AI Response →"}
              </button>
            </div>
          </form>

          {/* LOADING */}
          {generating && (
            <div className="mt-8 p-8 rounded-2xl bg-white border border-[#eee7df] text-center">
              <div className="w-10 h-10 border-4 border-[#eaded2] border-t-[#8b5e3c] rounded-full animate-spin mx-auto" />

              <h3 className="font-bold text-[#34251c] mt-4">
                AI is understanding your requirement
              </h3>

              <p className="text-sm text-gray-500 mt-2">
                Preparing a response based on your actual needs.
              </p>
            </div>
          )}

          {!generating && result && <AIResult result={result} />}
        </main>
      </div>
    </div>
  );
}
