import { useEffect, useState } from "react";
import { apiFetch } from "../api/api";
import Navbar from "../components/Navbar";
import { toast } from "react-hot-toast";

function Profile() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({ name: "", collegeId: "", profilePictureUrl: "" });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await apiFetch("/api/student/quizzes/profile");
                setProfile(data);
                setForm({
                    name: data.name || "",
                    collegeId: data.collegeId || "",
                    profilePictureUrl: data.profilePictureUrl || ""
                });
            } catch (err) {
                toast.error("Failed to load profile");
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleSave = async () => {
        try {
            await apiFetch("/api/student/quizzes/profile", {
                method: "PUT",
                body: JSON.stringify(form)
            });
            setProfile(prev => ({ ...prev, ...form }));
            setEditing(false);
            toast.success("✅ Profile updated!");
        } catch (err) {
            toast.error(err.message || "Failed to update");
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />
            <div className="max-w-3xl mx-auto p-8">

                {/* Header */}
                <div className="mb-10">
                    <div className="flex items-center gap-3 mb-2">
                        <span className="w-2 h-10 bg-indigo-600 rounded-full"></span>
                        <h1 className="text-3xl font-black text-slate-800">👤 My Profile</h1>
                    </div>
                </div>

                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
                    {/* Avatar & Info */}
                    <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-10 flex items-center gap-6">
                        {profile?.profilePictureUrl ? (
                            <img src={profile.profilePictureUrl} alt="avatar" className="w-20 h-20 rounded-2xl object-cover border-2 border-white/30 shadow-lg" />
                        ) : (
                            <div className="w-20 h-20 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center text-white font-black text-3xl border-2 border-white/30">
                                {profile?.name?.charAt(0)?.toUpperCase() || "?"}
                            </div>
                        )}
                        <div>
                            <h2 className="text-2xl font-black text-white">{profile?.name}</h2>
                            <p className="text-white/70 text-sm font-bold">{profile?.email}</p>
                            <span className="inline-block mt-2 bg-white/20 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">
                                {profile?.role}
                            </span>
                        </div>
                    </div>

                    {/* Profile Details */}
                    <div className="p-8 space-y-6">
                        {editing ? (
                            <>
                                <div>
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Name</label>
                                    <input
                                        type="text"
                                        className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
                                        value={form.name}
                                        onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">College ID</label>
                                    <input
                                        type="text"
                                        className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
                                        value={form.collegeId}
                                        placeholder="e.g. 2024CSEB1048"
                                        onChange={(e) => setForm(prev => ({ ...prev, collegeId: e.target.value }))}
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Profile Picture URL</label>
                                    <input
                                        type="text"
                                        className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
                                        value={form.profilePictureUrl}
                                        placeholder="https://example.com/photo.jpg"
                                        onChange={(e) => setForm(prev => ({ ...prev, profilePictureUrl: e.target.value }))}
                                    />
                                </div>
                                <div className="flex gap-3">
                                    <button onClick={handleSave} className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-black hover:bg-indigo-700 transition active:scale-95">
                                        💾 Save Changes
                                    </button>
                                    <button onClick={() => setEditing(false)} className="flex-1 bg-slate-100 text-slate-500 py-4 rounded-2xl font-bold hover:bg-slate-200 transition">
                                        Cancel
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="bg-slate-50 p-5 rounded-2xl">
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Email</p>
                                        <p className="font-black text-slate-800">{profile?.email}</p>
                                    </div>
                                    <div className="bg-slate-50 p-5 rounded-2xl">
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Role</p>
                                        <p className="font-black text-slate-800">{profile?.role}</p>
                                    </div>
                                    <div className="bg-slate-50 p-5 rounded-2xl">
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">College ID</p>
                                        <p className="font-black text-slate-800">{profile?.collegeId || "Not set"}</p>
                                    </div>
                                    <div className="bg-slate-50 p-5 rounded-2xl">
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Member Since</p>
                                        <p className="font-black text-slate-800">{profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : "N/A"}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setEditing(true)}
                                    className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black hover:bg-indigo-700 transition active:scale-95 shadow-lg shadow-indigo-100"
                                >
                                    ✏️ Edit Profile
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Achievements Showcase */}
                {profile?.achievements && profile.achievements.length > 0 && (
                    <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 mt-8 overflow-hidden">
                        <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                            <h2 className="text-xl font-black text-slate-800">🏆 Honors & Achievements</h2>
                            <p className="text-xs text-slate-400 font-bold mt-1 uppercase tracking-widest">Badges Earned</p>
                        </div>
                        <div className="p-8 grid grid-cols-2 gap-6">
                            {profile.achievements.map((badge, idx) => (
                                <div key={idx} className="bg-slate-50 border border-slate-100 p-6 rounded-[2rem] flex flex-col items-center text-center hover:border-indigo-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                                    <div className="w-16 h-16 bg-white shadow-sm border border-slate-100 flex items-center justify-center text-3xl rounded-full mb-4">
                                        {badge.iconEmoji}
                                    </div>
                                    <h3 className="font-black text-slate-800">{badge.badgeName}</h3>
                                    <p className="text-xs text-slate-500 font-medium mt-2">{badge.description}</p>
                                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mt-4">
                                        {new Date(badge.awardedAt).toLocaleDateString()}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Profile;
