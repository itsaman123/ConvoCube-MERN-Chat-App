import React, { useState, useEffect, useRef } from "react";
import styled from "styled-components";
import ChatInput from "./ChatInput";
import Logout from "./Logout";
import { v4 as uuidv4 } from "uuid";
import axios from "axios";
import { sendMessageRoute, recieveMessageRoute } from "../utils/APIRoutes";
import UserAvatar from "./UserAvatar";
import {
  FaCheck,
  FaCheckDouble,
  FaRegCopy,
  FaReply,
  FaArrowLeft,
  FaTimes,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion, AnimatePresence } from "framer-motion";

export default function ChatContainer({
  currentChat,
  socket,
  showMobileBackButton,
  onMobileBack,
}) {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState(null);
  const scrollRef = useRef();
  const [arrivalMessage, setArrivalMessage] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();
  const [replyTo, setReplyTo] = useState(null);

  useEffect(() => {
    const fetchMessages = async () => {
      const data = await JSON.parse(
        localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY)
      );
      setCurrentUser(data);
      const response = await axios.post(recieveMessageRoute, {
        from: data._id,
        to: currentChat._id,
      });
      setMessages(response.data);
    };
    fetchMessages();
  }, [currentChat]);

  useEffect(() => {
    const currentSocket = socket.current;
    if (currentSocket) {
      const handleMsgReceive = (data) => {
        if (currentChat.isGroup) {
          if (data.to === currentChat._id) {
            setArrivalMessage({
              fromSelf: false,
              message: data.msg,
              status: data.status,
              from: data.from,
              _id: data.messageId,
              replyTo: data.replyTo || null,
            });
          }
        } else {
          if (data.from === currentChat._id) {
            setArrivalMessage({
              fromSelf: false,
              message: data.msg,
              status: data.status,
              from: data.from,
              _id: data.messageId,
              replyTo: data.replyTo || null,
            });
          }
        }
      };

      const handleUserTyping = (data) => {
        if (currentChat.isGroup) {
          if (data.to === currentChat._id) {
            setIsTyping(true);
          }
        } else {
          if (data.from === currentChat._id) {
            setIsTyping(true);
          }
        }
      };

      const handleUserStoppedTyping = (data) => {
        if (currentChat.isGroup) {
          if (data.to === currentChat._id) {
            setIsTyping(false);
          }
        } else {
          if (data.from === currentChat._id) {
            setIsTyping(false);
          }
        }
      };

      const handleMsgDelivered = (data) => {
        if (data.to === currentChat._id) {
          updateMessageStatus(data.messageId, "delivered");
        }
      };

      const handleMsgSeen = (data) => {
        if (data.to === currentChat._id) {
          updateMessageStatus(data.messageId, "seen");
        }
      };

      currentSocket.on("msg-recieve", handleMsgReceive);
      currentSocket.on("user-typing", handleUserTyping);
      currentSocket.on("user-stopped-typing", handleUserStoppedTyping);
      currentSocket.on("msg-delivered", handleMsgDelivered);
      currentSocket.on("msg-seen", handleMsgSeen);

      return () => {
        currentSocket.off("msg-recieve", handleMsgReceive);
        currentSocket.off("user-typing", handleUserTyping);
        currentSocket.off("user-stopped-typing", handleUserStoppedTyping);
        currentSocket.off("msg-delivered", handleMsgDelivered);
        currentSocket.off("msg-seen", handleMsgSeen);
      };
    }
  }, [currentChat, socket]);

  const updateMessageStatus = (messageId, status) => {
    setMessages((prevMessages) =>
      prevMessages.map((msg) =>
        msg._id === messageId ? { ...msg, status } : msg
      )
    );
  };

  const handleCopyMessage = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("Message copied!", {
      position: "bottom-right",
      autoClose: 2000,
      theme: "light",
    });
  };

  const handleReplyMessage = (message) => {
    setReplyTo(message);
  };

  const handleCancelReply = () => {
    setReplyTo(null);
  };

  const handleSendMsg = async (msg) => {
    const data = await JSON.parse(
      localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY)
    );

    const messageId = uuidv4();
    socket.current.emit("send-msg", {
      to: currentChat._id,
      from: data._id,
      msg,
      messageId,
      replyTo: replyTo ? replyTo._id : null,
    });

    const response = await axios.post(sendMessageRoute, {
      from: data._id,
      to: currentChat._id,
      message: msg,
      messageId,
      replyTo: replyTo ? replyTo._id : null,
    });

    const savedId = response.data?.data?._id || messageId;

    const msgs = [...messages];
    msgs.push({
      fromSelf: true,
      message: msg,
      status: "sent",
      _id: savedId,
      replyTo: replyTo ? { ...replyTo } : null,
    });
    setMessages(msgs);
    setReplyTo(null);
  };

  useEffect(() => {
    arrivalMessage && setMessages((prev) => [...prev, arrivalMessage]);
  }, [arrivalMessage]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleTyping = () => {
    if (socket.current && currentUser) {
      socket.current.emit("typing", {
        to: currentChat._id,
        from: currentUser._id,
        isTyping: true,
      });

      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }

      const timeout = setTimeout(() => {
        socket.current.emit("stop-typing", {
          to: currentChat._id,
          from: currentUser._id,
        });
      }, 2000);

      setTypingTimeout(timeout);
    }
  };

  const renderMessageStatus = (status) => {
    switch (status) {
      case "sending":
      case "sent":
        return <FaCheck className="status-icon" />;
      case "delivered":
        return <FaCheckDouble className="status-icon" />;
      case "seen":
        return <FaCheckDouble className="status-icon seen" />;
      default:
        return null;
    }
  };

  const handleChatUserProfile = () => {
    if (currentChat.isGroup) {
      navigate(`/group/${currentChat._id}`);
    } else {
      navigate(`/profile/${currentChat._id}`);
    }
  };

  useEffect(() => {
    return () => {
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }
    };
  }, [typingTimeout]);

  return (
    <Container>
      <div className="chat-header">
        <div className="user-details">
          {showMobileBackButton && (
            <button
              className="mobile-back-btn"
              onClick={onMobileBack}
              aria-label="Back to contacts"
            >
              <FaArrowLeft />
            </button>
          )}
          <UserAvatar
            image={currentChat.avatarImage || currentChat.avatar}
            onClick={handleChatUserProfile}
            name={currentChat.isGroup ? currentChat.name : currentChat.username}
          />
          <div className="username" onClick={handleChatUserProfile}>
            <h3>
              {currentChat.isGroup ? currentChat.name : currentChat.username}
            </h3>
            {isTyping ? (
              <span className="typing-indicator">
                <span className="dots">
                  <i />
                  <i />
                  <i />
                </span>
                typing...
              </span>
            ) : (
              currentChat.isGroup &&
              currentChat.members && (
                <div className="group-members">
                  {currentChat.members.map((m) => m.username).join(", ")}
                </div>
              )
            )}
          </div>
        </div>
        <Logout />
      </div>

      <div className="chat-messages">
        {messages.map((message, idx) => {
          let replyText = null;
          if (message.replyTo) {
            if (
              typeof message.replyTo === "object" &&
              message.replyTo.message
            ) {
              replyText = message.replyTo.message;
            } else if (typeof message.replyTo === "string") {
              const refMsg = messages.find((m) => m._id === message.replyTo);
              replyText = refMsg ? refMsg.message : "(message)";
            }
          }
          return (
            <motion.div
              ref={scrollRef}
              key={message._id || idx}
              style={{ width: "100%" }}
              initial={{ opacity: 0, y: 10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <div
                className={`message ${
                  message.fromSelf ? "sended" : "recieved"
                }`}
              >
                <div className="content">
                  {replyText && (
                    <div className="reply-preview">
                      <span>Replying to:</span> {replyText}
                    </div>
                  )}
                  <p>{message.message}</p>
                  {message.fromSelf && (
                    <div className="message-status">
                      {renderMessageStatus(message.status)}
                    </div>
                  )}
                </div>
                <div className="message-actions">
                  <button
                    type="button"
                    title="Copy"
                    onClick={() => handleCopyMessage(message.message)}
                  >
                    <FaRegCopy />
                  </button>
                  <button
                    type="button"
                    title="Reply"
                    onClick={() => handleReplyMessage(message)}
                  >
                    <FaReply />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="chat-input-container">
        <AnimatePresence>
          {replyTo && (
            <ReplyPreview
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
            >
              <div className="reply-text">
                <strong>Replying to:</strong> {replyTo.message}
              </div>
              <button onClick={handleCancelReply} aria-label="Cancel reply">
                <FaTimes />
              </button>
            </ReplyPreview>
          )}
        </AnimatePresence>
        <ChatInput handleSendMsg={handleSendMsg} onTyping={handleTyping} />
      </div>
      <ToastContainer />
    </Container>
  );
}

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background: #f8fafc;

  @media screen and (max-width: 719px) {
    height: 100vh !important;
    width: 100vw !important;
  }

  .chat-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.9rem 1.5rem;
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
    z-index: 2;

    .user-details {
      display: flex;
      align-items: center;
      gap: 0.85rem;

      .mobile-back-btn {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        border: 1px solid #e2e8f0;
        background: #f8fafc;
        color: #2563eb;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      }

      .username {
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 0.15rem;

        h3 {
          color: #0f172a;
          font-size: 1.05rem;
          font-weight: 700;
        }

        .group-members {
          font-size: 0.78rem;
          color: #64748b;
          font-weight: 500;
          max-width: 360px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .typing-indicator {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.78rem;
          color: #2563eb;
          font-weight: 600;

          .dots {
            display: inline-flex;
            gap: 2px;
            i {
              width: 4px;
              height: 4px;
              border-radius: 50%;
              background: #2563eb;
              animation: bounceDot 1.2s infinite ease-in-out;
              &:nth-child(2) {
                animation-delay: 0.15s;
              }
              &:nth-child(3) {
                animation-delay: 0.3s;
              }
            }
          }
        }
      }
    }
  }

  @keyframes bounceDot {
    0%,
    80%,
    100% {
      transform: translateY(0);
      opacity: 0.5;
    }
    40% {
      transform: translateY(-3px);
      opacity: 1;
    }
  }

  .chat-messages {
    flex: 1;
    padding: 1.25rem 1.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    overflow-y: auto;
    background: radial-gradient(
        circle at 80% 10%,
        rgba(219, 234, 254, 0.38) 0%,
        transparent 50%
      ),
      #f8fafc;

    @media screen and (max-width: 719px) {
      padding: 1rem 0.9rem;
    }

    .message {
      width: 100%;
      display: flex;
      align-items: flex-end;
      gap: 0.5rem;

      &:hover .message-actions {
        opacity: 1;
        transform: translateY(0);
      }

      .content {
        max-width: min(68%, 540px);
        overflow-wrap: break-word;
        padding: 0.75rem 1rem;
        font-size: 0.96rem;
        line-height: 1.45;
        border-radius: 18px;
        position: relative;

        @media screen and (max-width: 719px) {
          max-width: 82%;
        }

        .reply-preview {
          font-size: 0.82rem;
          padding: 0.35rem 0.65rem;
          margin-bottom: 0.45rem;
          border-radius: 8px;
          border-left: 3px solid #2563eb;
          background: rgba(255, 255, 255, 0.16);
          span {
            font-weight: 600;
          }
        }

        p {
          margin: 0;
        }

        .message-status {
          display: flex;
          justify-content: flex-end;
          margin-top: 0.25rem;
          .status-icon {
            font-size: 0.72rem;
            opacity: 0.85;
            &.seen {
              color: #bfdbfe;
              opacity: 1;
            }
          }
        }
      }

      .message-actions {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        opacity: 0;
        transform: translateY(2px);
        transition: opacity 0.18s ease, transform 0.18s ease;

        button {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          color: #64748b;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 0.75rem;
          transition: color 0.15s, border-color 0.15s, background-color 0.15s;

          &:hover {
            color: #2563eb;
            border-color: rgba(37, 99, 235, 0.3);
            background: #eff6ff;
          }
        }
      }
    }

    .sended {
      justify-content: flex-start;
      flex-direction: row-reverse;

      .content {
        background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
        color: #ffffff;
        border-bottom-right-radius: 6px;
        box-shadow: 0 8px 20px -6px rgba(37, 99, 235, 0.45);

        .reply-preview {
          background: rgba(255, 255, 255, 0.16);
          border-left-color: #bfdbfe;
          color: #eff6ff;
        }
      }
    }

    .recieved {
      justify-content: flex-start;

      .content {
        background: #ffffff;
        color: #0f172a;
        border: 1px solid #e2e8f0;
        border-bottom-left-radius: 6px;
        box-shadow: 0 4px 12px -4px rgba(15, 23, 42, 0.06);

        .reply-preview {
          background: #eff6ff;
          border-left-color: #2563eb;
          color: #334155;
        }
      }
    }
  }

  .chat-input-container {
    position: relative;
    background: #ffffff;
  }
`;

const ReplyPreview = styled(motion.div)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  background: #eff6ff;
  border-top: 1px solid rgba(37, 99, 235, 0.18);
  border-left: 4px solid #2563eb;
  padding: 0.55rem 1.25rem;
  color: #1e293b;
  font-size: 0.86rem;

  .reply-text {
    flex: 1;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    strong {
      color: #2563eb;
    }
  }

  button {
    background: transparent;
    border: none;
    color: #64748b;
    cursor: pointer;
    display: flex;
    align-items: center;
    padding: 0.25rem;
    border-radius: 6px;
    &:hover {
      color: #2563eb;
      background: rgba(37, 99, 235, 0.1);
    }
  }
`;
