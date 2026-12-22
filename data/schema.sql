-- Campora database schema (SQLite)
CREATE TABLE IF NOT EXISTS college_info(key TEXT PRIMARY KEY, value TEXT, verified TEXT);
CREATE TABLE IF NOT EXISTS departments(code TEXT PRIMARY KEY, name TEXT, hod TEXT, phone TEXT, email TEXT, intake TEXT, verified TEXT);
CREATE TABLE IF NOT EXISTS fees(id INTEGER PRIMARY KEY AUTOINCREMENT, course TEXT, year TEXT, tuition INTEGER, other_fees INTEGER, quota TEXT, note TEXT, verified TEXT);
CREATE TABLE IF NOT EXISTS hostel_rooms(id INTEGER PRIMARY KEY AUTOINCREMENT, block TEXT, room_type TEXT, sharing INTEGER, ac TEXT, fee_per_year INTEGER, mess_fee_per_year INTEGER, seats_available TEXT, verified TEXT);
CREATE TABLE IF NOT EXISTS mess_menu(day TEXT PRIMARY KEY, breakfast TEXT, lunch TEXT, snacks TEXT, dinner TEXT, verified TEXT);
CREATE TABLE IF NOT EXISTS bus_routes(route_no TEXT PRIMARY KEY, start TEXT, main_stops TEXT, arrival_at_college TEXT, departure TEXT, fee_per_year TEXT, verified TEXT);
CREATE TABLE IF NOT EXISTS contacts(id INTEGER PRIMARY KEY AUTOINCREMENT, office TEXT, person TEXT, phone TEXT, email TEXT, location TEXT, timings TEXT, verified TEXT);
CREATE TABLE IF NOT EXISTS syllabus(id INTEGER PRIMARY KEY AUTOINCREMENT, department TEXT, regulation TEXT, semester TEXT, course_code TEXT, course_name TEXT, credits TEXT, note TEXT, verified TEXT);
CREATE TABLE IF NOT EXISTS announcements(id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, body TEXT, posted_by TEXT, date TEXT, verified TEXT);
CREATE TABLE IF NOT EXISTS facilities(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, icon TEXT, description TEXT, verified TEXT);
CREATE TABLE IF NOT EXISTS quick_questions(id INTEGER PRIMARY KEY AUTOINCREMENT, label TEXT, question TEXT, verified TEXT);
CREATE TABLE IF NOT EXISTS faqs(id INTEGER PRIMARY KEY AUTOINCREMENT, category TEXT, question TEXT, keywords TEXT, answer TEXT, verified TEXT, updated_by INTEGER, updated_at TEXT DEFAULT CURRENT_TIMESTAMP);
-- Runtime tables (filled while the site is used)
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, email TEXT UNIQUE, password_hash TEXT, role TEXT CHECK(role IN('student','staff','admin')), roll_no TEXT, department TEXT, year TEXT, phone TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS login_logs(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, action TEXT CHECK(action IN('login','logout')), ip TEXT, time TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS tickets(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, question TEXT, category TEXT, status TEXT DEFAULT 'open', reply TEXT, answered_by INTEGER, created_at TEXT DEFAULT CURRENT_TIMESTAMP, answered_at TEXT);
CREATE TABLE IF NOT EXISTS chat_logs(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, question TEXT, matched_faq_id INTEGER, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
