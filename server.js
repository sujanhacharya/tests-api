const express = require('express');
const fs = require('fs');
const cors = require('cors');
const bodyParser = require('body-parser');
const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// File path
const TASK_FILE = './tasks.json';

// Helper: Read tasks
const readTasks = () => {
  try {
    const data = fs.readFileSync(TASK_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
};

// Helper: Save tasks
const saveTasks = (tasks) => {
  fs.writeFileSync(TASK_FILE, JSON.stringify(tasks, null, 2));
};

// Task 1: Create a new task
app.post('/api/tasks', (req, res) => {
  const { title, description, priority } = req.body;

  // Validation
  if (!title || !priority) {
    return res.status(400).json({ error: 'Title and priority are required.' });
  }

  const allowedPriorities = ['low', 'medium', 'high', 'urgent'];
  if (!allowedPriorities.includes(priority.toLowerCase())) {
    return res.status(400).json({ error: 'Priority must be low, medium, high, or urgent.' });
  }

  const tasks = readTasks();

  const newTask = {
    taskId: 'TASK-' + Date.now(),
    title,
    description: description || '',
    priority: priority.toLowerCase(),
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  tasks.push(newTask);
  saveTasks(tasks);

  res.status(201).json(newTask);
});

// Task 2: Get all tasks
app.get('/api/tasks', (req, res) => {
  try {
    const tasks = readTasks();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read tasks.' });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
