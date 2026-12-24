"use client";

import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { SECONDARY } from "@/components/form-styles";
import { IMAGE_FILE_MAX, IMAGE_TYPES, shrinkImage } from "@/lib/shrink-image";

export const IMAGES_MAX = 3;

/** A picture ready to be sent, with the object URL of its preview. */
export interface Shot {
  url: string;
  name: string;
  blob: Blob;
}

export function ImagePicker({
  shots,
  onAdd,
  onRemove,
}: {
  shots: Shot[];
  onAdd: (shots: Shot[]) => void;
  onRemove: (shot: Shot) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const room = IMAGES_MAX - shots.length;

  const add = async (files: File[]) => {
    setBusy(true);
    const refused: string[] = [];
    const ready: Shot[] = [];
    for (const file of files) {
      if (ready.length === room)
        refused.push(`${file.name}: mỗi báo cáo tối đa ${IMAGES_MAX} ảnh.`);
      else if (!IMAGE_TYPES.includes(file.type))
        refused.push(`${file.name}: chỉ nhận ảnh JPG, PNG hoặc WebP.`);
      else if (file.size > IMAGE_FILE_MAX)
        refused.push(`${file.name}: ảnh lớn hơn 5 MB.`);
      else
        try {
          const blob = await shrinkImage(file);
          ready.push({ url: URL.createObjectURL(blob), name: file.name, blob });
        } catch {
          refused.push(`${file.name}: không đọc được ảnh này.`);
        }
    }
    onAdd(ready);
    setErrors(refused);
    setBusy(false);
  };

  return (
    <div>
      <p className="mt-0 mb-2 text-sm font-bold text-white">
        Ảnh chụp lỗi{" "}
        <span className="text-xs font-normal text-muted">
          (không bắt buộc, tối đa {IMAGES_MAX} ảnh, mỗi ảnh 5 MB)
        </span>
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {shots.map((shot) => (
          <div key={shot.url} className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element -- a local blob: URL, nothing to optimise */}
            <img
              src={shot.url}
              alt={shot.name}
              className="h-20 w-20 rounded-xl border border-line object-cover"
            />
            <button
              type="button"
              aria-label={`Bỏ ảnh ${shot.name}`}
              onClick={() => onRemove(shot)}
              className="absolute -top-2 -right-2 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-line bg-bg text-white hover:border-red-400 hover:text-red-400"
            >
              <X aria-hidden className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        {room > 0 && (
          <button
            type="button"
            className={SECONDARY}
            disabled={busy}
            onClick={() => input.current?.click()}
          >
            <ImagePlus aria-hidden className="h-4 w-4" />
            {busy ? "Đang xử lý ảnh..." : "Chọn ảnh"}
          </button>
        )}
        <input
          ref={input}
          type="file"
          multiple
          hidden
          accept={IMAGE_TYPES.join()}
          onChange={(e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = ""; // the same file may be picked again
            void add(files);
          }}
        />
      </div>
      <ul
        role="alert"
        className="mt-2 mb-0 list-none space-y-1 p-0 text-sm text-red-400 empty:hidden"
      >
        {errors.map((error) => (
          <li key={error} className="wrap-anywhere">
            {error}
          </li>
        ))}
      </ul>
    </div>
  );
}
