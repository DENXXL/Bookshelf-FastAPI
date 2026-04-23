const API_URL = '/books';

// Загрузка всех книг
async function loadBooks() {
    try {
        const response = await fetch(`${API_URL}/`);
        const books = await response.json();
        displayBooks(books);
    } catch (error) {
        console.error('Ошибка загрузки:', error);
        showToast('Ошибка загрузки книг', 'error');
    }
}

// Отображение книг
function displayBooks(books) {
    const container = document.getElementById('booksList');
    
    if (books.length === 0) {
        container.innerHTML = '<div class="col-12 text-center"><p class="text-muted">Нет книг в библиотеке</p></div>';
        return;
    }
    
    container.innerHTML = books.map(book => `
        <div class="col-md-4 col-lg-3">
            <div class="card book-card h-100">
                <div class="book-cover">
                    <i class="fas ${book.is_read ? 'fa-check-circle text-success' : 'fa-book-open'}"></i>
                </div>
                <div class="card-body">
                    <h5 class="card-title">${escapeHtml(book.title)}</h5>
                    <p class="card-text text-muted">
                        <i class="fas fa-user"></i> ${escapeHtml(book.author)}
                    </p>
                    <p class="card-text">
                        <small class="text-muted">
                            <i class="fas fa-calendar"></i> ${book.year || '?'} г. | 
                            <i class="fas fa-file-alt"></i> ${book.pages || '?'} стр.
                        </small>
                    </p>
                    <p class="card-text">
                        <small class="${book.is_read ? 'text-success' : 'text-warning'}">
                            <i class="fas ${book.is_read ? 'fa-check-circle' : 'fa-clock'}"></i>
                            ${book.is_read ? 'Прочитана' : 'Не прочитана'}
                        </small>
                    </p>
                </div>
                <div class="card-footer bg-transparent">
                    <div class="btn-group" role="group">
                        <button class="btn btn-sm btn-warning" onclick="openEditModal(${book.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteBook(${book.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// Добавление книги
document.getElementById('addBookForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const bookData = {
        title: document.getElementById('title').value,
        author: document.getElementById('author').value,
        year: parseInt(document.getElementById('year').value) || null,
        pages: parseInt(document.getElementById('pages').value) || null,
        is_read: document.getElementById('is_read').checked
    };
    
    try {
        const response = await fetch(`${API_URL}/`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(bookData)
        });
        
        if (response.ok) {
            showToast('Книга успешно добавлена', 'success');
            document.getElementById('addBookForm').reset();
            loadBooks();
        } else {
            const error = await response.json();
            showToast(error.detail || 'Ошибка при добавлении', 'error');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showToast('Ошибка при добавлении', 'error');
    }
});

// Открытие модального окна для редактирования
async function openEditModal(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const book = await response.json();
        
        document.getElementById('editId').value = book.id;
        document.getElementById('editTitle').value = book.title;
        document.getElementById('editAuthor').value = book.author;
        document.getElementById('editYear').value = book.year || '';
        document.getElementById('editPages').value = book.pages || '';
        document.getElementById('editIsRead').checked = book.is_read;
        
        new bootstrap.Modal(document.getElementById('editModal')).show();
    } catch (error) {
        console.error('Ошибка:', error);
        showToast('Ошибка загрузки книги', 'error');
    }
}

// Обновление книги
async function updateBook() {
    const id = document.getElementById('editId').value;
    const bookData = {
        title: document.getElementById('editTitle').value,
        author: document.getElementById('editAuthor').value,
        year: parseInt(document.getElementById('editYear').value) || null,
        pages: parseInt(document.getElementById('editPages').value) || null,
        is_read: document.getElementById('editIsRead').checked
    };
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(bookData)
        });
        
        if (response.ok) {
            showToast('Книга обновлена', 'success');
            bootstrap.Modal.getInstance(document.getElementById('editModal')).hide();
            loadBooks();
        } else {
            const error = await response.json();
            showToast(error.detail || 'Ошибка при обновлении', 'error');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showToast('Ошибка при обновлении', 'error');
    }
}

// Удаление книги
async function deleteBook(id) {
    if (confirm('Вы уверены, что хотите удалить эту книгу?')) {
        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                showToast('Книга удалена', 'success');
                loadBooks();
            } else {
                showToast('Ошибка при удалении', 'error');
            }
        } catch (error) {
            console.error('Ошибка:', error);
            showToast('Ошибка при удалении', 'error');
        }
    }
}

// Вспомогательная функция для отображения уведомлений
function showToast(message, type = 'success') {
    const toastContainer = document.querySelector('.toast-container') || createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${type === 'success' ? 'success' : 'danger'} border-0`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">${message}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    
    toastContainer.appendChild(toast);
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
    
    toast.addEventListener('hidden.bs.toast', () => toast.remove());
}

function createToastContainer() {
    const container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
    return container;
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// Загрузка книг при старте
loadBooks();