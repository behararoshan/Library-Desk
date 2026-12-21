from datetime import date, timedelta
from app.models import Book, Loan
from app.services.loan_service import calculate_fine
from tests.conftest import login_headers, make_user

def test_borrow_reduces_copies(client, member_headers, book):
    res = client.post(f"/books/{book.id}/borrow", headers=member_headers)
    assert res.status_code == 201
    assert res.json()["due_on"] == str(date.today() + timedelta(days=14))
    assert client.get(f"/books/{book.id}").json()["copies_available"] == 1

def test_cannot_borrow_same_book_twice(client, member_headers, book):
    client.post(f"/books/{book.id}/borrow", headers=member_headers)
    assert client.post(f"/books/{book.id}/borrow", headers=member_headers).status_code == 409

def test_no_copies_left_is_409(client, db, member_headers, book):
    book.copies_available = 0
    db.commit()
    assert client.post(f"/books/{book.id}/borrow", headers=member_headers).status_code == 409
def test_borrow_limit_is_three(client, db, member_headers):
    for i in range(4):
        db.add(Book(title=f"Book {i}", author="A", isbn=f"978000000000{i}", copies_total=1, copies_available=1))
    db.commit()
    codes = [client.post(f"/books/{i}/borrow", headers=member_headers).status_code for i in (1, 2, 3, 4)]
    assert codes == [201, 201, 201, 400]

def test_return_on_time_has_no_fine(client, member_headers, book):
    loan_id = client.post(f"/books/{book.id}/borrow", headers=member_headers).json()["id"]
    res = client.post(f"/loans/{loan_id}/return", headers=member_headers)
    assert res.status_code == 200
    assert res.json()["fine"] == 0
    assert client.get(f"/books/{book.id}").json()["copies_available"] == 2

def test_late_return_fine(client, db, member_headers, book):
    loan_id = client.post(f"/books/{book.id}/borrow", headers=member_headers).json()["id"]
    loan = db.get(Loan, loan_id)
    loan.due_on = date.today() - timedelta(days=3) # pretend it is 3 days late
    db.commit()
    res = client.post(f"/loans/{loan_id}/return", headers=member_headers)
    assert res.json()["fine"] == 15 

def test_cannot_return_someone_elses_loan(client, db, member_headers, book):
    loan_id = client.post(f"/books/{book.id}/borrow", headers=member_headers).json()["id"]
    make_user(db, "ravi@gmail.com")
    other = login_headers(client, "ravi@gmail.com")
    assert client.post(f"/loans/{loan_id}/return", headers=other).status_code == 403

def test_all_loans_is_librarian_only(client, member_headers, librarian_headers):
    assert client.get("/loans", headers=member_headers).status_code == 403
    assert client.get("/loans", headers=librarian_headers).status_code == 200

def test_calculate_fine_unit():
    due = date(2026, 12, 15)
    assert calculate_fine(due, due) == 0
    assert calculate_fine(due, due - timedelta(days=2)) == 0
    assert calculate_fine(due, due + timedelta(days=4)) == 20

