export interface UploadedMediaResult {
    url: string;
    kind: "image" | "video";
    fileName: string;
    size: number;
    mimeType: string;
}

export async function uploadMediaToPcServer(
    file: File
): Promise<UploadedMediaResult> {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
    });

    const data = (await res.json()) as UploadedMediaResult & { error?: string };
    if (!res.ok) {
        throw new Error(data.error || "Failed to upload file.");
    }

    return data;
}