if (!getToken()) location.href = "/login.html";

const rows = document.getElementById("loan-rows");
const loanCount = document.getElementById("my-loan-count");

function todayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function loanRow(l, today) {
  const overdue = !l.returned_on && l.due_on < today;
  const status = l.returned_on ? `Returned ${l.returned_on}` : overdue ? "Overdue" : "On loan";
  const fine = l.fine ? ` · fine ₹${l.fine}` : "";
  return `<tr>
    <td>
      <strong>${esc(l.book.title)}</strong>
      <div class="muted small-text">${esc(l.book.author)} · ISBN ${esc(l.book.isbn)}</div>
    </td>
    <td>${l.borrowed_on}</td>
    <td>${l.due_on}</td>
    <td class="${overdue ? "late" : ""}">${status}${fine}</td>
    <td>${l.returned_on ? "" : `<button class="small" data-return-id="${l.id}">Return</button>`}</td>
  </tr>`;
}

async function loadLoans() {
  try {
    const loans = await api("/loans/me");
    const today = todayIso();
    loanCount.textContent = loans.length === 1 ? "1 loan" : `${loans.length} loans`;
    rows.innerHTML =
      loans.map((l) => loanRow(l, today)).join("") ||
      '<tr><td colspan="5" class="empty">No loans yet.</td></tr>';
  } catch (err) {
    showMessage(err.message, true);
  }
}

rows.addEventListener("click", async (event) => {
  const btn = event.target.closest("button[data-return-id]");
  if (!btn) return;
  clearMessage();
  try {
    const loan = await api(`/loans/${btn.dataset.returnId}/return`, { method: "POST" });
    showMessage(loan.fine ? `Returned. Fine to pay: ₹${loan.fine}` : "Returned. Thank you!");
    loadLoans();
  } catch (err) {
    showMessage(err.message, true);
  }
});

loadLoans();