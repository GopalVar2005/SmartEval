import { useEffect, useState } from "react";
import { apiFetch } from "../api/api";
import Navbar from "../components/Navbar";

function GlobalLeaderboard() {
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const data = await apiFetch("/api/student/quizzes/global-leaderboard");
                setLeaderboard(data || []);
            } catch (err) {
                console.error("Failed to load leaderboard", err);
            } finally {
                setLoading(false);
            }
        };
        fetchLeaderboard();
    }, []);

    const getMedal = (index) => {
        if (index === 0) return "🥇";
        if (index === 1) return "🥈";
        if (index === 2) return "🥉";
        return `#${index + 1}`;
    };

    const getRankColor = (index) => {
        if (index === 0) return "bg-yellow-50 border-yellow-300";
        if (index === 1) return "bg-slate-50 border-slate-300";
        if (index === 2) return "bg-orange-50 border-orange-300";
        return "bg-white border-slate-100";
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />
            <div className="max-w-5xl mx-auto p-8">

                {/* Header */}
                <div className="mb-10">
                    <div className="flex items-center gap-3 mb-2">
                        <span className="w-2 h-10 bg-indigo-600 rounded-full"></span>
                        <h1 className="text-3xl font-black text-slate-800">🏆 Global Leaderboard</h1>
                    </div>
                    <p className="text-slate-400 font-bold text-sm ml-5">Aggregate rankings across all quizzes</p>
                </div>

                {/* Leaderboard Table */}
                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-8 border-b border-slate-100">
                        <h2 className="text-xl font-black text-slate-800">All-Time Rankings</h2>
                        <p className="text-xs text-slate-400 font-bold mt-1 uppercase tracking-widest">
                            {leaderboard.length} student{leaderboard.length !== 1 ? 's' : ''} ranked
                        </p>
                    </div>

                    {loading ? (
                        <div className="text-center py-20 animate-pulse font-bold text-slate-400">Loading...</div>
                    ) : leaderboard.length > 0 ? (
                        <div className="p-6 space-y-3">
                            {leaderboard.map((entry, index) => (
                                <div
                                    key={entry.studentId}
                                    className={`flex items-center justify-between p-5 rounded-2xl border transition-all hover:shadow-md group ${getRankColor(index)}`}
                                >
                                    <div className="flex items-center gap-5">
                                        {/* Rank */}
                                        <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center font-black text-indigo-600 text-lg group-hover:scale-110 transition-transform">
                                            {getMedal(index)}
                                        </div>

                                        {/* Avatar */}
                                        <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm flex-shrink-0">
                                            {entry.profilePictureUrl ? (
                                                <img src={entry.profilePictureUrl} alt={entry.studentName} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold text-lg uppercase">
                                                    {entry.studentName.charAt(0)}
                                                </div>
                                            )}
                                        </div>

                                        {/* Name */}
                                        <div>
                                            <p className="font-black text-slate-800 text-lg group-hover:text-indigo-600 transition-colors">{entry.studentName}</p>
                                            <p className="text-xs text-slate-400 font-bold">
                                                {entry.quizzesAttempted} quiz{entry.quizzesAttempted !== 1 ? 'zes' : ''} attempted
                                            </p>
                                        </div>
                                    </div>

                                    {/* Stats */}
                                    <div className="flex items-center gap-6">
                                        <div className="text-center">
                                            <p className="text-[10px] text-slate-300 uppercase tracking-widest font-bold">Avg Score</p>
                                            <p className="text-lg font-black text-indigo-600">{entry.averageScore?.toFixed(1)}%</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-[10px] text-slate-300 uppercase tracking-widest font-bold">Total</p>
                                            <p className="text-lg font-black text-emerald-600">{entry.totalScore}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20">
                            <span className="text-6xl mb-4 block">📊</span>
                            <p className="font-bold text-slate-400 text-lg">No data yet!</p>
                            <p className="text-slate-300 text-sm mt-1">Complete some quizzes to see the leaderboard.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default GlobalLeaderboard;
