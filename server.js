// server.js — ФІНАЛЬНА ВЕРСІЯ ДЛЯ ПЗ 8 (все працює: UI, Postman, CRUD, агрегація)
const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const taskController = require('./controllers/TaskController');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true })); // для форми
app.use(express.static('public'));
app.set('view engine', 'pug');
app.set('views', './views');

// Підключення до MongoDB Atlas
mongoose.connect(process.env.DB_URI)
  .then(() => console.log('Підключено до MongoDB Atlas'))
  .catch(err => console.error('Помилка підключення:', err));

// CREATE
app.post('/api/tasks', async (req, res) => {
  try {
    const task = await taskController.createTask(req.body);
    res.status(201).json({ message: 'Задача створена', task });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Помилка створення' });
  }
});

// READ ALL 
app.get('/api/tasks', async (req, res) => {
  try {
    const { status } = req.query;
    const tasks = status 
      ? await taskController.getTasksByStatus(status)
      : await taskController.getAllTasks();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
});

// READ ONE 
app.get('/api/tasks/:id', async (req, res) => {
  try {
    const task = await taskController.getTaskById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Задачу не знайдено' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
});

// UPDATE — markAsCompleted
app.patch('/api/tasks/:id/complete', async (req, res) => {
  try {
    const task = await taskController.markAsCompleted(req.params.id);
    if (!task) return res.status(404).json({ message: 'Не знайдено' });
    res.json({ message: 'Позначено як виконане', task });
  } catch (err) {
    res.status(500).json({ message: 'Помилка' });
  }
});

// DELETE
app.delete('/api/tasks/:id', async (req, res) => {
  try {
    await taskController.deleteTask(req.params.id);
    res.json({ message: 'Задачу видалено' });
  } catch (err) {
    res.status(404).json({ message: 'Не знайдено' });
  }
});

// АГРЕГАЦІЯ 
app.get('/api/tasks-summary', async (req, res) => {
  try {
    const summary = await taskController.getTasksSummary();
    res.json(summary);
  } catch (err) {
    res.status(500).json({ message: 'Помилка агрегації' });
  }
});

// Роут для форми (щоб працювала без JS)
app.post('/tasks', async (req, res) => {
  try {
    await taskController.createTask(req.body);
    res.redirect('/tasks');
  } catch (err) {
    res.status(400).send('Помилка створення');
  }
});

// UI
app.get('/tasks', async (req, res) => {
  const tasks = await taskController.getAllTasks();
  res.render('tasks', { tasks });
});

app.get('/', (req, res) => res.redirect('/tasks'));

app.listen(PORT, () => {
  console.log(`Сервер запущено: http://localhost:${PORT}`);
});