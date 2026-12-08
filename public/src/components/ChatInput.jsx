import React, { useState } from "react";
import { BsEmojiSmileFill } from "react-icons/bs";
import { IoMdSend } from "react-icons/io";
import styled from "styled-components";
import Picker from "emoji-picker-react";
import { motion, AnimatePresence } from "framer-motion";
import { Magnet } from "./reactbits";

export default function ChatInput({ handleSendMsg, onTyping }) {
  const [msg, setMsg] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const handleEmojiPickerhideShow = () => {
    setShowEmojiPicker((prev) => !prev);
  };

  const handleEmojiClick = (emojiData, event) => {
    const emoji = emojiData?.emoji || event?.emoji;
    if (emoji) {
      setMsg((prev) => prev + emoji);
    }
  };

  const handleChange = (e) => {
    setMsg(e.target.value);
    onTyping();
  };

  const sendChat = (event) => {
    event.preventDefault();
    if (msg.trim().length > 0) {
      handleSendMsg(msg);
      setMsg("");
      setShowEmojiPicker(false);
    }
  };

  return (
    <Container>
      <div className="button-container">
        <div className="emoji">
          <motion.button
            type="button"
            className="emoji-btn"
            onClick={handleEmojiPickerhideShow}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            aria-label="Toggle emoji picker"
          >
            <BsEmojiSmileFill />
          </motion.button>
          <AnimatePresence>
            {showEmojiPicker && (
              <motion.div
                className="emoji-popover"
                initial={{ opacity: 0, y: 12, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.95 }}
                transition={{ duration: 0.18 }}
              >
                <Picker onEmojiClick={handleEmojiClick} theme="light" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <form className="input-container" onSubmit={sendChat}>
        <input
          type="text"
          placeholder="Write a message..."
          onChange={handleChange}
          value={msg}
        />
        <Magnet strength={0.22} padding={24}>
          <motion.button
            type="submit"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.93 }}
            aria-label="Send message"
          >
            <IoMdSend />
          </motion.button>
        </Magnet>
      </form>
    </Container>
  );
}

const Container = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: #ffffff;
  padding: 0.85rem 1.5rem;
  border-top: 1px solid #e2e8f0;

  @media screen and (max-width: 719px) {
    padding: 0.65rem 0.9rem;
    gap: 0.5rem;
  }

  .button-container {
    display: flex;
    align-items: center;

    .emoji {
      position: relative;

      .emoji-btn {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        border: 1px solid #e2e8f0;
        background: #f8fafc;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: background-color 0.2s, border-color 0.2s;

        &:hover {
          background: #eff6ff;
          border-color: rgba(37, 99, 235, 0.3);
        }

        svg {
          font-size: 1.3rem;
          color: #2563eb;
        }
      }

      .emoji-popover {
        position: absolute;
        bottom: 54px;
        left: 0;
        z-index: 60;
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 20px 45px -10px rgba(37, 99, 235, 0.22),
          0 4px 16px rgba(15, 23, 42, 0.08);
        border: 1px solid rgba(37, 99, 235, 0.16);
      }
    }
  }

  .input-container {
    flex: 1;
    border-radius: 16px;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    background: #f8fafc;
    border: 1.5px solid #e2e8f0;
    padding: 0.35rem 0.4rem 0.35rem 1rem;
    transition: border-color 0.2s ease, box-shadow 0.2s ease,
      background-color 0.2s ease;

    &:focus-within {
      background: #ffffff;
      border-color: #2563eb;
      box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1);
    }

    input {
      flex: 1;
      background: transparent;
      color: #0f172a;
      border: none;
      font-size: 0.98rem;
      padding: 0.55rem 0;

      &::placeholder {
        color: #94a3b8;
      }

      &::selection {
        background-color: #2563eb;
        color: #ffffff;
      }

      &:focus {
        outline: none;
      }
    }

    button {
      padding: 0.6rem 1.15rem;
      border-radius: 12px;
      display: flex;
      justify-content: center;
      align-items: center;
      background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
      border: none;
      cursor: pointer;
      box-shadow: 0 6px 16px -4px rgba(37, 99, 235, 0.45);
      transition: filter 0.2s ease;

      &:hover {
        filter: brightness(1.08);
      }

      svg {
        font-size: 1.25rem;
        color: #ffffff;
      }
    }
  }
`;
