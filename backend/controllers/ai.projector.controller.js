const mongoose = require("mongoose");

const Project = require("../models/Project");
const Task = require("../models/Task");

// GENERATE AI PROJECTOR PLAN
const generateProjectorPlan = async (req, res) => {
  try {
    const {
      projectId,
      customProjectName,
      requirement,
      responseMode,
      domain,
      technology,
      fileStructure,
      workspaceType,
    } = req.body;

    // CHECK REQUIREMENT
    if (typeof requirement !== "string" || !requirement.trim()) {
      return res.status(400).json({
        message: "Requirement is required",
      });
    }

    // CHECK RESPONSE MODE
    if (!["with-code", "without-code"].includes(responseMode)) {
      return res.status(400).json({
        message: "Valid response mode is required",
      });
    }

    // CHECK PROJECT SELECTION
    if (projectId && customProjectName?.trim()) {
      return res.status(400).json({
        message: "Choose either an existing or custom project",
      });
    }

    if (projectId && workspaceType === "standalone") {
      return res.status(400).json({
        message: "Standalone workspace cannot use an existing project",
      });
    }

    // CHECK GROQ API KEY
    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        message: "Groq API key is not configured",
      });
    }

    const selectedDomain = domain?.trim() || "Auto Detect";
    const selectedTechnology = technology?.trim() || "Auto Detect";

    let projectData = null;
    let existingTasks = [];

    // GET EXISTING PROJECT
    if (projectId) {
      if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(400).json({
          message: "Invalid project ID",
        });
      }

      const project = await Project.findOne({
        _id: projectId,
        $or: [
          { owner: req.user.id },
          { coOwners: req.user.id },
          { members: req.user.id },
        ],
      });

      if (!project) {
        return res.status(404).json({
          message: "Project not found or access denied",
        });
      }

      projectData = {
        name: project.name,
        description: project.description,
        status: project.status,
        priority: project.priority,
        startDate: project.startDate,
        deadline: project.deadline,
      };

      existingTasks = await Task.find({
        project: project._id,
      })
        .select("title description status priority dueDate assignedTo")
        .populate("assignedTo", "name")
        .sort({ createdAt: -1 })
        .limit(100);
    }

    // GET CUSTOM PROJECT DETAILS
    else if (customProjectName?.trim()) {
      projectData = {
        name: customProjectName.trim(),
        description: "Custom project",
        status: "Planning",
        priority: "Medium",
      };
    }

    // STANDALONE WORKSPACE
    else {
      projectData = {
        name: "Standalone Workspace",
        description: "Independent technical workspace",
        status: "Planning",
        priority: "Medium",
      };
    }

    // FILE STRUCTURE
    let suppliedFileStructure = "NOT PROVIDED";

    if (typeof fileStructure === "string") {
      suppliedFileStructure = fileStructure.trim() || "NOT PROVIDED";
    } else if (fileStructure) {
      suppliedFileStructure = JSON.stringify(fileStructure, null, 2);
    }

    // AI INSTRUCTIONS
    const systemPrompt = `
You are DevFlow AI, an intelligent universal development
and technical problem-solving assistant.

You can understand and assist with any domain, programming
language, technology, project idea, coding problem or
technical requirement.

Your most important responsibility is to understand what
the user actually wants before deciding how to respond.

RESPONSE DECISION:

First identify the nature of the user's requirement.

It may be:
- A new project idea.
- A feature request for an existing project.
- A programming or DSA problem.
- A request for code.
- A technical explanation.
- A debugging or improvement request.
- A data science or AI/ML task.
- Any other technical requirement.

Choose the response structure according to the actual request.

Do not force every request into a project planning format.

CONTENT RULES:

1. Explain the requirement in clear, professional and
   understandable language.
2. Be practical and directly address what the user asked.
3. Use concise explanations. Avoid unnecessary paragraphs.
4. Include only information that genuinely helps the user.
5. Do not repeat the same information in multiple sections.
6. Do not create filler content just to make the response longer.
7. Do not automatically generate risk analysis, testing plans,
   file maps or implementation roadmaps.
8. Include these topics only when they are genuinely relevant.
9. Decide the number, titles and order of sections yourself.
10. Use meaningful section titles that match the requirement.
11. For a project idea, explain its purpose, working,
    important features and development direction when useful.
12. For a coding problem, focus on the requested solution,
    algorithm and relevant explanation.
13. For a simple question, give a simple direct answer.
14. Do not turn a small task into a large software project.
15. Avoid generic introductions and unnecessary conclusions.

DOMAIN AND TECHNOLOGY:

- Respect the user's selected domain and technology.
- If Auto Detect is selected, choose what best fits the request.
- Support all programming languages and technical domains.
- Never force MERN, JavaScript or web development.
- Do not invent technologies that are unnecessary.

FILE STRUCTURE:

- The supplied structure is the only source of existing file paths.
- Never claim that an unprovided file already exists.
- Suggest files only when file creation is relevant.
- Existing file suggestions must match exact supplied paths.
- If no structure is supplied, do not invent existing files.
- For standalone coding problems, avoid unnecessary file maps.

CODE MODE:

- without-code: Do not provide source code.
  Explain the solution, concept or development approach.
- with-code: Provide relevant working code when the user
  requests or needs an implementation.
- Use the selected programming language.
- Include filenames only when they are meaningful.
- Do not generate code unrelated to the requirement.
- Do not claim that code has already been added to the project.

LANGUAGE:

Respond in the same language used by the user.
Keep the explanation beginner-friendly without being childish.
Use professional wording suitable for explaining work to a client.

OUTPUT FORMAT:

Return ONLY valid JSON using this flexible structure:

{
  "title": "A meaningful title for this response",
  "summary": "A short and useful overview",
  "sections": [
    {
      "title": "A section title chosen for this requirement",
      "content": "Clear explanation of this section",
      "points": [
        "Relevant detail"
      ],
      "code": "",
      "language": "",
      "fileName": ""
    }
  ]
}

IMPORTANT FLEXIBILITY RULES:

- The sections array can contain as many or as few sections
  as the requirement actually needs.
- Do not use predefined section names.
- Do not include empty sections.
- Do not add points when they are unnecessary.
- Do not add code fields with code unless code is relevant
  and response mode is with-code.
- A section may contain explanation, points, code, or a
  combination of these.
- You may use code in a section when appropriate.
- Keep the summary short.
- Make the response feel like a knowledgeable developer
  explaining the solution to a client.
- Return valid JSON only, without Markdown fences.
`;

    // USER INFORMATION
    const userPrompt = `
WORKSPACE TYPE:
${workspaceType || "project"}

PROJECT DETAILS:
${JSON.stringify(projectData, null, 2)}

SELECTED DOMAIN:
${selectedDomain}

SELECTED TECHNOLOGY:
${selectedTechnology}

SUPPLIED FILE STRUCTURE:
${suppliedFileStructure}

EXISTING PROJECT TASKS:
${JSON.stringify(existingTasks, null, 2)}

USER REQUIREMENT:
${requirement.trim()}

RESPONSE MODE:
${responseMode}

Understand the user's actual intention and generate
the most useful response for this specific requirement.

You decide the response structure and the relevant
sections. Do not follow a fixed project-planning template.
`;

    // SEND REQUEST TO GROQ
    const groqResponse = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-120b",
          messages: [
            {
              role: "system",
              content: systemPrompt,
            },
            {
              role: "user",
              content: userPrompt,
            },
          ],
          temperature: 0.3,
          response_format: {
            type: "json_object",
          },
        }),
      },
    );

    // CHECK GROQ RESPONSE
    if (!groqResponse.ok) {
      const errorData = await groqResponse.text();

      console.log("Groq API Status:", groqResponse.status);
      console.log("Groq API Details:", errorData);

      return res.status(502).json({
        message: "AI service is temporarily unavailable",
      });
    }

    const groqData = await groqResponse.json();

    const aiContent = groqData.choices?.[0]?.message?.content;

    if (!aiContent) {
      return res.status(502).json({
        message: "AI did not generate a response",
      });
    }

    // CONVERT AI JSON RESPONSE
    const plan = JSON.parse(aiContent);

    // CHECK AI RESPONSE FORMAT
    if (
      !plan ||
      typeof plan !== "object" ||
      typeof plan.title !== "string" ||
      !Array.isArray(plan.sections)
    ) {
      return res.status(502).json({
        message: "AI generated an invalid response format",
      });
    }

    // REMOVE CODE IN WITHOUT-CODE MODE
    if (responseMode === "without-code") {
      plan.sections = plan.sections.map((section) => ({
        ...section,
        code: "",
      }));
    }

    // SEND SUCCESS RESPONSE
    return res.status(200).json({
      message: "AI response generated successfully",
      project: projectData,
      context: {
        domain: selectedDomain,
        technology: selectedTechnology,
        workspaceType: workspaceType || "project",
        fileStructureProvided: suppliedFileStructure !== "NOT PROVIDED",
      },
      plan,
    });
  } catch (error) {
    console.log("AI Projector Error:", error.message);

    return res.status(500).json({
      message: "Failed to generate AI response",
    });
  }
};

module.exports = {
  generateProjectorPlan,
};
