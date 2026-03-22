import { NextRequest, NextResponse } from "next/server";

const FOLLOWED_USERS = new Set<string>();

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;

  const wasFollowing = FOLLOWED_USERS.has(username);
  if (wasFollowing) {
    FOLLOWED_USERS.delete(username);
  } else {
    FOLLOWED_USERS.add(username);
  }

  return NextResponse.json({ isFollowing: !wasFollowing });
}
