const API_URL = "https://6825ded4397e48c91313f388.mockapi.io/tasks";

const input = document.querySelector(".input-section input");
const addButton = document.querySelector(".input-section button");
const todosList = document.querySelector(".todos-list");

document.addEventListener("DOMContentLoaded", getToDos);
addButton.addEventListener("click", addToDo);
input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        addToDo();
    }
});

async function getToDos() {
    try {
        todosList.innerHTML = "";
        const response = await axios.get(API_URL);

        response.data.forEach((item) => {
            todosList.appendChild(createTodoElement(item));
        });
    } catch (error) {
        console.log(error);
        alert("Khong the tai danh sach task.");
    }
}

async function addToDo() {
    const content = input.value.trim();

    if (!content) {
        alert("Vui long nhap noi dung task.");
        return;
    }

    try {
        addButton.disabled = true;

        const response = await axios.post(API_URL, {
            content: content,
            createdAt: new Date().toISOString(),
            isCompleted: false
        });

        todosList.prepend(createTodoElement(response.data));
        input.value = "";
        input.focus();
    } catch (error) {
        console.log(error);
        alert("Them task that bai.");
    } finally {
        addButton.disabled = false;
    }
}

async function editToDo(item, contentElement) {
    const newContent = prompt("Sua noi dung task:", item.content);

    if (newContent === null) return;

    const content = newContent.trim();
    if (!content) {
        alert("Noi dung task khong duoc de trong.");
        return;
    }

    try {
        const response = await axios.put(`${API_URL}/${item.id}`, {
            ...item,
            content: content
        });

        item.content = response.data.content;
        contentElement.textContent = response.data.content;
    } catch (error) {
        console.log(error);
        alert("Sua task that bai.");
    }
}

async function deleteToDo(item, todoElement) {
    const isConfirmed = confirm(`Xoa task "${item.content}"?`);

    if (!isConfirmed) return;

    try {
        await axios.delete(`${API_URL}/${item.id}`);
        todoElement.remove();
    } catch (error) {
        console.log(error);
        alert("Xoa task that bai.");
    }
}

async function toggleCompleted(item, checkbox, todoElement) {
    try {
        const response = await axios.put(`${API_URL}/${item.id}`, {
            ...item,
            isCompleted: checkbox.checked
        });

        item.isCompleted = response.data.isCompleted;
        todoElement.classList.toggle("is-completed", response.data.isCompleted);
    } catch (error) {
        console.log(error);
        checkbox.checked = item.isCompleted;
        alert("Cap nhat trang thai that bai.");
    }
}

function createTodoElement(item) {
    const li = document.createElement("li");
    li.className = "todos-item";
    li.classList.toggle("is-completed", item.isCompleted);

    const contentWrapper = document.createElement("div");
    contentWrapper.className = "todos-content";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = item.isCompleted;

    const textWrapper = document.createElement("div");

    const contentElement = document.createElement("span");
    contentElement.textContent = item.content;

    const dateElement = document.createElement("span");
    const date = new Date(item.createdAt);
    dateElement.textContent = `${date.toLocaleTimeString()} - ${date.toLocaleDateString()}`;

    textWrapper.appendChild(contentElement);
    textWrapper.appendChild(dateElement);
    contentWrapper.appendChild(checkbox);
    contentWrapper.appendChild(textWrapper);

    const actionWrapper = document.createElement("div");
    actionWrapper.className = "todos-action";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.innerHTML = '<i class="fa-solid fa-pen-to-square"></i>';

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.innerHTML = '<i class="fa-solid fa-trash"></i>';

    editButton.addEventListener("click", () => editToDo(item, contentElement));
    deleteButton.addEventListener("click", () => deleteToDo(item, li));
    checkbox.addEventListener("change", () => toggleCompleted(item, checkbox, li));

    actionWrapper.appendChild(editButton);
    actionWrapper.appendChild(deleteButton);

    li.appendChild(contentWrapper);
    li.appendChild(actionWrapper);

    return li;
}
