"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";

const MAX_IMAGES = 6;

type ImageItem = {
  id: string;
  url: string;
};

function randomId() {
  return Math.random().toString(36).slice(2, 10);
}

function readLocalImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read that image."));
    reader.readAsDataURL(file);
  });
}

async function compressLocalImage(file: File) {
  const dataUrl = await readLocalImage(file);
  if (typeof document === "undefined") return dataUrl;
  const image = document.createElement("img");
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error("Could not read that image."));
    image.src = dataUrl;
  });
  const max = 1200;
  const scale = Math.min(1, max / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d");
  if (!context) return dataUrl;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

function PreviewImage({ src }: { src: string }) {
  if (src.startsWith("data:") || src.startsWith("blob:")) {
    // Local preview files stay in the browser as data URLs.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className="h-full w-full object-cover" />;
  }
  return <Image src={src} alt="" fill sizes="140px" className="object-cover" />;
}

export function ImageDropzone({
  initialUrls,
  onChange,
}: {
  initialUrls: string[];
  onChange: (urls: string[]) => void;
}) {
  const [items, setItems] = useState<ImageItem[]>(
    initialUrls.filter(Boolean).map((url) => ({ id: randomId(), url })),
  );
  const [dragActive, setDragActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const publish = useCallback(
    (next: ImageItem[]) => {
      setItems(next);
      onChange(next.map((item) => item.url));
    },
    [onChange],
  );

  async function addFiles(files: FileList | File[]) {
    const remaining = MAX_IMAGES - items.length;
    const chosen = [...files].filter((file) => file.type.startsWith("image/")).slice(0, Math.max(0, remaining));
    if (chosen.length === 0) return;
    setBusy(true);
    try {
      const added: ImageItem[] = [];
      for (const file of chosen) {
        added.push({ id: randomId(), url: await compressLocalImage(file) });
      }
      publish([...items, ...added]);
    } finally {
      setBusy(false);
    }
  }

  function removeItem(id: string) {
    publish(items.filter((item) => item.id !== id));
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {items.map((item) => (
          <div key={item.id} className="relative aspect-square overflow-hidden rounded-md bg-zinc-100">
            <PreviewImage src={item.url} />
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              aria-label="Remove image"
              className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-xs text-white hover:bg-black/80"
            >
              ✕
            </button>
          </div>
        ))}

        {items.length < MAX_IMAGES ? (
          <div
            onDragEnter={(event) => {
              event.preventDefault();
              setDragActive(true);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={(event) => {
              event.preventDefault();
              setDragActive(false);
            }}
            onDrop={(event) => {
              event.preventDefault();
              setDragActive(false);
              void addFiles(event.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className={`flex aspect-square cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed p-2 text-center transition-colors ${
              dragActive ? "border-sky-deep bg-sky-pale" : "border-line hover:border-ink"
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              className="hidden"
              onChange={(event) => {
                if (event.target.files) void addFiles(event.target.files);
                event.target.value = "";
              }}
            />
            <span className="text-[11px] font-medium text-muted">
              {busy ? "Adding…" : dragActive ? "Drop images" : "Drag & drop or click"}
            </span>
          </div>
        ) : null}
      </div>
      <p className="text-[11px] text-muted">{items.length}/{MAX_IMAGES} images — preview stays in this browser.</p>
    </div>
  );
}
