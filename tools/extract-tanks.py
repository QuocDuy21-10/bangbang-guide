#!/usr/bin/env python3
"""Extract official tank sprites from the game repo into public/images/tanks/.

Sprites come from BangBang_Offline, then from the Godot build for tanks it has no art for.
Also builds data/tank-roster.ts with the 95 tanks documented in BangBang docs-local/remain-pvp.md.
"""

from __future__ import annotations

import json
import os
import re
from pathlib import Path
from typing import Optional

from PIL import Image

REPO_ROOT = Path(__file__).resolve().parent.parent
GAME_WWW = Path("/Users/dinhduy/Workspace/bangbang/BangBang_Offline/www")
GODOT_LOBBY = Path("/Users/dinhduy/Workspace/bangbang/server/godot/a/l")
CATALOG_PATH = GAME_WWW / "html5" / "m7_robo_ui_catalog.json"
GARAGE_PATH = GAME_WWW / "html5" / "m8_garage_catalog.json"
OUT_DIR = REPO_ROOT / "public" / "images" / "tanks"
ATLAS_OUT_DIR = REPO_ROOT / "raw" / "tanks" / "atlases"
ROSTER_OUT_DIR = OUT_DIR / "roster"
ROSTER_TS_PATH = REPO_ROOT / "data" / "tank-roster.ts"

CANVAS_SIZE = 256
PADDING = 12
MIN_FRAME_DIM = 100

FEATURED_TANKS: dict[str, str] = {
    "tank-iron.png": "zh_CN/avatar/gangtiexia03.png",
    "tank-thunder.png": "zh_CN/avatar/leishen03.png",
    "tank-gundam.png": "zh_CN/avatar/gaoda03.png",
    "tank-panda.png": "zh_CN/avatar/gongfuxiongmao03.png",
}

# Verified asset keys for tanks whose microIcon prefix differs from avatar filename.
AVATAR_KEY_OVERRIDES: dict[int, str] = {
    10000071: "zh_CN/avatar/xiaochou03.png",        # Joker
    10000101: "zh_CN/avatar/jujishou03.swf",        # Sniper
    10000107: "zh_CN/avatar/qifeizhixin03.swf",     # Hikari
    10000114: "zh_CN/avatar/heiqi_pf01.swf",        # Night Wing
}

# Tanks present in remain-pvp.md / registry.ts but absent from m8_garage_catalog.json.
EXTRA_TANKS: dict[int, str] = {
    10000068: "Razor",
    10000122: "Lăng Kính",
    10000123: "Lôi Đình",
    10000124: "Vô Hạn",
}


def normalize_to_canvas(img: Image.Image, size: int = CANVAS_SIZE, padding: int = PADDING) -> Image.Image:
    rgba = img.convert("RGBA")
    bbox = rgba.getbbox()
    if bbox:
        rgba = rgba.crop(bbox)

    max_dim = size - padding * 2
    w, h = rgba.size
    if w == 0 or h == 0:
        return Image.new("RGBA", (size, size), (0, 0, 0, 0))

    scale = min(max_dim / w, max_dim / h, 1.35)
    new_w = max(1, round(w * scale))
    new_h = max(1, round(h * scale))
    resized = rgba.resize((new_w, new_h), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.paste(resized, ((size - new_w) // 2, (size - new_h) // 2), resized)
    return canvas


def slugify_asset_key(logical_key: str) -> str:
    stem = Path(logical_key).stem
    return re.sub(r"[^a-z0-9_-]+", "-", stem.lower()).strip("-")


def pick_best_frame(frames: list[dict]) -> Optional[dict]:
    for fr in frames:
        if not fr.get("empty") and fr.get("w", 0) >= MIN_FRAME_DIM and fr.get("h", 0) >= MIN_FRAME_DIM:
            return fr
    return None


def extract_asset_image(entry: dict) -> Optional[Image.Image]:
    """Return a normalized square RGBA sprite from either a direct PNG or SWF atlas entry."""
    derived = entry.get("derived") or {}
    asset = derived.get("asset") or {}
    asset_url = str(asset.get("url") or "")

    if "assets_m7/atlases/" in asset_url:
        frame = pick_best_frame(derived.get("frames") or [])
        if not frame:
            return None
        frame_url = str(frame.get("url") or asset_url)
        src_path = GAME_WWW / frame_url.lstrip("/")
        if not src_path.exists():
            return None
        sx, sy, w, h = int(frame["sx"]), int(frame["sy"]), int(frame["w"]), int(frame["h"])
        with Image.open(src_path) as sheet:
            return normalize_to_canvas(sheet.crop((sx, sy, sx + w, sy + h)))

    url = entry.get("url")
    if url:
        src_path = GAME_WWW / str(url).lstrip("/")
        if src_path.exists():
            with Image.open(src_path) as im:
                return normalize_to_canvas(im)
    return None


def godot_portrait(godot_garage: dict, tank_id: int) -> Optional[Image.Image]:
    """Return the portrait the Godot garage shows for a level 1 tank."""
    # Column 10 of a level row is the skin id, as in client_godot/ui/garage_model.gd exterior().
    skin_id = godot_garage["levels"][str(tank_id)]["1"][10]
    src_path = GODOT_LOBBY / "t" / f"{godot_garage['faces'].get(str(skin_id))}.webp"
    if not src_path.exists():
        return None
    with Image.open(src_path) as im:
        return normalize_to_canvas(im)


def score_candidate(logical_key: str, entry: dict) -> tuple[int, int]:
    """Prefer classic base PNG (03 > 05 > 04 > 01/02) over skin SWF, then larger SWF atlas."""
    stem = Path(logical_key).stem.lower()
    is_png = logical_key.lower().endswith(".png")
    if is_png:
        if stem.endswith("03"):
            return (100, 0)
        if stem.endswith("05"):
            return (90, 0)
        if stem.endswith("04"):
            return (80, 0)
        if "_pf" not in stem:
            return (70, 0)
        return (60, 0)

    # SWF atlas
    derived = entry.get("derived") or {}
    frame = pick_best_frame(derived.get("frames") or [])
    if not frame:
        return (0, 0)
    area = int(frame.get("w", 0)) * int(frame.get("h", 0))
    if stem.endswith("03"):
        return (55, area)
    if stem.endswith("05"):
        return (50, area)
    if "_pf" not in stem:
        return (45, area)
    return (35, area)


def main() -> None:
    with CATALOG_PATH.open("r", encoding="utf-8") as f:
        catalog = json.load(f)
    with GARAGE_PATH.open("r", encoding="utf-8") as f:
        garage = json.load(f)
    with (GODOT_LOBBY / "garage.json").open("r", encoding="utf-8") as f:
        godot_garage = json.load(f)

    assets: dict = catalog.get("assets", {})
    skin_names: dict[str, str] = catalog.get("skinNames", {})

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    ATLAS_OUT_DIR.mkdir(parents=True, exist_ok=True)
    ROSTER_OUT_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Extract the 4 featured classic base tanks
    print("Extracting 4 featured classic tanks...")
    for out_name, asset_key in FEATURED_TANKS.items():
        entry = assets.get(asset_key)
        if not entry:
            continue
        im = extract_asset_image(entry)
        if im:
            dest = OUT_DIR / out_name
            im.save(dest, "PNG", optimize=True)
            print(f"  [OK] {out_name}")

    # 2. Extract usable tank sprite-sheet atlases from assets_m7/atlases/
    print("\nExtracting tank sprites from assets_m7/atlases/...")
    extracted_atlases: list[dict[str, str]] = []
    for logical_key, entry in sorted(assets.items()):
        if "avatar/" not in logical_key:
            continue
        derived = entry.get("derived") or {}
        asset_url = str((derived.get("asset") or {}).get("url") or "")
        if "assets_m7/atlases/" not in asset_url:
            continue
        im = extract_asset_image(entry)
        if not im:
            continue
        m = re.search(r"portrait_(\d+)", asset_url)
        portrait_id = m.group(1) if m else ""
        display_name = skin_names.get(portrait_id) or Path(logical_key).stem
        slug = slugify_asset_key(logical_key)
        out_name = f"{slug}.png"
        im.save(ATLAS_OUT_DIR / out_name, "PNG", optimize=True)
        extracted_atlases.append(
            {
                "id": slug,
                "portraitId": portrait_id,
                "name": display_name,
                "image": f"/images/tanks/atlases/{out_name}",
            }
        )
    with (OUT_DIR / "atlas-manifest.json").open("w", encoding="utf-8") as f:
        json.dump(extracted_atlases, f, ensure_ascii=False, indent=2)
    print(f"  [OK] {len(extracted_atlases)} atlas sprites")

    # 3. Index avatar candidates by alphabetic prefix
    by_prefix: dict[str, list[tuple[str, dict]]] = {}
    for k, v in assets.items():
        if "avatar/" not in k or "micro/" in k:
            continue
        stem = Path(k).stem.lower()
        m = re.match(r"^([a-z]+)", stem)
        if m:
            by_prefix.setdefault(m.group(1), []).append((k, v))

    # 4. Build full 95-tank roster
    print("\nBuilding full 95-tank roster...")
    roster_entries: list[dict] = []

    garage_tanks = {int(tid): tdata for tid, tdata in garage["tanks"].items()}
    garage_tanks.update({tid: {"name": name} for tid, name in EXTRA_TANKS.items()})
    for tid, tdata in garage_tanks.items():
        name = str(tdata.get("name") or f"Xe #{tid}").strip()
        chosen_key: Optional[str] = None

        if tid in AVATAR_KEY_OVERRIDES:
            ok = AVATAR_KEY_OVERRIDES[tid]
            if ok in assets:
                chosen_key = ok
        else:
            mi = str(tdata.get("microIcon") or "")
            stem = Path(mi).stem.lower()
            pref = re.sub(r"(_small|_mini|\d+)$", "", stem)
            cands = by_prefix.get(pref, [])
            if cands:
                cands_sorted = sorted(cands, key=lambda kv: score_candidate(kv[0], kv[1]), reverse=True)
                for ck, cv in cands_sorted:
                    if score_candidate(ck, cv)[0] > 0:
                        chosen_key = ck
                        break

        im = extract_asset_image(assets[chosen_key]) if chosen_key else None
        im = im or godot_portrait(godot_garage, tid)
        if not im:
            raise SystemExit(f"No portrait for tank {tid} ({name})")
        out_name = f"{tid}.png"
        im.save(ROSTER_OUT_DIR / out_name, "PNG", optimize=True)
        roster_entries.append({"id": tid, "name": name, "image": f"/images/tanks/roster/{out_name}"})

    roster_entries.sort(key=lambda x: x["name"].lower())
    print(f"  Total roster: {len(roster_entries)} tanks")

    # Write TypeScript module data/tank-roster.ts
    lines = [
        "// Auto-generated by tools/extract-tanks.py from BangBang docs-local/remain-pvp.md",
        "// and the game's asset catalogs. Do not edit counts manually.",
        "",
        "export interface TankRosterEntry {",
        "  id: number;",
        "  name: string;",
        "  image: string;",
        "}",
        "",
        f"export const TOTAL_GAME_TANKS = {len(roster_entries)};",
        "",
        "export const TANK_ROSTER: TankRosterEntry[] = [",
    ]
    for r in roster_entries:
        lines.append(
            f"  {{ id: {r['id']}, name: {json.dumps(r['name'], ensure_ascii=False)}, image: {json.dumps(r['image'])} }},"
        )
    lines.append("];")
    lines.append("")

    ROSTER_TS_PATH.write_text("\n".join(lines), encoding="utf-8")
    print(f"  [OK] Wrote {ROSTER_TS_PATH}")


if __name__ == "__main__":
    main()
