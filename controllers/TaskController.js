const Task = require('../models/Task');

const createTask = async (data) => {
  const task = new Task(data);
  await task.save();
  return task;
};

const getAllTasks = async () => {
  return await Task.find().sort({ createdAt: -1 });  // Від найновіших
};

const getTaskById = async (id) => {
  return await Task.findById(id);
};

const getTasksByStatus = async (status) => {
  return await Task.find({ status });
};

const updateTask = async (id, updateData) => {
  return await Task.findByIdAndUpdate(id, updateData, { new: true });
};

const markAsCompleted = async (id) => {
  return await Task.findByIdAndUpdate(id, { status: 'completed' }, { new: true });
};

const deleteTask = async (id) => {
  await Task.findByIdAndDelete(id);
};

const getTasksSummary = async () => {
  const summary = await Task.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);
  return summary.reduce((acc, item) => {
    acc[item._id] = item.count;
    return acc;
  }, { pending: 0, completed: 0 });
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  getTasksByStatus,
  updateTask,
  markAsCompleted,
  deleteTask,
  getTasksSummary
};