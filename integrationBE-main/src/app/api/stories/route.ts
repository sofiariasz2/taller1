import { NextResponse } from "next/server";
import { MOCK_USERS, CURRENT_USER } from "@/lib/mock-data";

export async function GET() {
  const stories = [
    { username: CURRENT_USER.username, avatar: CURRENT_USER.avatar, isOwn: true },
    ...MOCK_USERS.map((u) => ({ username: u.username, avatar: u.avatar, isOwn: false })),
  ];
  return NextResponse.json(stories);
}
