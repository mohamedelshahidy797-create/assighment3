const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

const USERS_FILE = path.join(__dirname, "users.json");


function readUsers() {
  const data = fs.readFileSync(USERS_FILE, "utf-8");
  return JSON.parse(data || "[]");
}

function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

function getNextId(users) {
  if (users.length === 0) return 1;
  return Math.max(...users.map((u) => u.id)) + 1;
}

// Q1
app.post("/user", (req, res) => {
  const { name, age, email } = req.body;
  const users = readUsers();

  const emailExists = users.some((u) => u.email === email);
  if (emailExists) {
    return res.json({ message: "Email already exists." });
  }

  const newUser = {
    id: getNextId(users),
    name,
    age,
    email,
  };

  users.push(newUser);
  writeUsers(users);

  res.json({ message: "User added successfully." });
});
//_______________________________________________



// Q2
app.patch("/user/:id", (req, res) => {
  const id = Number(req.params.id);
  const users = readUsers();

  const userIndex = users.findIndex((u) => u.id === id);
  if (userIndex === -1) {
    return res.json({ message: "User ID not found." });
  }

  const { name, age, email } = req.body;
  if (name !== undefined) users[userIndex].name = name;
  if (age !== undefined) users[userIndex].age = age;
  if (email !== undefined) users[userIndex].email = email;

  writeUsers(users);

  if (age !== undefined && name === undefined && email === undefined) {
    return res.json({ message: "User age updated successfully." });
  }
  if (name !== undefined && age === undefined && email === undefined) {
    return res.json({ message: "User name updated successfully." });
  }
  if (email !== undefined && age === undefined && name === undefined) {
    return res.json({ message: "User email updated successfully." });
  }

  res.json({ message: "User updated successfully." });
});



// Q3
function deleteUserHandler(req, res) {
  const id = Number(req.params.id ?? req.body.id);
  const users = readUsers();

  const userIndex = users.findIndex((u) => u.id === id);
  if (userIndex === -1) {
    return res.json({ message: "User ID not found." });
  }

  users.splice(userIndex, 1);
  writeUsers(users);

  res.json({ message: "User deleted successfully." });
}

app.delete("/user/:id", deleteUserHandler);
app.delete("/user", deleteUserHandler);

// Q4
app.get("/user/getByName", (req, res) => {
  const { name } = req.query;
  const users = readUsers();

  const user = users.find((u) => u.name === name);
  if (!user) {
    return res.json({ message: "User name not found." });
  }

  res.json(user);
});
// Q5
app.get("/user", (req, res) => {
  const users = readUsers();
  res.json(users);
});



// Q6
app.get("/user/filter", (req, res) => {
  const minAge = Number(req.query.minAge);
  const users = readUsers();

  const filtered = users.filter((u) => u.age >= minAge);

  if (filtered.length === 0) {
    return res.json({ message: "no user found" });
  }

  res.json(filtered);
});



// Q7
app.get("/user/:id", (req, res) => {
  const id = Number(req.params.id);
  const users = readUsers();

  const user = users.find((u) => u.id === id);
  if (!user) {
    return res.json({ message: "User not found." });
  }

  res.json(user);
});




const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
