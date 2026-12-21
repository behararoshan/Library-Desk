const list = document.getElementById("book-list");
const bookCount = document.getElementById("book-count");
const currentUser = getUser();
const isLibrarian = Boolean(currentUser && currentUser.role === "librarian");
let loadedBooks = [];

const editDialog = document.getElementById("edit-dialog");
const editForm = document.getElementById("edit-form");
const editId = document.getElementById("edit-id");
const editTitle = document.getElementById("edit-title");
const editAuthor = document.getElementById("edit-author");

function bookCard(b) {
  const canBorrow = currentUser && b.copies_available > 0;
  const actions = [];
  if (canBorrow) {
    actions.push(`<button class="small" data-borrow-id="${b.id}">Borrow</button>`);
  }
  if (isLibrarian) {
    actions.push(`<button class="small secondary" data-edit-id="${b.id}">Edit</button>`);
    actions.push(`<button class="small danger" data-delete-id="${b.id}">Delete</button>`);
  }
  return `<article class="card">
    <h3>${esc(b.title)}</h3>
    <p class="muted">${esc(b.author)} · ISBN ${esc(b.isbn)}</p>
    <p><span class="badge ${b.copies_available ? "ok" : "none"}">${b.copies_available} of ${b.copies_total} available</span></p>
    ${actions.length ? `<div class="card-actions">${actions.join("")}</div>` : ""}
  </article>`;
}

async function loadBooks() {
  const params = new URLSearchParams({ limit: 50 });
  const q = document.getElementById("q").value.trim();
  const author = document.getElementById("author").value.trim();
  if (q) params.set("q", q);
  if (author) params.set("author", author);
  if (document.getElementById("available").checked) params.set("available", "true");
  try {
    loadedBooks = await api("/books?" + params);
    bookCount.textContent = loadedBooks.length === 1 ? "1 book" : `${loadedBooks.length} books`;
    list.innerHTML = loadedBooks.map(bookCard).join("") || '<p class="empty">No books found.</p>';
  } catch (err) {
    showMessage(err.message, true);
  }
}

function openEditDialog(book) {
  editId.value = book.id;
  editTitle.value = book.title;
  editAuthor.value = book.author;
  editDialog.showModal();
  editTitle.focus();
}

// one listener for Borrow, Edit, and Delete buttons (created dynamically by loadBooks)
list.addEventListener("click", async (event) => {
  const btn = event.target.closest("button");
  if (!btn) return;

  if (btn.dataset.borrowId) {
    clearMessage();
    try {
      const loan = await api(`/books/${btn.dataset.borrowId}/borrow`, { method: "POST" });
      showMessage(`Borrowed! Please return it by ${loan.due_on}.`);
      loadBooks();
    } catch (err) {
      showMessage(err.message, true);
    }
    return;
  }

  if (btn.dataset.editId) {
    const book = loadedBooks.find((b) => String(b.id) === btn.dataset.editId);
    if (book) openEditDialog(book);
    return;
  }

  if (btn.dataset.deleteId) {
    const book = loadedBooks.find((b) => String(b.id) === btn.dataset.deleteId);
    const label = book ? `"${book.title}"` : "this book";
    if (!confirm(`Delete ${label}? Books with loan history cannot be deleted.`)) return;
    clearMessage();
    try {
      await api(`/books/${btn.dataset.deleteId}`, { method: "DELETE" });
      showMessage(`Deleted ${label}.`);
      loadBooks();
    } catch (err) {
      showMessage(err.message, true);
    }
  }
});

document.getElementById("search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  loadBooks();
});

document.getElementById("available").addEventListener("change", loadBooks);

document.getElementById("clear-search").addEventListener("click", () => {
  document.getElementById("q").value = "";
  document.getElementById("author").value = "";
  document.getElementById("available").checked = false;
  clearMessage();
  loadBooks();
});

// librarians also see the "add a book" form and edit dialog
if (isLibrarian) {
  document.getElementById("add-book").hidden = false;
  document.getElementById("add-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage();
    const form = new FormData(event.target);
    try {
      await api("/books", {
        method: "POST",
        json: {
          title: form.get("title"),
          author: form.get("author"),
          isbn: form.get("isbn"),
          copies_total: Number(form.get("copies")),
        },
      });
      event.target.reset();
      showMessage("Book added.");
      loadBooks();
    } catch (err) {
      showMessage(err.message, true);
    }
  });

  document.getElementById("edit-cancel").addEventListener("click", () => {
    editDialog.close();
  });

  editForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage();
    const id = editId.value;
    try {
      await api(`/books/${id}`, {
        method: "PATCH",
        json: {
          title: editTitle.value.trim(),
          author: editAuthor.value.trim(),
        },
      });
      editDialog.close();
      showMessage("Book updated.");
      loadBooks();
    } catch (err) {
      showMessage(err.message, true);
    }
  });
}

loadBooks();