import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { canAccessDashboard, type Role } from "@/lib/rbac";
import { saveUploadedMedia } from "@/lib/media-upload-server";
import {
  statusForMediaUploadError,
  validateMediaUploadForm,
} from "@/lib/media-upload";

/**
 * Single-image Media Library upload (one file per request).
 * The browser resizes/re-encodes on-device and sends at most the server
 * ceiling per file; the server still validates and generates sharp variants.
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!canAccessDashboard(session.user.role as Role | undefined)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json({ error: "Expected multipart form data with a 'file' field." }, { status: 400 });
    }

    const parsed = validateMediaUploadForm(formData);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: parsed.status });
    }

    const mediaRow = await saveUploadedMedia({
      file: parsed.file,
      alt: parsed.alt,
      folder: parsed.folder,
      uploadedBy: session.user.id,
    });

    revalidatePath("/dashboard/media");
    return NextResponse.json({ media: mediaRow }, { status: 201 });
  } catch (error) {
    console.error("Error uploading media:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: statusForMediaUploadError(message) });
  }
}
