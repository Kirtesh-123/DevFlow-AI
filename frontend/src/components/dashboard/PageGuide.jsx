import { useEffect } from "react";

const guides = {
  dashboard: {
    title: "Dashboard Guide",
    subtitle: "Understand your workspace and track your overall progress.",
    sections: [
      {
        icon: "👋",
        title: "Welcome Section",
        description:
          "This section welcomes you to DevFlow AI and gives you a quick overview of your workspace.",
        steps: [
          "Click Explore Projects to open your projects.",
          "Click AI Assistant to use AI-powered project tools.",
          "Check the task completion percentage to understand your overall task progress.",
        ],
      },
      {
        icon: "📊",
        title: "Workspace Statistics",
        description:
          "These cards show important information about your workspace.",
        steps: [
          "Total Projects shows how many projects you have created.",
          "Total Tasks shows the number of tasks across your projects.",
          "Completed shows how many tasks are finished.",
          "Pending shows how many tasks are still waiting to be completed.",
        ],
      },
      {
        icon: "📁",
        title: "Projects Overview",
        description: "See your projects and their progress in one place.",
        steps: [
          "Review your project names and current progress.",
          "Check the progress indicators to understand project completion.",
          "Open the Projects page to manage your projects.",
        ],
      },
      {
        icon: "📋",
        title: "Task Overview",
        description:
          "Understand how your tasks are distributed across different statuses.",
        steps: [
          "Review the task distribution chart.",
          "Check how many tasks are completed, in progress, or still pending.",
          "Use this information to understand your current workload.",
        ],
      },
      {
        icon: "📅",
        title: "Upcoming Deadlines",
        description:
          "This section helps you keep track of tasks with approaching due dates.",
        steps: [
          "Review the listed upcoming tasks.",
          "Check their due dates.",
          "Open My Tasks to manage the tasks.",
        ],
      },
      {
        icon: "🔔",
        title: "Recent Activity",
        description: "See recently updated tasks and their latest activity.",
        steps: [
          "Review the latest task updates.",
          "Check task names and their current status.",
          "Use this section to stay aware of recent workspace changes.",
        ],
      },
      {
        icon: "⚡",
        title: "Quick Actions",
        description: "Quickly navigate to important areas of DevFlow AI.",
        steps: [
          "Projects opens project management.",
          "My Tasks opens your task list.",
          "Team opens team management.",
          "AI Assistant opens the AI workspace.",
        ],
      },
    ],
    tip: "Keep your project and task information updated to get a more useful overview of your workspace.",
  },

  projects: {
    title: "Projects Guide",
    subtitle: "Learn how to create, organize and manage your projects.",
    sections: [
      {
        icon: "📁",
        title: "What is the Projects Page?",
        description:
          "The Projects page is your central place to manage all the projects you create in DevFlow AI.",
        steps: [
          "View all your existing projects.",
          "Create new projects.",
          "Edit project information.",
          "Delete projects you no longer need.",
          "Open a project to see its detailed workspace.",
        ],
      },
      {
        icon: "➕",
        title: "Create a New Project",
        description:
          "Use the Create Project button to add a new project to your workspace.",
        steps: [
          "Click the + Create Project button.",
          "Enter a meaningful Project Name. This field is required.",
          "Add a Description to explain what the project is about.",
          "Select the project's current Status.",
          "Choose an appropriate Priority.",
          "Select a Deadline if your project has a target completion date.",
          "Click Create Project to save it.",
        ],
        example:
          "Example: Project Name: DevFlow AI, Description: AI-powered project management platform, Status: In Progress, Priority: High.",
      },
      {
        icon: "🚦",
        title: "Understand Project Status",
        description: "Status tells you the current stage of your project.",
        steps: [
          "Planning: The project is being planned.",
          "In Progress: Work on the project has started.",
          "Completed: The project has been finished.",
          "On Hold: Work on the project is temporarily paused.",
        ],
      },
      {
        icon: "🎯",
        title: "Understand Project Priority",
        description: "Priority helps you identify the importance of a project.",
        steps: [
          "Low: The project has a lower priority.",
          "Medium: The project has a normal priority.",
          "High: The project needs higher attention.",
        ],
      },
      {
        icon: "🔍",
        title: "View Project Details",
        description: "Open a project to access its detailed workspace.",
        steps: [
          "Find the project card you want to open.",
          "Click View Details.",
          "You will be taken to that project's details page.",
          "From there, you can explore the project's available information and tools.",
        ],
      },
      {
        icon: "✏️",
        title: "Edit an Existing Project",
        description: "Update project information whenever something changes.",
        steps: [
          "Find the project you want to update.",
          "Click Edit on its project card.",
          "Change the project name, description, status, priority or deadline.",
          "Click Update Project to save your changes.",
          "The updated project information will appear in the project list.",
        ],
      },
      {
        icon: "🗑️",
        title: "Delete a Project",
        description: "Remove a project that you no longer need.",
        steps: [
          "Find the project you want to delete.",
          "Click Delete.",
          "Read the confirmation message carefully.",
          "Confirm only if you really want to delete the project.",
        ],
        warning:
          "Deleting a project may also affect its associated tasks and data. Make sure you really want to delete it before confirming.",
      },
      {
        icon: "💡",
        title: "Useful Tips",
        description:
          "A few simple practices can make project management easier.",
        steps: [
          "Use clear and meaningful project names.",
          "Write descriptions that explain the project's purpose.",
          "Update project status as work progresses.",
          "Choose priority according to the project's importance.",
          "Set deadlines when you have a target completion date.",
        ],
      },
    ],
    tip: "Keep project details accurate and updated. This makes it easier to manage your work and track project progress.",
  },

  projectDetails: {
    title: "Project Details Guide",
    subtitle:
      "Understand your project's information, status and important dates.",
    sections: [
      {
        icon: "📌",
        title: "What is Project Details?",
        description:
          "This page displays the complete information of the project you selected from the Projects page.",
        steps: [
          "Open the Projects page.",
          "Find the project you want to explore.",
          "Click View Details to open its detailed information.",
          "You can review the selected project's information here.",
        ],
      },
      {
        icon: "📝",
        title: "Project Name and Description",
        description:
          "The top section displays the basic identity and purpose of your project.",
        steps: [
          "Project Name displays the name of your selected project.",
          "Description explains what the project is about.",
          "If no description was added, the page displays No description available.",
        ],
      },
      {
        icon: "🚦",
        title: "Project Status",
        description:
          "The status badge displays the current stage of your project.",
        steps: [
          "Planning means the project is being planned.",
          "In Progress means work has started.",
          "Completed means the project is finished.",
          "On Hold means work is temporarily paused.",
        ],
      },
      {
        icon: "🎯",
        title: "Priority and Deadline",
        description:
          "These details help you understand the importance and target date of your project.",
        steps: [
          "Priority displays Low, Medium or High.",
          "Deadline displays the project's target date.",
          "If no deadline is set, Not set is displayed.",
        ],
      },
      {
        icon: "📅",
        title: "Project Dates",
        description:
          "Track when the project was created and when its information was last updated.",
        steps: [
          "Created On shows the project's creation date.",
          "Last Updated shows the most recent update date.",
          "These dates help you understand the project's history.",
        ],
      },
      {
        icon: "⬅️",
        title: "Back to Projects",
        description:
          "Return to the main Projects page whenever you want to manage your projects.",
        steps: [
          "Click Back to Projects at the top or bottom of the page.",
          "You will return to your project list.",
          "From there, you can create, edit or delete projects.",
        ],
      },
      {
        icon: "⚠️",
        title: "Loading and Error Messages",
        description:
          "The page provides different messages depending on the project's availability.",
        steps: [
          "Loading project details appears while project information is being fetched.",
          "If an error occurs, read the displayed error message.",
          "Click Try Again to attempt loading the project again.",
          "Project Not Found appears if the project is unavailable or has been deleted.",
        ],
      },
    ],
    tip: "Review the project's status and deadline regularly so you can keep track of its current position and important dates.",
  },

  tasks: {
    title: "My Tasks Guide",
    subtitle:
      "Learn how to create, manage, update and track your project tasks.",
    sections: [
      {
        icon: "📋",
        title: "What is Task Management?",
        description:
          "The My Tasks page displays tasks from the projects you own or belong to.",
        steps: [
          "View all available project tasks.",
          "Create new tasks for your projects.",
          "Track task status, priority and due dates.",
          "View complete task information.",
          "Manage tasks according to your project permissions.",
        ],
      },
      {
        icon: "➕",
        title: "Create a New Task",
        description:
          "Create a task to break your project work into manageable activities.",
        steps: [
          "Click Create Task.",
          "Enter a Task Title. This field is required.",
          "Add a Description to explain the task.",
          "Select the Project associated with this task.",
          "Choose the task Status.",
          "Select its Priority.",
          "Set a Due Date if required.",
          "Click Create Task to save it.",
        ],
        example:
          "Task Title: Create Dashboard UI. Project: DevFlow AI. Status: Todo. Priority: High.",
      },
      {
        icon: "🔗",
        title: "Select a Project",
        description: "Every task must be associated with a project.",
        steps: [
          "Open the Select Project dropdown.",
          "Choose the project where the task belongs.",
          "The dropdown also displays your role in that project.",
          "If no projects are available, join or create a project first.",
        ],
      },
      {
        icon: "🚦",
        title: "Understand Task Status",
        description:
          "Status indicates how much progress has been made on a task.",
        steps: [
          "Todo: The task is waiting to be started.",
          "In Progress: Work on the task has started.",
          "Completed: The task has been finished.",
        ],
      },
      {
        icon: "🎯",
        title: "Understand Task Priority",
        description: "Priority helps identify which tasks need more attention.",
        steps: [
          "Low: The task has lower priority.",
          "Medium: The task has normal priority.",
          "High: The task needs greater attention.",
        ],
      },
      {
        icon: "👥",
        title: "Task Ownership and Permissions",
        description:
          "Task management permissions depend on your role in the associated project.",
        steps: [
          "Project Owner can create, edit and delete tasks.",
          "Project Owner can also update task status.",
          "An assigned member can update the status of their own assigned task.",
          "A member who is not assigned to a task cannot update its status through this page.",
          "Members can view task details.",
        ],
      },
      {
        icon: "🔄",
        title: "Update Your Assigned Task",
        description:
          "If a task is assigned to you, you can update its progress.",
        steps: [
          "Find the task assigned to your account.",
          "Locate the Update Your Task Status dropdown.",
          "Choose Todo, In Progress or Completed.",
          "The application saves the updated status.",
          "Wait for the status update to finish.",
        ],
      },
      {
        icon: "🔍",
        title: "View Task Details",
        description:
          "Open the details modal to see additional information about a task.",
        steps: [
          "Find the task you want to inspect.",
          "Click View Details.",
          "Review its title and description.",
          "Check the associated project and assigned member.",
          "Review status, priority and due date.",
          "Check who created the task and its creation date.",
          "Click Close to dismiss the modal.",
        ],
      },
      {
        icon: "✏️",
        title: "Edit a Task",
        description: "Project Owners can edit existing task information.",
        steps: [
          "Find the task you want to edit.",
          "Click Edit.",
          "Update the available task fields.",
          "Click Update Task to save your changes.",
        ],
      },
      {
        icon: "🗑️",
        title: "Delete a Task",
        description: "Only the Project Owner can delete a task.",
        steps: [
          "Find the task you want to remove.",
          "Click Delete.",
          "Read the confirmation message.",
          "Confirm if you want to permanently delete the task.",
        ],
        warning:
          "Deleted tasks are removed from the task list. Confirm carefully before deleting.",
      },
      {
        icon: "🔃",
        title: "Refresh and Error Handling",
        description:
          "Use these controls to keep your task information up to date.",
        steps: [
          "Click Refresh to fetch the latest tasks and projects.",
          "Loading Tasks appears while data is being fetched.",
          "If an error occurs, read the error message.",
          "Click Try Again to reload the data.",
          "If there are no tasks, use Create Your First Task to begin.",
        ],
      },
    ],
    tip: "Keep task descriptions clear, choose meaningful priorities and update your assigned task status as work progresses.",
  },

  team: {
    title: "Team Management Guide",
    subtitle: "Learn how to view, add and manage members across your projects.",
    sections: [
      {
        icon: "👥",
        title: "What is Team Management?",
        description:
          "Team Management helps you view the people associated with your projects and manage project membership.",
        steps: [
          "View project owners and team members.",
          "See which project each person belongs to.",
          "Check the role of each person.",
          "Add registered users to your projects.",
          "Remove members from projects you own.",
        ],
      },
      {
        icon: "➕",
        title: "Add a Team Member",
        description:
          "Project Owners can add an existing registered user to their projects.",
        steps: [
          "Find the Add Team Member section.",
          "Select one of your projects.",
          "Enter the registered user's email address.",
          "Click Add Member.",
          "Wait for the success message.",
          "The team list refreshes to show the updated information.",
        ],
        example:
          "Project: DevFlow AI. User Email: member@example.com. Click Add Member to add the registered user.",
        warning:
          "The user must already have an account. Only Project Owners can add members.",
      },
      {
        icon: "📂",
        title: "Select a Project",
        description: "Choose the project where you want to add a member.",
        steps: [
          "Open the Select Project dropdown.",
          "Choose one of your owned projects.",
          "Check the project name before adding a member.",
          "Members cannot add people to projects they do not own.",
        ],
      },
      {
        icon: "🏷️",
        title: "Understand Team Roles",
        description:
          "The Role column identifies each person's position in a project.",
        steps: [
          "Owner: The person who owns the project.",
          "Member: A registered user who has been added to the project.",
          "Each team entry also shows its associated project.",
        ],
      },
      {
        icon: "📋",
        title: "View Team Members",
        description:
          "The Team Members table displays people separately for each project.",
        steps: [
          "Check the User column for the person's name.",
          "Check the Email column for their registered email.",
          "Check the Project column to identify their project.",
          "Check the Role column to see whether they are an Owner or Member.",
          "The entries count shows the total number of displayed team entries.",
        ],
      },
      {
        icon: "🗑️",
        title: "Remove a Team Member",
        description:
          "Project Owners can remove members from their own projects.",
        steps: [
          "Find the member you want to remove.",
          "Check that the correct project is displayed.",
          "Click Remove.",
          "Read the confirmation message.",
          "Confirm if you want to remove the member.",
          "The team information refreshes after successful removal.",
        ],
        warning:
          "Removing a member affects their membership in the selected project. Confirm carefully.",
      },
      {
        icon: "🔄",
        title: "Refresh Team Information",
        description:
          "Refresh the page data to fetch the latest project and team information.",
        steps: [
          "Click the Refresh button.",
          "Wait while team members are loaded.",
          "Review the updated team list.",
          "If some project details cannot be loaded, read the displayed error message.",
        ],
      },
      {
        icon: "⚠️",
        title: "Empty States and Messages",
        description:
          "The page displays helpful messages when information is unavailable.",
        steps: [
          "No Projects Yet: Open Projects to create or join a project.",
          "No Team Members: No team information is currently available.",
          "Success Message: Confirms that an operation was successful.",
          "Error Message: Explains when an operation could not be completed.",
          "Loading Team Members: Appears while information is being fetched.",
        ],
      },
    ],
    tip: "Always verify the selected project and user's registered email before adding or removing a team member.",
  },

  calendar: {
    title: "Calendar Guide",
    subtitle:
      "Learn how to plan project timelines, track task deadlines and monitor your monthly workload.",
    sections: [
      {
        icon: "📅",
        title: "What is Project Timeline Calendar?",
        description:
          "The Calendar brings your project timelines, project deadlines and task due dates together in one place.",
        steps: [
          "View project start dates and deadlines.",
          "Track task due dates.",
          "Explore monthly and daily schedules.",
          "Monitor project task progress.",
          "Understand your monthly workload.",
        ],
      },
      {
        icon: "🎯",
        title: "Go to Today",
        description: "Quickly return to the current date.",
        steps: [
          "Click Go to Today.",
          "The calendar moves to the current month.",
          "Today's date becomes selected.",
          "The calendar switches to Day View.",
        ],
      },
      {
        icon: "🔍",
        title: "Filter by Project",
        description:
          "View events belonging to a particular project or all projects.",
        steps: [
          "Find Project Calendar Filter.",
          "Open the project dropdown.",
          "Select All Projects to view everything.",
          "Choose a particular project to focus on its timeline and tasks.",
        ],
      },
      {
        icon: "🗓️",
        title: "Navigate Between Months",
        description: "Explore project activity in different months and years.",
        steps: [
          "Click the left arrow to view the previous month.",
          "Click the right arrow to view the next month.",
          "Use the month and year selector to jump directly to a date.",
          "The calendar updates to show the selected month.",
        ],
      },
      {
        icon: "📊",
        title: "Understand Monthly Statistics",
        description:
          "The statistics section gives you a quick overview of the selected month.",
        steps: [
          "Active Projects: Projects whose timelines overlap the selected month.",
          "Monthly Events: Project starts, project deadlines and task due dates.",
          "Tasks Due: Tasks scheduled for the selected month.",
          "Completed Tasks: Tasks marked as Completed during the selected month.",
          "Remaining Tasks: Monthly tasks that are not completed.",
        ],
      },
      {
        icon: "📈",
        title: "Monthly Task Distribution",
        description:
          "Understand how task due dates are distributed across the selected month's five calendar sections.",
        steps: [
          "Find Monthly Task Distribution.",
          "Review the five weekly sections.",
          "Check the number of tasks due in each section.",
          "Compare the progress bars to understand the distribution of due tasks.",
        ],
        tip: "A higher task count in one week can help you identify a busier period in your project schedule.",
      },
      {
        icon: "🧭",
        title: "Understand the Calendar",
        description:
          "The monthly calendar displays scheduled project and task events.",
        steps: [
          "Project Start / Deadline: Indicates an important project date.",
          "Task Due Date: Indicates when a task is due.",
          "Completed: Green styling identifies completed events.",
          "Today's date is highlighted.",
          "The selected date has a separate highlight.",
          "Up to two events are displayed directly inside a date cell.",
          "If more events exist, a +more indicator displays the remaining count.",
        ],
      },
      {
        icon: "📂",
        title: "Explore Project Roadmaps",
        description:
          "Projects with a start date and deadline appear in every month between those dates.",
        steps: [
          "Find Projects Active in the selected month.",
          "Review the project name, start date and deadline.",
          "Check Overall Project Task Progress.",
          "Review the This Month task count.",
          "Check completed and remaining task counts.",
          "Click Open Project to view the project's details.",
        ],
        example:
          "If a project starts in January and its deadline is in March, it appears in January, February and March.",
      },
      {
        icon: "📝",
        title: "View Tasks in Project Roadmaps",
        description:
          "Each project roadmap displays tasks scheduled during the selected month.",
        steps: [
          "Find Tasks Due in the project roadmap.",
          "Review each task's title.",
          "Check its status and priority.",
          "Review its due date.",
          "Click Manage Task to open the My Tasks page.",
          "Project progress is calculated using all tasks linked to that project.",
        ],
      },
      {
        icon: "🔎",
        title: "Explore Event Filters",
        description:
          "Use event filters to find the type of work you want to review.",
        steps: [
          "All: Display all matching events.",
          "Projects: Display project start dates and deadlines.",
          "Tasks: Display task due dates.",
          "Upcoming: Display future events that are not completed.",
          "Overdue: Display past events that are not completed.",
          "Completed: Display completed events.",
          "Your selected project filter also applies to these results.",
        ],
      },
      {
        icon: "📋",
        title: "Monthly and Daily Schedule",
        description:
          "The schedule section displays matching events in a detailed list.",
        steps: [
          "Month View displays matching events for the selected month.",
          "Click a calendar date to open its Day View.",
          "Day View displays events scheduled for that date.",
          "Use View Month to return to the monthly schedule.",
          "Check the event title, date, status and priority.",
          "Click View Project to open project details.",
          "Click View Tasks to open the My Tasks page.",
        ],
      },
      {
        icon: "📌",
        title: "Selected Date Overview",
        description: "Day View also groups tasks by their associated projects.",
        steps: [
          "Select a date in the calendar.",
          "Find the Tasks by Project section.",
          "Review the projects that have tasks due on that date.",
          "Check each task's title and status.",
          "Click Open Project to visit the associated project.",
        ],
      },
      {
        icon: "⚠️",
        title: "Loading and Error Messages",
        description:
          "The Calendar provides feedback when data is being loaded or an error occurs.",
        steps: [
          "Loading your calendar appears while project and task data is being fetched.",
          "If loading fails, review the displayed error message.",
          "Click Retry Loading to fetch the data again.",
          "If no events match your selection, try another date, month or filter.",
        ],
      },
      {
        icon: "💡",
        title: "Important Calendar Information",
        description:
          "Understand how project dates and progress are calculated.",
        steps: [
          "A project's Start Date is used when available.",
          "If Start Date is missing, the project creation date is used.",
          "Project timelines require both a start date and a deadline.",
          "Monthly task lists use task due dates.",
          "Project progress uses all tasks linked to the project, not only the current month's tasks.",
        ],
      },
    ],
    tip: "Review your monthly workload, identify upcoming deadlines and use the daily schedule to keep track of important project activities.",
  },

  aiAssistant: {
    title: "AI Assistant Guide",
    subtitle:
      "Learn how to use AI tools to plan projects, generate tasks, understand progress and identify project risks.",
    sections: [
      {
        title: "What is AI Workspace?",
        description:
          "AI Workspace provides five AI-powered tools to help you plan projects, organize tasks and understand your project performance. It uses your project information to generate useful suggestions and reports.",
        bullets: [
          "Generate a complete project roadmap from an idea.",
          "Break an existing project into actionable tasks.",
          "Generate a detailed project progress summary.",
          "Discover project risks and improvement opportunities.",
          "Analyze overall project health using a health score.",
        ],
      },
      {
        title: "1. Project Planner",
        description:
          "Project Planner helps you convert a new idea into a structured project roadmap.",
        bullets: [
          "Enter your project idea.",
          "Describe the problem, target users and project goals.",
          "Enter your preferred technology stack.",
          "Click Generate Project Roadmap.",
          "Review the generated project overview and key objectives.",
          "Explore recommended features and technology choices.",
          "Review project phases, durations and deliverables.",
          "Understand potential challenges and their mitigation strategies.",
          "Check the suggested project timeline.",
          "Use Copy Complete Plan to copy the generated roadmap.",
        ],
        example:
          "Idea: Smart Campus Management System. Description: A platform for students and colleges to manage academic activities and campus information.",
      },
      {
        title: "2. Task Breakdown",
        description:
          "Task Breakdown analyzes an existing project and suggests actionable tasks based on its details and existing task titles.",
        bullets: [
          "Select a project from the project dropdown.",
          "Click Generate Tasks.",
          "Review the suggested task titles and descriptions.",
          "Check task priority, estimated days and task order.",
          "Already existing task titles are identified and cannot be selected again.",
          "Use Select All or Deselect All to manage task selection.",
          "Select the tasks you want to add.",
          "Click Confirm & Save Selected Tasks.",
          "Confirm the save operation.",
        ],
        example:
          "For an e-commerce project, AI may suggest tasks such as building product listing, creating cart functionality and implementing checkout.",
        tip: "Always review AI-generated suggestions before saving. Selected tasks are created with Todo status.",
      },
      {
        title: "3. Project Summary",
        description:
          "Project Summary creates an intelligence report using your saved project and task records.",
        bullets: [
          "Select the project you want to analyze.",
          "Click Generate Summary.",
          "Review project status, priority, deadline and your access role.",
          "Check total tasks, completed tasks, in-progress tasks and Todo tasks.",
          "Understand overdue and unassigned task counts.",
          "Review the task completion percentage.",
          "Read the AI-generated project summary.",
          "Explore identified blockers and recommended next steps.",
          "Review overdue and unassigned tasks.",
          "Check team workload and individual task distribution.",
          "Explore actual task records, including status, priority and assignments.",
        ],
        tip: "Use this report to understand project progress and identify work that needs attention.",
      },
      {
        title: "4. AI Insights",
        description:
          "AI Insights analyzes project records to identify risks, quick wins and practical improvement opportunities.",
        bullets: [
          "Select a project.",
          "Click Analyze My Project.",
          "Review the project health assessment.",
          "Check total, completed, in-progress, overdue and unassigned tasks.",
          "Explore recommended actions.",
          "Read the reason behind each recommendation.",
          "Check the suggested action and its priority.",
          "Review Quick Wins for useful improvements.",
          "Explore Risks to Watch for possible project problems.",
        ],
        tip: "Use AI Insights to identify areas that may need improvement before they become bigger problems.",
      },
      {
        title: "5. Project Health",
        description:
          "Project Health Analyzer evaluates project performance using actual project and task information.",
        bullets: [
          "Select a project.",
          "Click Analyze Project Health.",
          "Review the overall health score out of 100.",
          "Understand the reported health status.",
          "Check the task completion percentage.",
          "Review total, completed, in-progress, Todo, overdue and unassigned tasks.",
          "Explore identified project strengths.",
          "Review concerns that may need attention.",
          "Read the deadline analysis.",
          "Check recommended actions and their priorities.",
          "Review the analysis source and report notes.",
        ],
        tip: "Check project health regularly to understand potential concerns and track areas that need improvement.",
      },
      {
        title: "How to Select a Project",
        description:
          "The Project Planner works with a new idea, while the other four AI tools analyze an existing project.",
        bullets: [
          "Open any AI tool other than Project Planner.",
          "Find the Select a Project dropdown.",
          "Choose the project you want to analyze.",
          "Generate the report or suggestions.",
          "When you switch projects, previously displayed reports and task selections are cleared.",
        ],
      },
      {
        title: "Understanding AI Results",
        description:
          "AI-generated content is provided to support your project decisions.",
        bullets: [
          "Generated roadmaps are suggestions, not automatically created projects.",
          "Task Breakdown does not save suggestions automatically.",
          "You choose which suggested tasks should be saved.",
          "Project Summary, AI Insights and Project Health generate reports without automatically changing project records.",
          "Review generated information before using it to make project decisions.",
        ],
      },
      {
        title: "Loading and Error Messages",
        description:
          "AI Workspace provides feedback while loading projects and generating reports.",
        bullets: [
          "A loading overlay appears while AI processes your request.",
          "Loading messages explain the current processing stage.",
          "Elapsed time shows how long the request has been running.",
          "Success messages confirm when results are ready.",
          "Error messages explain when a request cannot be completed.",
          "If your login session expires, you will be redirected to the login page.",
          "If you have no projects, create one before using project-based AI tools.",
        ],
      },
      {
        title: "Important Tips",
        bullets: [
          "Write clear project descriptions for more useful suggestions.",
          "Select the correct project before generating reports.",
          "Review suggested tasks before saving them.",
          "Use Project Summary to understand actual project progress.",
          "Use AI Insights to discover possible risks and quick wins.",
          "Use Project Health to review the overall condition of your project.",
          "AI recommendations are suggestions. You remain responsible for project decisions.",
        ],
      },
    ],
    tip: "Use all five AI tools together to plan projects, organize tasks, understand progress and make better project decisions.",
  },

  aiIntelligence: {
    title: "AI Intelligence Center Guide",
    subtitle:
      "Understand your project, team workload, risks and recommended actions.",
    sections: [
      {
        title: "What is AI Intelligence Center?",
        content:
          "AI Intelligence Center analyzes your selected project's data and provides useful information about team workload, project risks, daily priorities and recommended actions. It has four different modules.",
      },
      {
        title: "1. Team Intelligence",
        content:
          "Team Intelligence helps you understand how work is distributed among team members.",
        points: [
          "Team Members: Total members working on the project.",
          "Total Tasks: Total tasks in the project.",
          "Open Tasks: Tasks that are not completed.",
          "Unassigned Tasks: Tasks that do not have a team member assigned.",
          "Team Workload: Shows each member's total, completed, in-progress, to-do and overdue tasks.",
          "Unassigned Tasks: Lists tasks that still need a team member.",
          "Team Insights: Shows important team-related observations and warnings.",
        ],
      },
      {
        title: "2. Risk Predictor",
        content:
          "Risk Predictor analyzes project progress and identifies possible deadline and task-related risks.",
        points: [
          "Risk Score: Displays the project's risk score out of 100.",
          "Days Remaining: Shows the remaining time until the project deadline.",
          "Overdue Tasks: Shows tasks that have passed their due dates.",
          "Completion: Displays the project's completion percentage.",
          "Project Deadline: Shows the current project deadline and risk level.",
          "Overdue Tasks: Lists delayed tasks.",
          "Upcoming Tasks: Shows tasks approaching their due dates.",
          "Risk Factors: Explains important factors that may affect project progress.",
        ],
      },
      {
        title: "3. Daily Briefing",
        content:
          "Daily Briefing gives you a quick overview of your project's current work and priorities.",
        points: [
          "Today's Project Briefing: Shows the project name, date and status.",
          "Total Tasks: Displays all project tasks.",
          "Due Today: Shows tasks due today.",
          "Overdue: Shows delayed tasks.",
          "High Priority: Counts high-priority tasks.",
          "Unassigned: Counts tasks without an assigned member.",
          "Recently Created: Shows recently added tasks.",
          "Today's Priorities: Lists important tasks with their priority and reason.",
          "Recently Created Tasks: Displays recently added tasks and their status.",
          "AI Recommendations: Provides suggestions based on project information.",
        ],
      },
      {
        title: "4. AI Action Center",
        content:
          "AI Action Center provides suggested actions that can help improve project task management.",
        points: [
          "Recommendations: Shows the number of suggested actions.",
          "Available Members: Shows members available for task assignment.",
          "Permission: Shows whether you have Owner or View Only access.",
          "Recommended Actions: Displays task-related suggestions with reasons and priorities.",
          "Select Team Member: Choose a member for an available recommendation.",
          "Approve & Assign: Confirms and assigns the recommended task to the selected member.",
        ],
      },
      {
        title: "How to Use AI Action Center",
        points: [
          "Open the AI Action Center tab.",
          "Review the recommended task and its reason.",
          "Select an available team member.",
          "Click Approve & Assign.",
          "Confirm the assignment when the confirmation message appears.",
          "After successful execution, the module refreshes its analysis.",
        ],
        content:
          "Only users with project-owner permission can execute the recommended assignment. Other users can view recommendations but cannot execute them.",
      },
      {
        title: "How to Select a Project",
        points: [
          "Use the project dropdown at the top of the page.",
          "Select the project you want to analyze.",
          "The selected module automatically loads its analysis.",
          "Switch between the four tabs to explore different information.",
          "Click Refresh to reload the current module's analysis.",
        ],
      },
      {
        title: "Understanding Loading and Messages",
        points: [
          "Analyzing project data: The system is loading the selected module's information.",
          "Error Message: Appears when project analysis or an action fails.",
          "Success Message: Confirms that an action was completed successfully.",
          "Empty Message: Appears when there is no information to display.",
        ],
      },
      {
        title: "Important Tips",
        points: [
          "Select the correct project before reviewing its information.",
          "Review team workload to identify unassigned tasks.",
          "Check Risk Predictor regularly to monitor possible project delays.",
          "Use Daily Briefing to understand important tasks.",
          "Review AI recommendations before approving an assignment.",
          "AI analysis provides suggestions based on available project data. Review the information before taking action.",
        ],
      },
    ],
    tip: "Use all four modules regularly to understand team workload, monitor project risks, review daily priorities and manage recommended task assignments.",
  },

  analytics: {
    title: "Advanced Analytics Guide",
    subtitle:
      "Understand workspace performance, task progress, team workload and project health.",
    sections: [
      {
        title: "What is Advanced Analytics?",
        content:
          "Advanced Analytics provides a detailed overview of your DevFlow AI workspace using actual project and task data. It helps you understand productivity, team performance, project completion and possible risks.",
      },
      {
        title: "1. Workspace Overview",
        content: "The top section provides a quick summary of your workspace.",
        points: [
          "Projects: Shows the total number of accessible projects.",
          "Tasks: Shows the total number of tasks.",
          "Team Members: Shows the number of team members in the current analytics data.",
          "Workspace Completion: Displays the overall task completion percentage.",
          "Live Database Metrics: Indicates that the metrics come from your workspace data.",
        ],
      },
      {
        title: "2. Refresh and Export",
        points: [
          "Refresh Data: Reloads the latest analytics information.",
          "Export Analytics Report: Downloads an analytics report as a CSV file.",
          "The CSV report includes overview metrics, team workload and project health information.",
          "The export button becomes available when analytics data has loaded.",
        ],
      },
      {
        title: "3. Analytics Controls",
        content:
          "Use these filters to control which information appears in the analytics dashboard.",
        points: [
          "Date Range: Select Last 7 Days, Last 30 Days or Last 90 Days.",
          "Project: Select a particular project or All Accessible Projects.",
          "Team Member: Filter analytics for a particular team member or view all members.",
          "Reset Filters: Restores the default 30-day range and clears project and member filters.",
          "Changing filters automatically reloads the analytics data.",
        ],
      },
      {
        title: "4. Performance Overview",
        content: "These cards display important workspace performance metrics.",
        points: [
          "Total Projects: Number of accessible projects.",
          "Total Tasks: Number of tasks in the selected analytics range.",
          "Completed Tasks: Tasks successfully completed.",
          "Pending Tasks: Tasks waiting to get started.",
          "In Progress: Tasks currently being worked on.",
          "Overdue Tasks: Open tasks that have passed their due dates.",
          "Completion Rate: Percentage of completed tasks.",
          "Unassigned Tasks: Open tasks without an assigned team member.",
        ],
      },
      {
        title: "5. Task Status Distribution",
        content:
          "The pie chart shows how tasks are distributed across different statuses.",
        points: [
          "Todo: Tasks waiting to start.",
          "In Progress: Tasks currently being worked on.",
          "Completed: Tasks that have been finished.",
          "Each status also displays its task count and percentage.",
          "If no tasks are available, an empty-state message is displayed.",
        ],
      },
      {
        title: "6. Productivity Trend",
        content:
          "The productivity chart shows task completions using their actual recorded completion dates.",
        points: [
          "Recorded Completions: Displays the number of tasks completed in the selected range.",
          "Line Chart: Shows how task completions change over time.",
          "Date Range: The chart follows your selected analytics range.",
          "Historical Data: If actual completion-date history is unavailable, the page explains why instead of creating estimated historical data.",
        ],
      },
      {
        title: "7. Team Workload Intelligence",
        content:
          "This section helps you understand how tasks are distributed across project team members.",
        points: [
          "Team Members: Shows the number of accessible team members.",
          "Unassigned Open Tasks: Shows tasks that still need an owner.",
          "Assigned Tasks: Shows the total tasks assigned across team members.",
          "Workload Comparison: A stacked bar chart compares completed, in-progress and Todo tasks.",
          "Individual Performance: Displays each member's name, role and email.",
          "Assigned: Total tasks assigned to the member.",
          "Completed: Number of completed tasks.",
          "In Progress: Tasks currently being worked on.",
          "Todo: Tasks waiting to start.",
          "Overdue: Open tasks past their due dates.",
          "Workload: Displays the member's workload status and completion percentage.",
        ],
      },
      {
        title: "8. Unassigned Work",
        content:
          "This section lists open tasks that do not currently have an assigned team member.",
        points: [
          "Task Title: Identifies the unassigned task.",
          "Due Date: Displays the task deadline.",
          "Status: Shows the current task status.",
          "Priority: Shows the task priority.",
          "This section is hidden when a specific team member filter is selected.",
        ],
      },
      {
        title: "9. Project Performance and Health",
        content:
          "This section helps you compare project progress and monitor project health.",
        points: [
          "Completion Comparison: A bar chart compares completion percentages across projects.",
          "Project Health Monitor: Displays the health status of each project.",
          "On Track: The project is progressing normally.",
          "Needs Attention: The project may require attention.",
          "At Risk: The project has potential problems that need review.",
          "Insufficient Data: There is not enough information to determine project health.",
          "Deadline: Displays the project deadline and remaining or overdue days.",
          "Task Completion: Shows the project's completion percentage.",
          "Total: Total project tasks.",
          "Done: Completed tasks.",
          "Pending: Tasks that are not completed.",
          "Overdue: Open tasks past their due dates.",
        ],
      },
      {
        title: "10. Smart Project Insights",
        content:
          "Smart Project Insights displays observations generated from the current analytics data.",
        points: [
          "High Priority: Important issues that may need immediate attention.",
          "Attention: Warnings that should be reviewed.",
          "Insight: General observations about project activity.",
          "Positive: Highlights positive project conditions.",
          "Metric: Displays an additional related measurement when available.",
          "Recommended Action: Suggests what you can do based on the insight.",
        ],
      },
      {
        title: "11. Analytics Methodology",
        content:
          "DevFlow AI uses different data rules for different analytics sections.",
        points: [
          "KPI cards and task status distribution use tasks created within the selected date range.",
          "Productivity uses actual recorded task completion dates.",
          "Team workload represents the current task snapshot.",
          "Project health represents the current task snapshot.",
          "Missing historical completion dates are not estimated or fabricated.",
        ],
      },
      {
        title: "12. Loading and Error Messages",
        points: [
          "Analyzing Your Workspace: Analytics information is being loaded.",
          "Analytics could not be loaded: An error occurred while fetching analytics data.",
          "Try Again: Attempts to load the analytics information again.",
          "Empty States: Explain when there is not enough project or task data to display a section.",
        ],
      },
      {
        title: "Important Tips",
        points: [
          "Use date filters to compare workspace activity across different periods.",
          "Select a project to focus on its performance.",
          "Use the team member filter to review individual workload.",
          "Check overdue and unassigned tasks regularly.",
          "Review project health to identify projects needing attention.",
          "Export the CSV report when you need an offline copy of the analytics data.",
          "Analytics is based on available workspace records, so keep project and task information updated.",
        ],
      },
    ],
    tip: "Use Advanced Analytics regularly to monitor productivity, understand team workload and identify projects that need attention.",
  },
};

function PageGuide({ isOpen, onClose, guideKey = "dashboard" }) {
  const guide = guides[guideKey];

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  if (!guide) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 p-3 backdrop-blur-[3px] sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-[1.5rem] border border-[#EDE3DA] bg-[#FFFEFC] shadow-2xl sm:rounded-[2rem]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#EEE7E0] bg-[#F8F3EE] px-5 py-5 sm:px-8 sm:py-6">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#8B5E3C] shadow-sm">
              <span>✦</span>
              DEVFLOW AI HELP CENTER
            </div>

            <h2 className="text-2xl font-bold text-[#392B23] sm:text-3xl">
              {guide.title}
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#89796D]">
              {guide.subtitle}
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close guide"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E9DED4] bg-white text-lg text-[#796657] transition hover:bg-[#F0E6DD]"
          >
            ✕
          </button>
        </div>

        {/* Guide Content */}
        <div className="overflow-y-auto px-5 py-6 sm:px-8 sm:py-7">
          <div className="space-y-5">
            {guide.sections.map((section, index) => {
              let description = "";
              let steps = [];

              if (section.description) {
                description = section.description;
              } else if (section.content) {
                description = section.content;
              }

              if (section.steps) {
                steps = section.steps;
              } else if (section.points) {
                steps = section.points;
              } else if (section.bullets) {
                steps = section.bullets;
              }

              return (
                <section
                  key={section.title}
                  className="rounded-2xl border border-[#EEE7E0] bg-white p-4 transition hover:border-[#DCC8B8] sm:p-5"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5EDE6] text-xl">
                      {section.icon}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[#392B23] sm:text-lg">
                          {section.title}
                        </h3>

                        <span className="rounded-full bg-[#F8F3EE] px-2 py-1 text-[10px] font-bold text-[#9B765B]">
                          STEP {index + 1}
                        </span>
                      </div>

                      <p className="mt-2 text-sm leading-6 text-[#82766C]">
                        {description}
                      </p>

                      <ul className="mt-4 space-y-2.5">
                        {steps.map((step, stepIndex) => (
                          <li
                            key={stepIndex}
                            className="flex items-start gap-3 text-sm leading-6 text-[#594B41]"
                          >
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F3E9DF] text-[10px] font-bold text-[#8B5E3C]">
                              {stepIndex + 1}
                            </span>

                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>

                      {section.example && (
                        <div className="mt-4 rounded-xl border border-[#EADCCF] bg-[#FAF6F2] p-3">
                          <p className="text-xs font-bold text-[#8B5E3C]">
                            PRACTICAL EXAMPLE
                          </p>

                          <p className="mt-1 text-sm leading-6 text-[#594B41]">
                            {section.example}
                          </p>
                        </div>
                      )}

                      {section.warning && (
                        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3">
                          <p className="text-xs font-bold text-amber-800">
                            IMPORTANT
                          </p>

                          <p className="mt-1 text-sm leading-6 text-amber-800">
                            {section.warning}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>

          {/* Final Tip */}
          <div className="mt-6 rounded-2xl border border-[#E5D3C3] bg-[#F7F0E9] p-5">
            <div className="flex items-center gap-2">
              <span className="text-xl">💡</span>
              <h3 className="font-bold text-[#6B4932]">Pro Tip</h3>
            </div>

            <p className="mt-2 text-sm leading-6 text-[#796657]">{guide.tip}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#EEE7E0] bg-white px-5 py-4 sm:px-8">
          <p className="text-xs text-[#A3978D]">DevFlow AI · Page Help Guide</p>

          <button
            onClick={onClose}
            className="rounded-xl bg-[#8B5E3C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5C3B28]"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

export default PageGuide;
