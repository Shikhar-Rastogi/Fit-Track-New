import { CircularProgress } from "@mui/material";
import React from "react";
import styled from "styled-components";

const StyledButton = styled.button`
  border-radius: 10px;
  color: white;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px 26px;
  border: none;
  background: ${({ theme }) => theme.primary};

  ${({ disabled }) =>
    disabled &&
    `
      opacity: 0.6;
      cursor: not-allowed;
    `}
`;

const Button = ({
  text,
  isloading = false,
  isdisabled = false,
  leftIcon,
  rightIcon,
  onClick,
}) => {
  return (
    <StyledButton
      onClick={!isdisabled && !isloading ? onClick : undefined}
      disabled={isdisabled || isloading}
    >
      {isloading && <CircularProgress size={18} color="inherit" />}
      {leftIcon}
      {text}
      {rightIcon}
    </StyledButton>
  );
};

export default Button;
