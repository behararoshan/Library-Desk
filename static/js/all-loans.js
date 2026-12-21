const currentUser = getUser();
const content = document.getElementById("librarian-content");
const forbidden = document.getElementById("forbidden-panel");

if (!getToken() || !currentUser) {
  location.href = "/login.html";
} else if (currentUser.role !== "librarian") {
  forbidden.hidden = false;
  showMessage("Librarians only", true);
} else {
  content.hidden = false;

  const PAGE_SIZE = 20;
  let skip = 0;

  const rows = document.getElementById("all-loan-rows");
  const stats = document.getElementById("loan-stats");
  const overdueBox = document.getElementById("overdue-only");
  const prevBtn = document.getElementById("prev-page");
  const nextBtn = document.getElementById("next-page");
  const pageInfo = document.getElementById("page-info");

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
      <td>#${l.id}</td>
      <td>User #${l.user_id}</td>
      <td>
        <strong>${esc(l.book.title)}</strong>
        <div class="muted small-text">${esc(l.book.author)} · ISBN ${esc(l.book.isbn)}</div>
      </td>
      <td>${l.borrowed_on}</td>
      <td>${l.due_on}</td>
      <td class="${overdue ? "late" : ""}">${status}${fine}</td>
      <td>${l.returned_on ? "" : `<button class="small" data-return-id="${l.id}">Mark returned</button>`}</td>
    </tr>`;
  }

  function renderStats(loans, today) {
    const active = loans.filter((l) => !l.returned_on).length;
    const overdue = loans.filter((l) => !l.returned_on && l.due_on < today).length;
    const returned = loans.filter((l) => l.returned_on).length;
    stats.innerHTML = `
      <span class="stat"><strong>${loans.length}</strong>shown</span>
      <span class="stat"><strong>${active}</strong>active</span>
      <span class="stat"><strong>${overdue}</strong>overdue</span>
      <span class="stat"><strong>${returned}</strong>returned</span>
    `;
  }

  async function loadAllLoans() {
    const params = new URLSearchParams({
      overdue: overdueBox.checked ? "true" : "false",
      skip: String(skip),
      limit: String(PAGE_SIZE),
    });
    try {
      const loans = await api("/loans?" + params);
      const today = todayIso();
      renderStats(loans, today);
      rows.innerHTML =
        loans.map((l) => loanRow(l, today)).join("") ||
        `<tr><td colspan="7" class="empty">${overdueBox.checked ? "No overdue loans." : "No loans yet."}</td></tr>`;

      const page = Math.floor(skip / PAGE_SIZE) + 1;
      pageInfo.textContent = `Page ${page}`;
      prevBtn.disabled = skip === 0;
      nextBtn.disabled = loans.length < PAGE_SIZE;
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
      showMessage(
        loan.fine
          ? `Loan #${loan.id} marked returned. Fine to collect: ₹${loan.fine}`
          : `Loan #${loan.id} marked returned.`
      );
      loadAllLoans();
    } catch (err) {
      showMessage(err.message, true);
    }
  });

  overdueBox.addEventListener("change", () => {
    skip = 0;
    clearMessage();
    loadAllLoans();
  });

  document.getElementById("refresh-loans").addEventListener("click", () => {
    clearMessage();
    loadAllLoans();
  });

  prevBtn.addEventListener("click", () => {
    skip = Math.max(0, skip - PAGE_SIZE);
    loadAllLoans();
  });

  nextBtn.addEventListener("click", () => {
    skip += PAGE_SIZE;
    loadAllLoans();
  });

  loadAllLoans();
}