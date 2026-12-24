import { getBugHunters } from "@/lib/game-api";

/** Gold, silver and bronze for the first three places. */
const PLACE_COLORS = ["text-gold", "text-slate-300", "text-orange-400"];
const HEAD = "px-2 py-3 sm:px-3";
const CELL = "px-2 py-2.5 sm:px-3";
const NOTE =
  "m-0 rounded-2xl border border-line bg-card p-6 text-center text-slate-300";

export async function HuntersBoard() {
  const board = await getBugHunters();
  if (!board)
    return (
      <p className={NOTE}>Chưa tải được bảng vinh danh, thử lại sau ít phút.</p>
    );
  if (board.rows.length === 0)
    return (
      <p className={NOTE}>Chưa có lỗi nào được duyệt. Hãy là người đầu tiên!</p>
    );
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-card">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">
          Người chơi có nhiều lỗi được duyệt nhất
        </caption>
        <thead className="text-xs font-bold tracking-wider text-muted uppercase">
          <tr>
            <th scope="col" className={`${HEAD} text-center`}>Hạng</th>
            <th scope="col" className={`${HEAD} text-left`}>Người chơi</th>
            <th scope="col" className={`${HEAD} text-right`}>Tổng lỗi</th>
            <th scope="col" className={`${HEAD} text-right`}>Chờ sửa</th>
            <th scope="col" className={`${HEAD} text-right`}>Đang sửa</th>
            <th scope="col" className={`${HEAD} text-right`}>Đã sửa</th>
          </tr>
        </thead>
        <tbody>
          {board.rows.map((row) => {
            const top = PLACE_COLORS[row.rank - 1];
            return (
              <tr
                key={row.rank}
                className={`border-t border-line ${top ? "bg-white/5" : ""}`}
              >
                <td className={`${CELL} text-center font-black ${top ?? "text-muted"}`}>
                  {row.rank}
                </td>
                <th scope="row" className={`${CELL} text-left font-bold wrap-anywhere text-white`}>
                  {row.name}
                  <span className="block text-xs font-medium text-muted">
                    Cấp {row.level}
                  </span>
                </th>
                <td className={`${CELL} text-right font-bold text-cyan`}>{row.total}</td>
                <td className={`${CELL} text-right text-slate-300`}>{row.waiting}</td>
                <td className={`${CELL} text-right text-gold`}>{row.fixing}</td>
                <td className={`${CELL} text-right text-emerald-300`}>{row.fixed}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
