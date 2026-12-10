import { describe, expect, it } from "vitest";
import { MOCK_TRAINING_PROGRAMS } from "../../src/features/recruitment/training/services/mockTrainingData.js";

describe("Training catalogue mock data", () => {
  it("matches the programme details shown in the training visual", () => {
    expect(
      MOCK_TRAINING_PROGRAMS.map(
        ({ title, category, itemCount, itemUnit, duration, level }) => [
          title,
          category,
          `${itemCount} ${itemUnit}`,
          duration,
          level,
        ],
      ),
    ).toEqual([
      [
        "API Testing Essentials",
        "Software testing",
        "6 modules",
        "4 hours",
        "Intermediate",
      ],
      [
        "Data Analytics with Excel",
        "Data skills",
        "8 lessons",
        "5 hours",
        "Beginner",
      ],
      [
        "Effective Communication",
        "Communication",
        "5 lessons",
        "3 hours",
        "Intermediate",
      ],
      [
        "Project Management Fundamentals",
        "Project delivery",
        "7 modules",
        "6 hours",
        "Intermediate",
      ],
      [
        "Cybersecurity Awareness",
        "Security essentials",
        "4 modules",
        "2 hours",
        "Beginner",
      ],
      [
        "Advanced Excel for Finance",
        "Financial modelling",
        "9 lessons",
        "7 hours",
        "Intermediate",
      ],
      [
        "Design Thinking Workshop",
        "Innovation",
        "3 sessions",
        "4 hours",
        "Beginner",
      ],
      [
        "Business Writing Skills",
        "Writing",
        "5 lessons",
        "3 hours",
        "Intermediate",
      ],
      [
        "Cloud Fundamentals",
        "Cloud computing",
        "8 modules",
        "6 hours",
        "Beginner",
      ],
      [
        "Managing Difficult Conversations",
        "People leadership",
        "4 lessons",
        "3 hours",
        "Intermediate",
      ],
    ]);
  });

  it("uses the API programme details and response task shown in the training visuals", () => {
    const apiProgram = MOCK_TRAINING_PROGRAMS.find(
      ({ id }) => id === "api-testing",
    );
    const responseTask = apiProgram.tasks[1];

    expect(apiProgram.detailTaskCount).toBe(6);
    expect(apiProgram.programmeTasks).toEqual([
      {
        title: "Send your first GET and POST requests",
        status: "Completed",
      },
      {
        title: "Validate status codes and response body",
        status: "In Progress",
      },
      {
        title: "Write automated test scripts",
        status: "Yet To Start",
      },
    ]);
    expect(apiProgram.studyMaterials).toEqual([
      { type: "PDF", title: "API Testing Guide", action: "View" },
      {
        type: "LINK",
        title: "Postman Learning Resources",
        action: "Open",
      },
    ]);
    expect(responseTask).toMatchObject({
      type: "written",
      title: "Validate Response Body",
      category: "API Validation",
      responsePlaceholder:
        "Describe the validation performed, findings and completed task...",
      sampleResponse:
        "Validated the employee API response in Postman. Verified required fields, data types, field values and JSON structure. All expected fields were present and correctly formatted. No discrepancies were identified during validation.",
      sampleSupportingDocument:
        "https://company.sharepoint.com/sites/API-Testing/Response-Validation-Report",
    });
    expect(responseTask.expectedOutcomes).toHaveLength(3);
    expect(responseTask.feedback).toMatchObject({
      employeeName: "John Doe",
      employeeId: "ZeAI001",
      status: "Reviewed",
      reviewer: "Maya Chen",
      score: 4,
      scoreOutOf: 5,
      scorePercent: 80,
      title: "Detailed Feedback - Validate Response Body",
      message:
        "You demonstrated a strong understanding of the leadership concepts and effectively applied them throughout the programme. Your ability to communicate clearly, take initiative and collaborate with others was commendable. Continue focusing on strategic decision-making and proactively handling challenging situations to improve further.",
    });
  });
});
