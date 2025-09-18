import ThermoLeaderboard from "../components/ThermoLeaderboard";

const DATA = [
  {
    rank: 1,
    player_name: "کامران اداوی",
    final_score: 3200,
    completion_time: "35m12s",
    achieved_at: "2025-09-18T14:15:22Z",
  },
  {
    rank: 2,
    player_name: "مهدی خوش طینت",
    final_score: 3100,
    completion_time: "38m45s",
    achieved_at: "2025-09-18T13:45:33Z",
  },
  {
    rank: 3,
    player_name: "علی عباسی",
    final_score: 2847,
    completion_time: "47m32s",
    achieved_at: "2025-09-18T15:23:10Z",
  },
  {
    rank: 4,
    player_name: "نگار محمدی",
    final_score: 2847,
    completion_time: "47m32s",
    achieved_at: "2025-09-18T15:23:10Z",
  },
  {
    rank: 5,
    player_name: "نگار محمدی",
    final_score: 2847,
    completion_time: "47m32s",
    achieved_at: "2025-09-18T15:23:10Z",
  },
  {
    rank: 6,
    player_name: "نگار محمدی",
    final_score: 2847,
    completion_time: "47m32s",
    achieved_at: "2025-09-18T15:23:10Z",
  },

  // ... up to 10
];

export default function LeaderboardPage() {
  return (
    <div className="h-screen w-screen bg-slate-50">
      <ThermoLeaderboard
        title="۱۰ نفر برتر "
        entries={DATA}
        rtl={false} // set true if your UI is Persian/RTL
      />
    </div>
  );
}
