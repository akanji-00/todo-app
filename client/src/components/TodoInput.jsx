import { useState } from "react";

export default function TodoInput({ onAdd }) {
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault(); // stop the browser's page reload
    onAdd(text);
    setText("");
  };

  return (
    <form className="card new-todo" onSubmit={handleSubmit}>
      <span className="check__box" aria-hidden="true" />
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Create a new todo…"
        aria-label="New todo"
      />
    </form>
  );
}