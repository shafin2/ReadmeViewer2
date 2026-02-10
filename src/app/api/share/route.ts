import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import dbConnect from "@/lib/mongodb";
import Share from "@/lib/models/Share";

export async function POST(request: NextRequest) {
  try {
    const { content } = await request.json();

    if (!content) {
      return NextResponse.json({ error: "Content is required" }, { status: 400 });
    }

    await dbConnect();

    const shareId = nanoid(10);
    const share = await Share.create({
      shareId,
      content,
    });

    return NextResponse.json({ shareId: share.shareId });
  } catch (error) {
    console.error("Error creating share:", error);
    return NextResponse.json({ error: "Failed to create share" }, { status: 500 });
  }
}
