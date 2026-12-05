import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const UPLOAD_ROOT_DIR = "E:\\parsonal-dont open\\server";

const ALLOWED_MIME_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "video/mp4",
    "video/webm",
    "video/quicktime",
]);

const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024; // 100 MB

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get("file");

        if (!file || !(file instanceof File)) {
            return NextResponse.json(
                { error: "No file provided." },
                { status: 400 }
            );
        }

        if (!ALLOWED_MIME_TYPES.has(file.type)) {
            return NextResponse.json(
                { error: `Unsupported file type: ${file.type}` },
                { status: 400 }
            );
        }

        if (file.size > MAX_FILE_SIZE_BYTES) {
            return NextResponse.json(
                { error: "File exceeds the 100 MB limit." },
                { status: 400 }
            );
        }

        await mkdir(UPLOAD_ROOT_DIR, { recursive: true });

        const originalName = file.name || "upload";
        const ext =
            path.extname(originalName).toLowerCase() ||
            (file.type.startsWith("video/") ? ".mp4" : ".png");
        const baseName = path
            .basename(originalName, path.extname(originalName))
            .replace(/[^a-zA-Z0-9_-]/g, "_")
            .slice(0, 40);

        const safeFileName = `${Date.now()}-${baseName || "media"}${ext}`;
        const targetPath = path.join(UPLOAD_ROOT_DIR, safeFileName);

        const bytes = Buffer.from(await file.arrayBuffer());
        await writeFile(targetPath, bytes);

        const kind = file.type.startsWith("video/") ? "video" : "image";
        const url = `/api/media/${encodeURIComponent(safeFileName)}`;

        return NextResponse.json({
            url,
            kind,
            fileName: safeFileName,
            size: file.size,
            mimeType: file.type,
        });
    } catch (err) {
        const message =
            err instanceof Error ? err.message : "Upload failed on PC server folder.";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}