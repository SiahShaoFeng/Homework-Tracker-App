const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

// Sample data
let tasks = [
    { id: 1, title: "Read Chapter 5", subject: "History", dueDate: "2026-05-27", description: "Read chapters 5-7 and answer questions 1-10", completed: false },
    { id: 2, title: "Chapter 3 exercise", subject: "Mathematics", dueDate: "2026-06-03", description: "Complete all odd-numbered problems from Chapter 3", completed: false },
    { id: 3, title: "JavaScript Project", subject: "Programming", dueDate: "2026-05-30", description: "Build a todo app with Express and EJS", completed: true }
];
let nextId = 4;

// Sort function
function sortTasks(tasks, order) {
    return [...tasks].sort((a, b) => 
        order === 'asc' ? new Date(a.dueDate) - new Date(b.dueDate) : new Date(b.dueDate) - new Date(a.dueDate)
    );
}

// HOME PAGE - Shows all tasks
app.get('/', (req, res) => {
    const sort = req.query.sort || 'asc';
    res.render('index', { tasks: sortTasks(tasks, sort), sort, msg: req.query.msg });
});

// VIEW TASK DETAILS
app.get('/view/:id', (req, res) => {
    const taskId = parseInt(req.params.id);
    const task = tasks.find(t => t.id === taskId);
    
    if (!task) {
        return res.redirect('/?msg=Task not found!');
    }
    
    res.render('view', { task, sort: req.query.sort });
});

// ADD TASK - Show form
app.get('/add', (req, res) => {
    res.render('add', { error: null });
});

// ADD TASK - Save to database
app.post('/add', (req, res) => {
    const { title, subject, dueDate, description } = req.body;
    if (!title || !subject || !dueDate) {
        return res.render('add', { error: 'All fields are required!' });
    }
    tasks.push({ 
        id: nextId++, 
        title, 
        subject, 
        dueDate, 
        description: description || 'No description provided',
        completed: false 
    });
    res.redirect('/?msg=Task added successfully!');
});

// DELETE TASK
app.get('/delete/:id', (req, res) => {
    const id = parseInt(req.params.id);
    tasks = tasks.filter(t => t.id !== id);
    res.redirect('/?msg=Task deleted!');
});

// TOGGLE COMPLETE
app.get('/complete/:id', (req, res) => {
    const task = tasks.find(t => t.id == req.params.id);
    if (task) {
        task.completed = !task.completed;
    }
    res.redirect(`/?msg=${task.completed ? 'Task completed!' : 'Task marked incomplete'}&sort=${req.query.sort}`);
});

// EDIT TASK - Show form
app.get('/edit/:id', (req, res) => {
    const task = tasks.find(t => t.id == req.params.id);
    if (!task) {
        return res.redirect('/?msg=Task not found');
    }
    res.render('edit', { task, sort: req.query.sort });
});

// UPDATE TASK - Save changes
app.post('/update/:id', (req, res) => {
    const task = tasks.find(t => t.id == req.params.id);
    if (task) {
        task.title = req.body.title;
        task.subject = req.body.subject;
        task.dueDate = req.body.dueDate;
        task.description = req.body.description;
    }
    res.redirect(`/?msg=Task updated!&sort=${req.body.sort}`);
});

app.listen(PORT, () => {
    console.log(`✅ Server running at http://localhost:${PORT}`);
    console.log(`Available task IDs: ${tasks.map(t => t.id).join(', ')}`);
});