import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { FaArrowLeft, FaEnvelope, FaUser } from "react-icons/fa";
import UserAvatar from "../components/UserAvatar";
import { host } from "../utils/APIRoutes";
import ThreeBackground from "../components/three/ThreeBackground";
import {
  SpotlightCard,
  SplitText,
  Magnet,
  ClickSpark,
} from "../components/reactbits";

export default function Profile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await axios.get(`${host}/api/auth/user/${userId}`);
        setUser(res.data);
      } catch (err) {
        setUser(null);
      }
    }
    fetchUser();
  }, [userId]);

  return (
    <>
      <ThreeBackground intensity={0.9} />
      <ClickSpark sparkColor="#2563EB">
        <PageWrapper>
          {!user ? (
            <LoadingText>Loading profile...</LoadingText>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              style={{ width: "100%", maxWidth: "460px", zIndex: 2 }}
            >
              <div className="top-bar" style={{ marginBottom: "1rem" }}>
                <Magnet strength={0.2}>
                  <BackButton onClick={() => navigate(-1)}>
                    <FaArrowLeft /> Back
                  </BackButton>
                </Magnet>
              </div>
              <SpotlightCard>
                <ProfileCard>
                  <motion.div
                    className="profile-avatar"
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <UserAvatar
                      image={user.avatarImage}
                      name={user.username}
                      size={112}
                    />
                  </motion.div>
                  <div className="profile-info">
                    <h2>
                      <SplitText text={user.username} delay={0.03} />
                    </h2>
                    <div className="info-pill">
                      <FaUser className="icon" />
                      <span>@{user.username}</span>
                    </div>
                    <div className="info-pill">
                      <FaEnvelope className="icon" />
                      <span>{user.email}</span>
                    </div>
                  </div>
                </ProfileCard>
              </SpotlightCard>
            </motion.div>
          )}
        </PageWrapper>
      </ClickSpark>
    </>
  );
}

const PageWrapper = styled.div`
  min-height: 100vh;
  width: 100vw;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  position: relative;
  z-index: 1;
`;

const LoadingText = styled.h2`
  color: #1e293b;
  font-weight: 600;
`;

const BackButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(37, 99, 235, 0.2);
  color: #2563eb;
  padding: 0.65rem 1.15rem;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.92rem;
  cursor: pointer;
  box-shadow: 0 6px 18px -4px rgba(37, 99, 235, 0.14);
  transition: background-color 0.2s, transform 0.2s;

  &:hover {
    background: #eff6ff;
  }
`;

const ProfileCard = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2.75rem 2.25rem;
  text-align: center;

  .profile-avatar {
    margin-bottom: 1.5rem;
    padding: 0.5rem;
    border-radius: 50%;
    background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
    box-shadow: 0 14px 30px -8px rgba(37, 99, 235, 0.28);
  }

  .profile-info {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.85rem;

    h2 {
      color: #0f172a;
      font-weight: 800;
      font-size: 1.75rem;
      margin-bottom: 0.35rem;
    }

    .info-pill {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      color: #334155;
      font-size: 0.98rem;
      font-weight: 500;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      padding: 0.85rem 1.15rem;
      border-radius: 12px;

      .icon {
        color: #2563eb;
        font-size: 1rem;
        flex-shrink: 0;
      }
    }
  }
`;
