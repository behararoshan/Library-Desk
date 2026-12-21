def test_list_books_is_public(client, book):
    res = client.get("/books")
    assert res.status_code == 200
    assert res.json()[0]["title"] == "Clean Code"

def test_search_by_title(client, book):
    assert len(client.get("/books", params={"q": "clean"}).json()) == 1
    assert client.get("/books", params={"q": "python"}).json() == []

def test_member_cannot_create_book(client, member_headers):
    body = {"title": "Deep Work", "author": "Cal Newport", "isbn": "9781455586691", "copies_total": 1}
    assert client.post("/books", json=body, headers=member_headers).status_code == 403

def test_create_book_needs_login(client):
    body = {"title": "Deep Work", "author": "Cal Newport", "isbn": "9781455586691", "copies_total": 1}
    assert client.post("/books", json=body).status_code == 401

def test_librarian_creates_and_duplicate_isbn_is_409(client, librarian_headers):
    body = {"title": "Deep Work", "author": "Cal Newport", "isbn": "9781455586691", "copies_total": 1}
    first = client.post("/books", json=body, headers=librarian_headers)
    assert first.status_code == 201
    assert first.json()["copies_available"] == 1
    assert client.post("/books", json=body, headers=librarian_headers).status_code == 409

def test_patch_changes_only_sent_fields(client, librarian_headers, book):
    res = client.patch(f"/books/{book.id}", json={"title": "Clean Code 2"}, headers=librarian_headers)
    assert res.json()["title"] == "Clean Code 2"
    assert res.json()["author"] == "Robert C. Martin"
    
def test_missing_book_is_404(client):
    assert client.get("/books/999").status_code == 404