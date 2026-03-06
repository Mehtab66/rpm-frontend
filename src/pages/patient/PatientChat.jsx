import React, { useState, useEffect, useContext, useRef } from "react";
import { AuthContext } from "../../context/AuthProvider";
import { useSocket } from "../../context/SocketContext";
import {
    Send,
    User,
    Search,
    MoreVertical,
    MessageCircle,
    Clock,
    Check,
    CheckCheck
} from "lucide-react";

const API_BASE = import.meta.env.VITE_BACKEND_API || "api.twentytwohealth.com/rpm-be";

const PatientChat = () => {
    const { auth } = useContext(AuthContext);
    const authUser = auth?.user;
    const { socket, isConnected } = useSocket();

    const [selectedClinician, setSelectedClinician] = useState(null);
    const [message, setMessage] = useState("");
    const [clinicians, setClinicians] = useState([]);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        loadClinicians();
    }, []);

    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = (messageData) => {
            console.log("📨 Received real-time message:", messageData);
            // If we're chatting with this person, add message to list
            if (selectedClinician &&
                (String(messageData.senderId || messageData.sender_id) === String(selectedClinician.id) ||
                    String(messageData.receiverId || messageData.receiver_id) === String(selectedClinician.id))) {
                setMessages((prev) => {
                    // Avoid duplicate messages if socket and API return same ID
                    if (prev.find(m => m.id === messageData.id)) return prev;
                    return [...prev, messageData];
                });
            }
            // Reload clinicians to update last message/unread count
            loadClinicians();
        };

        socket.on("new_message", handleNewMessage);

        return () => {
            socket.off("new_message", handleNewMessage);
        };
    }, [socket, selectedClinician]);

    const loadClinicians = async () => {
        try {
            const response = await fetch(`${API_BASE}/api/messages/clinicians`, {
                credentials: "include",
            });
            const data = await response.json();
            if (data.success) {
                setClinicians(data.data);
            }
        } catch (error) {
            console.error("Failed to load clinicians:", error);
        } finally {
            setLoading(false);
        }
    };

    const loadConversation = async (clinicianId) => {
        try {
            const response = await fetch(
                `${API_BASE}/api/messages/conversation/${clinicianId}?limit=50`,
                { credentials: "include" }
            );
            const data = await response.json();
            if (data.success) {
                setMessages(data.data);
            }
        } catch (error) {
            console.error("Failed to load conversation:", error);
        }
    };

    const handleClinicianSelect = (clinician) => {
        setSelectedClinician(clinician);
        loadConversation(clinician.id);
        if (socket && isConnected) {
            socket.emit("join_room", clinician.id);
        }
    };

    const handleSendMessage = async (e) => {
        if (e) e.preventDefault();
        if (!message.trim() || !selectedClinician) return;

        try {
            const response = await fetch(`${API_BASE}/api/messages/send`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    receiverId: selectedClinician.id,
                    message: message.trim(),
                }),
            });

            if (response.ok) {
                setMessage("");
                // Socket should handle the update via "new_message" event
            }
        } catch (error) {
            console.error("Failed to send message:", error);
        }
    };

    return (
        <div className="flex h-[calc(100vh-10rem)] bg-white dark:bg-innerDarkColor rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Sidebar - Clinicians List */}
            <div className="w-80 border-r border-gray-100 dark:border-gray-700 flex flex-col bg-gray-50/30 dark:bg-black/10">
                <div className="p-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-darkModeText mb-4">Messages</h2>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search clinicians..."
                            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-primary outline-none transition-all dark:text-darkModeText"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-2">
                    {loading ? (
                        [1, 2, 3].map(i => (
                            <div key={i} className="h-16 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />
                        ))
                    ) : clinicians.length === 0 ? (
                        <div className="text-center py-10">
                            <MessageCircle className="mx-auto text-gray-300 mb-2" size={32} />
                            <p className="text-sm text-gray-500">No clinicians assigned yet.</p>
                        </div>
                    ) : (
                        clinicians.map((clinician) => (
                            <button
                                key={clinician.id}
                                onClick={() => handleClinicianSelect(clinician)}
                                className={`w-full flex items-center p-3 rounded-2xl transition-all ${selectedClinician?.id === clinician.id
                                    ? "bg-primary text-white shadow-lg shadow-primary/20"
                                    : "hover:bg-white dark:hover:bg-white/5 text-gray-700 dark:text-gray-300"
                                    }`}
                            >
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold ${selectedClinician?.id === clinician.id ? "bg-white/20" : "bg-primary/10 dark:bg-primary/20 text-primary"
                                    }`}>
                                    {clinician.name?.charAt(0)}
                                </div>
                                <div className="ml-3 text-left overflow-hidden">
                                    <p className={`font-bold truncate ${selectedClinician?.id === clinician.id ? "text-white" : "text-gray-900 dark:text-darkModeText"}`}>
                                        Dr. {clinician.name}
                                    </p>
                                    <p className={`text-xs truncate ${selectedClinician?.id === clinician.id ? "text-white/70" : "text-gray-500"}`}>
                                        {clinician.lastMessage || clinician.specialization || "Online"}
                                    </p>
                                </div>
                                {clinician.unreadCount > 0 && (
                                    <div className="ml-auto bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full">
                                        {clinician.unreadCount}
                                    </div>
                                )}
                            </button>
                        ))
                    )}
                </div>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col bg-white dark:bg-black/5">
                {selectedClinician ? (
                    <>
                        {/* Chat Header */}
                        <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-white dark:bg-innerDarkColor/50 backdrop-blur-sm">
                            <div className="flex items-center">
                                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold">
                                    {selectedClinician.name?.charAt(0)}
                                </div>
                                <div className="ml-3">
                                    <h3 className="font-bold text-gray-900 dark:text-darkModeText">Dr. {selectedClinician.name}</h3>
                                    <div className="flex items-center text-[10px] text-green-500 font-bold uppercase tracking-wider">
                                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
                                        Online
                                    </div>
                                </div>
                            </div>
                            <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                                <MoreVertical size={20} />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4 scroll-smooth">
                            {messages.map((msg, index) => {
                                const isMe = String(msg.sender_id || msg.senderId) === String(authUser?.id);
                                return (
                                    <div key={msg.id || index} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                                        <div className={`max-w-[70%] rounded-2xl px-4 py-3 shadow-sm ${isMe
                                            ? "bg-primary text-white rounded-tr-none"
                                            : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-darkModeText rounded-tl-none"
                                            }`}>
                                            <p className="text-sm leading-relaxed">{msg.message}</p>
                                            <div className={`flex items-center justify-end mt-1 space-x-1 ${isMe ? "text-white/60" : "text-gray-400"}`}>
                                                <span className="text-[10px]">
                                                    {new Date(msg.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                                {isMe && <CheckCheck size={12} />}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-6 bg-white dark:bg-innerDarkColor/30">
                            <form onSubmit={handleSendMessage} className="flex items-center space-x-3 bg-gray-50 dark:bg-gray-800 p-2 rounded-2xl border border-gray-100 dark:border-gray-700 focus-within:ring-2 focus-within:ring-primary transition-all">
                                <input
                                    type="text"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Type your message here..."
                                    className="flex-1 bg-transparent border-none outline-none px-4 py-2 dark:text-darkModeText text-sm"
                                />
                                <button
                                    type="submit"
                                    disabled={!message.trim()}
                                    className={`p-3 rounded-xl transition-all ${message.trim()
                                        ? "bg-primary text-white shadow-lg shadow-primary/20 hover:scale-105"
                                        : "bg-gray-200 dark:bg-gray-700 text-gray-400"
                                        }`}
                                >
                                    <Send size={18} />
                                </button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
                        <div className="w-24 h-24 bg-primary/5 dark:bg-primary/10 rounded-full flex items-center justify-center mb-6">
                            <MessageCircle className="text-primary opacity-20" size={48} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-darkModeText mb-2">Your Conversations</h3>
                        <p className="text-gray-500 dark:text-gray-400 max-w-sm mb-8">
                            Select a clinician from the list on the left to start a conversation or view your chat history.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PatientChat;
