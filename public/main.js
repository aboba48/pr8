const notyfInstance = window.notyf;

// Форма додавання
const form = document.getElementById('taskForm');

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      title: form.title.value.trim(),
      description: form.description.value.trim(),
      status: form.status.value,
      priority: parseInt(form.priority.value) || undefined,
      dueDate: form.dueDate.value ? new Date(form.dueDate.value) : undefined
    };

    if (!data.title) {
      notyfInstance.error('Введіть назву задачі');
      return;
    }

    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const responseData = await res.json();

      if (res.status === 201) {
        notyfInstance.success(responseData.message || 'Задача створена');
        setTimeout(() => window.location.reload(), 700);
      } else if (res.status === 400) {
        notyfInstance.error(responseData.message || 'Помилка валідації');
      } else {
        notyfInstance.error(responseData.message || `Помилка: ${res.status}`);
      }
    } catch (err) {
      console.error(err);
      notyfInstance.error('Помилка мережі');
    }
  });
}

const tasksList = document.getElementById('tasksList');

if (tasksList) {
  tasksList.addEventListener('click', async (e) => {
    const target = e.target;
    const id = target.dataset.id;
    if (!id) return;

    // Toggle status
    if (target.classList.contains('toggle')) {
      try {
        const res = await fetch(`/api/tasks/${id}`, { method: 'PUT' });
        const data = await res.json();
        if (res.status === 200) {
          notyfInstance.success(data.message || 'Оновлено');
          setTimeout(() => window.location.reload(), 400);
        } else {
          notyfInstance.error(data.message || `Помилка: ${res.status}`);
        }
      } catch (err) {
        console.error(err);
        notyfInstance.error('Помилка мережі');
      }
    }

    // Delete
    if (target.classList.contains('delete')) {
      if (!confirm('Видалити задачу?')) return;

      try {
        const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
        const data = await res.json().catch(() => ({})); 

        if (res.ok) {
          notyfInstance.success(data.message || 'Задача видалена');
          setTimeout(() => window.location.reload(), 400);
        } else {
          notyfInstance.error(data.message || `Помилка: ${res.status}`);
        }
      } catch (err) {
        console.error(err);
        notyfInstance.error('Помилка мережі');
      }
    }
  });
}