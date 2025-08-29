const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Database file (JSON)
const dbFile = path.join(__dirname, "db.json");

// Initialize db.json if not exists
if (!fs.existsSync(dbFile)) {
  fs.writeFileSync(dbFile, JSON.stringify({ students: [] }, null, 2));
}

// Helper function to read/write DB
const readDB = () => JSON.parse(fs.readFileSync(dbFile));
const writeDB = (data) => fs.writeFileSync(dbFile, JSON.stringify(data, null, 2));

// ---- ROUTES ----

// Student Registration
app.post("/register", (req, res) => {
  const { name, email, course } = req.body;
  let db = readDB();

  db.students.push({ id: Date.now(), name, email, course });
  writeDB(db);

  res.redirect("/register.html?success=true");
});

// Admin Login
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  // Hardcoded Admin Credentials
  if (username === "admin" && password === "admin123") {
    res.redirect("/admin.html");
  } else {
    res.send("<h3>Invalid Credentials. <a href='/'>Try Again</a></h3>");
  }
});

// Fetch Students (API for admin)
app.get("/students", (req, res) => {
  const db = readDB();
  res.json(db.students);
});

// Delete Student
app.delete("/students/:id", (req, res) => {
  const { id } = req.params;
  let db = readDB();

  db.students = db.students.filter((s) => s.id != id);
  writeDB(db);

  res.json({ message: "Student deleted successfully" });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
