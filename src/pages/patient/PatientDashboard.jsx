import React, { useState, useEffect, useContext } from "react";
import {
    Heart,
    Droplets,
    Activity,
    Clock,
    Calendar,
    ChevronRight,
    TrendingUp,
    AlertCircle
} from "lucide-react";
import { AuthContext } from "../../context/AuthProvider";
import axios from "axios";

const API_BASE = import.meta.env.VITE_BACKEND_API || "api.twentytwohealth.com/rpm-be";

const StatCard = ({ title, value, unit, icon: Icon, color, status, timestamp }) => (
    <div className="bg-white dark:bg-innerDarkColor p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col justify-between hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-xl ${color} bg-opacity-10 dark:bg-opacity-20`}>
                <Icon className={color.replace('bg-', 'text-')} size={24} />
            </div>
            {status && (
                <span className={`px-2 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase ${status === 'Normal' ? 'bg-green-100 text-green-600' :
                    status === 'Warning' ? 'bg-orange-100 text-orange-600' : 'bg-red-100 text-red-600'
                    }`}>
                    {status}
                </span>
            )}
        </div>
        <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mb-1">{title}</p>
            <div className="flex items-baseline space-x-1">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-darkModeText">{value}</h3>
                <span className="text-gray-400 text-sm">{unit}</span>
            </div>
        </div>
        {timestamp && (
            <div className="mt-4 pt-4 border-t border-gray-50 dark:border-gray-800 flex items-center text-[10px] text-gray-400">
                <Clock size={12} className="mr-1" />
                <span>Last updated: {new Date(timestamp).toLocaleString()}</span>
            </div>
        )}
    </div>
);

const PatientDashboard = () => {
    const { auth } = useContext(AuthContext);
    const [latestBP, setLatestBP] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const [bpRes] = await Promise.all([
                    axios.get(`${API_BASE}/api/patients/blood-pressure/latest`, { withCredentials: true })
                ]);

                if (bpRes.data.success) {
                    setLatestBP(bpRes.data.data);
                }
            } catch (err) {
                console.error("Error fetching patient dashboard data:", err);
                setError("Failed to load your latest readings.");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const getBPStatus = (sys, dia) => {
        if (!sys || !dia) return "No Data";
        if (sys < 120 && dia < 80) return "Normal";
        if (sys < 140 || dia < 90) return "Warning";
        return "Critical";
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-darkModeText">
                        Welcome back, <span className="text-primary dark:text-darkModeButton">{auth?.user?.name || 'Patient'}</span>
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Here's an overview of your health status today.</p>
                </div>
                <div className="bg-white dark:bg-innerDarkColor px-4 py-2 rounded-xl border border-gray-100 dark:border-gray-700 flex items-center shadow-sm">
                    <Calendar size={18} className="text-primary dark:text-darkModeButton mr-2" />
                    <span className="text-sm font-medium dark:text-darkModeText">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-48 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />
                    ))}
                </div>
            ) : error ? (
                <div className="bg-red-50 dark:bg-red-900/10 p-6 rounded-2xl border border-red-100 dark:border-red-900/30 flex items-center text-red-600">
                    <AlertCircle className="mr-3" />
                    <p>{error}</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <StatCard
                        title="Blood Pressure"
                        value={latestBP ? `${latestBP.systolic}/${latestBP.diastolic}` : '--/--'}
                        unit="mmHg"
                        icon={Activity}
                        color="bg-blue-500"
                        status={latestBP ? getBPStatus(latestBP.systolic, latestBP.diastolic) : null}
                        timestamp={latestBP?.timestamp}
                    />
                    <StatCard
                        title="Heart Rate"
                        value={latestBP?.bpm || '--'}
                        unit="bpm"
                        icon={Heart}
                        color="bg-red-500"
                        status={latestBP?.bpm ? (latestBP.bpm > 100 || latestBP.bpm < 60 ? 'Warning' : 'Normal') : null}
                        timestamp={latestBP?.timestamp}
                    />
                    <StatCard
                        title="Blood Oxygen"
                        value="--"
                        unit="%"
                        icon={Droplets}
                        color="bg-teal-500"
                        status={null}
                    />
                </div>
            )}

            {/* Profile & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 bg-white dark:bg-innerDarkColor p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col items-center text-center">
                    <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary text-3xl font-bold mb-4 border-4 border-white dark:border-gray-800 shadow-lg">
                        {auth?.user?.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-darkModeText mb-1">{auth?.user?.name}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{auth?.user?.email}</p>

                    <div className="w-full space-y-3 pt-6 border-t border-gray-100 dark:border-gray-800">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Device Status</span>
                            <span className="text-green-500 font-bold uppercase text-[10px] tracking-wider bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-full">Online</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Member Since</span>
                            <span className="text-gray-900 dark:text-darkModeText font-medium">{new Date(auth?.user?.created_at || Date.now()).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                        </div>
                    </div>

                    <button className="w-full mt-8 py-3 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-darkModeText font-bold rounded-2xl transition-colors text-sm">
                        Edit Profile
                    </button>
                </div>

                <div className="lg:col-span-2 bg-white dark:bg-innerDarkColor p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-xl font-bold dark:text-darkModeText">Health Summary</h2>
                        <button className="text-primary dark:text-darkModeButton text-sm font-bold flex items-center hover:underline">
                            View History <ChevronRight size={16} />
                        </button>
                    </div>

                    <div className="space-y-6">
                        <div className="flex items-start space-x-4">
                            <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-2xl">
                                <TrendingUp className="text-green-600" size={20} />
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900 dark:text-darkModeText">Your BP is stable</h4>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Regular monitoring shows your blood pressure is within normal ranges over the last 7 days.</p>
                            </div>
                        </div>

                        <div className="p-6 bg-primary/5 dark:bg-darkModeButton/5 rounded-2xl border border-primary/10 dark:border-darkModeButton/10">
                            <h4 className="font-bold text-primary dark:text-darkModeButton mb-2">Doctor's Tip</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400 italic">"Remember to take your readings at the same time each morning for the most accurate tracking. Stay hydrated!"</p>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-primary to-blue-600 p-8 rounded-3xl shadow-xl shadow-primary/20 text-white flex flex-col justify-between">
                    <div>
                        <h2 className="text-2xl font-bold mb-2">Need Help?</h2>
                        <p className="text-blue-100 mb-8 opacity-90 text-sm leading-relaxed">
                            Your clinician is available for any questions regarding your readings or medication.
                            Start a chat to get immediate answers.
                        </p>
                    </div>
                    <button className="bg-white text-primary font-bold py-4 px-8 rounded-2xl shadow-lg hover:bg-blue-50 transition-all flex items-center justify-center w-max">
                        Chat with Doctor
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PatientDashboard;
