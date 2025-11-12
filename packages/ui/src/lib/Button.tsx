"use client";

import * as React from 'react';

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary';
};

export const Button: React.FC<ButtonProps> = ({ variant = 'primary', ...props }) => {
  const style: React.CSSProperties = {
    padding: '8px 12px',
    borderRadius: 6,
    border: '1px solid',
    borderColor: variant === 'primary' ? '#2563eb' : '#94a3b8',
    background: variant === 'primary' ? '#3b82f6' : '#e2e8f0',
    color: variant === 'primary' ? 'white' : '#0f172a',
    cursor: 'pointer',
  };
  return <button style={style} {...props} />;
};
