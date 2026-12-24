export type BugArea = "pvp" | "pve" | "fun" | "other";

export const BUG_AREAS: { id: BugArea; label: string }[] = [
  { id: "pvp", label: "PvP" },
  { id: "pve", label: "PvE" },
  { id: "fun", label: "Giải trí" },
  { id: "other", label: "Khác" },
];

export interface BugPlace {
  area: BugArea;
  group: string;
  /** What the report stores: at most 80 characters, unique in the list. */
  label: string;
}

/** Map and mode names as the game client shows them (i18n/maps.json, ui/pve_hall_atlas.gd). */
const PVP: Record<string, string[]> = {
  "Tính Điểm": [
    "Maya Tiên Tri", "Băng Thiên Tuyết Địa", "Fastfood", "Hoang Dã Đại Địa",
    "Stars war", "Bò sữa chạy nhanh", "Sấm Vang Dội", "Trạm Cực Địa",
    "Pháo Đài Star", "Khu Mỏ Bức Xạ", "Trại Gỗ Rừng Thông",
  ],
  "Cứ Điểm": [
    "Việt Dã", "Cổ mộ Ai Cập", "Trung Tâm Chuyển Hàng", "Chiến Khu Tử Vong",
    "Bão Cát",
  ],
  "Căn Cứ": [
    "Tranh đoạt mỏ khoáng", "Di chỉ Maya", "Trấn Nhỏ Mặt Trời",
    "Địa cực DOTA", "Lô Cốt Pháo Đài 3C",
  ],
  "Sinh Tử": ["Mỏ Khoáng Sụp Đổ", "Thành Tận Thế"],
  "Hộ Tống": ["Cuộc Chiến Tử Thần"],
  "Chế độ": ["Đấu Xếp Hạng", "Đấu Team", "Lãnh Thổ Chiến"],
};

/** Every map from chapter 2 on also has a hard version. */
const PVE: Record<string, string[]> = {
  "Chương 1": [
    "Lính Đánh Thuê Gian Ác", "Tấn Công Sấm Sét", "Trận Chiến Quyết Liệt",
    "Mỏ Vàng", "Anh Hùng Cứu Mỹ Nhân",
  ],
  "Chương 2": [
    "Rời Trại Tập Trung", "Thoát Trong Gang Tấc", "Thoát khỏi hang cọp",
    "Tàu Ngầm Đáng Sợ", "Con Đường Anh Hùng", "Nhện VS Tank",
  ],
  "Chương 3": [
    "Triệt Hạ Cường Địch", "Bảo Vệ Cầu", "Xe Lửa Cuồng Bạo",
    "Cuộc Chiến Bờ Biển", "Phá Hủy Đạn Đạo", "Chiến Hạm Trọng Yếu",
  ],
  "Chương 4": [
    "Phi Trường Gặp Nạn", "Tập Kích Trạm Xe", "Trận Đánh Giông Bão",
    "Khu Rừng Dã Chiến", "Vào Hang Cọp", "Tank Cuồng Bạo",
  ],
  "Chương 5": [
    "Bị Xâm Nhập", "Ứng Cứu Sinh Tử", "Đoạt Trạm Không Gian",
    "Vùng Phản Công", "Đại Chiến Ngoài Hành Tinh", "Lần Đầu Dẫn Binh",
  ],
  "Chương 6": [
    "Giải Cứu Nữ Vương", "Tốc Độ Tử Thần", "Chiến binh Sith", "Nhà Tù Thép",
    "Nhân Bản Vô Tính", "Bá Tước Bóng Đêm",
  ],
  "Chương 7": [
    "Resident Evil", "Tìm Kiếm Bệnh Dịch", "Lính Sinh Hóa", "Thành Phố Chết",
    "Redbee", "Sống Hay Chết",
  ],
  "Chương 8": [
    "Sa Mạc Tử Thần", "Căn Cứ Sa Mạc", "Bình Minh Đỏ", "Trở Về",
    "Bóng Tối Căn Cứ", "Nguồn Gốc Hủy Diệt",
  ],
  "Chương 9": ["Mê Cung Kinh Hồn", "Nữ Thần Báo Thù"],
  "Phó Bản Đội": ["Luyện Ngục Hồn", "Vực Sâu Hành Tinh"],
};

const list = (area: BugArea, group: string, labels: string[]): BugPlace[] =>
  labels.map((label) => ({ area, group, label }));

export const BUG_PLACES: BugPlace[] = [
  ...Object.entries(PVP).flatMap(([group, names]) =>
    list(
      "pvp",
      group,
      group === "Chế độ" ? names : names.map((name) => `${name} (${group})`)
    )
  ),
  ...Object.entries(PVE).flatMap(([group, names]) =>
    list(
      "pve",
      group,
      names.flatMap((name) =>
        group === "Chương 1"
          ? [`${name} (${group})`]
          : [`${name} (${group})`, `${name} (${group}, Khó)`]
      )
    )
  ),
  ...list(
    "pve",
    "Bí Cảnh Vũ Trụ",
    Array.from({ length: 30 }, (_, i) => `Bí Cảnh Vũ Trụ No.${i + 1}`)
  ),
  ...list("pve", "Boss thế giới", ["Boss thế giới"]),
  ...list("fun", "Giải trí", [
    "Vui Vẻ", "Hỏa Lực", "Đấu Cầu Lửa", "MOBA 5v5", "Lửa Trại",
  ]),
  ...list("other", "Màn hình khác", [
    "Đăng nhập", "Sảnh", "Kho đồ", "Nhà xe", "Cửa hàng", "Trợ thủ", "Guild",
    "Hòm thư", "Trò chuyện", "Luyện tập",
  ]),
];

/** "Đảo Mỏ" → "dao mo", so players may search without accents. */
const plain = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase();

const SEARCHABLE = BUG_PLACES.map((place) => ({
  place,
  text: plain(place.label),
}));

/** Places whose name holds every word typed, in any order; all of them for an empty query. */
export function findPlaces(query: string, area: BugArea | null): BugPlace[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  return SEARCHABLE.filter(
    ({ place, text }) =>
      (area === null || place.area === area) &&
      words.every((word) => text.includes(word))
  ).map(({ place }) => place);
}
