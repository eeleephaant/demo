import React from "react";
import "./Form.scss";

interface FormProps {
  title: string;
  children: React.ReactNode;
  onSubmit: (e: React.FormEvent) => void;
}

const Form: React.FC<FormProps> = ({ title, children, onSubmit }) => {
  return (
    <form className="form" onSubmit={onSubmit}>
      <h2 className="form__title">{title}</h2>
      {children}
    </form>
  );
};

export default Form;
