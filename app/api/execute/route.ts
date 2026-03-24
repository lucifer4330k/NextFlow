import { NextResponse } from "next/server";
import { tasks } from "@trigger.dev/sdk/v3";
import { z } from "zod";

const executeSchema = z.object({
  taskId: z.string().min(1, "taskId is required"),
  payload: z.record(z.any()),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    
    const parsed = executeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.format() }, { status: 400 });
    }

    const { taskId, payload } = parsed.data;

    // Trigger the task
    const run = await tasks.trigger<any>(taskId, payload);

    return NextResponse.json({ runId: run.id });
  } catch (error: any) {
    console.error("Execution error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
