import { CheckIcon, CrossIcon } from "./icons";

export default function TodoItem({ todo, onToggle, onDelete }) {
  const { id, text, completed } = todo;
  return (
    <li className="todo-item">
      <label className="check">
        <input
          type="checkbox"
          checked={completed}
          onChange={() => onToggle(id)}
          aria-label={`Mark "${text}" complete`}
        />
        <span className="check__box"><CheckIcon /></span>
      </label>
      <span className="todo-item__text">{text}</span>
      <button
        className="todo-item__delete"
        onClick={() => onDelete(id)}
        aria-label={`Delete "${text}"`}
      >
        <CrossIcon />
      </button>
    </li>
  );
}