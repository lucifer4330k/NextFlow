import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";

const runSchema = z.object({
  workflowId: z.string(),
  status: z.string(), // "running", "success", "failed"
  scope: z.string(),  // "full", "partial", "single"
  duration: z.number().optional(),
});

export async function POST(req: Request) {
  try {
    const { userId } = auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const body = await req.json();
    const parsed = runSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.format() }, { status: 400 });

    const { workflowId, status, scope, duration } = parsed.data;

    // Verify ownership of the workflow
    const workflow = await prisma.workflow.findUnique({
      where: { id: workflowId }
    });

    if (!workflow || workflow.userId !== userId) {
      return new NextResponse("Unauthorized/Not found", { status: 404 });
    }

    const run = await prisma.workflowRun.create({
      data: {
        workflowId,
        status,
        scope,
        duration
      }
    });

    return NextResponse.json(run);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { userId } = auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    // Fetch all runs for this user's workflows
    const runs = await prisma.workflowRun.findMany({
      where: {
        workflow: { userId }
      },
      include: {
        nodeRuns: true,
        workflow: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(runs);
  } catch (err: any) {
    console.error("PRISMA API ERROR in GET /api/runs:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
