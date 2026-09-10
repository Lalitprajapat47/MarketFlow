"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { UploadCloud, X, Loader2 } from "lucide-react";

export function ImageUpload({
  name,
  defaultValue,
}: {
  name: string;
  defaultValue?: string | null;
}) {
  const [imageUrl, setImageUrl] = useState<string | null>(defaultValue ?? null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  async function handleFile(file: File) {
    setError(null);

    if (!cloudName || !uploadPreset) {
      setError(
        "Cloudinary isn't configured yet — add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET to .env"
      );
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);

    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: formData }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Upload failed");
      setImageUrl(data.secure_url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      {/* This hidden input is what actually gets submitted with the form */}
      <input type="hidden" name={name} value={imageUrl ?? ""} />

      {imageUrl ? (
        <div className="relative h-40 w-40 overflow-hidden rounded-xl border border-border">
          <Image src={imageUrl} alt="Product" fill className="object-cover" />
          <button
            type="button"
            onClick={() => {
              setImageUrl(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
            className="absolute right-1.5 top-1.5 rounded-full bg-navy-dark/80 p-1 text-white hover:bg-navy-dark"
          >
            <X size={13} />
          </button>
        </div>
      ) : (
        <label className="flex h-40 w-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background text-center transition hover:border-navy">
          {uploading ? (
            <Loader2 size={20} className="animate-spin text-navy" />
          ) : (
            <UploadCloud size={20} className="text-muted-light" />
          )}
          <span className="px-3 text-xs text-muted">
            {uploading ? "Uploading…" : "Click to upload product image"}
          </span>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
        </label>
      )}

      {error && <p className="mt-2 max-w-xs text-xs text-coral">{error}</p>}
      <p className="mt-2 text-xs text-muted-light">Optional — PNG or JPG</p>
    </div>
  );
}
