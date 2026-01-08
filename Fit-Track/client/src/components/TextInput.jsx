import React, { useState } from "react";
import styled from "styled-components";
import { Eye, EyeOff } from "lucide-react";

const Container = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-size: 12px;
  color: ${({ theme }) => theme.text_primary};
`;

const OutlinedInput = styled.div`
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.text_secondary};
  padding: 14px;
  display: flex;
  align-items: center;
  gap: 10px;

  &:focus-within {
    border-color: ${({ theme }) => theme.primary};
  }
`;

const Input = styled.input`
  flex: 1;
  font-size: 14px;
  border: none;
  outline: none;
  background: transparent;
  color: ${({ theme }) => theme.text_primary};
`;

const IconWrapper = styled.div`
  display: flex;
  align-items: center;
  cursor: pointer;
  color: ${({ theme }) => theme.text_secondary};
`;

const TextInput = ({
  label,
  placeholder,
  name,          
  value,
  handleChange,
  password,
  icon: Icon,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Container>
      {label && <Label>{label}</Label>}
      <OutlinedInput>
        {Icon && <Icon size={18} />}
        <Input
          name={name}                 
          placeholder={placeholder}
          value={value}
          onChange={handleChange}     
          type={password && !showPassword ? "password" : "text"}
        />
        {password && (
          <IconWrapper onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </IconWrapper>
        )}
      </OutlinedInput>
    </Container>
  );
};

export default TextInput;
