import React from "react";
import styled from "styled-components";

const UserAvatar = ({ image, onClick, name, size = 42 }) => {
  const getFirstTwoUniqueChars = (rawName) => {
    if (!rawName || rawName.length === 0) return "U";
    const chars = rawName
      .split("")
      .filter((char, index, arr) => arr.indexOf(char) === index);
    return (
      chars.slice(0, 2).join("").toUpperCase() ||
      rawName.slice(0, 2).toUpperCase()
    );
  };

  const getFallbackAvatar = () => {
    const initials = getFirstTwoUniqueChars(name || "User");
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(
      initials
    )}&background=2563EB&color=ffffff&rounded=true&size=200&font-size=0.4&bold=true`;
  };

  const avatarSrc = image || getFallbackAvatar();

  return (
    <AvatarContainer
      $size={size}
      onClick={onClick}
      tabIndex={onClick ? 0 : undefined}
      style={onClick ? { cursor: "pointer" } : {}}
      aria-label={onClick ? "View profile" : undefined}
    >
      <img src={avatarSrc} alt="avatar" />
    </AvatarContainer>
  );
};

const AvatarContainer = styled.div`
  width: ${(props) => props.$size}px;
  height: ${(props) => props.$size}px;
  min-width: ${(props) => props.$size}px;
  border-radius: 50%;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
  border: 2px solid rgba(37, 99, 235, 0.35);
  background: #eff6ff;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.16);
  transition: transform 0.2s ease, border-color 0.2s ease;

  &:hover {
    border-color: #2563eb;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

export default UserAvatar;
