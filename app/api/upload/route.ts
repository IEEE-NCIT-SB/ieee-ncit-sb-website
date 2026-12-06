import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { MAX_IMAGE_UPLOAD_BYTES, uploadImage } from "@/lib/rustfs";
import { canAccessDashboard, type Role } from "@/lib/rbac";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!canAccessDashboard(session.user.role as Role | undefined)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No file provided. Upload a file with field name 'file'." },
        { status: 400 },
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "File is empty" },
        { status: 400 },
      );
    }

    if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: `File exceeds maximum size of ${MAX_IMAGE_UPLOAD_BYTES / (1024 * 1024)} MB.` },
        { status: 413 },
      );
    }

    const result = await uploadImage(file);

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Error uploading image:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    );
  }
}
