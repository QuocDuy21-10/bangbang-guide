import { getGameDisplayHost, getGameUrl } from "@/lib/env";

export const GAME_URL = getGameUrl();
export const GAME_DISPLAY_HOST = getGameDisplayHost();

export interface TankSkill {
  key: string;
  name: string;
  description: string;
}

export interface TankItem {
  id: string;
  name: string;
  subtitle: string;
  role: "Sát thương" | "Đỡ đòn" | "Hỗ trợ / Khống chế";
  roleColor: string;
  image: string;
  description: string;
  stats: {
    attack: number;
    defense: number;
    speed: number;
  };
  skills: TankSkill[];
}

export const TANKS: TankItem[] = [
  {
    id: "iron-man",
    name: "Iron Tank",
    subtitle: "Chiến giáp Lò phản ứng",
    role: "Sát thương",
    roleColor: "from-red-500 to-amber-500",
    image: "/images/tanks/tank-iron.png",
    description:
      "Linh hoạt, dồn sát thương tầm trung cực nhanh với tia năng lượng từ lõi ngực và mưa tên lửa định hướng.",
    stats: { attack: 90, defense: 65, speed: 82 },
    skills: [
      {
        key: "Chuột trái",
        name: "Đạn Repulsor",
        description: "Bắn đạn năng lượng tốc độ cao theo hướng ngắm.",
      },
      {
        key: "Q",
        name: "Tên lửa tầm nhiệt",
        description: "Phóng loạt tên lửa nhỏ tự tìm mục tiêu ở gần.",
      },
      {
        key: "E",
        name: "Tăng tốc phản lực",
        description: "Lướt nhanh né đạn và tăng tốc độ di chuyển trong 3 giây.",
      },
      {
        key: "Space",
        name: "Unibeam Hủy diệt",
        description: "Bắn chùm tia laser cực đại xuyên thẳng nhiều mục tiêu.",
      },
    ],
  },
  {
    id: "thunder",
    name: "Thunder Tank",
    subtitle: "Tia chớp Điện quang",
    role: "Hỗ trợ / Khống chế",
    roleColor: "from-amber-400 to-cyan-400",
    image: "/images/tanks/tank-thunder.png",
    description:
      "Nhanh nhẹn bậc nhất chiến trường, chuyên gây choáng và làm chậm đội hình địch bằng những cú giật sét liên hoàn.",
    stats: { attack: 78, defense: 58, speed: 95 },
    skills: [
      {
        key: "Chuột trái",
        name: "Tia sét nhỏ",
        description: "Bắn cầu điện tốc độ cao gây sát thương phép.",
      },
      {
        key: "Q",
        name: "Lưới điện từ",
        description: "Tạo vùng điện trường làm chậm và gây sát thương liên tục.",
      },
      {
        key: "E",
        name: "Bước nhảy Ánh sáng",
        description: "Dịch chuyển chớp nhoáng qua địa hình hoặc né chiêu.",
      },
      {
        key: "Space",
        name: "Sấm sét 100.000V",
        description: "Giật sét diện rộng làm choáng toàn bộ địch xung quanh.",
      },
    ],
  },
  {
    id: "gundam",
    name: "Gundam Mecha",
    subtitle: "Xạ thủ Viễn kích",
    role: "Sát thương",
    roleColor: "from-sky-500 to-indigo-500",
    image: "/images/tanks/tank-gundam.png",
    description:
      "Cỗ máy chiến đấu tầm xa với khẩu súng trường chùm tia chính xác, cực mạnh trong các pha cấu rỉa và hạ gục Boss.",
    stats: { attack: 95, defense: 60, speed: 74 },
    skills: [
      {
        key: "Chuột trái",
        name: "Đạn Beam",
        description: "Đạn năng lượng tầm xa với độ chính xác cao.",
      },
      {
        key: "Q",
        name: "Kiếm ánh sáng",
        description: "Chém sóng năng lượng đẩy lùi kẻ địch áp sát.",
      },
      {
        key: "E",
        name: "Khóa mục tiêu",
        description: "Tăng tầm bắn và tỷ lệ chí mạng cho các phát bắn tiếp theo.",
      },
      {
        key: "Space",
        name: "Đại bác Buster",
        description: "Tụ năng lượng bắn tia hủy diệt tầm siêu xa.",
      },
    ],
  },
  {
    id: "panda",
    name: "Panda Tank",
    subtitle: "Hộ vệ Thiết giáp",
    role: "Đỡ đòn",
    roleColor: "from-emerald-500 to-teal-400",
    image: "/images/tanks/tank-panda.png",
    description:
      "Lá chắn vững chắc cho đồng đội với lượng máu dồi dào, khiên phản sát thương và khả năng mở giao tranh cực tốt.",
    stats: { attack: 68, defense: 96, speed: 62 },
    skills: [
      {
        key: "Chuột trái",
        name: "Pháo Trúc Xanh",
        description: "Bắn đạn hạng nặng gây sát thương lan nhẹ.",
      },
      {
        key: "Q",
        name: "Khiên Bất Hoại",
        description: "Bật lá chắn hấp thụ sát thương cho bản thân.",
      },
      {
        key: "E",
        name: "Lăn tròn Công phá",
        description: "Lao vào đội hình địch và hất tung mục tiêu.",
      },
      {
        key: "Space",
        name: "Địa chấn Thái cực",
        description: "Dậm mạnh xuống đất gây choáng và giảm giáp diện rộng.",
      },
    ],
  },
];

export interface BannerSlide {
  id: string;
  badge: string;
  title: string;
  description: string;
  image: string;
  ctaLabel: string;
  ctaHref: string;
}

export const BANNER_SLIDES: BannerSlide[] = [
  {
    id: "arena-pvp",
    badge: "Đấu Trường Thời Gian Thực",
    title: "Chiến trường PvP 1v1, 2v2 & 5v5 Kịch tính",
    description:
      "Phối hợp cùng đồng đội, tận dụng địa hình, bụi cỏ và căn góc tung chiêu cuối chuẩn xác để giành chiến thắng.",
    image: "/images/banner-pvp.jpg",
    ctaLabel: "Vào trận ngay",
    ctaHref: GAME_URL,
  },
  {
    id: "boss-raid",
    badge: "Phó Bản PvE Co-op",
    title: "Săn Boss Khổng Lồ — Cày Nguyên Liệu Nâng Cấp",
    description:
      "Lập tổ đội vượt qua các ải Robot, né tia laser của Boss và thu thập trang bị, mảnh ghép nâng cấp Tank hoàn toàn miễn phí.",
    image: "/images/banner-boss.jpg",
    ctaLabel: "Xem hướng dẫn chơi",
    ctaHref: "/huong-dan-choi",
  },
  {
    id: "hero-flash",
    badge: "Chơi Mượt Trên Trình Duyệt & Mobile",
    title: "Ký Ức Tuổi Thơ — Không Cần Cài Đặt Phức Tạp",
    description:
      "Mở trình duyệt là chơi ngay trên PC, hoặc cài về màn hình chính điện thoại (PWA) để trải nghiệm toàn màn hình mượt mà.",
    image: "/images/hero-banner.jpg",
    ctaLabel: "Cài lên điện thoại",
    ctaHref: "/cai-dat-pwa",
  },
];

export interface ActivityItem {
  id: string;
  title: string;
  tag: string;
  description: string;
}

export const ACTIVITIES: ActivityItem[] = [
  {
    id: "pvp",
    title: "Đấu Trường PvP & Xếp Hạng",
    tag: "Đối kháng",
    description:
      "Tham gia các trận đấu 1v1, 2v2 hoặc 5v5 theo thời gian thực để thử thách kỹ năng điều khiển và leo bảng xếp hạng.",
  },
  {
    id: "pve",
    title: "Chiến Dịch & Phó Bản Săn Boss",
    tag: "PvE Co-op",
    description:
      "Vượt ải cốt truyện, đối đầu đội quân Robot và Boss khổng lồ cùng bạn bè để nhận vàng và nguyên liệu cường hóa.",
  },
  {
    id: "guild",
    title: "Bang Hội & Sư Đồ",
    tag: "Cộng đồng",
    description:
      "Kết bạn, lập tổ đội càn quét phó bản, tham gia chiến trường Bang hội và hỗ trợ người chơi mới làm quen chiến trường.",
  },
  {
    id: "events",
    title: "Sự Kiện & Nhiệm Vụ Ngày",
    tag: "Miễn phí 100%",
    description:
      "Hoàn thành nhiệm vụ hàng ngày để mở khóa Tank mới, nhận trang bị và quà tặng — không cần nạp thẻ.",
  },
];

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
}

export const FEATURES: FeatureItem[] = [
  {
    id: "upgrade",
    title: "Cường hóa & Tiến hóa Tank",
    description:
      "Nâng cấp các bộ phận như Pháo đài, Thiết giáp, Động cơ, Rada và tiến hóa cấp sao để bứt phá sức mạnh.",
  },
  {
    id: "web-first",
    title: "Chơi ngay trên Web (HTML5)",
    description: `Không cần Flash Player hay cài file nặng máy, chỉ cần truy cập ${GAME_DISPLAY_HOST} là chiến được ngay.`,
  },
  {
    id: "mobile-pwa",
    title: "Hỗ trợ Mobile PWA Toàn Màn Hình",
    description:
      "Thêm game vào màn hình chính iPhone hoặc Android để mở nhanh như ứng dụng gốc, ẩn thanh địa chỉ.",
  },
  {
    id: "fair-play",
    title: "Cân bằng & Phi thương mại",
    description:
      "Mọi người chơi đều bình đẳng: không bán sức mạnh bằng tiền thật, thắng bại quyết định bởi kỹ năng và đồng đội.",
  },
];

export const CONTROLS_PC = [
  { keys: "W A S D / Phím mũi tên", action: "Di chuyển xe tăng 8 hướng" },
  { keys: "Di chuyển chuột", action: "Xoay nòng pháo ngắm bắn" },
  { keys: "Chuột trái", action: "Bắn đạn thường" },
  { keys: "Q / E", action: "Kích hoạt 2 kỹ năng chiến đấu" },
  { keys: "Space", action: "Tung Chiêu Cuối (Ultimate)" },
  { keys: "1 / 2 / 3", action: "Sử dụng vật phẩm hỗ trợ nhanh" },
];

export const CONTROLS_MOBILE = [
  {
    keys: "Joystick bên trái",
    action: "Kéo để điều khiển hướng di chuyển xe tăng",
  },
  {
    keys: "Joystick / Nút bên phải",
    action: "Ngắm hướng bắn và nhả để khai hỏa",
  },
  {
    keys: "Các nút Kỹ năng góc phải",
    action: "Chạm để tung chiêu Q, E và Chiêu cuối",
  },
  {
    keys: "Xoay ngang màn hình",
    action: "Cho góc nhìn rộng và thao tác hai tay thoải mái nhất",
  },
];

export const IMPLEMENTED_TANK_ROSTER = [
  "Iron Man",
  "Pikachu",
  "Gundam",
  "Po (Panda)",
  "Thánh Gióng",
  "Sơn Tinh",
  "Thủy Tinh",
  "Lạc Long Quân",
  "Naruto",
  "Sasuke",
  "Luffy",
  "Zoro",
  "Spider-Man",
  "Batman",
  "Captain",
  "Thor",
  "Hulk",
  "Saitama",
  "Elsa",
  "Quan Công",
  "Triệu Vân",
  "Lữ Bố",
  "Tôn Ngộ Không",
  "Na Tra",
  "Optimus",
  "Transformer",
  "Ghost Rider",
  "Kurumi",
];
