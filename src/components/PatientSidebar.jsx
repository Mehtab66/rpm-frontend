import React, { useContext, useEffect, useState } from "react";
import {
    LayoutDashboard,
    Activity,
    MessageSquare,
    Settings,
    LogOut,
    ChevronRight
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthProvider";

const PatientSidebar = ({
    currentPage,
    setCurrentPage,
    sidebarOpen,
    setSidebarOpen,
}) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { auth, logout } = useContext(AuthContext);

    const menuItems = [
        { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
        { id: "readings", label: "My Readings", icon: Activity },
        { id: "chat", label: "Chat with Doctor", icon: MessageSquare },
        { id: "settings", label: "Settings", icon: Settings },
    ];

    const handleLogout = () => {
        logout();
    };

    useEffect(() => {
        const path = location.pathname.split("/").filter(Boolean).pop();
        if (path && menuItems.find(item => item.id === path)) {
            setCurrentPage(path);
        } else if (location.pathname === "/patient/dashboard") {
            setCurrentPage("dashboard");
        }
    }, [location.pathname, setCurrentPage]);

    return (
        <>
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside
                className={`
          fixed top-16 left-0 z-40 w-64 h-[calc(100vh-4rem)]
          bg-white dark:bg-innerDarkColor border-r border-gray-200 dark:border-gray-700
          transition-transform duration-300
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
            >
                <div className="flex flex-col h-full">
                    <div className="flex-1 px-4 py-6 overflow-y-auto">
                        <nav className="space-y-1">
                            {menuItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        setSidebarOpen(false);
                                        setCurrentPage(item.id);
                                        navigate(`/patient/${item.id}`);
                                    }}
                                    className={`
                    w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors
                    ${currentPage === item.id
                                            ? "bg-primary dark:bg-darkModeButton text-white dark:text-black"
                                            : "text-gray-700 dark:text-darkModeText hover:bg-primary dark:hover:bg-darkModeButton hover:text-white dark:hover:text-black"
                                        }
                  `}
                                >
                                    <div className="flex items-center space-x-3">
                                        <item.icon size={18} />
                                        <span>{item.label}</span>
                                    </div>
                                    <ChevronRight
                                        size={16}
                                        className={`${currentPage === item.id ? "text-white dark:text-black" : "text-gray-400"} lg:hidden`}
                                    />
                                </button>
                            ))}
                        </nav>
                    </div>

                    <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex items-center space-x-3 mb-4">
                            <div className="w-10 h-10 bg-primary dark:bg-darkModeButton rounded-full flex items-center justify-center text-white dark:text-black text-lg font-bold">
                                {auth?.user?.name?.charAt(0)?.toUpperCase() || "P"}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-gray-900 dark:text-darkModeText truncate">
                                    {auth?.user?.name || "Patient"}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                    {auth?.user?.email}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        >
                            <LogOut size={18} />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default PatientSidebar;
