import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CheckIcon, CrossIcon } from "./icons";

export default function TodoItem({ todo, onToggle, onDelete, sortable }) {
  const { id, text, completed } = todo;
  const {
    attributes, listeners, setNodeRef, transform, transition, isDragging,
  } = useSortable({ id, disabled: !sortable });

  const style = { transform: CSS.Transform.toString(transform), transition };
  const dragProps = sortable ? { ...attributes, ...listeners } : {};

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`todo-item${isDragging ? " todo-item--dragging" : ""}`}
    >
      <label className="check">
        <input
          type="checkbox"
          checked={completed}
          onChange={() => onToggle(id)}
          aria-label={`Mark "${text}" complete`}
        />
        <span className="check__box"><CheckIcon /></span>
      </label>

      {/* The text is the drag handle, so the checkbox and ✕ keep working normally */}
      <span className="todo-item__text" {...dragProps}>{text}</span>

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