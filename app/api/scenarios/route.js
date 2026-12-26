
import { sql } from "@/lib/db";

// GET: Retrieve all saved scenarios
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
const id = searchParams.get("id");

if (id) {
  const scenarios = await sql`
    SELECT id, scenario_name, scenario_data, created_at
    FROM scenarios
    WHERE id = ${id}
  `;

  if (scenarios.length === 0) {
    return Response.json(
      { success: false, message: "Scenario not found" },
      { status: 404 }
    );
  }

  return Response.json({
    success: true,
    scenario: scenarios[0]
  });
}

const scenarios = await sql`
  SELECT id, scenario_name, scenario_data, created_at
  FROM scenarios
  ORDER BY created_at DESC
`;

    return Response.json({ success: true, scenarios });
  } catch (error) {
    console.error("Fetch scenarios error:", error);
    return Response.json(
      { success: false, message: "Failed to fetch scenarios" },
      { status: 500 }
    );
  }
}

// POST: Save a new scenario
export async function POST(request) {
  try {
    const body = await request.json();
    const { scenarioName, scenarioData } = body;

    if (!scenarioName || !scenarioData) {
      return Response.json(
        { success: false, message: "Scenario name and data are required" },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();

    const result = await sql`
      INSERT INTO scenarios (id, scenario_name, scenario_data)
      VALUES (
        ${id},
        ${scenarioName},
        ${JSON.stringify(scenarioData)}::jsonb
      )
      RETURNING id, scenario_name, scenario_data, created_at
    `;

    return Response.json(
      { success: true, scenario: result[0] },
      { status: 201 }
    );
  } catch (error) {
    console.error("Save scenario error:", error);
    return Response.json(
      { success: false, message: "Failed to save scenario" },
      { status: 500 }
    );
  }
}
// DELETE: Remove a saved scenario
export async function DELETE(request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return Response.json(
        { success: false, message: "Scenario ID is required" },
        { status: 400 }
      );
    }

    await sql`
      DELETE FROM scenarios
      WHERE id = ${id}
    `;

    return Response.json({
      success: true,
      message: "Scenario deleted successfully"
    });

  } catch (error) {
    console.error("Delete scenario error:", error);

    return Response.json(
      { success: false, message: "Failed to delete scenario" },
      { status: 500 }
    );
  }
}
