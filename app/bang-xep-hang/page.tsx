import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Trophy } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { medalOf } from "@/data/ladder";
import { TANK_ROSTER } from "@/data/tank-roster";
import {
  PAGE_METADATA,
  SITE_URL,
  absoluteUrl,
  buildPageMetadata,
} from "@/data/seo";
import { getLadder, type LadderRow } from "@/lib/game-api";

export const metadata: Metadata = buildPageMetadata(PAGE_METADATA.leaderboard);

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Trang chủ",
      item: SITE_URL,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: PAGE_METADATA.leaderboard.title,
      item: absoluteUrl(PAGE_METADATA.leaderboard.path),
    },
  ],
};

const TANKS = new Map(TANK_ROSTER.map((tank) => [tank.id, tank]));
/** Gold, silver and bronze for the first three places. */
const PLACE_COLORS = ["text-gold", "text-slate-300", "text-orange-400"];

function PlayerRow({ row }: { row: LadderRow }) {
  const medal = medalOf(row.section);
  const tank = row.tankId === null ? undefined : TANKS.get(row.tankId);
  const top = PLACE_COLORS[row.rank - 1];
  return (
    <tr className={`border-t border-line ${top ? "bg-white/5" : ""}`}>
      <td className={`px-2 py-2.5 sm:px-3 text-center font-black ${top ?? "text-muted"}`}>
        {row.rank}
      </td>
      <th
        scope="row"
        className="px-2 py-2.5 sm:px-3 text-left font-bold wrap-anywhere text-white"
      >
        {row.name}
      </th>
      <td className="hidden px-2 py-2.5 sm:px-3 text-center text-slate-300 sm:table-cell">
        {row.level}
      </td>
      <td className="px-2 py-2.5 sm:px-3">
        {medal && (
          <span className="flex items-center gap-2 whitespace-nowrap text-slate-200">
            <Image
              src={medal.image}
              alt=""
              width={32}
              height={32}
              className="h-8 w-8 object-contain"
            />
            {medal.name}
          </span>
        )}
      </td>
      <td className="px-2 py-2.5 sm:px-3 text-right font-bold text-cyan">
        {row.points.toLocaleString("vi-VN")}
      </td>
      <td className="hidden px-2 py-2.5 sm:px-3 text-slate-300 md:table-cell">
        {tank && (
          <span className="flex items-center gap-2">
            {tank.image && (
              <Image src={tank.image} alt="" width={32} height={32} />
            )}
            {tank.name}
          </span>
        )}
      </td>
    </tr>
  );
}

export default async function LeaderboardPage() {
  const ladder = await getLadder();
  const season = String(ladder?.season ?? "");

  return (
    <main className="mx-auto max-w-4xl px-4 pt-8 pb-16 sm:px-6">
      <JsonLd data={breadcrumbJsonLd} />
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-cyan no-underline hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Quay lại trang chủ</span>
      </Link>

      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-bold text-gold">
          <Trophy className="h-3.5 w-3.5" />
          Đấu Xếp Hạng
        </span>
        <h1 className="mt-2 mb-2 text-3xl font-extrabold text-white sm:text-4xl">
          Bảng Xếp Hạng RANK Bang Bang
        </h1>
        {ladder && (
          <p className="m-0 text-base text-slate-300">
            Mùa {ladder.seasonNumber} · tháng {season.slice(4)}/
            {season.slice(0, 4)} · {ladder.total.toLocaleString("vi-VN")} người
            chơi
          </p>
        )}
      </div>

      {!ladder ? (
        <p className="rounded-2xl border border-line bg-card p-6 text-center text-slate-300">
          Chưa tải được bảng xếp hạng, thử lại sau ít phút.
        </p>
      ) : ladder.rows.length === 0 ? (
        <p className="rounded-2xl border border-line bg-card p-6 text-center text-slate-300">
          Mùa mới vừa bắt đầu, chưa có ai lên hạng.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-card">
          <table className="w-full border-collapse text-sm">
            <caption className="sr-only">
              Top {ladder.rows.length} người chơi Xếp Hạng mùa này
            </caption>
            <thead className="text-xs font-bold tracking-wider text-muted uppercase">
              <tr>
                <th scope="col" className="px-2 py-3 sm:px-3 text-center">Hạng</th>
                <th scope="col" className="px-2 py-3 sm:px-3 text-left">Người chơi</th>
                <th scope="col" className="hidden px-2 py-3 sm:px-3 text-center sm:table-cell">Cấp</th>
                <th scope="col" className="px-2 py-3 sm:px-3 text-left">Huy chương</th>
                <th scope="col" className="px-2 py-3 sm:px-3 text-right">Điểm</th>
                <th scope="col" className="hidden px-2 py-3 sm:px-3 text-left md:table-cell">Xe chính</th>
              </tr>
            </thead>
            <tbody>
              {ladder.rows.map((row) => (
                <PlayerRow key={row.rank} row={row} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
