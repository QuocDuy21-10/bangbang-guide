import { getWheelOdds } from "@/lib/game-api";

/** The odds the game server really draws with. Nothing at all when it does not answer: a guess would be worse. */
export async function OddsTable() {
  const odds = await getWheelOdds();
  if (!odds) return null;
  return (
    <table className="mt-5 w-full border-collapse text-sm">
      <caption className="pb-2 text-left text-xs font-bold tracking-wider text-muted uppercase">
        Tỉ lệ trúng mỗi lượt quay
      </caption>
      <tbody>
        {[...odds.rows]
          .sort((a, b) => a.percent - b.percent)
          .map((row) => (
            <tr key={row.key} className="border-t border-line">
              <th scope="row" className="py-1.5 text-left font-medium text-slate-200">
                {row.name}
              </th>
              <td className="py-1.5 text-right font-bold text-cyan tabular-nums">
                {row.percent.toLocaleString("vi-VN")}%
              </td>
            </tr>
          ))}
      </tbody>
    </table>
  );
}
