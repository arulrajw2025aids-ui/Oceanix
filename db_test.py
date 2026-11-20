import sqlite3
import os

db_path = os.path.join(r"c:\Users\arul8\OneDrive\Documents\Marine-Vessel-Management-System-main\backend", "oceanix.db")
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

try:
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    print(f"Tables: {cursor.fetchall()}")
except Exception as e:
    print(f"Error: {e}")
