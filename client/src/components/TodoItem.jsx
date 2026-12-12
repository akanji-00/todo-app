import { CheckIcon, CrossIcon } from "./icons";

export default function TodoItem({ text, completed }) {
  return (
    <li className="todo-item">
      <label className="check">
        <input type="checkbox" defaultChecked={completed} aria-label={`Mark "${text}" complete`} />
        <span className="check__box"><CheckIcon /></span>
      </label>
      <span className="todo-item__text">{text}</span>
      <button className="todo-item__delete" aria-label={`Delete "${text}"`}>
        <CrossIcon />
      </button>
    </li>
  );
}