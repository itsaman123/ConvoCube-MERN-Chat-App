import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import UserAvatar from "../components/UserAvatar";
import { getGroupByIdRoute } from "../utils/APIRoutes";
import {
  FaArrowLeft,
  FaUsers,
  FaCalendar,
  FaCrown,
  FaComments,
  FaClock,
} from "react-icons/fa";
import ThreeBackground from "../components/three/ThreeBackground";
import {
  SpotlightCard,
  SplitText,
  Magnet,
  ClickSpark,
  AnimatedListItem,
} from "../components/reactbits";

export default function GroupProfile() {
  const { groupId } = useParams();
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchGroup() {
      try {
        setLoading(true);
        const res = await axios.get(`${getGroupByIdRoute}/${groupId}`);
        setGroup(res.data);
      } catch (err) {
        console.error("Error fetching group:", err);
        setGroup(null);
      } finally {
        setLoading(false);
      }
    }
    fetchGroup();
  }, [groupId]);

  const handleBack = () => {
    navigate(-1);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getFirstTwoUniqueChars = (name) => {
    if (!name || name.length === 0) return "G";
    const chars = name
      .split("")
      .filter((char, index, arr) => arr.indexOf(char) === index);
    return (
      chars.slice(0, 2).join("").toUpperCase() || name.slice(0, 2).toUpperCase()
    );
  };

  const generateGroupAvatar = (groupName) => {
    const baseChars = getFirstTwoUniqueChars(groupName);
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(
      baseChars
    )}&background=2563EB&color=ffffff&rounded=true&size=200&font-size=0.4&bold=true`;
  };

  if (loading) {
    return (
      <>
        <ThreeBackground intensity={0.85} />
        <PageWrapper>
          <div className="loading">
            <h2>Loading group profile...</h2>
          </div>
        </PageWrapper>
      </>
    );
  }

  if (!group) {
    return (
      <>
        <ThreeBackground intensity={0.85} />
        <PageWrapper>
          <SpotlightCard style={{ padding: "2.5rem", textAlign: "center" }}>
            <h2 style={{ color: "#0f172a", marginBottom: "1rem" }}>
              Group not found
            </h2>
            <BackButton onClick={handleBack}>
              <FaArrowLeft /> Go Back
            </BackButton>
          </SpotlightCard>
        </PageWrapper>
      </>
    );
  }

  return (
    <>
      <ThreeBackground intensity={0.85} />
      <ClickSpark sparkColor="#2563EB">
        <PageWrapper>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{ width: "100%", maxWidth: "620px", zIndex: 2 }}
          >
            <div className="header">
              <Magnet strength={0.2}>
                <BackButton onClick={handleBack}>
                  <FaArrowLeft /> Back
                </BackButton>
              </Magnet>
            </div>

            <SpotlightCard>
              <CardBody>
                <div className="profile-avatar">
                  <UserAvatar
                    image={group.avatar || generateGroupAvatar(group.name)}
                    name={group.name}
                    size={96}
                  />
                </div>

                <div className="profile-info">
                  <h2>
                    <SplitText text={group.name} delay={0.03} />
                  </h2>

                  <div className="stats-grid">
                    <div className="info-item">
                      <FaUsers className="icon" />
                      <span>{group.members?.length || 0} members</span>
                    </div>

                    <div className="info-item">
                      <FaComments className="icon" />
                      <span>{group.messageCount || 0} messages</span>
                    </div>

                    <div className="info-item">
                      <FaCalendar className="icon" />
                      <span>Created {formatDate(group.createdAt)}</span>
                    </div>

                    {group.createdBy && (
                      <div className="info-item">
                        <FaCrown className="icon" />
                        <span>Created by {group.createdBy.username}</span>
                      </div>
                    )}
                  </div>

                  {group.lastMessage && (
                    <div className="info-item full-width">
                      <FaClock className="icon" />
                      <div className="last-message">
                        <span className="last-message-text">
                          "{group.lastMessage.text}"
                        </span>
                        <span className="last-message-time">
                          {formatDate(group.lastMessage.createdAt)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="members-section">
                  <h3>Group Members</h3>
                  <div className="members-list">
                    {group.members?.map((member, index) => (
                      <AnimatedListItem
                        key={member._id}
                        index={index}
                        className="member-item"
                      >
                        <UserAvatar
                          image={member.avatarImage}
                          name={member.username}
                        />
                        <div className="member-info">
                          <span className="member-name">
                            {member.username}
                          </span>
                          <span className="member-email">{member.email}</span>
                        </div>
                        {group.createdBy &&
                          member._id === group.createdBy._id && (
                            <div className="admin-badge" title="Group Admin">
                              <FaCrown />
                            </div>
                          )}
                      </AnimatedListItem>
                    ))}
                  </div>
                </div>
              </CardBody>
            </SpotlightCard>
          </motion.div>
        </PageWrapper>
      </ClickSpark>
    </>
  );
}

const PageWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100vh;
  padding: 2rem 1.25rem;
  position: relative;
  z-index: 1;

  .header {
    width: 100%;
    margin-bottom: 1.25rem;
  }

  .loading {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 70vh;
    h2 {
      color: #0f172a;
      font-weight: 700;
    }
  }
`;

const BackButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(37, 99, 235, 0.2);
  color: #2563eb;
  padding: 0.65rem 1.15rem;
  border-radius: 12px;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 600;
  box-shadow: 0 6px 18px -4px rgba(37, 99, 235, 0.14);
  transition: background-color 0.2s, transform 0.2s;

  &:hover {
    background: #eff6ff;
  }
`;

const CardBody = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2.5rem 2rem;

  @media (max-width: 540px) {
    padding: 1.75rem 1.25rem;
  }

  .profile-avatar {
    margin-bottom: 1.25rem;
    padding: 0.45rem;
    border-radius: 50%;
    background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
    box-shadow: 0 12px 26px -6px rgba(37, 99, 235, 0.25);
  }

  .profile-info {
    width: 100%;
    margin-bottom: 2rem;

    h2 {
      margin-bottom: 1.25rem;
      color: #0f172a;
      font-weight: 800;
      text-align: center;
      font-size: 1.8rem;
      display: flex;
      justify-content: center;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.75rem;
      margin-bottom: 0.75rem;

      @media (max-width: 540px) {
        grid-template-columns: 1fr;
      }
    }

    .info-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      padding: 0.85rem 1rem;
      border-radius: 12px;

      .icon {
        color: #2563eb;
        font-size: 1.05rem;
        flex-shrink: 0;
      }

      span {
        color: #334155;
        font-size: 0.94rem;
        font-weight: 500;
      }

      &.full-width {
        width: 100%;
      }

      .last-message {
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
        flex: 1;
        min-width: 0;

        .last-message-text {
          color: #0f172a;
          font-size: 0.94rem;
          font-style: italic;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .last-message-time {
          color: #64748b;
          font-size: 0.82rem;
        }
      }
    }
  }

  .members-section {
    width: 100%;

    h3 {
      color: #0f172a;
      font-weight: 700;
      margin-bottom: 1rem;
      font-size: 1.15rem;
    }

    .members-list {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
    }

    .member-item {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      padding: 0.85rem 1rem;
      border-radius: 14px;
      transition: border-color 0.2s, background-color 0.2s;

      &:hover {
        border-color: rgba(37, 99, 235, 0.3);
        background: #eff6ff;
      }

      .member-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
        min-width: 0;

        .member-name {
          color: #0f172a;
          font-weight: 600;
          font-size: 0.98rem;
        }

        .member-email {
          color: #64748b;
          font-size: 0.84rem;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }

      .admin-badge {
        color: #2563eb;
        background: #dbeafe;
        padding: 0.4rem 0.55rem;
        border-radius: 8px;
        font-size: 0.95rem;
        display: flex;
        align-items: center;
      }
    }
  }
`;
