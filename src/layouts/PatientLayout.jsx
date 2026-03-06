import React, { useState, useEffect } from "react";
import { useLocation, Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import PatientSidebar from "../components/PatientSidebar";
import AlertNotification from "../components/AlertNotification";
import { useSocket } from "../context/SocketContext";

const PatientLayout = () => {
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState("dashboard");
    const { isConnected, getConnectionStatus } = useSocket();
    const connectionStatus = getConnectionStatus();

    useEffect(() => {
        const path = location.pathname.split("/").filter(Boolean).pop();
        if (path) {
            setCurrentPage(path);
        }
    }, [location.pathname]);

    const getConnectionColor = () => {
        if (isConnected) return "bg-green-500 text-white";
        if (connectionStatus?.reconnectAttempts > 0)
            return "bg-yellow-500 text-white";
        return "bg-red-500 text-white";
    };

    const getConnectionText = () => {
        if (isConnected) return "🟢 Connected";
        if (connectionStatus?.reconnectAttempts > 0) return "🟡 Reconnecting...";
        return "🔴 Disconnected";
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-darkModeBackGround font-sans transition-colors">
            <Navbar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

            <div
                className={`fixed bottom-4 left-4 z-40 px-3 py-2 rounded-lg text-xs font-semibold shadow-lg ${getConnectionColor()} transition-all`}
            >
                {getConnectionText()}
            </div>

            <AlertNotification />

            <div className="flex">
                <PatientSidebar
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    sidebarOpen={sidebarOpen}
                    setSidebarOpen={setSidebarOpen}
                />
                <main className="flex-1 ml-0 lg:ml-64 transition-all duration-300 pt-16">
                    <div className="p-4 lg:p-6 max-w-7xl mx-auto min-h-[calc(100vh-4rem)]">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default PatientLayout;
