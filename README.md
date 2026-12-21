## Testing

This project uses pytest for automated API testing.

Run all tests:

    uv run pytest -v

Run authentication tests:

    uv run pytest tests/test_auth.py

Run tests with coverage:

    uv run pytest --cov=app --cov-report=term-missing