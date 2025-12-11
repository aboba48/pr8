const express = require('express');
const Joi = require('joi');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const taskController = require('./controllers/TaskController');

dotenv.config();

const app = express();
const port = 3000;

app.set('view engine', 'pug');
app.set('views', './views');

app.use(express.json());
app.use(express.static('public'));

// Підключення до MongoDB
const DB_URI = process.env.DB_URI;
mongoose.connect(DB_URI)
  .then(() => console.log('✅ Підключено до MongoDB Atlas'))
  .catch(err => console.error('❌ Помилка підключення:', err));

// Схема валідації Joi (адаптована під нову модель)
const taskSchema = Joi.object({
  title: Joi.string().min(3).max(100).required(),
  description: Joi.string().optional(),
  status: Joi.string().valid('pending', 'completed').optional(),
  priority: Joi.number().min(1).max(5).optional(),
  dueDate: Joi.date().optional()
});

// GET all tasks (API)
app.get('/api/tasks', async (req, res) => {
  try {
    const tasks = await taskController.getAllTasks();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
});

// POST create task with validation
app.post('/api/tasks', async (req, res) => {
  const { error } = taskSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  try {
    const newTask = await taskController.createTask(req.body);
    res.status(201).json({ message: 'Задача створена успішно.', task: newTask });
  } catch (err) {
    res.status(500).json({ message: 'Помилка створення' });
  }
});

// PUT toggle completed (використовуємо markAsCompleted)
app.put('/api/tasks/:id', async (req, res) => {
  try {
    const task = await taskController.markAsCompleted(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Задачу не знайдено.' });
    }
    res.status(200).json({
      message: task.status === 'completed' ? 'Задача позначена як виконана.' : 'Задача повернена у статус невиконано.',
      task
    });
  } catch (err) {
    res.status(500).json({ message: 'Помилка оновлення' });
  }
});

// DELETE task
app.delete('/api/tasks/:id', async (req, res) => {
  try {
    const task = await taskController.getTaskById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Задачу не знайдено.' });
    }
    await taskController.deleteTask(req.params.id);
    res.status(200).json({ message: 'Задачу видалено.' });
  } catch (err) {
    res.status(500).json({ message: 'Помилка видалення' });
  }
});

// UI: render tasks page (з БД)
app.get('/tasks', async (req, res) => {
  try {
    const tasks = await taskController.getAllTasks();
    res.render('tasks', { tasks });
  } catch (err) {
    res.status(500).send('Помилка завантаження задач');
  }
});

// Redirect root to /tasks
app.get('/', (req, res) => {
  res.redirect('/tasks');
});

app.listen(port, () => {
  console.log(`Сервер запущено: http://localhost:${port}`);
});