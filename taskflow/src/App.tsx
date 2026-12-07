
import { useState } from 'react'
import './App.css'

// TypeScript: defines what a task looks like
type Task = {
  id: number
  title: string
  completed: boolean
}

function App() {
  // React remembers the text being typed
  const [taskInput, setTaskInput] = useState('')

  // React remembers the list of tasks
  const [tasks, setTasks] = useState<Task[]>([])

  // Add a new task
  function addTask() {
    const title = taskInput.trim()

    if (title === '') {
      return
    }

    const newTask: Task = {
      id: Date.now(),
      title: title,
      completed: false,
    }

    setTasks([...tasks, newTask])
    setTaskInput('')
  }

  // Mark a task completed or incomplete
  function toggleTask(id: number) {
    setTasks(
      tasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    )
  }

  // Remove a task from the list
  function deleteTask(id: number) {
    setTasks(tasks.filter((task) => task.id !== id))
  }

  // Count completed tasks
  const completedCount = tasks.filter(
    (task) => task.completed
  ).length

  return (
    <main className="app">
      <section className="task-container">
        <header className="app-header">
          <span className="eyebrow">
            REACT + TYPESCRIPT PROJECT
          </span>

          <h1>TaskFlow</h1>

          <p>
            A simple place to manage your daily tasks.
          </p>
        </header>

        <form
          className="task-form"
          onSubmit={(event) => {
            event.preventDefault()
            addTask()
          }}
        >
          <label htmlFor="taskInput">
            Add a new task
          </label>

          <div className="input-row">
            <input
              id="taskInput"
              type="text"
              placeholder="What do you need to do?"
              value={taskInput}
              onChange={(event) =>
                setTaskInput(event.target.value)
              }
              maxLength={100}
            />

            <button type="submit">
              Add Task
            </button>
          </div>
        </form>

        <section
          className="task-section"
          aria-labelledby="tasksHeading"
        >
          <div className="task-heading">
            <h2 id="tasksHeading">Your Tasks</h2>

            <span className="task-count">
              {completedCount} of {tasks.length} completed
            </span>
          </div>

          {tasks.length === 0 ? (
            <p className="empty-message">
              No tasks yet. Add one to get started!
            </p>
          ) : (
            <ul className="task-list">
              {tasks.map((task) => (
                <li key={task.id} className="task-item">
                  <label className="task-label">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                    />

                    <span
                      className={
                        task.completed ? 'completed' : ''
                      }
                    >
                      {task.title}
                    </span>
                  </label>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => deleteTask(task.id)}
                    aria-label={`Delete ${task.title}`}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="app-footer">
          Built with React, TypeScript, and CSS.
        </footer>
      </section>
    </main>
  )
}

export default App
