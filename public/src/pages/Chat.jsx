import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import styled from "styled-components";
import { motion } from "framer-motion";
import { allUsersRoute, currentUserRoute, host } from "../utils/APIRoutes";
import ChatContainer from "../components/ChatContainer";
import Contacts from "../components/Contacts";
import Welcome from "../components/Welcome";
import TopNavbar from "../components/TopNavbar";
import ThreeBackground from "../components/three/ThreeBackground";
import { ClickSpark } from "../components/reactbits";

export default function Chat() {
  const navigate = useNavigate();
  const socket = useRef();
  const [contacts, setContacts] = useState([]);
  const [currentChat, setCurrentChat] = useState(undefined);
  const [currentUser, setCurrentUser] = useState(undefined);
  const [showMobileContacts, setShowMobileContacts] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 719);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 719);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const checkUser = async () => {
      const storedRaw = localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY);
      if (!storedRaw) {
        navigate("/login");
        return;
      }
      const storedUser = JSON.parse(storedRaw);
      try {
        const res = await axios.get(`${currentUserRoute}/${storedUser._id}`);
        if (res.data?.status && res.data.user) {
          localStorage.setItem(
            process.env.REACT_APP_LOCALHOST_KEY,
            JSON.stringify(res.data.user)
          );
          setCurrentUser(res.data.user);
        } else {
          localStorage.removeItem(process.env.REACT_APP_LOCALHOST_KEY);
          navigate("/login");
        }
      } catch (err) {
        if (err.response && err.response.status === 404) {
          localStorage.removeItem(process.env.REACT_APP_LOCALHOST_KEY);
          navigate("/login");
        } else {
          setCurrentUser(storedUser);
        }
      }
    };
    checkUser();
  }, [navigate]);

  useEffect(() => {
    if (currentUser) {
      socket.current = io(host);
      socket.current.emit("add-user", currentUser._id);
    }

    return () => {
      if (socket.current) {
        socket.current.disconnect();
      }
    };
  }, [currentUser]);

  useEffect(() => {
    const fetchContacts = async () => {
      if (currentUser) {
        if (currentUser.isAvatarImageSet) {
          const data = await axios.get(`${allUsersRoute}/${currentUser._id}`);
          setContacts(data.data);
        } else {
          navigate("/setAvatar");
        }
      }
    };
    fetchContacts();
  }, [currentUser, navigate]);

  const handleChatChange = (chat) => {
    setCurrentChat(chat);
    if (window.innerWidth <= 719) {
      setShowMobileContacts(false);
    }
  };

  const handleBackToContacts = () => {
    setShowMobileContacts(true);
    setCurrentChat(undefined);
  };

  return (
    <>
      <ThreeBackground intensity={0.7} />
      <ClickSpark sparkColor="#2563EB">
        <Container>
          <TopNavbar />
          <motion.div
            className="container"
            initial={{ opacity: 0, y: 14, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            {isMobile ? (
              showMobileContacts ? (
                <Contacts contacts={contacts} changeChat={handleChatChange} />
              ) : (
                <div
                  style={{ width: "100%", height: "100%", position: "relative" }}
                >
                  {currentChat === undefined ? (
                    <Welcome />
                  ) : (
                    <ChatContainer
                      currentChat={currentChat}
                      socket={socket}
                      showMobileBackButton={true}
                      onMobileBack={handleBackToContacts}
                    />
                  )}
                </div>
              )
            ) : (
              <>
                <Contacts contacts={contacts} changeChat={handleChatChange} />
                {currentChat === undefined ? (
                  <Welcome />
                ) : (
                  <ChatContainer currentChat={currentChat} socket={socket} />
                )}
              </>
            )}
          </motion.div>
        </Container>
      </ClickSpark>
    </>
  );
}

const Container = styled.div`
  height: 100vh;
  width: 100vw;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  position: relative;
  z-index: 1;
  padding: 1.25rem;

  .container {
    height: 94vh;
    width: 96vw;
    max-width: 1480px;
    background: rgba(255, 255, 255, 0.9);
    box-shadow: 0 24px 60px -15px rgba(37, 99, 235, 0.16),
      0 6px 20px -6px rgba(15, 23, 42, 0.06);
    border-radius: 24px;
    display: grid;
    grid-template-columns: 28% 72%;
    border: 1px solid rgba(37, 99, 235, 0.16);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    overflow: hidden;

    @media screen and (min-width: 720px) and (max-width: 1080px) {
      grid-template-columns: 38% 62%;
    }

    @media screen and (max-width: 719px) {
      display: flex;
      flex-direction: column;
      width: 100vw;
      height: 100vh;
      min-height: 100vh;
      max-height: 100vh;
      border-radius: 0;
      box-shadow: none;
      border: none;
      padding: 0;
      background: #ffffff;
    }
  }

  @media screen and (max-width: 719px) {
    padding: 0;
    height: 100vh;
    width: 100vw;
    min-height: 100vh;
    max-height: 100vh;
    align-items: stretch;
    justify-content: stretch;
    .container > div,
    .container > .contacts {
      height: 100vh !important;
      min-height: 100vh !important;
      max-height: 100vh !important;
      width: 100vw !important;
      min-width: 100vw !important;
      max-width: 100vw !important;
    }
  }
`;
