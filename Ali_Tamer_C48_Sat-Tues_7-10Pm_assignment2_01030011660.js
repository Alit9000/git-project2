// Part 1:

// 1)
// The Event Loop is a loop that keeps running and checks for tasks.
// It handles asynchronous operations like timers and callbacks, so
// Node.js can do many things at the same time without blocking.

// 2) 
// Libuv is a C library created by the Node.js team. It provides the
// Event Loop and handles low-level tasks like file operations,
// networking, and the thread pool.

// 3) 
// When an async operation starts (like reading a file), Node.js gives
// it to Libuv. Libuv runs the operation in the background and puts its
// callback in a queue. When the call stack is empty, the Event Loop
// takes the callback and runs it.

// 4) 
// Call Stack: the place where the functions currently being executed are kept.
// Event Queue: the place where callbacks that are waiting to run are kept.
// Event Loop: it checks the Call Stack, and if it is empty it moves a
// callback from the Event Queue to the Call Stack to be executed.

// 5) 
// The Thread Pool is a group of background threads (4 by default) that Libuv
// uses for heavy tasks like file I/O. We can change the size by setting the
// environment variable UV_THREADPOOL_SIZE, for example:
// UV_THREADPOOL_SIZE=8 node app.js

// 6) 
// Blocking (synchronous) code stops the Event Loop until it finishes.
// Non-blocking code uses callbacks, promises, or async/await so the Event
// Loop keeps running while the operation happens in the background.

// Part 2:

const express = require('express');
const fs = require('fs');

const app = express();

app.use(express.json());

function readUsers() {
  if (!fs.existsSync('users.json')) {
    return [];
  }
  const data = fs.readFileSync('users.json', 'utf8');
  return JSON.parse(data);
}


function writeUsers(users) {
  fs.writeFileSync('users.json', JSON.stringify(users, null, 2));
}

// Add User
app.post('/user', (req, res) => {
  const { name, email, age } = req.body;

  const users = readUsers();


  const emailExists = users.some((user) => user.email === email);
  if (emailExists) {
    return res.status(400).json({ message: 'Email already exists' });
  }


  let nextId = 1;
  for (const user of users) {
    if (user.id >= nextId) {
      nextId = user.id + 1;
    }
  }

  const newUser = { id: nextId, name, email, age };

  users.push(newUser);
  writeUsers(users);

  res.status(201).json(newUser);
});

//  Update User
app.patch('/user/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const { name, age, email } = req.body;

  const users = readUsers();

  const user = users.find((u) => u.id === userId);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }


  if (name !== undefined) {
    user.name = name;
  }
  if (age !== undefined) {
    user.age = age;
  }
  if (email !== undefined) {
    user.email = email;
  }

  writeUsers(users);

  res.json(user);
});

// Delete User
app.delete('/user/:id', (req, res) => {

  let userId = parseInt(req.params.id);
  if (!userId) {
    userId = parseInt(req.body.id);
  }

  const users = readUsers();

  const index = users.findIndex((u) => u.id === userId);


  if (index === -1) {
    return res.status(404).json({ message: 'User not found' });
  }

  users.splice(index, 1);
  writeUsers(users);

  res.json({ message: 'User deleted' });
});

//  Get User By Name
app.get('/user/getByName', (req, res) => {
  const name = req.query.name;

  const users = readUsers();


  const foundUsers = users.filter((u) => u.name === name);

  res.json(foundUsers);
});

//  Get All Users
app.get('/user', (req, res) => {
  const users = readUsers();
  res.json(users);
});

// Filter Users By Minimum Age
app.get('/user/filter', (req, res) => {
  const minAge = parseInt(req.query.minAge);

  const users = readUsers();


  const filteredUsers = users.filter((u) => u.age >= minAge);

  res.json(filteredUsers);
});

//  Get User By ID
app.get('/user/:id', (req, res) => {
  const userId = parseInt(req.params.id);

  const users = readUsers();

  const user = users.find((u) => u.id === userId);


  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json(user);
});

app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000');
});