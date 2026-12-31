import React from "react";
import { Link } from "react-router-dom";

const features = [
  {
    number: "01",
    icon: "◈",
    title: "Project Management",
    description:
      "Create, organize and manage all your projects from one powerful workspace.",
  },
  {
    number: "02",
    icon: "✓",
    title: "Smart Task Management",
    description:
      "Break projects into tasks, set priorities and track every milestone.",
  },
  {
    number: "03",
    icon: "◎",
    title: "Team Collaboration",
    description:
      "Bring your team together and keep everyone aligned with project goals.",
  },
  {
    number: "04",
    icon: "✦",
    title: "AI Assistant",
    description:
      "Get intelligent assistance and make project planning more productive.",
  },
  {
    number: "05",
    icon: "▥",
    title: "Smart Analytics",
    description:
      "Understand project performance and track your progress with insights.",
  },
  {
    number: "06",
    icon: "◷",
    title: "Project Calendar",
    description:
      "Keep track of deadlines, schedules and upcoming project activities.",
  },
];

const dashboardCards = [
  ["Total Projects", "12", "↗  Active workspace"],
  ["Total Tasks", "48", "↗  Task overview"],
  ["Team Members", "08", "↗  Collaboration"],
  ["Completed", "32", "↗  Project progress"],
];

const projectProgress = [
  ["Website Development", "85%", "w-[85%]"],
  ["Mobile Application", "65%", "w-[65%]"],
  ["AI Integration", "45%", "w-[45%]"],
];

const workflowSteps = [
  ["01", "Create", "Start a project and define your goals."],
  ["02", "Organize", "Create tasks and set priorities."],
  ["03", "Collaborate", "Bring your team together."],
  ["04", "Achieve", "Track progress and deliver results."],
];

function HomePage() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#faf9f6] text-[#211c18]">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-[#eae4dd] bg-[#faf9f6]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5E3C] text-xl font-bold text-white">
              D
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">
                DevFlow<span className="text-[#8B5E3C]"> AI</span>
              </h2>
              <p className="text-[10px] tracking-[2px] text-gray-500">
                SMART WORKSPACE
              </p>
            </div>
          </Link>

          <div className="hidden items-center gap-9 md:flex">
            <a
              href="#features"
              className="text-sm text-gray-600 transition hover:text-[#8B5E3C]"
            >
              Features
            </a>
            <a
              href="#workflow"
              className="text-sm text-gray-600 transition hover:text-[#8B5E3C]"
            >
              How it works
            </a>
            <a
              href="#about"
              className="text-sm text-gray-600 transition hover:text-[#8B5E3C]"
            >
              About
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:bg-[#f0e9e1] sm:block"
            >
              Login
            </Link>

            <Link
              to="/signup"
              className="rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#8B5E3C]/20 transition hover:-translate-y-0.5 hover:bg-[#70482e]"
            >
              Get Started ↗
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-6 pb-24 pt-20 md:pt-28">
        <div className="pointer-events-none absolute -right-32 top-10 h-96 w-96 rounded-full bg-[#e8d8c8]/40 blur-3xl" />
        <div className="pointer-events-none absolute -left-32 bottom-0 h-72 w-72 rounded-full bg-[#eee4d9]/60 blur-3xl" />

        <div className="relative grid items-center gap-16 lg:grid-cols-2">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#dfcdbb] bg-white px-4 py-2 text-xs font-semibold text-[#8B5E3C]">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              YOUR INTELLIGENT PROJECT WORKSPACE
            </div>

            <h1 className="max-w-2xl text-5xl font-bold leading-[1.13] tracking-tight md:text-7xl">
              Work smarter.
              <br />
              Build better.
              <br />
              <span className="text-[#8B5E3C]">Flow together.</span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-gray-600 md:text-lg">
              One powerful workspace to manage projects, organize tasks,
              collaborate with your team and unlock productivity with AI.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/signup"
                className="rounded-xl bg-[#8B5E3C] px-7 py-4 text-sm font-bold text-white shadow-xl shadow-[#8B5E3C]/20 transition hover:-translate-y-1 hover:bg-[#70482e]"
              >
                Start Building for Free ↗
              </Link>

              <Link
                to="/login"
                className="rounded-xl border border-[#ded5cb] bg-white px-7 py-4 text-sm font-bold transition hover:border-[#8B5E3C] hover:text-[#8B5E3C]"
              >
                Explore Workspace →
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-7 border-t border-[#e9e1d8] pt-7">
              <div>
                <p className="text-2xl font-bold">01</p>
                <p className="mt-1 text-xs text-gray-500">Unified Workspace</p>
              </div>
              <div className="h-10 w-px bg-[#ded5cb]" />
              <div>
                <p className="text-2xl font-bold">AI</p>
                <p className="mt-1 text-xs text-gray-500">
                  Intelligent Assistance
                </p>
              </div>
              <div className="h-10 w-px bg-[#ded5cb]" />
              <div>
                <p className="text-2xl font-bold">360°</p>
                <p className="mt-1 text-xs text-gray-500">Project Visibility</p>
              </div>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="relative">
            <div className="absolute -inset-5 rounded-[35px] bg-[#e8d8c8]/40 blur-2xl" />

            <div className="relative rotate-1 rounded-3xl border border-[#e6ddd3] bg-white p-4 shadow-2xl shadow-[#6b4b32]/10 md:p-6">
              <div className="flex items-center justify-between border-b border-[#eee9e3] pb-5">
                <div>
                  <p className="text-xs text-gray-400">WORKSPACE / OVERVIEW</p>
                  <h3 className="mt-1 text-xl font-bold">Your Dashboard</h3>
                </div>
                <div className="rounded-xl bg-[#f4ece4] px-3 py-2 text-sm font-bold text-[#8B5E3C]">
                  D AI
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                {dashboardCards.map((item) => (
                  <div
                    key={item[0]}
                    className="rounded-2xl border border-[#eee9e3] bg-[#fdfcfb] p-4"
                  >
                    <p className="text-xs text-gray-500">{item[0]}</p>
                    <h4 className="mt-3 text-3xl font-bold">{item[1]}</h4>
                    <p className="mt-2 text-[10px] text-[#8B5E3C]">{item[2]}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-2xl border border-[#eee9e3] p-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold">Project Progress</h4>
                  <span className="text-xs text-[#8B5E3C]">Overview</span>
                </div>

                <div className="mt-5 space-y-4">
                  {projectProgress.map((item) => (
                    <div key={item[0]}>
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="font-medium">{item[0]}</span>
                        <span className="text-gray-500">{item[1]}</span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-[#eee9e3]">
                        <div
                          className={`h-full rounded-full bg-[#8B5E3C] ${item[2]}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-2xl bg-[#f5eee7] p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5E3C] text-xl text-white">
                  ✦
                </div>
                <div>
                  <p className="text-sm font-bold">AI Workspace Assistant</p>
                  <p className="mt-1 text-xs text-gray-600">
                    Your intelligent productivity companion.
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-7 -left-5 rounded-2xl border border-[#e6ddd3] bg-white p-4 shadow-xl">
              <p className="text-xs text-gray-500">Workspace Status</p>
              <p className="mt-1 text-sm font-bold text-green-700">
                ● All systems ready
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="border-y border-[#eee7df] bg-white py-24"
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[3px] text-[#8B5E3C]">
              EVERYTHING IN ONE PLACE
            </p>
            <h2 className="mt-5 text-4xl font-bold leading-tight md:text-5xl">
              Everything you need.
              <br />
              Nothing you don't.
            </h2>
            <p className="mt-5 leading-7 text-gray-500">
              Powerful tools designed to simplify the way you plan, manage and
              deliver your projects.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.number}
                className="group rounded-2xl border border-[#eee8e1] bg-[#faf9f6] p-7 transition duration-300 hover:-translate-y-2 hover:border-[#c9aa8c] hover:shadow-xl hover:shadow-[#8B5E3C]/10"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#efe4d9] text-2xl font-bold text-[#8B5E3C] transition group-hover:bg-[#8B5E3C] group-hover:text-white">
                    {feature.icon}
                  </div>
                  <span className="text-xs font-semibold text-gray-400">
                    {feature.number}
                  </span>
                </div>

                <h3 className="mt-7 text-xl font-bold">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-gray-500">
                  {feature.description}
                </p>

                <div className="mt-6 text-sm font-bold text-[#8B5E3C]">
                  Explore feature ↗
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <p className="text-xs font-bold tracking-[3px] text-[#8B5E3C]">
              SIMPLE. SMART. CONNECTED.
            </p>
            <h2 className="mt-5 text-4xl font-bold md:text-5xl">
              Your workflow, simplified.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-500">
              From your first idea to the final delivery, manage every step from
              one connected platform.
            </p>
          </div>

          <div className="mt-16 grid gap-5 md:grid-cols-4">
            {workflowSteps.map((step, index) => (
              <div
                key={step[0]}
                className="relative rounded-2xl border border-[#e9e1d8] bg-white p-7"
              >
                <span className="text-4xl font-bold text-[#d8c5b2]">
                  {step[0]}
                </span>

                <h3 className="mt-6 text-xl font-bold">{step[1]}</h3>

                <p className="mt-3 text-sm leading-7 text-gray-500">
                  {step[2]}
                </p>

                {index !== 3 && (
                  <span className="absolute right-5 top-8 hidden text-2xl text-[#b58a68] md:block">
                    →
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About / CTA */}
      <section id="about" className="px-6 pb-20">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[30px] bg-[#35271f] px-7 py-16 text-center text-white md:px-16 md:py-24">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#8B5E3C] text-2xl">
            ✦
          </div>

          <p className="mt-7 text-xs font-bold tracking-[3px] text-[#c9a98b]">
            READY TO MOVE FORWARD?
          </p>

          <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
            Great projects start with a better workflow.
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-[#d3c5ba]">
            Bring your projects, tasks and team together. Experience a smarter
            way to work with DevFlow AI.
          </p>

          <Link
            to="/signup"
            className="mt-9 inline-block rounded-xl bg-white px-8 py-4 text-sm font-bold text-[#35271f] transition hover:-translate-y-1 hover:bg-[#f0e6dc]"
          >
            Get Started with DevFlow AI ↗
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#e9e1d8] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-6 py-8 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-lg font-bold">
              DevFlow <span className="text-[#8B5E3C]">AI</span>
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              Think smarter. Work better. Build together.
            </p>
          </div>

          <div className="flex flex-wrap gap-5 text-xs text-gray-500">
            <a href="#features" className="hover:text-[#8B5E3C]">
              Features
            </a>
            <a href="#workflow" className="hover:text-[#8B5E3C]">
              Workflow
            </a>
            <Link to="/login" className="hover:text-[#8B5E3C]">
              Login
            </Link>
            <Link to="/signup" className="hover:text-[#8B5E3C]">
              Sign up
            </Link>
          </div>

          <p className="text-xs text-gray-400">
            © 2026 DevFlow AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default HomePage;
