import React, { useEffect, useState } from "react";
import styled from "styled-components";
import axios from "axios";
import { motion } from "framer-motion";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import { setAvatarRoute } from "../utils/APIRoutes";
import ThreeBackground from "../components/three/ThreeBackground";
import {
  SpotlightCard,
  SplitText,
  BlurText,
  Magnet,
  ClickSpark,
} from "../components/reactbits";

export default function SetAvatar() {
  const navigate = useNavigate();
  const [avatars, setAvatars] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAvatar, setSelectedAvatar] = useState(undefined);
  const [username, setUsername] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const toastOptions = {
    position: "bottom-right",
    autoClose: 5000,
    pauseOnHover: true,
    draggable: true,
    theme: "light",
  };

  useEffect(() => {
    const checkUser = () => {
      const user = localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY);
      if (!user) navigate("/login");
      else {
        const userData = JSON.parse(user);
        setUsername(userData.username);
      }
    };
    checkUser();
  }, [navigate]);

  const setProfilePicture = async () => {
    if (selectedAvatar === undefined) {
      toast.error("Please select an avatar", toastOptions);
      return;
    }

    try {
      setIsSaving(true);
      const user = JSON.parse(
        localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY)
      );

      const { data } = await axios.post(`${setAvatarRoute}/${user._id}`, {
        image: avatars[selectedAvatar],
      });

      if (data.isSet) {
        user.isAvatarImageSet = true;
        user.avatarImage = data.image;
        localStorage.setItem(
          process.env.REACT_APP_LOCALHOST_KEY,
          JSON.stringify(user)
        );
        navigate("/");
      } else {
        toast.error("Error setting avatar. Please try again.", toastOptions);
      }
    } catch (error) {
      toast.error("Something went wrong. Please try again.", toastOptions);
    } finally {
      setIsSaving(false);
    }
  };

  const getFirstTwoUniqueChars = (name) => {
    if (!name || name.length === 0) return "U";
    const chars = name
      .split("")
      .filter((char, index, arr) => arr.indexOf(char) === index);
    return (
      chars.slice(0, 2).join("").toUpperCase() || name.slice(0, 2).toUpperCase()
    );
  };

  useEffect(() => {
    const fetchAvatars = async () => {
      try {
        if (username) {
          const baseChars = getFirstTwoUniqueChars(username);
          const colorCombinations = [
            { bg: "2563EB", color: "ffffff" },
            { bg: "1D4ED8", color: "ffffff" },
            { bg: "3B82F6", color: "ffffff" },
            { bg: "0EA5E9", color: "ffffff" },
            { bg: "6366F1", color: "ffffff" },
            { bg: "DBEAFE", color: "1D4ED8" },
          ];

          const generatedAvatars = colorCombinations.map(
            (combo) =>
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                baseChars
              )}&background=${combo.bg}&color=${
                combo.color
              }&rounded=true&size=200&font-size=0.4&bold=true`
          );

          setAvatars(generatedAvatars);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchAvatars();
  }, [username]);

  return (
    <>
      <ThreeBackground intensity={1} />
      <ClickSpark sparkColor="#2563EB">
        <PageWrapper>
          {isLoading ? (
            <LoaderBox>
              <div className="spinner" />
              <p>Generating your avatars...</p>
            </LoaderBox>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              style={{ width: "100%", maxWidth: "660px", zIndex: 2 }}
            >
              <SpotlightCard>
                <CardInner>
                  <div className="title-container">
                    <h1>
                      <SplitText text="Choose Your Avatar" delay={0.03} />
                    </h1>
                    <p>
                      <BlurText text="Pick a style that represents you across ConvoCube" />
                    </p>
                  </div>

                  <div className="avatars">
                    {avatars.map((avatar, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.06, duration: 0.35 }}
                        whileHover={{ y: -6, scale: 1.06 }}
                        whileTap={{ scale: 0.95 }}
                        className={`avatar ${
                          selectedAvatar === index ? "selected" : ""
                        }`}
                        onClick={() => setSelectedAvatar(index)}
                      >
                        <img src={avatar} alt={`avatar-${index}`} />
                      </motion.div>
                    ))}
                  </div>

                  <Magnet strength={0.2}>
                    <motion.button
                      onClick={setProfilePicture}
                      className="submit-btn"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      disabled={isSaving}
                    >
                      {isSaving ? "Saving..." : "Set as Profile Picture"}
                    </motion.button>
                  </Magnet>
                </CardInner>
              </SpotlightCard>
            </motion.div>
          )}
        </PageWrapper>
      </ClickSpark>
      <ToastContainer />
    </>
  );
}

const PageWrapper = styled.div`
  min-height: 100vh;
  width: 100vw;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1.5rem;
  position: relative;
  z-index: 1;
`;

const LoaderBox = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  color: #1e293b;
  font-weight: 600;
  .spinner {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 3px solid #dbeafe;
    border-top-color: #2563eb;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

const CardInner = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2.25rem;
  padding: 3rem 2.5rem;

  @media (max-width: 540px) {
    padding: 2rem 1.25rem;
    gap: 1.75rem;
  }

  .title-container {
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    h1 {
      color: #0f172a;
      font-weight: 800;
      font-size: 1.9rem;
      letter-spacing: -0.02em;
      @media (max-width: 540px) {
        font-size: 1.5rem;
      }
    }

    p {
      color: #64748b;
      font-size: 0.95rem;
    }
  }

  .avatars {
    display: flex;
    gap: 1.4rem;
    flex-wrap: wrap;
    justify-content: center;

    .avatar {
      border: 3px solid transparent;
      padding: 0.35rem;
      border-radius: 50%;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
      background: #f8fafc;
      box-shadow: 0 8px 20px -6px rgba(15, 23, 42, 0.12);
      transition: border-color 0.25s ease, box-shadow 0.25s ease;

      img {
        height: 5.2rem;
        width: 5.2rem;
        border-radius: 50%;
        @media (max-width: 540px) {
          height: 4.2rem;
          width: 4.2rem;
        }
      }
    }

    .selected {
      border-color: #2563eb;
      background: #eff6ff;
      box-shadow: 0 0 0 5px rgba(37, 99, 235, 0.16),
        0 12px 24px -6px rgba(37, 99, 235, 0.3);
    }
  }

  .submit-btn {
    background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
    color: #ffffff;
    padding: 0.95rem 2.2rem;
    border: none;
    font-weight: 600;
    cursor: pointer;
    border-radius: 12px;
    font-size: 0.98rem;
    box-shadow: 0 10px 22px -6px rgba(37, 99, 235, 0.45);
    transition: filter 0.2s ease, box-shadow 0.2s ease;

    &:hover:not(:disabled) {
      filter: brightness(1.06);
      box-shadow: 0 14px 28px -6px rgba(37, 99, 235, 0.55);
    }

    &:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }
  }
`;
