def test_signup_creates_member(client):
    res = client.post("/auth/signup", json={"name": "Anu", "email": "anu@gmail.com", "password": "password123"})
    assert res.status_code == 201
    body = res.json()
    assert body["role"] == "member"
    assert "password" not in body and "hashed_password" not in body

def test_signup_duplicate_email(client):
    data = {"name": "Anu", "email": "anu@gmail.com", "password": "password123"}
    client.post("/auth/signup", json=data)
    assert client.post("/auth/signup", json=data).status_code == 409

def test_signup_short_password_is_422(client):
    res = client.post("/auth/signup", json={"name": "Anu", "email": "anu@gmail.com", "password": "123"})
    assert res.status_code == 422

def test_login_and_me(client, member_headers):
    res = client.get("/auth/me", headers=member_headers)
    assert res.status_code == 200
    assert res.json()["email"] == "anu@gmail.com"

def test_wrong_password_is_401(client, db):
    from tests.conftest import make_user
    make_user(db, "kiran@gmail.com")
    res = client.post("/auth/login", data={"username": "kiran@gmail.com", "password": "wrong-pass"})
    assert res.status_code == 401
    
def test_me_without_token_is_401(client):
    assert client.get("/auth/me").status_code == 401
