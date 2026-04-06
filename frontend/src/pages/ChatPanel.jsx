import React, { useState, useEffect, useRef, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Clock, MoreVertical, Send, User, X, MessageSquare, Phone, PhoneOff, Video, ShieldCheck, Sparkles, Camera, Image as ImageIcon, Mic, MicOff, VideoOff, History, Trash2, Edit2, SquarePen, Check, CheckCheck, Search, Paperclip, Smile } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import socket from "../lib/socket";

/**
 * High-Fidelity Chat Chat Room - Mystic Purple Design
 */
const ChatPanel = () => {
    const { sessionId } = useParams();
    const navigate = useNavigate();
    const { api, user, token } = useAuth();
    const { toast } = useToast();
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [timeLeft, setTimeLeft] = useState(0); 
    const [sessionInfo, setSessionInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState("initializing"); // initializing, waiting, active, ended
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const timerRef = useRef(null);
    const [showMenu, setShowMenu] = useState(false);
    const typingTimerRef = useRef(null);
    const fileInputRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [editingMessageId, setEditingMessageId] = useState(null);
    const [editInput, setEditInput] = useState("");
    const [isGlobalEditing, setIsGlobalEditing] = useState(false);
    const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
    const [showDetails, setShowDetails] = useState(true);
    const [isAnonymous, setIsAnonymous] = useState(false);
    const [lowBalanceAlerted, setLowBalanceAlerted] = useState(false);
    const [isConfirmLeaveModalOpen, setIsConfirmLeaveModalOpen] = useState(false);
    const [sidebarSessions, setSidebarSessions] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [sidebarFilter, setSidebarFilter] = useState("recent"); // recent, live, unread

    // Memoized grouping of sessions by partner to avoid duplicates (WhatsApp Style)
    const groupedSessions = React.useMemo(() => {
        if (user?.role === 'ADMIN') return sidebarSessions;
        const groups = {};
        sidebarSessions.forEach(s => {
            const partnerId = user?.role === 'EXPERT' ? s.userId : s.expertId;
            if (!partnerId) return;

            if (!groups[partnerId] || new Date(s.createdAt) > new Date(groups[partnerId].createdAt)) {
                groups[partnerId] = s;
            }
        });
        return Object.values(groups).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }, [sidebarSessions, user, sessionId]);

    // --- CALLING (WebRTC) STATE ---
    const [callState, setCallState] = useState("idle"); // idle, incoming, offering, connected
    const [callType, setCallType] = useState(null); // audio, video
    const [incomingCall, setIncomingCall] = useState(null); 
    const [localStream, setLocalStream] = useState(null);
    const [remoteStream, setRemoteStream] = useState(null);
    const [isMicMuted, setIsMicMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const peerRef = useRef(null);
    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);

    const formatTime = (seconds) => {
        if (seconds <= 0) return "00:00";
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        
        const hh = h > 0 ? `${h < 10 ? '0' : ''}${h}:` : "";
        const mm = `${m < 10 ? '0' : ''}${m}:`;
        const ss = `${s < 10 ? '0' : ''}${s}`;
        
        return `${hh}${mm}${ss}`;
    };

    useEffect(() => {
        if (messagesEndRef.current) {
            const container = messagesEndRef.current.parentNode;
            container.scrollTop = container.scrollHeight;
        }
    }, [messages]);

    const fetchSidebarOnly = async () => {
        try {
            setLoading(true);
            let sessions = [];
            if (user?.role === 'EXPERT') {
                const sidebarRes = await api.get("/experts/dashboard/me");
                sessions = sidebarRes.data.data.expert.chatSessions || [];
            } else if (user?.role === 'ADMIN') {
                const sidebarRes = await api.get("/chat/admin/all-sessions");
                sessions = sidebarRes.data.data || [];
            } else {
                const sidebarRes = await api.get("/chat/my-sessions");
                sessions = sidebarRes.data.data || [];
            }
            setSidebarSessions(sessions);
            
            // Auto-redirect Admin to latest session if none selected
            if (user?.role === 'ADMIN' && sessions.length > 0 && !sessionId) {
                navigate(`/chat/${sessions[0].id}`, { replace: true });
            }
        } catch (err) {
            console.error("🌌 [CHAT_SIDEBAR_ERROR] Failed:", err);
        } finally {
            setLoading(false);
            setStatus("waiting"); 
        }
    };

    const fetchSessionData = async () => {
        if (!sessionId) {
            fetchSidebarOnly();
            return;
        }
        try {
            setLoading(true);
            setTimeLeft(0); // Reset timer for new session
            setStatus("initializing"); // Reset status
            const res = await api.get(`/chat/session/${sessionId}`);
            setSessionInfo(res.data.data);
            setMessages(res.data.data.messages || []);
            setIsAnonymous(res.data.data.isAnonymous || false);
            
            if (res.data.data.status === 'ACTIVE') {
                setStatus("active");
                // Calculate remaining time
                if (res.data.data.isFreeSession && res.data.data.startedAt) {
                    const elapsed = Math.floor((new Date() - new Date(res.data.data.startedAt)) / 1000);
                    const remaining = Math.max(0, 600 - elapsed);
                    setTimeLeft(remaining);
                } else if (!res.data.data.isFreeSession && res.data.data.walletBalance !== null) {
                    // Paid session: balance / price per minute
                    const price = res.data.data.pricePerMinute || 10;
                    const availableMinutes = res.data.data.walletBalance / price;
                    const totalAvailableSeconds = Math.floor(availableMinutes * 60);
                    
                    const elapsed = res.data.data.startedAt ? Math.floor((new Date() - new Date(res.data.data.startedAt)) / 1000) : 0;
                    setTimeLeft(Math.max(0, totalAvailableSeconds - elapsed));
                }
            } else if (res.data.data.status === 'COMPLETED' || res.data.data.status === 'TERMINATED') {
                setStatus("ended");
            } else {
                setStatus("waiting");
            }

            // --- FETCH SIDEBAR SESSIONS ---
            if (user?.role === 'EXPERT') {
                const sidebarRes = await api.get("/experts/dashboard/me");
                setSidebarSessions(sidebarRes.data.data.expert.chatSessions || []);
            } else if (user?.role === 'COUNSELOR') {
                 const sidebarRes = await api.get("/counselors/dashboard/me");
                 setSidebarSessions(sidebarRes.data.data.counselor.chatSessions || []);
            } else if (user?.role === 'ADMIN') {
                const sidebarRes = await api.get("/chat/admin/all-sessions");
                setSidebarSessions(sidebarRes.data.data || []);
            } else {
                const sidebarRes = await api.get("/chat/my-sessions");
                setSidebarSessions(sidebarRes.data.data || []);
            }

        } catch (err) {
            console.error("🌌 [CHAT_ERROR] Failed to fetch session:", err);
            setStatus("error");
        } finally {
            if (!sidebarSessions.length) setLoading(false);
        }
    };

    useEffect(() => {
        if (!user || !token) return;

        console.log(`🌌 [CHAT] Session initialization: Session=${sessionId}, Token=${token ? 'Present' : 'Missing'}`);
        fetchSessionData();

        socket.auth = { token };
        socket.connect();

        // Ensure we join on every connection
        const onConnect = () => {
            console.log("🌌 [SOCKET] Linked to Cosmos, joining room:", sessionId);
            if (sessionId) {
            socket.emit("join_chat", { sessionId });
        }
        };

        const onSessionStarted = (data) => {
            console.log("✨ [SOCKET] Session started event received!", data);
            setStatus("active");
            if (data.timerSeconds) setTimeLeft(data.timerSeconds);
        };

        socket.on("connect", onConnect);
        if (socket.connected) onConnect(); // JOIN IMMEDIATELY if already connected

        socket.on("session_started", onSessionStarted);
        
        socket.on("session_waiting", (data) => {
            console.log("⏳ [SOCKET] Partner hasn't joined yet, but you can leave a message.");
            setStatus("waiting");
        });

        socket.on("new_message", (msg) => {
            // Avoid duplicate messages and reconcile optimistic updates correctly
            setMessages(prev => {
                const hasMatchingTemp = msg.tempId && prev.some(m => m.tempId === msg.tempId);
                
                if (msg.senderId === user.id && hasMatchingTemp) {
                    // Reconcile our optimistic message with the server's confirmed message
                    return prev.map(m => m.tempId === msg.tempId ? { ...msg, tempId: undefined } : m);
                }
                
                // If it's a real message and already in list (broadcast echo or re-join), ignore
                if (prev.some(m => m.id === msg.id)) return prev;
                
                // Add new message to the flow
                return [...prev, msg];
            });
            
            if (msg.senderId !== user.id) {
                socket.emit("mark_read", { sessionId });
            }
        });

        socket.on("balance_update", (data) => {
            if (data.timeLeftSeconds !== undefined) {
                setTimeLeft(data.timeLeftSeconds);
            }
            if (data.newBalance !== undefined) {
                updateWalletBalance(data.newBalance);
            }
        });

        socket.on("messages_read", (data) => {
            setMessages(prev => prev.map(m => 
                m.senderId === user.id ? { ...m, isRead: true } : m
            ));
        });

        socket.on("connect_error", (err) => {
            console.error("⚠️ [SOCKET] Cosmic Error:", err.message);
            toast("Connection failed. Retrying...");
        });

        socket.on("force_disconnect", (data) => {
            toast(data.message);
            setStatus("ended");
            navigate(-1);
        });

        socket.on("partner_typing", () => setIsTyping(true));
        socket.on("partner_stop_typing", () => setIsTyping(false));
        
        socket.on("message_edited", ({ id, content, isEdited }) => {
            setMessages(prev => prev.map(m => m.id === id ? { ...m, content, isEdited } : m));
        });

        socket.on("call_terminated", ({ sessionId: sid }) => {
             if (sid === sessionId) {
                 cleanupCall();
                 toast("Connection lost.");
             }
        });

        const candidateBuffer = [];

        socket.on("webrtc_signal", async ({ signal, from }) => {
            if (!peerRef.current) return;
            
            try {
                if (signal.type === 'offer') {
                    console.log("📡 [WEBRTC] Receiving offer from partner...");
                    await peerRef.current.setRemoteDescription(new RTCSessionDescription(signal));
                    const answer = await peerRef.current.createAnswer();
                    await peerRef.current.setLocalDescription(answer);
                    socket.emit("webrtc_signal", { sessionId, signal: answer });
                    
                    // Flush buffered candidates
                    while (candidateBuffer.length > 0) {
                        const cand = candidateBuffer.shift();
                        await peerRef.current.addIceCandidate(new RTCIceCandidate(cand));
                    }
                } else if (signal.type === 'answer') {
                    console.log("📡 [WEBRTC] Receiving answer from partner...");
                    await peerRef.current.setRemoteDescription(new RTCSessionDescription(signal));
                    
                    // Flush buffered candidates
                    while (candidateBuffer.length > 0) {
                        const cand = candidateBuffer.shift();
                        await peerRef.current.addIceCandidate(new RTCIceCandidate(cand));
                    }
                } else if (signal.candidate) {
                    if (peerRef.current.remoteDescription) {
                        await peerRef.current.addIceCandidate(new RTCIceCandidate(signal.candidate));
                    } else {
                        console.log("⏳ [WEBRTC] Buffering candidate (waiting for remote description)");
                        candidateBuffer.push(signal.candidate);
                    }
                }
            } catch (err) {
                console.error("🌌 [WEBRTC_SIGNAL_ERROR]", err);
            }
        });

        socket.on("call_terminated", () => {
            console.log("🔌 [CALL] Partner disconnected.");
            cleanupCall();
            toast("Call ended.");
        });

        return () => {
            socket.off("connect", onConnect);
            socket.off("session_started", onSessionStarted);
            socket.off("new_message");
            socket.off("balance_update");
            socket.off("messages_read");
            socket.off("connect_error");
            socket.off("force_disconnect");
            socket.off("partner_typing");
            socket.off("partner_stop_typing");
            socket.off("message_edited"); // Existing listener
            socket.off("incoming_call");
            socket.off("call_answered");
            socket.off("webrtc_signal");
            socket.off("call_terminated");
            socket.disconnect();
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [sessionId, user, token]);

    useEffect(() => {
        let interval = null;
        if (status === "active" && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft(prev => {
                    const nextTime = Math.max(0, prev - 1);
                    if (nextTime <= 60 && nextTime > 0 && !lowBalanceAlerted) {
                        toast("⚠️ Your wallet balance is low! Please recharge soon to avoid disconnection.");
                        setLowBalanceAlerted(true);
                    }
                    if (nextTime === 0 && status === "active") {
                         setStatus("ended");
                         toast("🔴 Session ended due to zero balance.");
                         socket.emit("end_session", { sessionId });
                    }
                    return nextTime;
                });
            }, 1000);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [status, timeLeft, lowBalanceAlerted]); // Re-run when status enters active OR time is initialized

    const sendMessage = async (e) => {
        e.preventDefault();
        // Allow sending in both 'active' and 'waiting' (asynchronous) statuses
        if ((status !== 'active' && status !== 'waiting') || uploading) return;

        // If we have a selected image, upload it first
        if (selectedFile) {
            setUploading(true);
            const loadingToast = toast("Uploading image...");
            
            try {
                const formData = new FormData();
                formData.append('image', selectedFile);
                
                const res = await api.post('chat/upload', formData);
                
                if (res.data.status === 'success') {
                    socket.emit("send_message", {
                        sessionId,
                        content: res.data.data.url,
                        messageType: 'IMAGE'
                    });
                    
                    // Clear image state after successful send
                    setSelectedFile(null);
                    setPreviewUrl(null);
                }
            } catch (err) {
                console.error("🌌 [IMAGE_ERROR] Upload failed:", err);
                toast("❌ Failed to send image. Try again.");
            } finally {
                setUploading(false);
            }
            return;
        }

        if (isGlobalEditing && editingMessageId) {
            // Optimistic Update for Edit
            setMessages(prev => prev.map(m => m.id === editingMessageId ? { ...m, content: input.trim(), isEdited: true } : m));
            
            socket.emit("edit_message", { messageId: editingMessageId, newContent: input.trim() });
            setIsGlobalEditing(false);
            setEditingMessageId(null);
            setInput("");
            return;
        }

        const tempId = Date.now().toString();
        const optimisticMsg = {
            id: tempId,
            tempId,
            senderId: user.id,
            content: input.trim(),
            messageType: 'TEXT',
            createdAt: new Date().toISOString(),
            sender: { name: user.name, avatar: user.avatar }
        };

        // Optimistic Update for New Message
        setMessages(prev => [...prev, optimisticMsg]);

        socket.emit("send_message", {
            sessionId,
            content: input.trim(),
            messageType: 'TEXT',
            tempId // Pass to server for reconciliation
        });
        
        setInput("");
        socket.emit("stop_typing", { sessionId });
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (!file || (status !== 'active' && status !== 'waiting')) return;

        setSelectedFile(file);
        
        // Create a local preview URL
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreviewUrl(reader.result);
        };
        reader.readAsDataURL(file);
        
        // Clear input field if it's there (optional, but keep it clean)
        // setInput(""); 
    };

    const clearPreview = () => {
        setSelectedFile(null);
        setPreviewUrl(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleEditMessage = (msg) => {
        // Only allow if within 5 mins
        const elapsed = new Date() - new Date(msg.createdAt);
        if (elapsed > 5 * 60 * 1000) {
            toast("Edit window (5 mins) has passed.");
            return;
        }
        setEditingMessageId(msg.id);
        setEditInput(msg.content);
    };

    const submitEdit = () => {
        if (!editInput.trim() || !editingMessageId) return;
        socket.emit("edit_message", { messageId: editingMessageId, newContent: editInput });
        setEditingMessageId(null);
        setEditInput("");
    };

    const getPartnerDetails = () => {
        if (!sessionInfo) return { name: "Sacred Listener", avatar: null };
        
        const isMeAdmin = user?.role === 'ADMIN';

        // If current user is the seeker, partner is the expert/counselor
        if (!isMeAdmin && user.id === sessionInfo.userId) {
            const partner = sessionInfo.expert || sessionInfo.counselor;
            const pName = partner?.displayName || partner?.user?.name || "Sacred Listener";
            return {
                name: pName,
                avatar: partner?.profileImage || partner?.user?.avatar || null
            };
        }
        
        // Admin View - Composite Name for clarity
        if (isMeAdmin) {
            const seekerName = sessionInfo.user?.name || sessionInfo.user?.phone || "Anonymous User";
            const provider = sessionInfo.expert || sessionInfo.counselor;
            const providerName = provider?.displayName || provider?.user?.name || "Expert Guide";
            return {
                name: `${seekerName} ⟷ ${providerName}`,
                avatar: sessionInfo.user?.avatar || provider?.profileImage || null
            };
        }

        // If current user is the expert/counselor, partner is the seeker (user)
        return {
            name: sessionInfo.user?.name || sessionInfo.user?.phone || "Seeker Soul",
            avatar: sessionInfo.user?.avatar || null
        };
    };

    const { name: partnerName, avatar: partnerAvatar } = getPartnerDetails();

    const handleClearChat = async () => {
        if (!window.confirm("Clear chat? This will hide messages for you.")) return;
        try {
            await api.post(`/chat/session/${sessionId}/clear`);
            setMessages([]);
            toast("✨ The chat has been cleared.");
        } catch (err) {
            toast("❌ Failed to clear history.");
        }
    };

    // --- VIDEO REFS SYNC ---
    useEffect(() => {
        if (localVideoRef.current && localStream) {
            localVideoRef.current.srcObject = localStream;
        }
    }, [localStream, callState]);

    useEffect(() => {
        if (remoteVideoRef.current && remoteStream) {
            remoteVideoRef.current.srcObject = remoteStream;
        }
    }, [remoteStream, callState]);

    const cleanupCall = () => {
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
            setLocalStream(null);
        }
        if (remoteStream) {
            remoteStream.getTracks().forEach(track => track.stop());
            setRemoteStream(null);
        }
        if (peerRef.current) {
            peerRef.current.close();
            peerRef.current = null;
        }
        setCallState("idle");
        setCallType(null);
        setIncomingCall(null);
        setIsMicMuted(false);
        setIsCameraOff(false);
    };

    const handleCallTerminated = () => {
        socket.emit("call_terminate", { sessionId });
        cleanupCall();
        toast("Call ended.");
    };

    const toggleMic = () => {
        if (localStream) {
            localStream.getAudioTracks().forEach(track => {
                track.enabled = !track.enabled;
                setIsMicMuted(!track.enabled);
            });
        }
    };

    const toggleCamera = () => {
        if (localStream) {
            localStream.getVideoTracks().forEach(track => {
                track.enabled = !track.enabled;
                setIsCameraOff(!track.enabled);
            });
        }
    };

    const calculateSessionDuration = () => {
        if (sessionInfo && sessionInfo.startedAt && sessionInfo.endedAt) {
            const start = new Date(sessionInfo.startedAt);
            const end = new Date(sessionInfo.endedAt);
            const durationMs = end - start;
            const minutes = Math.floor(durationMs / (1000 * 60));
            const seconds = Math.floor((durationMs % (1000 * 60)) / 1000);
            return `${minutes}m ${seconds}s`;
        }
        return "N/A";
    };

    // --- WebRTC FUNCTIONS (LIFTED TO SCOPE) ---
    const ICE_SERVERS = {
        iceServers: [
            { urls: "stun:stun.l.google.com:19302" },
            { urls: "stun:stun1.l.google.com:19302" },
        ],
    };

    const createPeerConnection = (sessionId) => {
        const pc = new RTCPeerConnection(ICE_SERVERS);
        pc.onicecandidate = (event) => {
            if (event.candidate) {
                socket.emit("webrtc_signal", { sessionId, signal: { candidate: event.candidate } });
            }
        };
        pc.ontrack = (event) => {
            if (event.streams && event.streams[0]) {
                setRemoteStream(event.streams[0]);
            }
        };
        return pc;
    };

    const startCall = async (type) => {
        const isLocalPortal = window.location.hostname === 'localhost' || 
                             window.location.hostname === '127.0.0.1' || 
                             window.location.hostname.startsWith('192.168.');

        if (!window.isSecureContext && !isLocalPortal) {
            toast("🌌 Secure connection required for media (HTTPS/Localhost).");
            return;
        }
        try {
            const constraints = {
                audio: true,
                video: type === "video" ? { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } } : false
            };
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            setLocalStream(stream);
            setCallType(type);
            setCallState("offering");
            const pc = createPeerConnection(sessionId);
            stream.getTracks().forEach(track => pc.addTrack(track, stream));
            peerRef.current = pc;
            socket.emit("call_initiate", { sessionId, type });
            toast("📡 Connecting...");
        } catch (err) {
            console.error("❌ [CALL_ERROR]", err);
            const isLocal = window.location.hostname !== 'localhost' && window.location.hostname.startsWith('192.168.');
            if (isLocal && !window.isSecureContext) {
                toast("❌ Media Denied: Browsers require HTTPS or 'Unsafe Secure' flags for IP-based calls.");
            } else {
                toast("Media Access Denied. Check camera/mic permissions.");
            }
            cleanupCall();
        }
    };

    const joinCall = async (accepted) => {
        if (!accepted) {
            socket.emit("call_response", { sessionId, accepted: false });
            return cleanupCall();
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: callType === "video" ? { width: 1280, height: 720, facingMode: "user" } : false,
                audio: true
            });
            setLocalStream(stream);
            setCallState("connected");
            const pc = createPeerConnection(sessionId);
            stream.getTracks().forEach(track => pc.addTrack(track, stream));
            peerRef.current = pc;
            socket.emit("call_response", { sessionId, accepted: true });
        } catch (err) {
            console.error("❌ [JOIN_CALL_ERROR]", err);
            toast("Could not access media. Check browser permissions.");
            joinCall(false);
        }
    };

    if (loading && !sidebarSessions.length) return (
        <div className="h-screen bg-black flex flex-col items-center justify-center space-y-4">
            <div className="w-16 h-16 border-t-2 border-purple-500 rounded-full animate-spin"></div>
            <p className="text-[10px] font-sans font-black uppercase tracking-[0.5em] text-white/20 animate-pulse">Synchronizing Resonance</p>
        </div>
    );

    return (
        <div className="flex h-[100dvh] bg-[#0D0D0D] text-white overflow-hidden selection:bg-purple-500 whitespace-pre-wrap">
            
            {/* SIDEBAR (Desktop/Mobile Toggle) */}
            <aside className={`${sessionId ? 'hidden lg:flex' : 'flex'} w-full lg:w-[380px] bg-[#121212] border-r border-white/5 flex-col z-50 h-full`}>
                    {/* Sidebar Header (Me) */}
                    <div className="p-4 bg-[#1A1A1A]/80 border-b border-white/5 flex items-center justify-between sticky top-0 z-[60] backdrop-blur-3xl">
                        <div className="flex items-center gap-4">
                             <button 
                                onClick={() => {
                                     const currentPath = window.location.pathname;
                                     if (sessionId) {
                                         const basePath = currentPath.substring(0, currentPath.lastIndexOf('/')).replace(/\/$/, "");
                                         navigate(basePath || '/');
                                     } else {
                                         navigate(-1);
                                     }
                                }} 
                                className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white/40 hover:text-purple-400 hover:border-purple-500/30 transition-all hover:scale-105 active:scale-95 group"
                                title="Back to Sanctuary"
                             >
                                <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                             </button>
                             <div className="w-10 h-10 rounded-full border border-purple-500/20 overflow-hidden bg-purple-500/5 flex items-center justify-center group cursor-pointer hover:border-purple-500/40 transition-all duration-500">
                                {user?.avatar ? <img src={user.avatar} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Self" /> : <User size={20} className="text-purple-400/50" />}
                             </div>
                        </div>
                        <div className="flex items-center gap-5 text-white/30">
                             <button className="hover:text-purple-400 transition-all hover:scale-110 active:scale-95" title="Cosmic Status">
                                 <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 3 }}><Sparkles size={18} /></motion.div>
                             </button>
                             <button className="hover:text-purple-400 transition-all hover:scale-110 active:scale-95" title="New Journey">
                                <SquarePen size={18} />
                             </button>
                             <button className="hover:text-purple-400 transition-all hover:scale-110 active:scale-95" title="Sidebar Menu">
                                <MoreVertical size={20} />
                             </button>
                        </div>
                    </div>

                    {/* Sub-header (Search) */}
                    <div className="p-4 space-y-4">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-purple-400 transition-colors" size={16} />
                            <input 
                                type="text" 
                                placeholder="Search or start new chat..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-white/5 border border-white/5 rounded-2xl py-2.5 pl-12 pr-4 text-[11px] focus:bg-white/10 focus:border-purple-500/30 transition-all outline-none font-sans placeholder:text-white/10" 
                            />
                        </div>
                        <div className="flex gap-2">
                             <button 
                                onClick={() => setSidebarFilter("live")}
                                className={`px-4 py-1 font-sans font-black text-[9px] uppercase tracking-widest rounded-full transition-all ${sidebarFilter === 'live' ? 'bg-purple-600 text-white shadow-lg' : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white'}`}
                             >
                                Live
                             </button>
                             <button 
                                onClick={() => setSidebarFilter("unread")}
                                className={`px-4 py-1 font-sans font-black text-[9px] uppercase tracking-widest rounded-full transition-all ${sidebarFilter === 'unread' ? 'bg-purple-600 text-white shadow-lg' : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white'}`}
                             >
                                Unread
                             </button>
                             <button 
                                onClick={() => setSidebarFilter("recent")}
                                className={`px-4 py-1 font-sans font-black text-[9px] uppercase tracking-widest rounded-full transition-all ${sidebarFilter === 'recent' ? 'bg-purple-600 text-white shadow-lg' : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white'}`}
                             >
                                Recent
                             </button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto px-3 space-y-2 custom-scrollbar pb-10">
                        {groupedSessions.filter(s => {
                             const isMeAdmin = user?.role === 'ADMIN';
                             const partnerInfo = isMeAdmin ? s.user : (user?.id === s.userId ? (s.expert || s.counselor) : s.user);
                             const adminSearchStr = isMeAdmin ? (s.user?.name + " " + (s.expert?.displayName || s.expert?.user?.name || "")) : "";
                             const searchName = isMeAdmin ? adminSearchStr : (partnerInfo?.displayName || partnerInfo?.user?.name || partnerInfo?.name || "");
                             const matchesSearch = searchName.toLowerCase().includes(searchQuery.toLowerCase());
                             
                             if (!matchesSearch) return false;

                             if (sidebarFilter === 'live') {
                                 return s.status === 'ACTIVE' || s.status === 'WAITING';
                             }
                             if (sidebarFilter === 'unread') {
                                 return s.messages?.some(m => m.senderId !== user?.id && !m.isRead);
                             }
                             return true; // recent (all)
                        }).map((s) => {
                            const isCurrentActive = s.id === sessionId;
                            
                            // Correct Partner Resolution Ritual
                            const isMeAdmin = user?.role === 'ADMIN';
                            const partner = isMeAdmin ? s.user : (user?.id === s.userId ? (s.expert || s.counselor) : s.user);
                            const pName = partner?.displayName || partner?.user?.name || partner?.name || partner?.phone || (isMeAdmin ? `Session: ${s.user?.phone || 'Guest'}` : "Guest");
                            const pAvatar = partner?.profileImage || partner?.user?.avatar || partner?.avatar || `https://ui-avatars.com/api/?name=${pName}&background=7c3aed&color=fff`;
                            
                            const secondaryName = isMeAdmin ? (s.expert?.displayName || s.expert?.user?.name || s.counselor?.displayName) : null;

                            return (
                                <button 
                                    key={s.id} 
                                    onClick={() => {
                                         const currentPath = window.location.pathname;
                                         if (currentPath.includes('/expert-panel')) navigate(`/expert-panel/chat/${s.id}`);
                                         else if (currentPath.includes('/counselor-panel')) navigate(`/counselor-panel/chat/${s.id}`);
                                         else if (user?.role === 'ADMIN') navigate(`/admin/chat/${s.id}`); 
                                         else navigate(`/chat/${s.id}`);
                                    }}
                                    className={`w-full flex items-center gap-4 p-4 rounded-3xl transition-all duration-500 group ${isCurrentActive ? 'bg-[#9810FA] shadow-[0_20px_40px_rgba(152,16,250,0.4)] translate-x-1' : 'hover:bg-white/5'}`}
                                >
                                    <div className="relative shrink-0">
                                        <img 
                                            src={pAvatar} 
                                            className="w-12 h-12 rounded-2xl object-cover border border-white/10 group-hover:border-purple-500/50 transition-all duration-500 shadow-lg" 
                                            alt={pName}
                                        />
                                        {s.status === 'ACTIVE' && <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-[#121212]"></div>}
                                    </div>
                                    <div className="text-left overflow-hidden flex-1">
                                        <h3 className={`text-sm font-black truncate transition-colors uppercase tracking-tight ${isCurrentActive ? 'text-white' : 'group-hover:text-white'}`}>{pName}</h3>
                                        {secondaryName && <p className={`text-[7px] font-sans font-black uppercase tracking-widest mt-0.5 ${isCurrentActive ? 'text-white/70' : 'text-purple-400/40'}`}>Assigned to: {secondaryName}</p>}
                                        <div className="flex items-center gap-1.5 mt-1.5 opacity-60">
                                            {s.messages?.length > 0 && s.messages[s.messages.length - 1].senderId === user?.id && (
                                                <div className="flex items-center shrink-0">
                                                    {s.messages[s.messages.length - 1].isRead ? (
                                                        <CheckCheck size={12} className="text-purple-400" />
                                                    ) : (
                                                        <Check size={12} className="text-white/40" />
                                                    )}
                                                </div>
                                            )}
                                            <p className="text-[10px] truncate font-sans font-medium line-clamp-1 italic">
                                                {s.messages?.length > 0 && s.messages[s.messages.length - 1].messageType === 'IMAGE' ? "📷 Attachment" : (s.messages?.length > 0 ? s.messages[s.messages.length - 1].content : "Journey begins here...")}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="ml-auto text-right shrink-0 flex flex-col items-end gap-2">
                                        <span className="text-[8px] text-white/10 uppercase font-black tracking-widest">{new Date(s.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        {s.status === 'ACTIVE' && <div className="w-2 h-2 bg-emerald-500/50 rounded-full animate-ping"></div>}
                                    </div>
                                </button>
                            );
                        })}
                        {groupedSessions.length === 0 && (
                            <div className="px-10 py-20 text-center opacity-20 italic text-[10px] uppercase tracking-widest leading-loose">No active threads found.</div>
                        )}
                    </div>
                </aside>

            {/* MAIN CHAT AREA */}
            <div className={`flex-1 ${sessionId ? 'flex' : 'hidden lg:flex'} flex flex-col relative bg-black overflow-hidden h-full`}>
                
                {/* WhatsApp Style Doodle Background */}
                <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.03] select-none" 
                     style={{ backgroundImage: 'url(https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png)', backgroundSize: '450px' }}>
                </div>
                
                {/* Cosmic Glow Accents */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-600/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-600/5 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>

                {!sessionId ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-8 bg-[#0D0D0D]">
                         <div className="w-24 h-24 bg-purple-500/5 rounded-full flex items-center justify-center text-purple-400 animate-pulse border border-purple-500/10 shadow-[0_0_50px_rgba(168,85,247,0.1)]">
                             <MessageSquare size={48} strokeWidth={1} />
                         </div>
                         <div className="space-y-3 max-w-sm mx-auto">
                             <h2 className="text-2xl font-light uppercase tracking-tight text-white/60 text-center">Management Console</h2>
                             <p className="text-[10px] font-sans font-black uppercase tracking-[0.4em] text-white/20 leading-relaxed text-center">
                                Select a conversation from the sidebar to begin monitoring or providing guidance. Platform synchronization active.
                             </p>
                         </div>
                    </div>
                ) : status === 'initializing' ? (
                    <div className="flex-1 flex flex-col items-center justify-center bg-black">
                         <div className="w-12 h-12 border-t-2 border-purple-500 rounded-full animate-spin"></div>
                         <p className="text-[9px] font-sans font-black uppercase tracking-[0.4em] text-white/20 mt-6 animate-pulse">Syncing Thread</p>
                    </div>
                ) : (
                    <>

                {/* Header (Portal Sync) - Fixed for stability */}
                <header className="sticky top-0 z-[60] bg-[#0A0A0A]/95 backdrop-blur-3xl border-b border-white/5 py-4 px-6 flex items-center justify-between h-[75px] shrink-0 w-full">
                    <div className="flex items-center gap-4 shrink-0 overflow-hidden">
                        <button 
                            onClick={() => {
                                 const currentPath = window.location.pathname;
                                 if (sessionId) {
                                     // Strip the session ID from the current path to return to the list
                                     const basePath = currentPath.substring(0, currentPath.lastIndexOf('/')).replace(/\/$/, "");
                                     // Fallback handles if we are at root or something else
                                     navigate(basePath || '/');
                                 } else {
                                     navigate(-1);
                                 }
                            }} 
                            className="lg:hidden w-8 h-8 rounded-full flex items-center justify-center text-white/40 hover:text-white transition-all shrink-0"
                        >
                            <ArrowLeft size={20} />
                        </button>
                        <div className="flex items-center gap-3 cursor-pointer group shrink-0">
                            <div className="relative shrink-0">
                                <div className="w-10 h-10 rounded-full bg-[#262626] border border-white/10 overflow-hidden group-hover:border-purple-500/30 transition-all duration-500">
                                     {partnerAvatar ? (
                                         <img src={partnerAvatar} className="w-full h-full object-cover transition-all" />
                                     ) : (
                                         <div className="w-full h-full flex items-center justify-center text-white/10"><User size={20} /></div>
                                     )}
                                </div>
                                <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#1A1A1A] ${status === 'active' ? 'bg-emerald-500' : 'bg-white/10'}`}></div>
                            </div>
                            <div className="flex flex-col min-w-0">
                                <h2 className="text-sm font-bold tracking-tight flex items-center gap-2 uppercase truncate">
                                    {user?.role === 'ADMIN' && sessionInfo ? (
                                        <div className="flex items-center gap-2">
                                            <span className="text-white font-black drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">{sessionInfo.user?.name || sessionInfo.user?.phone || "Seeker"}</span>
                                            <span className="text-purple-500 font-extrabold animate-pulse">⟷</span>
                                            <span className="text-purple-300 font-black drop-shadow-[0_0_10px_rgba(168,85,247,0.4)]">{sessionInfo.expert?.displayName || sessionInfo.expert?.user?.name || sessionInfo.counselor?.displayName || "Guide"}</span>
                                        </div>
                                    ) : partnerName}
                                    {isAnonymous && <ShieldCheck size={12} className="text-blue-400 opacity-60" />}
                                </h2>
                                <span className={`text-[9px] font-sans font-black uppercase tracking-[0.2em] ${status === 'active' ? 'text-emerald-500 animate-pulse' : 'text-white/20'}`}>
                                    {status === 'active' ? 'Online' : 'offline'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 sm:gap-6 shrink-0">
                         <div className="flex items-center gap-3 sm:gap-6 text-white/40">
                            <button 
                                onClick={() => startCall("audio")}
                                disabled={status !== 'active' || callState !== 'idle'}
                                className="hover:text-purple-400 transition-all disabled:opacity-10"
                                title="Audio Call"
                            >
                                <Phone size={20} />
                            </button>
                            <button 
                                onClick={() => startCall("video")}
                                disabled={status !== 'active' || callState !== 'idle'}
                                className="hover:text-purple-400 transition-all disabled:opacity-10"
                                title="Video Call"
                            >
                                <Video size={20} />
                            </button>
                            <button className="hover:text-purple-400 transition-all"><Search size={20} /></button>
                         </div>

                         <div className="h-6 w-px bg-white/5 mx-2"></div>

                         <div className={`px-4 py-2 rounded-xl border font-sans font-black uppercase tracking-[0.1em] text-[9px] flex items-center gap-3 transition-all duration-700 ${timeLeft <= 60 && status === 'active' ? 'bg-rose-500/20 border-rose-500/40 text-rose-400' : 'bg-white/5 border-white/10 text-white/40'}`}>
                             {formatTime(timeLeft)}
                         </div>

                         <div className="flex items-center gap-2">
                             <button 
                                onClick={() => setShowDetails(!showDetails)}
                                className={`hidden xl:flex p-2 rounded-lg transition-all ${showDetails ? 'bg-purple-500/10 text-purple-400' : 'text-white/40 hover:text-white'}`}
                                title="Cosmic Details"
                             >
                                <Sparkles size={20} />
                             </button>

                             <div className="relative">
                                <button 
                                    onClick={() => setShowMenu(!showMenu)}
                                    className="text-white/40 hover:text-white transition-all"
                                >
                                    <MoreVertical size={20} />
                                </button>
                            
                            <AnimatePresence>
                                {showMenu && (
                                    <motion.div 
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="absolute top-10 right-0 w-56 bg-[#0F0F0F] border border-white/10 rounded-2xl shadow-3xl py-2 z-[100] overflow-hidden backdrop-blur-3xl"
                                    >
                                         <button 
                                            onClick={() => {
                                                 if (window.confirm("End session?")) {
                                                    socket.emit("end_session", { sessionId });
                                                    setShowMenu(false);
                                                }
                                            }}
                                            className="w-full px-5 py-3 text-left text-[10px] text-rose-400 hover:bg-rose-500/10 transition-colors uppercase font-black tracking-widest flex items-center gap-3"
                                        >
                                            <X size={14} /> Close Session
                                        </button>
                                        <div className="h-px bg-white/5 mx-3 my-1"></div>
                                        <button 
                                            onClick={() => {
                                                handleClearChat();
                                                setShowMenu(false);
                                            }}
                                            className="w-full px-5 py-3 text-left text-[10px] text-white/40 hover:bg-white/5 hover:text-white transition-all uppercase font-black tracking-widest flex items-center gap-3"
                                        >
                                            <History size={14} /> Clear Chat
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                             </div>
                          </div>
                     </div>
                </header>

            {/* CALL OVERLAYS (Incoming & Active) */}
            {callState === "incoming" && incomingCall && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/80 backdrop-blur-2xl animate-in fade-in zoom-in duration-500">
                    <div className="w-full max-w-sm bg-[#0A0A0A] border border-white/10 rounded-[3rem] p-8 text-center shadow-[0_0_100px_rgba(168,85,247,0.2)]">
                        <div className="w-24 h-24 mx-auto mb-6 relative">
                            <div className="absolute inset-0 bg-purple-500/20 rounded-full animate-ping"></div>
                            <div className="relative w-full h-full rounded-full bg-purple-500/10 border-2 border-purple-500/40 flex items-center justify-center text-purple-400">
                                {incomingCall.type === 'video' ? <Video size={40} /> : <Phone size={40} />}
                            </div>
                        </div>
                        <h3 className="text-xl font-light tracking-tight mb-2 uppercase">Incoming {incomingCall.type} Call</h3>
                        <p className="text-[10px] font-sans font-black text-white/40 uppercase tracking-[0.3em] mb-8">{incomingCall.callerName} is inviting you</p>
                        
                        <div className="flex items-center gap-4 justify-center">
                            <button 
                                onClick={() => joinCall(false)}
                                className="w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 hover:bg-rose-500 hover:text-white transition-all shadow-xl active:scale-95"
                            >
                                <PhoneOff size={24} />
                            </button>
                            <button 
                                onClick={() => joinCall(true)}
                                className="w-20 h-20 rounded-full bg-emerald-500 border-2 border-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.4)] flex items-center justify-center text-white hover:scale-105 transition-all active:scale-95 group"
                            >
                                {incomingCall.type === 'video' ? <Video size={32} className="group-hover:rotate-12 transition-transform" /> : <Phone size={32} className="group-hover:rotate-12 transition-transform" />}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {(callState === "connected" || callState === "offering") && (
                <div className="fixed inset-0 z-[150] bg-black animate-in fade-in duration-700">
                    {callType === "video" ? (
                        <div className="relative h-full w-full">
                            {/* REMOTE VIDEO (Full Background) */}
                            <video 
                                ref={remoteVideoRef} 
                                autoPlay 
                                playsInline 
                                className="h-full w-full object-cover"
                            />
                            {!remoteStream && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-3xl">
                                    <div className="w-20 h-20 border-t-2 border-purple-500 rounded-full animate-spin mb-4"></div>
                                    <p className="text-[10px] uppercase tracking-[0.5em] text-white/20">Waiting for partner...</p>
                                </div>
                            )}

                            {/* LOCAL VIDEO (Picture in Picture) */}
                            <div className="absolute top-6 right-6 w-32 sm:w-48 aspect-video rounded-3xl border-2 border-white/10 shadow-2xl overflow-hidden bg-[#0A0A0A]">
                                <video 
                                    ref={localVideoRef} 
                                    autoPlay 
                                    muted 
                                    playsInline 
                                    className={`w-full h-full object-cover ${isCameraOff ? 'hidden' : ''}`}
                                />
                                {isCameraOff && <div className="w-full h-full flex items-center justify-center text-white/20"><VideoOff size={24} /></div>}
                            </div>
                        </div>
                    ) : (
                         <div className="h-full flex flex-col items-center justify-center bg-[#050505] relative overflow-hidden">
                            <div className="absolute inset-0 bg-purple-500/5 rounded-full blur-[150px] animate-pulse"></div>
                            <div className="relative z-10 text-center">
                                <div className="w-40 h-40 mx-auto mb-8 rounded-full bg-purple-500/10 border-2 border-purple-500/20 flex items-center justify-center text-purple-400 relative">
                                    <div className="absolute inset-0 bg-purple-400/10 rounded-full animate-ping"></div>
                                    <User size={80} className="relative opacity-50" />
                                </div>
                                <h3 className="text-3xl font-light tracking-tight mb-2 uppercase">{partnerName}</h3>
                                <p className="text-[10px] font-sans font-black text-white/20 uppercase tracking-[0.5em]">Cosmic Voice Link Active</p>
                            </div>
                         </div>
                    )}

                    {/* CALL CONTROLS BAR */}
                    <div className="absolute bottom-12 left-0 right-0 z-[160] px-6">
                        <div className="max-w-md mx-auto bg-black/40 backdrop-blur-3xl border border-white/5 rounded-full p-3 sm:p-4 flex items-center justify-between shadow-2xl">
                            <button 
                                onClick={toggleMic}
                                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${isMicMuted ? 'bg-rose-500/20 text-rose-400' : 'bg-white/5 text-white/40 hover:text-white hover:bg-white/10'}`}
                            >
                                {isMicMuted ? <MicOff size={20} /> : <Mic size={20} />}
                            </button>
                            
                            {callType === "video" && (
                                <button 
                                    onClick={toggleCamera}
                                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${isCameraOff ? 'bg-rose-500/20 text-rose-400' : 'bg-white/5 text-white/40 hover:text-white hover:bg-white/10'}`}
                                >
                                    {isCameraOff ? <VideoOff size={20} /> : <Camera size={20} />}
                                    </button>
                            )}

                            <button 
                                onClick={handleCallTerminated}
                                className="w-16 h-12 px-6 rounded-full bg-rose-500 text-white shadow-[0_0_20px_rgba(244,63,94,0.4)] flex items-center justify-center hover:scale-105 transition-all active:scale-95 group"
                            >
                                <PhoneOff size={24} className="group-hover:-rotate-12 transition-transform" />
                            </button>
                            
                            <div className="hidden sm:flex flex-col items-center px-4 border-l border-white/5">
                                <span className="text-[8px] font-sans font-black text-white/20 uppercase tracking-widest leading-none mb-1">Session</span>
                                <span className="text-xs font-sans font-bold text-purple-400 leading-none">{formatTime(timeLeft)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Encryption & Safety Badge */}
            <div className="relative z-40 flex justify-center py-4">
                <div className="px-4 py-2 bg-white/5 border border-white/10 rounded-full flex items-center gap-2 text-[9px] font-sans font-bold text-white/30 uppercase tracking-[0.2em] shadow-2xl">
                     <ShieldCheck size={12} className="text-emerald-500" /> Encrypted & Anonymous Chat Room
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden relative">
                {/* Inner Chat Container */}
                <div className="flex-1 flex flex-col relative overflow-hidden">
                    {/* Chat Body (Ritual Timeline) */}
                    <main className="flex-1 overflow-y-auto px-6 py-8 space-y-8 custom-scrollbar relative z-10">
                        <div className="flex flex-col items-center gap-4 mb-12 opacity-20 select-none">
                            <div className="w-px h-12 bg-gradient-to-b from-transparent to-white"></div>
                            <p className="text-[10px] font-sans font-black uppercase tracking-[0.6em] text-white italic">{sessionInfo?.createdAt ? new Date(sessionInfo.createdAt).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' }) : 'Portal Synchronizing...'}</p>
                        </div>

                        {messages.length === 0 && (
                            <div className="flex flex-col items-center justify-center pt-24 space-y-8 opacity-20">
                                <div className="w-20 h-20 bg-purple-500/5 rounded-full flex items-center justify-center border border-white/5 animate-pulse">
                                    <Sparkles size={40} className="text-purple-400" />
                                </div>
                                <p className="text-sm font-light italic tracking-widest uppercase">The cosmic void awaits your voice...</p>
                            </div>
                        )}

                        {messages.map((msg, idx) => {
                            const isMe = msg.senderId === user?.id;
                            const showDate = idx === 0 || new Date(messages[idx-1].createdAt).toDateString() !== new Date(msg.createdAt).toDateString();
                            
                            let dateLabel = new Date(msg.createdAt).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' });
                            if (new Date(msg.createdAt).toDateString() === new Date().toDateString()) dateLabel = "Today";
                            else if (new Date(msg.createdAt).toDateString() === new Date(Date.now() - 86400000).toDateString()) dateLabel = "Yesterday";

                            return (
                                <React.Fragment key={msg.id}>
                                    {showDate && (
                                        <div className="flex justify-center my-8">
                                            <div className="px-4 py-1.5 bg-white/5 backdrop-blur-md border border-white/5 rounded-full text-[9px] font-sans font-black uppercase tracking-[0.2em] text-white/20 select-none">
                                                {dateLabel}
                                            </div>
                                        </div>
                                    )}
                                    
                                    <div className={`flex w-full group ${isMe ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-500 mb-1.5`}>
                                        <div className={`max-w-[85%] sm:max-w-[70%] relative flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                            <div 
                                                className={`relative p-3.5 md:p-4 text-sm font-sans leading-relaxed shadow-lg transition-all 
                                                    ${isMe 
                                                        ? 'bg-purple-600 text-white rounded-[1.2rem] rounded-tr-none' 
                                                        : 'bg-[#262626] text-white/90 border border-white/5 rounded-[1.2rem] rounded-tl-none'}`}
                                                onClick={() => {
                                                    if (msg.messageType === 'TEXT') {
                                                        setInput(msg.content);
                                                        const elapsed = new Date() - new Date(msg.createdAt);
                                                        if (isMe && elapsed <= 5 * 60 * 1000) {
                                                            setEditingMessageId(msg.id);
                                                            setIsGlobalEditing(true);
                                                        }
                                                    }
                                                }}
                                            >
                                                {/* WhatsApp style Tail/Peak */}
                                                <div className={`absolute top-0 w-3 h-3 ${isMe ? '-right-2 border-l-[12px] border-l-purple-600 border-b-[12px] border-b-transparent' : '-left-2 border-r-[12px] border-r-[#262626] border-b-[12px] border-b-transparent'}`}></div>

                                                {/* Role Beacon (Admin View) */}
                                                {user?.role === 'ADMIN' && msg.sender?.role && (
                                                    <div className="flex items-center gap-1.5 mb-1 opacity-40 select-none">
                                                        <span className={`text-[6px] font-sans font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded-full border ${
                                                            msg.sender.role === 'ADMIN' ? 'bg-[#9810FA]/20 border-[#9810FA]/30 text-[#9810FA]' :
                                                            msg.sender.role === 'USER' ? 'bg-white/10 border-white/20 text-white' :
                                                            'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                                        }`}>
                                                            {msg.sender.role === 'ADMIN' ? 'Observer' : msg.sender.role === 'USER' ? 'Seeker' : 'Guide'}
                                                        </span>
                                                        <span className="text-[7px] font-sans font-black text-white/60 uppercase tracking-widest pr-4">
                                                            {msg.sender.role === 'USER' ? (msg.sender.name || msg.sender.phone || "Seeker") : (sessionInfo?.expert?.displayName || sessionInfo?.counselor?.displayName || msg.sender.name || "Sacred Guide")}
                                                        </span>
                                                    </div>
                                                )}

                                                {msg.messageType === 'IMAGE' ? (
                                                    <div className="space-y-2">
                                                        <img 
                                                            src={msg.content} 
                                                            alt="Artifact" 
                                                            className="max-w-full rounded-lg border border-white/5 shadow-2xl cursor-zoom-in hover:scale-[1.01] transition-transform" 
                                                            onClick={(e) => { e.stopPropagation(); window.open(msg.content, '_blank'); }}
                                                        />
                                                    </div>
                                                ) : (
                                                    <p className="whitespace-pre-wrap pr-12">{msg.content}</p>
                                                )}

                                                {/* Internal Meta (WhatsApp style) */}
                                                <div className="absolute bottom-1 right-2.5 flex items-center gap-1.5 select-none pointer-events-none">
                                                    {msg.isEdited && <span className="text-[6px] font-black uppercase tracking-tighter text-white/40">Edited</span>}
                                                    <span className="text-[8px] font-sans font-bold text-white/30 whitespace-nowrap">
                                                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                    {isMe && (
                                                        <div className="flex">
                                                            {msg.isRead ? <CheckCheck size={10} className="text-purple-300" /> : <Check size={10} className="text-white/20" />}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </React.Fragment>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </main>

                    {/* Responsive Timer Banner (Mobile Only) */}
                    <div className="sm:hidden flex items-center justify-center gap-3 py-2 bg-purple-600/10 border-t border-white/5 text-[9px] font-sans font-bold text-purple-400 uppercase tracking-[0.3em]">
                        <Clock size={10} /> Chat Room ends in: {formatTime(timeLeft)}
                    </div>

                    {/* FOOTER AREA (Input Sanctuary) - Consolidated for stability */}
                    <footer className="relative z-50 shrink-0 bg-[#0A0A0A]/90 backdrop-blur-3xl border-t border-white/5 pt-4 pb-8 px-6">
                        
                        {/* Visual Feedback Overlay (Image Preview or Global Edit Mode) */}
                        {(previewUrl || isGlobalEditing) && (
                            <div className="max-w-4xl mx-auto mb-6 relative animate-in fade-in slide-in-from-bottom-4 duration-500">
                            {isGlobalEditing ? (
                                <div className="flex items-center justify-between px-6 py-3 bg-purple-500/10 border border-purple-500/30 rounded-full shadow-[0_0_20px_rgba(168,85,247,0.1)]">
                                    <div className="flex items-center gap-3">
                                        <SquarePen size={14} className="text-purple-400" />
                                        <span className="text-[10px] font-sans font-black text-purple-400 uppercase tracking-widest">Editing Selected Message</span>
                                    </div>
                                    <button 
                                        onClick={() => {
                                            setIsGlobalEditing(false);
                                            setEditingMessageId(null);
                                            setInput("");
                                        }}
                                        className="p-1.5 text-purple-400/40 hover:text-purple-400 transition-all hover:rotate-90"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            ) : (
                                <div className="relative inline-block group">
                                    <img 
                                        src={previewUrl} 
                                        alt="Preview" 
                                        className="h-32 w-auto rounded-2xl border-2 border-purple-500/50 shadow-2xl object-cover"
                                    />
                                    <button 
                                        onClick={clearPreview}
                                        className="absolute -top-2 -right-2 w-6 h-6 bg-rose-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-xl"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                        {/* Typing Indicator - Pinned inside footer for stability */}
                        <div className="h-10">
                            <AnimatePresence>
                                {isTyping && (
                                    <motion.div 
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -5 }}
                                        className="flex items-center gap-3"
                                    >
                                        <div className="flex gap-1.5 px-3 py-2 bg-white/5 rounded-full border border-white/5">
                                            <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }} className="w-1 h-1 bg-purple-500 rounded-full" />
                                            <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.3, ease: "easeInOut" }} className="w-1 h-1 bg-purple-500 rounded-full" />
                                            <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.6, ease: "easeInOut" }} className="w-1 h-1 bg-purple-500 rounded-full" />
                                        </div>
                                        <span className="text-[8px] text-purple-400/40 uppercase font-black tracking-[0.3em] italic">Typing...</span>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <form onSubmit={sendMessage} className="max-w-5xl mx-auto flex items-center gap-4">
                        <div className="flex items-center gap-4 text-white/40 shrink-0">
                            <button 
                                type="button" 
                                onClick={() => toast("Emoji portal manifesting soon...")}
                                className="hover:text-yellow-400 transition-colors"
                            >
                                <Smile size={24} />
                            </button>
                            <button 
                                type="button" 
                                onClick={() => fileInputRef.current?.click()}
                                className="hover:text-purple-400 transition-colors"
                            >
                                <Paperclip size={22} className="rotate-45" />
                            </button>
                        </div>

                        <div className="flex-1 bg-white/[0.03] border border-white/5 focus-within:bg-white/[0.07] focus-within:border-purple-500/30 rounded-2xl flex items-center px-4 transition-all duration-300 shadow-inner">
                            <input 
                                type="text" 
                                value={input}
                                onChange={(e) => {
                                    setInput(e.target.value);
                                    socket.emit("typing", { sessionId });
                                    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
                                    typingTimerRef.current = setTimeout(() => socket.emit("stop_typing", { sessionId }), 2000);
                                }}
                                placeholder={previewUrl ? "Share this insight..." : (status === 'active' || status === 'waiting') ? "Explore your soul path..." : "Portal syncing..."}
                                disabled={(status !== 'active' && status !== 'waiting') || uploading}
                                className="flex-1 bg-transparent border-none outline-none font-sans font-medium text-[13px] text-white px-2 py-3.5 placeholder:text-white/20 disabled:opacity-20"
                            />

                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                onChange={handleFileSelect} 
                                className="hidden" 
                                accept="image/*" 
                            />
                        </div>

                        <div className="shrink-0">
                            { (input.trim() || selectedFile) ? (
                                <button 
                                    type="submit" 
                                    className="w-12 h-12 rounded-full flex items-center justify-center bg-purple-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:shadow-[0_0_30px_rgba(168,85,247,0.6)] hover:scale-105 active:scale-95 transition-all duration-300"
                                >
                                    <Send size={20} />
                                </button>
                            ) : (
                                <button 
                                    type="button" 
                                    onClick={() => toast("Voice notes coming soon...")}
                                    className="w-12 h-12 rounded-full flex items-center justify-center bg-white/5 text-white/20 hover:text-purple-400 hover:bg-white/10 transition-all duration-300"
                                >
                                    <Mic size={22} />
                                </button>
                            )}
                        </div>
                    </form>
                </footer>
                    </div>
                </div>
                </>
                )}
            </div>

            {/* RIGHT SIDEBAR (Details & Info) - Responsive Desktop Only */}
            <AnimatePresence mode="wait">
                {showDetails && (
                    <motion.aside 
                        initial={{ x: 350, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: 350, opacity: 0 }}
                        transition={{ type: "spring", damping: 30, stiffness: 300 }}
                        className="hidden xl:flex w-[350px] bg-[#0A0A0A] border-l border-white/5 flex-col flex-shrink-0 z-40 overflow-hidden"
                    >
                        {/* Details Header */}
                        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-[#0F0F0F]/50 backdrop-blur-3xl">
                            <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.4em] text-white/40">Profile Resonance</h2>
                            <button onClick={() => setShowDetails(false)} className="text-white/20 hover:text-white transition-colors">
                                <X size={16} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scrollbar">
                            <div className="p-8">
                                {/* Hero Profile */}
                                <div className="text-center mb-10">
                                    <div className="w-32 h-32 mx-auto rounded-full p-1 bg-gradient-to-tr from-purple-500/20 to-emerald-500/20 border border-white/5 mb-6">
                                        <div className="w-full h-full rounded-full border border-white/10 overflow-hidden bg-[#1A1A1A]">
                                             {partnerAvatar ? (
                                                 <img src={partnerAvatar} className="w-full h-full object-cover" />
                                             ) : (
                                                 <div className="w-full h-full flex items-center justify-center text-white/10"><User size={48} /></div>
                                             )}
                                        </div>
                                    </div>
                                    <h3 className="text-xl font-light tracking-tight mb-2 uppercase">{partnerName}</h3>
                                    <div className="flex justify-center gap-2">
                                        <span className={`px-3 py-1 rounded-full text-[8px] font-sans font-black uppercase tracking-widest border ${status === 'active' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-white/5 border-white/10 text-white/20'}`}>
                                            {status === 'active' ? 'In Ritual' : 'Portal Syncing'}
                                        </span>
                                    </div>
                                </div>

                                {/* Soul Bio */}
                                <section className="mb-10 animate-in fade-in slide-in-from-bottom-2 duration-700 delay-100">
                                    <h4 className="text-[9px] font-sans font-black text-white/20 uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
                                        Soul Background <div className="flex-1 h-px bg-white/5"></div>
                                    </h4>
                                    <p className="text-[11px] leading-relaxed text-white/60 font-sans italic">
                                        {sessionInfo?.expert?.bio || "This cosmic partner is resonating with your energy thread. Their soul history is being synchronized..."}
                                    </p>
                                </section>

                                {/* Specializations & Aura */}
                                <section className="mb-10 animate-in fade-in slide-in-from-bottom-2 duration-700 delay-200">
                                    <h4 className="text-[9px] font-sans font-black text-white/20 uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
                                        Energetic Gifts <div className="flex-1 h-px bg-white/5"></div>
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                        {(sessionInfo?.expert?.specializations || ['Tarot', 'Astrology', 'Palmistry']).map(spec => (
                                            <span key={spec} className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 text-[9px] font-sans font-bold uppercase tracking-widest text-white/40">{spec}</span>
                                        ))}
                                    </div>
                                </section>

                                {/* Live Energy Exchange */}
                                <section className="p-6 rounded-[2rem] bg-gradient-to-br from-purple-500/5 to-transparent border border-white/5 animate-in fade-in zoom-in duration-700 delay-300">
                                    <h4 className="text-[9px] font-sans font-black text-purple-400/40 uppercase tracking-[0.3em] mb-6">Energy Stats</h4>
                                    <div className="space-y-6">
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <p className="text-2xl font-light tracking-tighter text-white">{Math.floor(sessionInfo?.duration || 0)}m</p>
                                                <p className="text-[7px] text-white/20 uppercase font-black mt-0.5 tracking-[0.2em]">Ritual Time</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-2xl font-light tracking-tighter text-white">₹{Math.floor(sessionInfo?.totalAmount || 0)}</p>
                                                <p className="text-[7px] text-white/20 uppercase font-black mt-0.5 tracking-[0.2em]">Net Transfer</p>
                                            </div>
                                        </div>
                                    </div>
                                </section>
                            </div>
                        </div>

                        <div className="p-6 bg-[#0F0F0F] border-t border-white/5 text-center">
                             <div className="flex items-center justify-center gap-2 text-[8px] font-sans font-black uppercase tracking-[0.4em] text-white/10">
                                 <ShieldCheck size={12} className="text-emerald-500/30" /> End-to-End Encrypted
                             </div>
                        </div>
                    </motion.aside>
                )}
            </AnimatePresence>

            <style>
                {`
                html, body, #root {
                    height: 100dvh;
                    overflow: hidden;
                }
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(168, 85, 247, 0.1);
                    border-radius: 10px;
                }
                `}
            </style>
            {/* Confirm Leave Modal */}
            {isConfirmLeaveModalOpen && (
                <div className="fixed inset-0 z-1100 flex items-center justify-center p-6 bg-black/60 backdrop-blur-md">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="w-full max-w-xs bg-[#111111] border border-white/10 rounded-4xl p-8 text-center"
                    >
                         <div className="w-14 h-14 bg-rose-500/10 rounded-2xl mx-auto mb-6 flex items-center justify-center text-rose-500">
                             <X size={28} />
                        </div>
                        <h3 className="text-xl font-medium text-white mb-2 uppercase tracking-tight">End Session?</h3>
                        <p className="text-[10px] font-sans font-bold text-white/30 uppercase tracking-widest leading-loose mb-8">
                            Are you sure you want to leave this sanctuary? Your active session will be terminated.
                        </p>
                        <div className="flex gap-4">
                            <button 
                                onClick={() => setIsConfirmLeaveModalOpen(false)}
                                className="flex-1 py-3 bg-white/5 border border-white/10 rounded-xl text-[10px] font-sans font-bold uppercase tracking-widest hover:bg-white/10 transition-all"
                            >
                                Stay
                            </button>
                            <button 
                                onClick={() => {
                                    socket.emit("end_session", { sessionId });
                                    setIsConfirmLeaveModalOpen(false);
                                    navigate(-1);
                                }}
                                className="flex-1 py-3 bg-rose-600 rounded-xl text-[10px] font-sans font-bold uppercase tracking-widest hover:bg-rose-500 transition-all"
                            >
                                Leave
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}

        </div>
    );
};

export default ChatPanel;
