import React, { useState, useEffect } from "react";
import {
    Activity,
    ChevronLeft,
    Calendar,
    Filter,
    Download,
    AlertCircle,
    BarChart3,
    Clock
} from "lucide-react";
import { Link } from "react-router-dom";
import axios from "axios";

const API_BASE = import.meta.env.VITE_BACKEND_API || "api.twentytwohealth.com/rpm-be";

const PatientReadings = () => {
    const [readings, setReadings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchReadings = async () => {
            try {
                setLoading(true);
                const res = await axios.get(`${API_BASE}/api/patients/blood-pressure`, { withCredentials: true });
                if (res.data.success) {
                    setReadings(res.data.data);
                }
            } catch (err) {
                console.error("Error fetching readings:", err);
                setError("Failed to load readings history.");
            } finally {
                setLoading(false);
            }
        };

        fetchReadings();
    }, []);

    const getBPStatus = (sys, dia) => {
        if (!sys || !dia) return "No Data";
        if (sys < 120 && dia < 80) return "Normal";
        if (sys < 140 || dia < 90) return "Warning";
        return "Critical";
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Normal': return 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400';
            case 'Warning': return 'text-orange-600 bg-orange-100 dark:bg-orange-900/30 dark:text-orange-400';
            case 'Critical': return 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400';
            default: return 'text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-400';
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <Link to="/patient/dashboard" className="p-2 hover:bg-white dark:hover:bg-innerDarkColor rounded-full transition-colors border border-transparent hover:border-gray-100 dark:hover:border-gray-700">
                        <ChevronLeft size={24} className="text-gray-600 dark:text-gray-400" />
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-darkModeText">My Readings</h1>
                </div>
                <div className="flex space-x-3">
                    <button className="flex items-center space-x-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-innerDarkColor text-sm font-medium text-gray-700 dark:text-darkModeText hover:bg-gray-50 transition-colors">
                        <Filter size={18} />
                        <span>Filter</span>
                    </button>
                    <button className="flex items-center space-x-2 px-4 py-2 bg-primary dark:bg-darkModeButton text-white dark:text-black rounded-xl text-sm font-bold shadow-lg shadow-primary/20 hover:opacity-90 transition-all">
                        <Download size={18} />
                        <span>Export Report</span>
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="bg-white dark:bg-innerDarkColor rounded-3xl p-8 border border-gray-100 dark:border-gray-700">
                    <div className="space-y-6 animate-pulse">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="h-16 bg-gray-100 dark:bg-gray-800 rounded-2xl" />
                        ))}
                    </div>
                </div>
            ) : error ? (
                <div className="bg-red-50 dark:bg-red-900/10 p-8 rounded-3xl border border-red-100 dark:border-red-900/30 flex items-center text-red-600">
                    <AlertCircle className="mr-3" />
                    <p>{error}</p>
                </div>
            ) : (
                <div className="bg-white dark:bg-innerDarkColor rounded-3xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-black/10">
                        <div className="flex items-center space-x-3 text-gray-500 dark:text-gray-400">
                            <BarChart3 size={20} />
                            <h2 className="font-bold text-gray-900 dark:text-darkModeText">Historical Readings</h2>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50 dark:bg-black/20 border-b border-gray-100 dark:border-gray-800">
                                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Date & Time</th>
                                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Blood Pressure (SYS/DIA)</th>
                                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Heart Rate</th>
                                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Mean Pressure</th>
                                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                                {readings.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-8 py-10 text-center text-gray-500 italic">No readings recorded yet.</td>
                                    </tr>
                                ) : (
                                    readings.map((reading) => {
                                        const status = getBPStatus(reading.systolic, reading.diastolic);
                                        return (
                                            <tr key={reading.id} className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors">
                                                <td className="px-8 py-5 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <Calendar size={14} className="mr-2 text-primary" />
                                                        <span className="text-gray-900 dark:text-darkModeText font-medium">
                                                            {new Date(reading.timestamp).toLocaleDateString()}
                                                        </span>
                                                        <span className="ml-3 text-gray-400 text-sm">
                                                            {new Date(reading.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-5 whitespace-nowrap">
                                                    <div className="flex items-center space-x-2 font-bold text-gray-900 dark:text-darkModeText">
                                                        <span>{reading.systolic}</span>
                                                        <span className="text-gray-300">/</span>
                                                        <span>{reading.diastolic}</span>
                                                        <span className="text-gray-400 text-[10px] font-normal ml-1">mmHg</span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-5 whitespace-nowrap font-medium text-gray-900 dark:text-darkModeText">
                                                    <div className="flex items-center">
                                                        <Activity size={14} className="mr-2 text-red-500" />
                                                        {reading.bpm} <span className="text-gray-400 text-xs ml-1">bpm</span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-5 whitespace-nowrap text-gray-600 dark:text-gray-400 italic">
                                                    {reading.mean ? Math.round(reading.mean) : '--'}
                                                </td>
                                                <td className="px-8 py-5 whitespace-nowrap">
                                                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase ${getStatusColor(status)}`}>
                                                        {status}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PatientReadings;
