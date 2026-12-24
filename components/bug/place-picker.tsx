"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Search } from "lucide-react";
import { FIELD } from "@/components/form-styles";
import {
  BUG_AREAS,
  findPlaces,
  type BugArea,
  type BugPlace,
} from "@/data/bug-places";

const PLACE_MAX = 80;

const CHIP =
  "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-cyan";

/** Pick a map from the list or type any other place. `area` null = all of them. */
export function PlacePicker({
  value,
  area,
  onChange,
  onArea,
}: {
  value: string;
  area: BugArea | null;
  onChange: (place: string) => void;
  onArea: (area: BugArea | null) => void;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  /** The words searched for; a picked place is no search, so opening the list again shows everything. */
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const list = useRef<HTMLDivElement>(null);

  const found = findPlaces(query, area);
  const groups = new Map<string, { place: BugPlace; index: number }[]>();
  found.forEach((place, index) => {
    const group = groups.get(place.group) ?? [];
    group.push({ place, index });
    groups.set(place.group, group);
  });
  const shown = open && found.length > 0;

  const pick = (place: BugPlace) => {
    onChange(place.label);
    setQuery("");
    setActive(-1);
    setOpen(false);
  };

  const move = (index: number) => {
    setActive(index);
    list.current
      ?.querySelector(`[data-index="${index}"]`)
      ?.scrollIntoView({ block: "nearest" });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!shown) {
        setOpen(true);
        return;
      }
      const step = e.key === "ArrowDown" ? 1 : -1;
      move((Math.max(active, step > 0 ? -1 : 0) + step + found.length) % found.length);
    } else if (e.key === "Enter" && shown && found[active]) {
      e.preventDefault(); // pick, do not send the form
      pick(found[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div>
      <fieldset className="mx-0 mt-0 mb-2.5 border-0 p-0">
        <legend className="mb-2 p-0 text-sm font-bold text-white">
          Lỗi này xảy ra ở đâu?
        </legend>
        <div className="flex flex-wrap gap-2">
          {[{ id: null, label: "Tất cả" }, ...BUG_AREAS].map((option) => (
            <label
              key={option.label}
              className={`${CHIP} ${
                area === option.id
                  ? "border-cyan bg-cyan/15 text-cyan"
                  : "border-line bg-card text-slate-300 hover:border-slate-500"
              }`}
            >
              <input
                type="radio"
                name="area"
                className="sr-only"
                checked={area === option.id}
                onChange={() => {
                  onArea(option.id);
                  setActive(-1);
                }}
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-3.5 left-3.5 h-4.5 w-4.5 text-muted"
        />
        <input
          role="combobox"
          aria-label="Tìm map, chế độ hoặc tự nhập nơi xảy ra lỗi"
          aria-expanded={shown}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={
            shown && active >= 0 ? `${id}-${active}` : undefined
          }
          autoComplete="off"
          required
          maxLength={PLACE_MAX}
          placeholder="Tìm map, chế độ hoặc tự nhập"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setQuery(e.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onClick={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          className={`pl-10 ${FIELD}`}
        />
        {shown && (
          <div
            ref={list}
            id={`${id}-list`}
            role="listbox"
            aria-label="Nơi xảy ra lỗi"
            // The field keeps the focus, so a click lands before its blur closes the list.
            onMouseDown={(e) => e.preventDefault()}
            className="absolute z-20 mt-1.5 max-h-72 w-full overflow-y-auto rounded-xl border border-line bg-surface p-1.5 shadow-2xl shadow-black/50"
          >
            {[...groups].map(([name, places]) => (
              <div key={name} role="group" aria-label={name}>
                <p
                  aria-hidden
                  className="m-0 px-2.5 pt-2 pb-1 text-[11px] font-bold tracking-wider text-muted uppercase"
                >
                  {name}
                </p>
                {places.map(({ place, index }) => (
                  <div
                    key={place.label}
                    id={`${id}-${index}`}
                    data-index={index}
                    role="option"
                    aria-selected={place.label === value}
                    onClick={() => pick(place)}
                    className={`cursor-pointer rounded-lg px-2.5 py-2 text-sm text-slate-200 hover:bg-white/5 ${
                      index === active ? "bg-cyan/15 text-cyan" : ""
                    }`}
                  >
                    {place.label}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
      <p className="mt-2 mb-0 text-xs text-muted">
        Không thấy nơi cần tìm? Cứ gõ tên và gửi, không cần chọn trong danh
        sách.
      </p>
    </div>
  );
}
