"""Run against local Docker stack. Creates a disposable student account."""
import http.cookiejar
import json
import os
import secrets
import urllib.error
import urllib.parse
import urllib.request

BASE = os.environ.get("GURU_WEB_URL", "http://localhost:3000").rstrip("/")
jar = http.cookiejar.CookieJar()
browser = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))

def request(path, method="GET", body=None, headers=None, expected=200):
    req = urllib.request.Request(BASE + "/api/core/" + path, data=body, headers=headers or {}, method=method)
    try:
        with browser.open(req, timeout=20) as response:
            status, raw = response.status, response.read()
    except urllib.error.HTTPError as error:
        status, raw = error.code, error.read()
    assert status == expected, f"{method} {path}: expected {expected}, got {status}: {raw[:200]}"
    print(f"PASS {method} {path} -> {status}")
    return json.loads(raw) if raw else None

def write(path, payload=None, expected=200, method="POST", form=False):
    csrf = request("auth/csrf")
    headers = {csrf["headerName"]: csrf["token"]}
    body = None
    if payload is not None:
        if form:
            body = urllib.parse.urlencode(payload).encode()
            headers["Content-Type"] = "application/x-www-form-urlencoded"
        else:
            body = json.dumps(payload).encode()
            headers["Content-Type"] = "application/json"
    return request(path, method, body, headers, expected)

def main():
    email = f"smoke-{secrets.token_hex(5)}@example.test"
    password = secrets.token_urlsafe(24)
    account = {"email": email, "password": password, "displayName": "Smoke Student", "language": "HINGLISH"}
    request("me", expected=401)
    request("auth/register", "POST", json.dumps(account).encode(),
            {"Content-Type": "application/json"}, expected=403)
    write("auth/register", account, 201)
    write("auth/register", account, 409)
    write("auth/login", {"email": email, "password": "wrong-password"}, 401, form=True)
    write("auth/login", {"email": email, "password": password}, 204, form=True)
    profile = request("me")
    assert profile["email"] == email and profile["language"] == "HINGLISH" and "passwordHash" not in profile
    updated = write("me", {"displayName": "Smoke Updated", "language": "HINDI"}, 200, "PATCH")
    assert updated["language"] == "HINDI" and updated["displayName"] == "Smoke Updated"
    assert request("me")["language"] == "HINDI"
    write("auth/logout", expected=204)
    request("me", expected=401)
    print("Auth smoke test passed. Test account remains in the local database:", email)

if __name__ == "__main__":
    main()
