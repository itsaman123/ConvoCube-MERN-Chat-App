import React, { useState, useEffect } from "react";
import styled from "styled-components";
import Logo from "../assets/logo.png";
import UserAvatar from "./UserAvatar";
import { FaThumbtack, FaPlus, FaSearch } from "react-icons/fa";
import axios from "axios";
import { host, createGroupRoute, getUserGroupsRoute } from "../utils/APIRoutes";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { SplitText, Magnet, AnimatedListItem } from "./reactbits";

export default function Contacts({ contacts, changeChat }) {
  const [currentUserName, setCurrentUserName] = useState(undefined);
  const [currentUserImage, setCurrentUserImage] = useState(undefined);
  const [currentSelectedId, setCurrentSelectedId] = useState(undefined);
  const [allChats, setAllChats] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [creatingGroup, setCreatingGroup] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [pinnedChats, setPinnedChats] = useState([]);
  const [showContactsList, setShowContactsList] = useState(true);
  const navigate = useNavigate();

  const getFirstTwoUniqueChars = (name) => {
    if (!name || name.length === 0) return "G";
    const chars = name
      .split("")
      .filter((char, index, arr) => arr.indexOf(char) === index);
    return (
      chars.slice(0, 2).join("").toUpperCase() || name.slice(0, 2).toUpperCase()
    );
  };

  const generateGroupAvatar = (name) => {
    const baseChars = getFirstTwoUniqueChars(name);
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(
      baseChars
    )}&background=2563EB&color=ffffff&rounded=true&size=200&font-size=0.4&bold=true`;
  };

  useEffect(() => {
    const fetchUserData = async () => {
      const data = await JSON.parse(
        localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY)
      );
      if (data) {
        setCurrentUserName(data.username);
        setCurrentUserImage(data.avatarImage);
        setPinnedChats(data.pinnedChats || []);
      }
    };
    fetchUserData();
  }, []);

  useEffect(() => {
    const fetchGroups = async () => {
      const user = JSON.parse(
        localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY)
      );
      if (!user) return;
      try {
        const res = await axios.get(`${getUserGroupsRoute}/${user._id}`);
        setGroups(res.data || []);
      } catch (err) {
        setGroups([]);
      }
    };
    fetchGroups();
  }, []);

  useEffect(() => {
    const groupChats = groups.map((g) => ({
      ...g,
      isGroup: true,
      avatarImage: g.avatar || generateGroupAvatar(g.name),
      username: g.name,
      members: g.members,
      chatId: g._id,
      chatType: "group",
    }));
    const individualChats = contacts.map((c) => ({
      ...c,
      isGroup: false,
      chatId: c._id,
      chatType: "user",
    }));
    const merged = [...groupChats, ...individualChats];
    const user = JSON.parse(
      localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY)
    );
    const pinned = user?.pinnedChats || pinnedChats || [];
    merged.forEach((chat) => {
      chat.isPinned = pinned.some(
        (p) => p.chatId === chat.chatId && p.type === chat.chatType
      );
    });
    merged.sort((a, b) => b.isPinned - a.isPinned);
    setAllChats(merged);
  }, [contacts, groups, pinnedChats]);

  const changeCurrentChat = (chat) => {
    setCurrentSelectedId(chat.chatId);
    changeChat(chat);
    if (window.innerWidth <= 719) {
      setShowContactsList(false);
    }
  };

  const handlePinToggle = async (e, chat) => {
    e.stopPropagation();
    try {
      const data = await JSON.parse(
        localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY)
      );
      const response = await axios.post(`${host}/api/messages/togglepin`, {
        userId: data._id,
        chatId: chat.chatId,
        chatType: chat.chatType,
      });
      data.pinnedChats = response.data.pinnedChats;
      localStorage.setItem(
        process.env.REACT_APP_LOCALHOST_KEY,
        JSON.stringify(data)
      );
      setPinnedChats(response.data.pinnedChats);
      setAllChats((prev) =>
        prev
          .map((c) =>
            c.chatId === chat.chatId && c.chatType === chat.chatType
              ? { ...c, isPinned: response.data.isPinned }
              : c
          )
          .sort((a, b) => b.isPinned - a.isPinned)
      );
    } catch (error) {
      console.error("Error toggling pin status:", error);
    }
  };

  const handleCurrentUserProfile = () => {
    const data = JSON.parse(
      localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY)
    );
    navigate(`/profile/${data._id}`);
  };

  const handleToggleMember = (id) => {
    setSelectedMembers((prev) =>
      prev.includes(id) ? prev.filter((uid) => uid !== id) : [...prev, id]
    );
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim() || selectedMembers.length === 0) return;
    setCreatingGroup(true);
    try {
      const user = JSON.parse(
        localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY)
      );
      await axios.post(createGroupRoute, {
        name: groupName,
        members: [user._id, ...selectedMembers],
        createdBy: user._id,
        avatar: "",
      });
      setShowCreateGroup(false);
      setGroupName("");
      setSelectedMembers([]);
      const groupRes = await axios.get(`${getUserGroupsRoute}/${user._id}`);
      setGroups(groupRes.data || []);
      if (groupRes.data && groupRes.data.length > 0) {
        const newGroup = groupRes.data[groupRes.data.length - 1];
        changeCurrentChat({
          ...newGroup,
          chatId: newGroup._id,
          isGroup: true,
          avatarImage: newGroup.avatar || generateGroupAvatar(newGroup.name),
          username: newGroup.name,
          members: newGroup.members,
        });
      }
    } catch (err) {
      alert("Failed to create group");
    } finally {
      setCreatingGroup(false);
    }
  };

  const filteredChats = allChats.filter((chat) =>
    (chat.username || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pinnedList = filteredChats.filter((chat) => chat.isPinned);
  const recentList = filteredChats.filter((chat) => !chat.isPinned);

  const renderChat = (chat, index) => {
    const isSelected = chat.chatId === currentSelectedId;
    return (
      <AnimatedListItem
        key={chat.chatId}
        index={index}
        className={`contact ${isSelected ? "selected" : ""}`}
        onClick={() => changeCurrentChat(chat)}
      >
        <UserAvatar image={chat.avatarImage} name={chat.username} />
        <div className="username">
          <h3>{chat.username}</h3>
          <span className="chat-type-label">
            {chat.isGroup ? `${chat.members?.length || 0} members` : "Direct message"}
          </span>
        </div>
        <button
          className="pin-button"
          onClick={(e) => handlePinToggle(e, chat)}
          title={chat.isPinned ? "Unpin" : "Pin"}
          aria-label={chat.isPinned ? "Unpin chat" : "Pin chat"}
        >
          <FaThumbtack className={chat.isPinned ? "pinned" : ""} />
        </button>
      </AnimatedListItem>
    );
  };

  const handleBackToContacts = () => {
    setShowContactsList(true);
  };

  return (
    <>
      {currentUserImage && (
        <Container className="contacts-sidebar">
          {window.innerWidth <= 719 && !showContactsList && (
            <button className="back-btn" onClick={handleBackToContacts}>
              &#8592; Contacts
            </button>
          )}

          <div
            className="brand"
            style={{
              display:
                window.innerWidth <= 719 && !showContactsList ? "none" : undefined,
            }}
          >
            <div className="brand-left">
              <div className="brand-logo">
                <img src={Logo} alt="ConvoCube" />
              </div>
              <h3>
                <SplitText text="ConvoCube" delay={0.03} />
              </h3>
            </div>
            <Magnet strength={0.22} padding={18}>
              <motion.button
                className="create-group-btn"
                onClick={() => setShowCreateGroup(true)}
                title="Create Group"
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.93 }}
              >
                <FaPlus />
              </motion.button>
            </Magnet>
          </div>

          <div
            className="search-box"
            style={{
              display:
                window.innerWidth <= 719 && !showContactsList ? "none" : undefined,
            }}
          >
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search people or groups..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div
            className="contacts"
            style={{
              display:
                window.innerWidth <= 719 && !showContactsList ? "none" : undefined,
            }}
          >
            {pinnedList.length > 0 && (
              <div className="section">
                <h4>Pinned</h4>
                {pinnedList.map((chat, index) => renderChat(chat, index))}
              </div>
            )}
            {recentList.length > 0 && (
              <div className="section">
                <h4>Conversations</h4>
                {recentList.map((chat, index) => renderChat(chat, index))}
              </div>
            )}
            {filteredChats.length === 0 && (
              <div className="empty-state">No matching conversations</div>
            )}
          </div>

          <AnimatePresence>
            {showCreateGroup && (
              <ModalOverlay
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => !creatingGroup && setShowCreateGroup(false)}
              >
                <ModalCard
                  initial={{ opacity: 0, scale: 0.94, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: 16 }}
                  transition={{ duration: 0.22 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <h2>Create Group</h2>
                  <input
                    type="text"
                    className="group-input"
                    placeholder="Enter group name"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    disabled={creatingGroup}
                  />
                  <div className="members-picker">
                    <div className="picker-label">Select Members</div>
                    <div className="picker-list">
                      {allChats
                        .filter((chat) => !chat.isGroup)
                        .map((chat) => (
                          <label key={chat.chatId} className="member-option">
                            <input
                              type="checkbox"
                              checked={selectedMembers.includes(chat.chatId)}
                              onChange={() => handleToggleMember(chat.chatId)}
                              disabled={creatingGroup}
                            />
                            <UserAvatar
                              image={chat.avatarImage}
                              name={chat.username}
                              size={34}
                            />
                            <span>{chat.username}</span>
                          </label>
                        ))}
                    </div>
                  </div>
                  <div className="modal-actions">
                    <button
                      className="btn-secondary"
                      onClick={() => {
                        setShowCreateGroup(false);
                        setGroupName("");
                        setSelectedMembers([]);
                      }}
                      disabled={creatingGroup}
                    >
                      Cancel
                    </button>
                    <button
                      className="btn-primary"
                      onClick={handleCreateGroup}
                      disabled={creatingGroup || selectedMembers.length === 0}
                    >
                      {creatingGroup ? "Creating..." : "Create Group"}
                    </button>
                  </div>
                </ModalCard>
              </ModalOverlay>
            )}
          </AnimatePresence>

          <div
            className="current-user"
            onClick={handleCurrentUserProfile}
            title="View your profile"
          >
            <UserAvatar image={currentUserImage} name={currentUserName} />
            <div className="username">
              <h2>{currentUserName}</h2>
              <span>Online</span>
            </div>
          </div>
        </Container>
      )}
    </>
  );
}

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
  position: relative;

  .brand {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.25rem 1.25rem 0.9rem;

    .brand-left {
      display: flex;
      align-items: center;
      gap: 0.7rem;

      .brand-logo {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
        border: 1px solid rgba(37, 99, 235, 0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        img {
          height: 22px;
          width: auto;
        }
      }

      h3 {
        color: #0f172a;
        font-size: 1.2rem;
        font-weight: 800;
        letter-spacing: -0.02em;
      }
    }

    .create-group-btn {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      border: none;
      background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 6px 16px -4px rgba(37, 99, 235, 0.45);
      font-size: 0.95rem;
    }
  }

  .search-box {
    margin: 0 1rem 0.85rem;
    display: flex;
    align-items: center;
    gap: 0.55rem;
    background: #f8fafc;
    border: 1.5px solid #e2e8f0;
    border-radius: 12px;
    padding: 0.55rem 0.85rem;
    transition: border-color 0.2s, box-shadow 0.2s, background-color 0.2s;

    &:focus-within {
      background: #ffffff;
      border-color: #2563eb;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }

    .search-icon {
      color: #94a3b8;
      font-size: 0.85rem;
      flex-shrink: 0;
    }

    input {
      border: none;
      background: transparent;
      width: 100%;
      font-size: 0.88rem;
      color: #0f172a;
      &::placeholder {
        color: #94a3b8;
      }
      &:focus {
        outline: none;
      }
    }
  }

  .contacts {
    flex: 1;
    overflow-y: auto;
    padding: 0 0.75rem 1rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;

    .section {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;

      h4 {
        font-size: 0.72rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #64748b;
        padding: 0.2rem 0.5rem;
      }
    }

    .empty-state {
      text-align: center;
      color: #94a3b8;
      font-size: 0.88rem;
      padding: 2rem 1rem;
    }

    .contact {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.65rem 0.75rem;
      border-radius: 14px;
      cursor: pointer;
      border: 1px solid transparent;
      transition: background-color 0.2s ease, border-color 0.2s ease;

      &:hover {
        background: #f8fafc;
        border-color: #e2e8f0;
      }

      &.selected {
        background: #eff6ff;
        border-color: rgba(37, 99, 235, 0.28);
        box-shadow: 0 4px 14px -4px rgba(37, 99, 235, 0.16);

        .username h3 {
          color: #1d4ed8;
          font-weight: 700;
        }
      }

      .username {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.1rem;

        h3 {
          color: #0f172a;
          font-size: 0.95rem;
          font-weight: 600;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .chat-type-label {
          color: #64748b;
          font-size: 0.76rem;
        }
      }

      .pin-button {
        background: transparent;
        border: none;
        cursor: pointer;
        padding: 0.35rem;
        border-radius: 8px;
        color: #cbd5e1;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: color 0.2s, background-color 0.2s;

        &:hover {
          color: #2563eb;
          background: rgba(37, 99, 235, 0.08);
        }

        .pinned {
          color: #2563eb;
        }
      }
    }
  }

  .current-user {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    padding: 0.9rem 1.15rem;
    background: #f8fafc;
    border-top: 1px solid #e2e8f0;
    cursor: pointer;
    transition: background-color 0.2s;

    &:hover {
      background: #eff6ff;
    }

    .username {
      display: flex;
      flex-direction: column;
      h2 {
        color: #0f172a;
        font-size: 0.96rem;
        font-weight: 700;
      }
      span {
        font-size: 0.75rem;
        color: #2563eb;
        font-weight: 600;
      }
    }
  }
`;

const ModalOverlay = styled(motion.div)`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.35);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
`;

const ModalCard = styled(motion.div)`
  background: #ffffff;
  padding: 1.75rem;
  border-radius: 20px;
  width: 100%;
  max-width: 390px;
  box-shadow: 0 24px 50px -12px rgba(37, 99, 235, 0.25);
  border: 1px solid rgba(37, 99, 235, 0.16);
  display: flex;
  flex-direction: column;
  gap: 1rem;

  h2 {
    color: #0f172a;
    font-size: 1.35rem;
    font-weight: 800;
  }

  .group-input {
    padding: 0.8rem 1rem;
    border-radius: 12px;
    border: 1.5px solid #e2e8f0;
    background: #f8fafc;
    color: #0f172a;
    width: 100%;
    font-size: 0.94rem;
    &:focus {
      outline: none;
      background: #ffffff;
      border-color: #2563eb;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }
  }

  .members-picker {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    .picker-label {
      color: #334155;
      font-weight: 600;
      font-size: 0.85rem;
    }

    .picker-list {
      max-height: 200px;
      overflow-y: auto;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 0.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;

      .member-option {
        display: flex;
        align-items: center;
        gap: 0.65rem;
        padding: 0.45rem 0.6rem;
        border-radius: 10px;
        cursor: pointer;
        color: #0f172a;
        font-size: 0.92rem;
        font-weight: 500;
        transition: background-color 0.15s;

        &:hover {
          background: #eff6ff;
        }

        input[type="checkbox"] {
          accent-color: #2563eb;
          width: 16px;
          height: 16px;
        }
      }
    }
  }

  .modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    margin-top: 0.25rem;

    button {
      padding: 0.7rem 1.25rem;
      border-radius: 12px;
      font-weight: 600;
      font-size: 0.9rem;
      cursor: pointer;
      transition: filter 0.2s, background-color 0.2s;
    }

    .btn-primary {
      background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
      color: #ffffff;
      border: none;
      box-shadow: 0 8px 18px -4px rgba(37, 99, 235, 0.4);
      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
    }

    .btn-secondary {
      background: #f1f5f9;
      color: #334155;
      border: 1px solid #e2e8f0;
      &:hover {
        background: #e2e8f0;
      }
    }
  }
`;
