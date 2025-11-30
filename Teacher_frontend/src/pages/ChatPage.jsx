import { useState, useEffect, useRef } from "react";
import {
  FiSend,
  FiUser,
  FiSearch,
  FiPaperclip,
  FiSmile,
  FiMoreVertical,
  FiTrash2,
  FiEdit2,
  FiX,
  FiImage,
  FiChevronLeft,
  FiMessageSquare,
  FiPhone,
  FiVideo,
} from "react-icons/fi";
import EmojiPicker from "emoji-picker-react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import {
  getContacts,
  getChatHistory,
  createSignalRConnection,
  uploadImage,
} from "../services/chatService";

export default function ChatPage() {
  // -----------------------------
  // State Management
  // -----------------------------
  // Data State
  const [contacts, setContacts] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [connection, setConnection] = useState(null);
  const [currentUserId] = useState(() => {
    const token = localStorage.getItem("token");
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.nameid || payload.sub;
    } catch {
      return null;
    }
  });

  // UI State
  const [messageInput, setMessageInput] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [activeMenuMsgId, setActiveMenuMsgId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Refs
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const connectionRef = useRef(null);

  // -----------------------------
  // Effects: Data & SignalR
  // -----------------------------

  // 1. Load Contacts & Init SignalR
  useEffect(() => {
    let isMounted = true;

    // Fetch Contacts
    const loadContacts = async () => {
      try {
        const data = await getContacts();
        if (isMounted) setContacts(data);
      } catch (err) {
        console.error("Lỗi tải danh bạ:", err);
      }
    };
    loadContacts();

    // Setup SignalR
    const startSignalR = async () => {
      const conn = createSignalRConnection();

      conn.on("ReceiveMessage", (m) => setMessages((p) => [...p, m]));
      conn.on("MessageUpdated", (u) =>
        setMessages((p) => p.map((m) => (m.id === u.id ? u : m)))
      );
      conn.on("MessageDeleted", (d) =>
        setMessages((p) => p.map((m) => (m.id === d.id ? d : m)))
      );

      try {
        await conn.start();
        if (!isMounted) {
          await conn.stop().catch(() => {});
          return;
        }
        connectionRef.current = conn;
        setConnection(conn);
        console.log("SignalR Connected!");
      } catch (err) {
        console.error("SignalR Connection Failed:", err);
      }
    };

    startSignalR();

    return () => {
      isMounted = false;
      const conn = connectionRef.current;
      if (conn) conn.stop().catch((err) => console.error("Stop Error", err));
    };
  }, []);

  // 2. Load History when contact changes
  useEffect(() => {
    if (!activeContact) return;

    const loadHistory = async () => {
      try {
        const history = await getChatHistory(activeContact.userId);
        setMessages(history);
        // Reset inputs
        setMessageInput("");
        setSelectedFile(null);
        setEditingMessageId(null);
      } catch (err) {
        console.error("Lỗi tải lịch sử chat:", err);
      }
    };
    loadHistory();
  }, [activeContact]);

  // 3. Auto Scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeContact, selectedFile]); // Scroll khi có tin mới hoặc chọn file

  // -----------------------------
  // Handlers
  // -----------------------------
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (
      (!messageInput.trim() && !selectedFile) ||
      !activeContact ||
      !connection
    )
      return;

    try {
      if (editingMessageId) {
        // Edit Message
        await connection.invoke(
          "EditMessage",
          editingMessageId,
          messageInput,
          activeContact.userId
        );
        setEditingMessageId(null);
      } else if (selectedFile) {
        // Send Image
        const uploadRes = await uploadImage(selectedFile);
        await connection.invoke(
          "SendMessage",
          activeContact.userId,
          messageInput || "Đã gửi một ảnh",
          "Image",
          uploadRes.url
        );
        setSelectedFile(null);
      } else {
        // Send Text
        await connection.invoke(
          "SendMessage",
          activeContact.userId,
          messageInput,
          "Text",
          null
        );
      }

      setMessageInput("");
      setShowEmojiPicker(false);
    } catch (err) {
      console.error("Gửi tin thất bại:", err);
      alert("Không thể gửi tin nhắn. Vui lòng kiểm tra kết nối.");
    }
  };

  const handleDeleteMessage = async (msgId) => {
    if (!window.confirm("Bạn muốn thu hồi tin nhắn này?")) return;
    try {
      await connection.invoke("DeleteMessage", msgId, activeContact.userId);
    } catch (err) {
      console.error(err);
    }
  };

  const startEditMessage = (msg) => {
    setEditingMessageId(msg.id);
    setMessageInput(msg.content);
    setActiveMenuMsgId(null);
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const onEmojiClick = (emojiObject) => {
    setMessageInput((prev) => prev + emojiObject.emoji);
  };

  const handleFileSelect = (e) => {
    if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
  };

  // Filter messages & contacts
  const activeMessages = messages.filter(
    (m) =>
      (m.senderId === currentUserId &&
        m.receiverId === activeContact?.userId) ||
      (m.senderId === activeContact?.userId && m.receiverId === currentUserId)
  );

  const filteredContacts = contacts.filter((c) =>
    c.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // -----------------------------
  // Render
  // -----------------------------
  return (
    <div
      className="h-[calc(100vh-80px)] flex flex-col md:flex-row bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 overflow-hidden relative"
      onClick={() => {
        setActiveMenuMsgId(null);
        setShowEmojiPicker(false);
      }}
    >
      {/* -------------------------------------------
        SIDEBAR: Contact List 
        Hidden on mobile if a contact is active 
        -------------------------------------------
      */}
      <div
        className={`
        w-full md:w-80 lg:w-96 flex flex-col border-r border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 z-10
        ${activeContact ? "hidden md:flex" : "flex"}
      `}
      >
        {/* Search Header */}
        <div className="p-4 border-b border-gray-100 dark:border-zinc-800">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <FiMessageSquare className="text-blue-500" /> Tin nhắn
          </h2>
          <div className="relative">
            <FiSearch className="absolute top-3 left-3 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm người dùng..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-100 dark:bg-zinc-800 border-none rounded-xl outline-none text-sm text-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500/50 transition-all"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
          {filteredContacts.length > 0 ? (
            filteredContacts.map((contact) => (
              <motion.div
                key={contact.userId}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveContact(contact)}
                className={`p-3 rounded-xl flex items-center gap-3 cursor-pointer transition-colors ${
                  activeContact?.userId === contact.userId
                    ? "bg-blue-50 dark:bg-blue-900/20 shadow-sm"
                    : "hover:bg-gray-50 dark:hover:bg-zinc-800"
                }`}
              >
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-zinc-700 flex items-center justify-center text-gray-500 overflow-hidden">
                    {contact.avatar ? (
                      <img
                        src={contact.avatar}
                        alt={contact.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FiUser size={20} />
                    )}
                  </div>
                  {/* Online Status Indicator (Mock) */}
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-zinc-900 rounded-full"></div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-0.5">
                    <h4
                      className={`text-sm font-bold truncate ${
                        activeContact?.userId === contact.userId
                          ? "text-blue-700 dark:text-blue-400"
                          : "text-gray-800 dark:text-white"
                      }`}
                    >
                      {contact.fullName}
                    </h4>
                    <span className="text-[10px] text-gray-400">12:30</span>
                  </div>
                  <p className="text-xs text-gray-500 truncate dark:text-gray-400">
                    {contact.subInfo || "Chạm để bắt đầu trò chuyện"}
                  </p>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-10 text-gray-400 text-sm">
              Không tìm thấy người dùng nào.
            </div>
          )}
        </div>
      </div>

      {/* -------------------------------------------
        CHAT WINDOW 
        Hidden on mobile if NO contact is active
        -------------------------------------------
      */}
      <div
        className={`
        flex-1 flex flex-col bg-[#FDFDFD] dark:bg-[#121212] relative
        ${!activeContact ? "hidden md:flex" : "flex"}
      `}
      >
        {activeContact ? (
          <>
            {/* Header Chat */}
            <div className="h-16 px-4 border-b border-gray-100 dark:border-zinc-800 flex items-center justify-between bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md sticky top-0 z-20">
              <div className="flex items-center gap-3">
                {/* Back Button (Mobile) */}
                <button
                  onClick={() => setActiveContact(null)}
                  className="md:hidden p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-600 dark:text-gray-300"
                >
                  <FiChevronLeft size={24} />
                </button>

                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <FiUser size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 dark:text-white leading-tight">
                    {activeContact.fullName}
                  </h3>
                  <span className="text-xs text-green-500 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                    Đang hoạt động
                  </span>
                </div>
              </div>

              {/* Header Actions */}
              <div className="flex gap-2 text-gray-400">
                demo, not work
                <button className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
                  <FiPhone size={20} />
                </button>
                <button className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
                  <FiVideo size={20} />
                </button>
              </div>
            </div>

            {/* Message List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-fixed">
              {activeMessages.map((msg) => {
                const isMe = msg.senderId === currentUserId;
                const isImage = msg.type === "Image";
                const isDeleted = msg.isDeleted;

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, scale: 0.9, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    className={`flex ${
                      isMe ? "justify-end" : "justify-start"
                    } group relative`}
                  >
                    {/* Options Button (Only me) */}
                    {isMe && !isDeleted && (
                      <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity mr-2">
                        <div className="relative">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenuMsgId(
                                activeMenuMsgId === msg.id ? null : msg.id
                              );
                            }}
                            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full"
                          >
                            <FiMoreVertical size={16} />
                          </button>
                          {/* Context Menu */}
                          <AnimatePresence>
                            {activeMenuMsgId === msg.id && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="absolute right-0 bottom-8 w-32 bg-white dark:bg-zinc-800 shadow-xl rounded-xl border border-gray-100 dark:border-zinc-700 z-50 overflow-hidden py-1"
                              >
                                <button
                                  onClick={() => startEditMessage(msg)}
                                  className="w-full px-4 py-2 text-left text-xs hover:bg-gray-50 dark:hover:bg-zinc-700 flex items-center gap-2 text-gray-700 dark:text-gray-300"
                                >
                                  <FiEdit2 /> Chỉnh sửa
                                </button>
                                <button
                                  onClick={() => handleDeleteMessage(msg.id)}
                                  className="w-full px-4 py-2 text-left text-xs hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2 text-red-500"
                                >
                                  <FiTrash2 /> Thu hồi
                                </button>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    )}

                    {/* Bubble */}
                    <div
                      className={`max-w-[75%] md:max-w-[60%] p-3 rounded-2xl text-sm shadow-sm relative ${
                        isDeleted
                          ? "bg-gray-100 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-gray-400 italic"
                          : isMe
                          ? "bg-blue-600 text-white rounded-br-none"
                          : "bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-gray-800 dark:text-gray-200 rounded-bl-none"
                      }`}
                    >
                      {isImage && !isDeleted && msg.fileUrl && (
                        <div className="mb-2 rounded-lg overflow-hidden border border-white/20">
                          <img
                            src={msg.fileUrl}
                            alt="attachment"
                            className="max-w-full h-auto object-cover max-h-64 cursor-pointer hover:scale-105 transition-transform duration-300"
                            onClick={() => window.open(msg.fileUrl, "_blank")}
                          />
                        </div>
                      )}

                      <p className="whitespace-pre-wrap leading-relaxed break-words">
                        {msg.content}
                      </p>

                      <div
                        className={`text-[10px] mt-1 flex justify-end gap-1 ${
                          isMe ? "text-blue-100" : "text-gray-400"
                        }`}
                      >
                        {msg.isEdited && !isDeleted && <span>(đã sửa)</span>}
                        <span>
                          {new Date(msg.sentAt).toLocaleTimeString("vi-VN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form
              onSubmit={handleSendMessage}
              className="p-3 md:p-4 bg-white dark:bg-zinc-900 border-t border-gray-100 dark:border-zinc-800 z-20"
            >
              <AnimatePresence>
                {(selectedFile || editingMessageId) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0, marginBottom: 0 }}
                    animate={{ height: "auto", opacity: 1, marginBottom: 12 }}
                    exit={{ height: 0, opacity: 0, marginBottom: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="flex items-center justify-between bg-gray-50 dark:bg-zinc-800/50 p-2.5 rounded-xl border border-gray-200 dark:border-zinc-700">
                      <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                        {editingMessageId ? (
                          <>
                            <FiEdit2 className="text-blue-500" />{" "}
                            <span>Đang sửa tin nhắn...</span>
                          </>
                        ) : (
                          <>
                            <FiImage className="text-green-500" />{" "}
                            <span className="truncate max-w-[200px]">
                              {selectedFile.name}
                            </span>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFile(null);
                          setEditingMessageId(null);
                          setMessageInput("");
                        }}
                        className="p-1 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded-full"
                      >
                        <FiX />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-end gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileSelect}
                />

                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current.click()}
                    className="p-3 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-colors"
                    title="Gửi ảnh"
                  >
                    <FiImage size={20} />
                  </button>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowEmojiPicker(!showEmojiPicker);
                      }}
                      className={`p-3 rounded-xl transition-colors ${
                        showEmojiPicker
                          ? "text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20"
                          : "text-gray-500 hover:bg-gray-100 dark:hover:bg-zinc-800"
                      }`}
                    >
                      <FiSmile size={20} />
                    </button>
                    <AnimatePresence>
                      {showEmojiPicker && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9, y: 10 }}
                          className="absolute bottom-14 left-0 z-50 shadow-2xl rounded-2xl overflow-hidden border border-gray-100 dark:border-zinc-700"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <EmojiPicker
                            onEmojiClick={onEmojiClick}
                            theme="auto"
                            width={300}
                            height={400}
                            searchDisabled
                            skinTonesDisabled
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="flex-1 bg-gray-100 dark:bg-zinc-800 rounded-2xl flex items-center px-4 py-2 border border-transparent focus-within:border-blue-500/30 focus-within:bg-white dark:focus-within:bg-black transition-all">
                  <textarea
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder="Nhập tin nhắn..."
                    className="w-full bg-transparent border-none outline-none text-gray-800 dark:text-white resize-none max-h-32 py-2 text-sm custom-scrollbar"
                    rows={1}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage(e);
                      }
                    }}
                  />
                </div>

                <motion.button
                  whileTap={{ scale: 0.9 }}
                  type="submit"
                  disabled={!messageInput.trim() && !selectedFile}
                  className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-500/30 disabled:opacity-50 disabled:shadow-none transition-all"
                >
                  <FiSend
                    size={20}
                    className={
                      messageInput.trim() || selectedFile ? "ml-0.5" : ""
                    }
                  />
                </motion.button>
              </div>
            </form>
          </>
        ) : (
          /* Empty State (Desktop Only) */
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center bg-gray-50/50 dark:bg-zinc-900/50">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="w-24 h-24 bg-white dark:bg-zinc-800 rounded-full flex items-center justify-center mb-6 shadow-sm"
            >
              <FiMessageSquare className="text-4xl text-blue-200 dark:text-blue-900" />
            </motion.div>
            <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200 mb-2">
              Chào mừng đến với TeacherHub Chat
            </h3>
            <p className="max-w-xs text-gray-500 dark:text-gray-400 text-sm">
              Chọn một cuộc hội thoại từ danh sách bên trái để bắt đầu nhắn tin.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
