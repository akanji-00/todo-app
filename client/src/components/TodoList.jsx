import TodoItem from "./TodoItem";
import Filters from "./Filters";

export default function TodoList({ todos }) {
  const left = todos.filter((t) => !t.completed).length;
  return (
    <>
      <div className="card">
        <ul>
          {todos.map((t) => <TodoItem key={t.id} {...t} />)}
        </ul>
        <div className="list-footer">
          <span>{left} items left</span>
          <Filters className="filters--desktop" />
          <button>Clear Completed</button>
        </div>
      </div>
      <Filters className="card filters--mobile" />
    </>
  );
}