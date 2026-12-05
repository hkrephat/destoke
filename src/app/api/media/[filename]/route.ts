import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";

const UPLOAD_ROOT_DIR = "E:\\parsonal-dont open\\server";

const MIME_BY_EXT: Record<string, string> = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mov": "video/quicktime",
};

export async function GET(
    _req: NextRequest,
    context: { params: Promise<{ filename: string }> }
) {
    try {
        const { filename } = await context.params;
        const decodedName = decodeURIComponent(filename);
        const safeName = path.basename(decodedName);

        if (!safeName || safeName !== decodedName) {
            return NextResponse.json(
                { error: "Invalid file name." },
                { status: 400 }
            );
        }

        const fullPath = path.join(UPLOAD_ROOT_DIR, safeName);
        const ext = path.extname(safeName).toLowerCase();
        const contentType = MIME_BY_EXT[ext] || "application/octet-stream";

        const fileBuffer = await readFile(fullPath);

        return new NextResponse(fileBuffer, {
            status: 200,
            headers: {
                "Content-Type": contentType,
                "Cache-Control": "public, max-age=3600",
            },
        });
    } catch {
        return NextResponse.json(
            { error: "Media file not found." },
            { status: 404 }
        );
    }
}