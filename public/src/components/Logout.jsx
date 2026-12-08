import React from "react";
import { useNavigate } from "react-router-dom";
import { BiPowerOff } from "react-icons/bi";
import styled from "styled-components";
import axios from "axios";
import { motion } from "framer-motion";
import { logoutRoute } from "../utils/APIRoutes";

export default function Logout() {
  const navigate = useNavigate();
  const handleClick = async () => {
    const id = JSON.parse(
      localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY)
    )._id;
    const data = await axios.get(`${logoutRoute}/${id}`);
    if (data.status === 200) {
      localStorage.clear();
      navigate("/login");
    }
  };
  return (
    <Button
      onClick={handleClick}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      title="Log out"
      aria-label="Log out"
    >
      <BiPowerOff />
    </Button>
  );
}

const Button = styled(motion.button)`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0.55rem;
  border-radius: 12px;
  background-color: #eff6ff;
  border: 1px solid rgba(37, 99, 235, 0.2);
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;

  &:hover {
    background-color: #2563eb;
    border-color: #2563eb;
    svg {
      color: #ffffff;
    }
  }

  svg {
    font-size: 1.25rem;
    color: #2563eb;
    transition: color 0.2s ease;
  }
`;
