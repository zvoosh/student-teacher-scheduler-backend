const { v4: uuidv4 } = require("uuid");
const express = require("express");
const cors = require("cors");
const { db } = require("./firebase");
const app = express();
const PORT = 3005;

app.use(express.json());

const allowedOrigins = [
  "https://apointments.dusanprogram.eu",
  "http://localhost:5173",
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

app.options("/api/users", cors()); // Handle preflight

// Create a user
app.post("/api/users", async (req, res) => {
  req.body.uid = uuidv4();
  if (req.body.role !== "student") req.body.active = true;
  const {
    uid,
    role,
    fullname,
    username,
    password,
    age = null,
    education = null,
    active = false,
  } = req.body;

  try {
    await db
      .collection("users")
      .doc(uid)
      .set({ uid, role, fullname, username, password, age, education, active });
    res.status(201).json({ message: "User created" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// Create a teacher
app.post("/api/teachers", async (req, res) => {
  req.body.uid = uuidv4();
  const { uid, role, teacherRole, fullname, username, password } = req.body;
  try {
    await db
      .collection("users")
      .doc(uid)
      .set({ uid, role, teacherRole, fullname, username, password });
    res.status(201).json({ message: "User created" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Edit a Teacher
app.put("/api/teachers/:id", async (req, res) => {
  const { id } = req.params;
  const { teacherRole, fullname, username, password } = req.body;
  try {
    await db
      .collection("users")
      .doc(id)
      .update({ teacherRole, fullname, username, password });

    res.status(200).json({ message: "User updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Approve Student
app.put("/api/approve/student/:id", async (req, res) => {
  const { id } = req.params;
  req.body.active = true;
  const { active } = req.body;
  try {
    await db.collection("users").doc(id).update({ active });

    res.status(200).json({ message: "Student approved" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a Teacher
app.delete("/api/user/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.collection("users").doc(id).delete();
    res.status(200).json({ message: `user ${id} deleted.` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all users
app.get("/api/users", async (req, res) => {
  try {
    const table = await db.collection("users").get();
    const users = table.docs.map((doc) => doc.data());
    res.status(200).json({ message: "All good" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get teachers
app.get("/api/teacher", async (req, res) => {
  try {
    const table = await db.collection("users").get();
    const users = table.docs
      .map((doc) => doc.data())
      .filter((user) => user.role === "teacher");
    res.status(200).json({ message: "All good" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create an appointment
app.post("/api/teacher-appointments", async (req, res) => {
  req.body.id = uuidv4();
  req.body.approved = true;
  const {
    id,
    approved,
    studentId,
    email = null,
    studentFullname,
    teacherId,
    dateTime,
    message,
  } = req.body;
  try {
    await db
      .collection("appointments")
      .doc(id)
      .set({
        id,
        approved,
        studentId,
        studentFullname,
        email,
        teacherId,
        dateTime: new Date(dateTime),
        message,
      });
    res.status(201).json({ message: "Appointment created" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// Create an appointment
app.post("/api/student-appointments", async (req, res) => {
  req.body.id = uuidv4();
  req.body.approved = false;
  const {
    id,
    approved,
    studentId,
    email = null,
    studentFullname,
    teacherId,
    dateTime,
    message,
  } = req.body;
  try {
    await db
      .collection("appointments")
      .doc(id)
      .set({
        id,
        approved,
        studentId,
        studentFullname,
        email,
        teacherId,
        dateTime: new Date(dateTime),
        message,
      });
    res.status(201).json({ message: "Appointment created" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Approve Appointment
app.put("/api/approve/appointment/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.collection("appointments").doc(id).update({ approved: true });
    res.status(200).json({ message: "Appointment approved" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// Get all appointment
app.get("/api/appointments", async (req, res) => {
  try {
    const table = await db.collection("appointments").get();
    const users = table.docs.map((doc) => doc.data());
    res.status(200).json({ message: "All good" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete an appointment
app.delete("/api/appointments/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.collection("appointments").doc(id).delete();
    res.status(200).json({ message: `Appointment ${id} deleted.` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
