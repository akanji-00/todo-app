import {
  DndContext, closestCenter, KeyboardSensor, MouseSensor, TouchSensor,
  useSensor, useSensors,
} from "@dnd-kit/core";
import {
  SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { restrictToVerticalAxis, restrictToParentElement } from "@dnd-kit/modifiers";
import TodoItem from "./TodoItem";
import Filters from "./Filters";

export default function TodoList({
  todos, itemsLeft, hasCompleted, filter, canReorder,
  onFilterChange, onToggle, onDelete, onClearCompleted, onReorder,
}) {
  const sensors = useSensors(
    // Small distance so a plain click is never mistaken for a drag
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    // Press-and-hold on touch, so normal scrolling still works
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = ({ active, over }) => {
    if (over && active.id !== over.id) onReorder(active.id, over.id);
  };

  // Screen-reader messages. The defaults would read out raw UUIDs.
  const label = (id) => todos.find((t) => t.id === id)?.text ?? "item";
  const position = (id) => todos.findIndex((t) => t.id === id) + 1;
  const announcements = {
    onDragStart: ({ active }) => `Picked up ${label(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `${label(active.id)} is over position ${position(over.id)} of ${todos.length}.` : undefined,
    onDragEnd: ({ active, over }) =>
      over ? `${label(active.id)} dropped at position ${position(over.id)}.` : `${label(active.id)} dropped.`,
    onDragCancel: ({ active }) => `Cancelled. ${label(active.id)} returned to its place.`,
  };

  return (
    <>
      <div className="card">
        {todos.length === 0 ? (
          <p className="empty">Nothing here yet.</p>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis, restrictToParentElement]}
            onDragEnd={handleDragEnd}
            accessibility={{ announcements }}
          >
            <SortableContext items={todos.map((t) => t.id)} strategy={verticalListSortingStrategy}>
              <ul>
                {todos.map((todo) => (
                  <TodoItem
                    key={todo.id}
                    todo={todo}
                    sortable={canReorder}
                    onToggle={onToggle}
                    onDelete={onDelete}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        )}

        <div className="list-footer">
          <span aria-live="polite">
            {itemsLeft} {itemsLeft === 1 ? "item" : "items"} left
          </span>
          <Filters className="filters--desktop" active={filter} onChange={onFilterChange} />
          <button onClick={onClearCompleted} disabled={!hasCompleted}>Clear Completed</button>
        </div>
      </div>
      <Filters className="card filters--mobile" active={filter} onChange={onFilterChange} />
    </>
  );
}