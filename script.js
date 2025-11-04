let tasks = [];

// ===== Inicialização da aplicação =====
window.onload = () => {
    initLoader();
    initForm();
    tasks = loadTasksFromLocalStorage();
    renderTaskList();
    updateCompletedTaskCount(tasks, false);
};

// ===== Controle da tela de carregamento =====
function initLoader() {
    const loader = document.getElementById('loader');
    const board = document.getElementById('board');

    const hasNoTasks = !localStorage.getItem('tasks') || JSON.parse(localStorage.getItem('tasks')).length === 0;
    if (hasNoTasks) {
        loader.classList.add('no-margin');
    } else {
        loader.classList.remove('no-margin');
    }

    loader.classList.add('active');

    setTimeout(() => {
        loader.classList.add('fade-out');
        board.classList.add('show');
    }, 2500);

    setTimeout(() => {
        loader.style.display = 'none';
    }, 4000);
}

// ===== Formulário =====
function initForm() {
    const form = document.getElementById('formTo-doList');
    form.addEventListener('submit', handleTaskSubmit);
}

function handleTaskSubmit(event) {
    event.preventDefault();

    const newTask = createNewTask(event);
    tasks.push(newTask);

    saveTasksToLocalStorage();
    renderTaskList();
    updateCompletedTaskCount(tasks, false);

    resetFormFields();
}

// ===== Criação da tarefa =====
function createNewTask(event) {
    const { description, tag } = event.target.elements;
    return {
        id: generateTaskId(),
        description: description.value,
        tag: tag.value,
        dateCreation: getCurrentDate(),
        checked: false
    };
}

function resetFormFields() {
    document.getElementById('description').value = '';
    document.getElementById('tag').value = '';
}

// ===== Manipulação do DOM =====
function renderTaskList() {
    const list = document.getElementById('to-doList');
    list.innerHTML = '';

    tasks.forEach(task => {
        const taskElement = buildTaskElement(task);
        list.appendChild(taskElement);
        requestAnimationFrame(() => taskElement.classList.add('show'));
    });
}

function buildTaskElement(task) {
    const wrapper = document.createElement('div');
    wrapper.className = 'wrapper';

    const taskItem = document.createElement('li');
    taskItem.textContent = task.description;
    if (task.checked) taskItem.classList.add('completed');

    const info = buildTaskInfo(task);
    const actionElement = task.checked
        ? createCheckbox(task, wrapper, taskItem)
        : createCompleteButton(task, wrapper, taskItem);

    wrapper.append(taskItem, info, actionElement);
    return wrapper;
}

function buildTaskInfo(task) {
    const infoDiv = document.createElement('div');
    infoDiv.className = 'info';

    const tagElement = document.createElement('span');
    tagElement.textContent = task.tag;

    const dateElement = document.createElement('p');
    dateElement.textContent = `Criado em: ${task.dateCreation}`;

    infoDiv.append(tagElement, dateElement);
    return infoDiv;
}

// ===== Elementos de ação =====
function createCompleteButton(task, wrapper, taskItem) {
    const button = document.createElement('button');
    button.textContent = 'Concluir';

    button.addEventListener('click', () => {
        task.checked = true;
        taskItem.classList.add('completed');
        saveTasksToLocalStorage();
        updateCompletedTaskCount(tasks, true);

        const checkbox = createCheckbox(task, wrapper, taskItem);
        button.replaceWith(checkbox);
    });

    return button;
}

function createCheckbox(task, wrapper, taskItem) {
    const checkbox = document.createElement('span');
    checkbox.textContent = '✔';
    checkbox.id = 'completeCheckbox';

    checkbox.addEventListener('click', () => {
        task.checked = false;
        taskItem.classList.remove('completed');
        saveTasksToLocalStorage();
        updateCompletedTaskCount(tasks, true);

        const button = createCompleteButton(task, wrapper, taskItem);
        checkbox.replaceWith(button);
    });

    return checkbox;
}

// ===== Utilidades =====
function getCurrentDate() {
    return new Date().toLocaleDateString('pt-BR');
}

function generateTaskId() {
    const lastId = tasks[tasks.length - 1]?.id;
    return lastId ? lastId + 1 : 1;
}

function saveTasksToLocalStorage() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasksFromLocalStorage() {
    return JSON.parse(localStorage.getItem('tasks')) || [];
}

// ===== Contagem de tarefas concluídas =====
function updateCompletedTaskCount(tasks, animate = true) {
    const footer = document.querySelector('footer');
    let counter = document.getElementById('taskCount');

    if (!counter) {
        counter = document.createElement('p');
        counter.id = 'taskCount';
        footer.appendChild(counter);
    }

    const completed = tasks.filter(t => t.checked).length;
    const plural = completed === 1 ? '' : 's';
    counter.textContent = `${completed} tarefa${plural} concluída${plural}`;

    if (animate) {
        counter.classList.add('updated');
        setTimeout(() => counter.classList.remove('updated'), 300);
    }
}