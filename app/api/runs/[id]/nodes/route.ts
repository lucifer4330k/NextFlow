import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";

const nodeSchema = z.object({
  nodeId: z.string(),
  status: z.string(), 
  outputs: z.any().optional(),
  error: z.string().optional(),
});

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const { userId } = auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const runId = params.id;
    
    const body = await req.json();
    const parsed = nodeSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.format() }, { status: 400 });

    const { nodeId, status, outputs, error } = parsed.data;

    // Persist into database
    const nodeExec = await prisma.nodeExecution.create({
      data: {
        workflowRunId: runId,
        nodeId,
        status,
        outputs: outputs ? JSON.parse(JSON.stringify(outputs)) : null,
        error
      }
    });

    return NextResponse.json(nodeExec);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
