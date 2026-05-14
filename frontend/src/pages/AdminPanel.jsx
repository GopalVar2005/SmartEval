import { useEffect, useState } from "react";
import { apiFetch } from "../api/api";
import Navbar from "../components/Navbar";
import { toast } from "react-hot-toast";

function AdminPanel() {
    const [stats, setStats] = useState(null);
    const [pendingFaculty, setPendingFaculty] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview"); // overview | users | activity | approvals
    const [searchQuery, setSearchQuery] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");

    const fetchDashboard = async () => {
        try {
            const data = await apiFetch("/api/admin/dashboard");
            setStats(data);
        } catch (err) {
            toast.error("Failed to load dashboard stats");
        }
    };

    const fetchPending = async () => {
        try {
            const data = await apiFetch("/api/admin/pending-faculty");
            setPendingFaculty(data || []);
        } catch (err) {
            toast.error("Failed to load pending faculty");
        }
    };

    useEffect(() => {
        Promise.all([fetchDashboard(), fetchPending()]).finally(() => setLoading(false));
    }, []);

    const handleApprove = async (id, name) => {
        try {
            await apiFetch(`/api/admin/approve/${id}`, { method: "PUT" });
            toast.success(`✅ ${name} approved successfully!`);
            setPendingFaculty(prev => prev.filter(f => f.id !== id));
            fetchDashboard(); // Refresh stats
        } catch (err) {
            toast.error(err.message || "Failed to approve");
        }
    };

    const handleReject = async (id, name) => {
        if (!window.confirm(`Are you sure you want to reject ${name}?`)) return;
        try {
            await apiFetch(`/api/admin/reject/${id}`, { method: "DELETE" });
            toast.success(`❌ ${name} rejected and removed.`);
            setPendingFaculty(prev => prev.filter(f => f.id !== id));
            fetchDashboard();
        } catch (err) {
            toast.error(err.message || "Failed to reject");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50">
                <Navbar />
                <div className="flex items-center justify-center h-[80vh]">
                    <div className="text-center">
                        <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-slate-400 font-bold animate-pulse">Loading Admin Dashboard...</p>
                    </div>
                </div>
            </div>
        );
    }

    const statCards = [
        { label: "Total Students", value: stats?.totalStudents || 0, icon: "👨‍🎓", color: "bg-blue-50 text-blue-600", border: "border-blue-100" },
        { label: "Total Faculty", value: stats?.totalFaculty || 0, icon: "👨‍🏫", color: "bg-purple-50 text-purple-600", border: "border-purple-100" },
        { label: "Total Quizzes", value: stats?.totalQuizzes || 0, icon: "📝", color: "bg-emerald-50 text-emerald-600", border: "border-emerald-100" },
        { label: "Question Bank", value: stats?.totalQuestions || 0, icon: "❓", color: "bg-amber-50 text-amber-600", border: "border-amber-100" },
        { label: "Quiz Attempts", value: stats?.totalAttempts || 0, icon: "📊", color: "bg-cyan-50 text-cyan-600", border: "border-cyan-100" },
        { label: "Avg Score", value: `${stats?.averageScore || 0}%`, icon: "🎯", color: "bg-indigo-50 text-indigo-600", border: "border-indigo-100" },
        { label: "Cheat Incidents", value: stats?.cheatIncidents || 0, icon: "🚨", color: "bg-red-50 text-red-600", border: "border-red-100" },
        { label: "Badges Awarded", value: stats?.totalBadges || 0, icon: "🏅", color: "bg-yellow-50 text-yellow-600", border: "border-yellow-100" },
    ];

    const tabs = [
        { id: "overview", label: "Overview", icon: "📊" },
        { id: "users", label: "User Management", icon: "👥" },
        { id: "activity", label: "Recent Activity", icon: "⚡" },
        { id: "approvals", label: `Approvals (${pendingFaculty.length})`, icon: "✅" },
    ];

    const filteredUsers = (stats?.allUsers || []).filter(u => {
        const matchesSearch = u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            u.collegeId?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />
            <div className="max-w-7xl mx-auto p-8">

                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <span className="w-2 h-10 bg-indigo-600 rounded-full"></span>
                        <h1 className="text-3xl font-black text-slate-800">Admin Dashboard</h1>
                    </div>
                    <p className="text-slate-400 font-bold text-sm ml-5">System overview, user management, and activity monitoring</p>
                </div>

                {/* Tab Navigation */}
                <div className="flex gap-2 mb-8 bg-white rounded-2xl p-2 shadow-sm border border-slate-200 overflow-x-auto">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${activeTab === tab.id
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                                : 'text-slate-500 hover:bg-slate-50'
                                }`}
                        >
                            <span>{tab.icon}</span> {tab.label}
                        </button>
                    ))}
                </div>

                {/* ============ OVERVIEW TAB ============ */}
                {activeTab === "overview" && (
                    <div className="space-y-8">
                        {/* Stat Cards Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {statCards.map((card, i) => (
                                <div key={i} className={`bg-white rounded-2xl p-6 border ${card.border} shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5`}>
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="text-2xl">{card.icon}</span>
                                        <div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center text-xs font-black`}>
                                            {typeof card.value === 'number' && card.value > 99 ? '99+' : ''}
                                        </div>
                                    </div>
                                    <p className="text-2xl font-black text-slate-800">{card.value}</p>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{card.label}</p>
                                </div>
                            ))}
                        </div>

                        {/* Quick Insights */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Pending Approvals Card */}
                            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Pending Approvals</h3>
                                {pendingFaculty.length > 0 ? (
                                    <div className="space-y-3">
                                        {pendingFaculty.slice(0, 3).map(f => (
                                            <div key={f.id} className="flex items-center justify-between p-3 bg-amber-50 rounded-xl border border-amber-100">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-amber-200 rounded-lg flex items-center justify-center text-amber-700 font-bold text-sm overflow-hidden">
                                                        {f.profilePictureUrl ? (
                                                            <img src={f.profilePictureUrl} alt={f.name} className="w-full h-full object-cover" />
                                                        ) : (
                                                            f.name?.charAt(0)?.toUpperCase() || "?"
                                                        )}
                                                    </div>
                                                    <span className="font-bold text-slate-700 text-sm">{f.name}</span>
                                                </div>
                                                <button onClick={() => handleApprove(f.id, f.name)} className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg hover:bg-emerald-100 transition">Approve</button>
                                            </div>
                                        ))}
                                        {pendingFaculty.length > 3 && (
                                            <button onClick={() => setActiveTab("approvals")} className="text-xs font-bold text-indigo-600 hover:underline">
                                                View all {pendingFaculty.length} requests →
                                            </button>
                                        )}
                                    </div>
                                ) : (
                                    <div className="text-center py-6">
                                        <span className="text-3xl">🎉</span>
                                        <p className="text-sm text-slate-400 font-bold mt-2">All clear! No pending requests.</p>
                                    </div>
                                )}
                            </div>

                            {/* Latest Activity Preview */}
                            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Latest Activity</h3>
                                {(stats?.recentActivity || []).length > 0 ? (
                                    <div className="space-y-3">
                                        {(stats.recentActivity || []).slice(0, 4).map((a, i) => (
                                            <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                                                <div>
                                                    <p className="text-sm font-bold text-slate-700">{a.studentName}</p>
                                                    <p className="text-[10px] text-slate-400 font-bold">{a.quizTitle}</p>
                                                </div>
                                                <div className="text-right">
                                                    <span className={`text-sm font-black ${a.score >= 70 ? 'text-emerald-600' : a.score >= 40 ? 'text-amber-600' : 'text-red-600'}`}>
                                                        {a.score}%
                                                    </span>
                                                    {a.cheatCount > 0 && <span className="block text-[10px] text-red-400 font-bold">⚠️ {a.cheatCount} flags</span>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-6">
                                        <span className="text-3xl">📭</span>
                                        <p className="text-sm text-slate-400 font-bold mt-2">No activity yet.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* ============ USER MANAGEMENT TAB ============ */}
                {activeTab === "users" && (
                    <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden">
                        <div className="p-6 border-b border-slate-100">
                            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                                <div>
                                    <h2 className="text-xl font-black text-slate-800">All Users</h2>
                                    <p className="text-xs text-slate-400 font-bold mt-1">{filteredUsers.length} users found</p>
                                </div>
                                <div className="flex gap-3 w-full md:w-auto">
                                    <input
                                        type="text"
                                        placeholder="Search by name, email, college..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="flex-1 md:w-64 px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 font-medium"
                                    />
                                    <select
                                        value={roleFilter}
                                        onChange={(e) => setRoleFilter(e.target.value)}
                                        className="px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 font-bold bg-white"
                                    >
                                        <option value="ALL">All Roles</option>
                                        <option value="STUDENT">Student</option>
                                        <option value="FACULTY">Faculty</option>
                                        <option value="ADMIN">Admin</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-slate-50">
                                        <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">User</th>
                                        <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Email</th>
                                        <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Role</th>
                                        <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                        <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">College ID</th>
                                        <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Joined</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.map(user => (
                                        <tr key={user.id} className="border-t border-slate-50 hover:bg-slate-50/50 transition">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm overflow-hidden ${user.role === 'ADMIN' ? 'bg-red-100 text-red-600' :
                                                        user.role === 'FACULTY' ? 'bg-purple-100 text-purple-600' :
                                                            'bg-blue-100 text-blue-600'
                                                        }`}>
                                                        {user.profilePictureUrl ? (
                                                            <img src={user.profilePictureUrl} alt={user.name} className="w-full h-full object-cover" />
                                                        ) : (
                                                            user.name?.charAt(0)?.toUpperCase() || "?"
                                                        )}
                                                    </div>
                                                    <span className="font-bold text-slate-700 text-sm">{user.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-500 font-medium">{user.email}</td>
                                            <td className="px-6 py-4">
                                                <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg ${user.role === 'ADMIN' ? 'bg-red-50 text-red-600' :
                                                    user.role === 'FACULTY' ? 'bg-purple-50 text-purple-600' :
                                                        'bg-blue-50 text-blue-600'
                                                    }`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`flex items-center gap-1.5 text-xs font-bold ${user.enabled ? 'text-emerald-600' : 'text-amber-600'}`}>
                                                    <span className={`w-2 h-2 rounded-full ${user.enabled ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                                                    {user.enabled ? "Active" : "Pending"}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-400 font-medium">{user.collegeId || "—"}</td>
                                            <td className="px-6 py-4 text-xs text-slate-400 font-medium">
                                                {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {filteredUsers.length === 0 && (
                                <div className="text-center py-16">
                                    <span className="text-4xl">🔍</span>
                                    <p className="text-slate-400 font-bold mt-3">No users match your filters.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ============ RECENT ACTIVITY TAB ============ */}
                {activeTab === "activity" && (
                    <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden">
                        <div className="p-6 border-b border-slate-100">
                            <h2 className="text-xl font-black text-slate-800">Recent Quiz Attempts</h2>
                            <p className="text-xs text-slate-400 font-bold mt-1">Last 10 submissions across all quizzes</p>
                        </div>

                        <div className="p-6 space-y-3">
                            {(stats?.recentActivity || []).length > 0 ? (
                                (stats.recentActivity || []).map((a, i) => (
                                    <div key={i} className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-indigo-200 transition-all">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg ${a.score >= 70 ? 'bg-emerald-100 text-emerald-600' :
                                                a.score >= 40 ? 'bg-amber-100 text-amber-600' : 'bg-red-100 text-red-600'
                                                }`}>
                                                {a.score}%
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800">{a.studentName}</p>
                                                <p className="text-xs text-slate-400 font-bold">{a.quizTitle}</p>
                                                <p className="text-[10px] text-slate-300 font-bold mt-0.5">
                                                    {a.submittedAt ? new Date(a.submittedAt).toLocaleString() : "—"}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right space-y-1">
                                            <p className="text-xs font-bold text-slate-500">
                                                {a.totalQuestions} questions
                                            </p>
                                            {a.cheatCount > 0 ? (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-black text-red-500 bg-red-50 px-2 py-1 rounded-lg">
                                                    🚨 {a.cheatCount} cheat flag{a.cheatCount > 1 ? 's' : ''}
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-1 rounded-lg">
                                                    ✅ Clean
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-20">
                                    <span className="text-6xl mb-4 block">📭</span>
                                    <p className="font-bold text-slate-400 text-lg">No quiz attempts yet!</p>
                                    <p className="text-slate-300 text-sm mt-1">Activity will appear here as students take quizzes.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ============ APPROVALS TAB ============ */}
                {activeTab === "approvals" && (
                    <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden">
                        <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-black text-slate-800">Pending Faculty Approvals</h2>
                                <p className="text-xs text-slate-400 font-bold mt-1 uppercase tracking-widest">
                                    {pendingFaculty.length} request{pendingFaculty.length !== 1 ? 's' : ''} pending
                                </p>
                            </div>
                            <button
                                onClick={fetchPending}
                                className="bg-slate-100 text-slate-600 px-6 py-3 rounded-2xl text-sm font-bold hover:bg-slate-200 transition active:scale-95"
                            >
                                🔄 Refresh
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            {pendingFaculty.length > 0 ? (
                                pendingFaculty.map((faculty) => (
                                    <div key={faculty.id} className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:border-indigo-200 transition-all">
                                        <div className="flex items-center gap-5">
                                            <div className="w-14 h-14 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 font-black text-xl">
                                                {faculty.name?.charAt(0)?.toUpperCase() || "?"}
                                            </div>
                                            <div>
                                                <p className="font-black text-slate-800 text-lg">{faculty.name}</p>
                                                <p className="text-sm text-slate-400 font-bold">{faculty.email}</p>
                                                <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest mt-1">
                                                    Registered: {faculty.createdAt ? new Date(faculty.createdAt).toLocaleDateString() : "N/A"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => handleApprove(faculty.id, faculty.name)}
                                                className="bg-emerald-500 text-white px-6 py-3 rounded-2xl text-sm font-bold hover:bg-emerald-600 transition active:scale-95 shadow-lg shadow-emerald-100"
                                            >
                                                ✅ Approve
                                            </button>
                                            <button
                                                onClick={() => handleReject(faculty.id, faculty.name)}
                                                className="bg-red-50 text-red-500 px-6 py-3 rounded-2xl text-sm font-bold hover:bg-red-100 transition active:scale-95"
                                            >
                                                ❌ Reject
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-20">
                                    <span className="text-6xl mb-4 block">🎉</span>
                                    <p className="font-bold text-slate-400 text-lg">No pending requests!</p>
                                    <p className="text-slate-300 text-sm mt-1">All faculty accounts have been reviewed.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminPanel;
