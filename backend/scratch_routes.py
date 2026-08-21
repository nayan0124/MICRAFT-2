import os
os.environ['DATABASE_URL'] = 'sqlite:///./micraft_leads.db'
os.environ['SECRET_KEY'] = 'test-secret'

from app.main import app

print("=== REGISTERED ROUTES ===")
for r in app.routes:
    methods = getattr(r, 'methods', None)
    path = getattr(r, 'path', None)
    endpoint = getattr(r, 'endpoint', None)
    endpoint_name = endpoint.__name__ if endpoint else 'None'
    if methods and 'POST' in methods:
        print(f"POST {path} -> {endpoint_name}")
    elif methods and 'GET' in methods and ('export' in path or 'leads' in path):
        print(f"GET  {path} -> {endpoint_name}")
