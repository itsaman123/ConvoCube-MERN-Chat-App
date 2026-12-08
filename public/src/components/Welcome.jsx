import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { motion } from "framer-motion";
import ThreeCubeHero from "./three/ThreeCubeHero";
import { SplitText, BlurText, ShinyText } from "./reactbits";

export default function Welcome() {
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const fetchUserName = () => {
      const stored = localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY);
      if (stored) {
        setUserName(JSON.parse(stored).username || "");
      }
    };
    fetchUserName();
  }, []);

  return (
    <Container>
      <motion.div
        className="hero-content"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="cube-stage">
          <ThreeCubeHero size={210} />
        </div>

        <div className="badge">
          <ShinyText text="ConvoCube • Real-Time Workspace" speed={4} />
        </div>

        <h1>
          Welcome,{" "}
          <span className="highlight">
            {userName ? <SplitText text={`${userName}!`} delay={0.04} /> : "!"}
          </span>
        </h1>

        <p className="subtitle">
          <BlurText text="Select a conversation from the sidebar or create a group to start messaging." />
        </p>
      </motion.div>
    </Container>
  );
}

const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  background: radial-gradient(
      circle at 50% 35%,
      rgba(219, 234, 254, 0.55) 0%,
      rgba(248, 250, 252, 0.9) 55%,
      #ffffff 100%
    );
  padding: 2.5rem;
  height: 100%;
  text-align: center;

  .hero-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    max-width: 480px;
    gap: 1rem;
  }

  .cube-stage {
    margin-bottom: 0.25rem;
  }

  .badge {
    display: inline-flex;
    align-items: center;
    padding: 0.4rem 1rem;
    border-radius: 999px;
    background: #eff6ff;
    border: 1px solid rgba(37, 99, 235, 0.2);
    font-size: 0.82rem;
    font-weight: 600;
    letter-spacing: 0.02em;
  }

  h1 {
    color: #0f172a;
    font-size: 2.15rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    line-height: 1.2;

    .highlight {
      color: #2563eb;
    }
  }

  .subtitle {
    color: #64748b;
    font-size: 1rem;
    line-height: 1.55;
    display: flex;
    justify-content: center;
  }
`;
