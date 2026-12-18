import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { EngagementSiteData } from "@/types/engagement";
import { DEFAULT_ENGAGEMENT_DATA } from "./defaultData";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "memories.json");

export async function readEngagementData(): Promise<EngagementSiteData> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<EngagementSiteData>;
    return {
      ...DEFAULT_ENGAGEMENT_DATA,
      ...parsed,
      couple: {
        ...DEFAULT_ENGAGEMENT_DATA.couple,
        ...(parsed.couple ?? {}),
      },
      video: {
        ...DEFAULT_ENGAGEMENT_DATA.video,
        ...(parsed.video ?? {}),
      },
      music: {
        ...DEFAULT_ENGAGEMENT_DATA.music,
        ...(parsed.music ?? {}),
      },
      photos: Array.isArray(parsed.photos)
        ? parsed.photos
        : DEFAULT_ENGAGEMENT_DATA.photos,
      highlights: Array.isArray(parsed.highlights)
        ? parsed.highlights
        : DEFAULT_ENGAGEMENT_DATA.highlights,
      timeline: Array.isArray(parsed.timeline)
        ? parsed.timeline
        : DEFAULT_ENGAGEMENT_DATA.timeline,
    };
  } catch {
    await writeEngagementData(DEFAULT_ENGAGEMENT_DATA);
    return DEFAULT_ENGAGEMENT_DATA;
  }
}

export async function writeEngagementData(
  data: EngagementSiteData
): Promise<EngagementSiteData> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
  return data;
}

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "memories2026";
const TOKEN_SECRET =
  process.env.ADMIN_TOKEN_SECRET || "luxury-engagement-3d-secret-key";

export function verifyAdminPassword(password: string): boolean {
  return password === ADMIN_PASSWORD;
}

export function createAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ role: "admin", iat: Date.now() })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", TOKEN_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token: string | null | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", TOKEN_SECRET)
    .update(payload)
    .digest("base64url");
  try {
    return crypto.timingSafeEqual(
      Buffer.from(sig),
      Buffer.from(expectedSig)
    );
  } catch {
    return false;
  }
}
