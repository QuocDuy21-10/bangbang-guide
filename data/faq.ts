import { GAME_DISPLAY_HOST } from "@/data/game-content";

export const FAQ_ITEMS = [
  {
    question: "BangBang Flash là gì?",
    answer: `BangBang Flash (hay Bang Bang Flash) là phiên bản game bắn tăng BangBang chơi trực tiếp trên trình duyệt tại ${GAME_DISPLAY_HOST}. Bạn điều khiển những chiếc xe tăng có kỹ năng riêng, đấu PvP hoặc cùng đồng đội săn Boss PvE, không cần cài file nặng.`,
  },
  {
    question: "Chơi BangBang Flash có mất phí không?",
    answer:
      "Không. Đây là dự án học tập phi thương mại, hoàn toàn miễn phí: không thu phí, không có cổng nạp thẻ và không mua bán vật phẩm bằng tiền thật.",
  },
  {
    question: "Chơi game bắn tăng BangBang trên điện thoại như thế nào?",
    answer:
      "Mở game bằng Safari (iPhone) hoặc Chrome (Android), rồi thêm vào màn hình chính để chơi toàn màn hình như một ứng dụng (PWA). Xem hướng dẫn từng bước ở trang Cài đặt PWA.",
  },
  {
    question: "Điều khiển xe tăng trên máy tính ra sao?",
    answer:
      "Trên PC bạn di chuyển, ngắm bắn và tung kỹ năng bằng bàn phím và chuột. Bảng phím tắt đầy đủ nằm ở trang Hướng dẫn chơi.",
  },
  {
    question: "BangBang Flash có những chế độ chơi nào?",
    answer:
      "Game có đấu trường PvP, phó bản và Boss PvE cùng bạn bè, cùng nhiệm vụ ngày để kiếm vàng nâng cấp xe tăng. Chi tiết xem ở trang Hướng dẫn chơi.",
  },
] as const;
