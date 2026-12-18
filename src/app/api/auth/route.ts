import { NextRequest, NextResponse } from "next/server";
import { createAdminToken, verifyAdminPassword } from "@/lib/store";

export async function POST(request: NextRequest) {
  try {
    const { password } = (await request.json()) as { password?: string };
    if (!password || !verifyAdminPassword(password)) {
      return NextResponse.json(
        { error: "Invalid password. Please try again." },
        { status: 401 }
      );
    }
    const token = createAdminToken();
    return NextResponse.json({ token }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Authentication error" },
      { status: 400 }
    );
  }
}
