import { NextRequest, NextResponse } from "next/server";
import {
  readEngagementData,
  writeEngagementData,
  verifyAdminToken,
} from "@/lib/store";
import { EngagementSiteData } from "@/types/engagement";

export async function GET() {
  try {
    const data = await readEngagementData();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("Failed to read engagement data:", error);
    return NextResponse.json(
      { error: "Failed to load engagement memories" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.replace(/^Bearer\s+/i, "");
    if (!verifyAdminToken(token)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as EngagementSiteData;
    const saved = await writeEngagementData(body);
    return NextResponse.json(saved, { status: 200 });
  } catch (error) {
    console.error("Failed to save engagement data:", error);
    return NextResponse.json(
      { error: "Failed to save engagement memories" },
      { status: 500 }
    );
  }
}
