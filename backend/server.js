const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect('mongodb://localhost:27017/tododb')
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.log(err));

const todoSchema = new mongoose.Schema({
    title: {
        required: true,
        type: String
    },
    description: String,
    isCompleted: {
        type: Boolean,
        default: false
    }
});

const Todo = mongoose.model('Todo', todoSchema);

app.post('/todos', async (req, res) => {
    const { title, description } = req.body;

    try {
        const newTodo = new Todo({ 
            title, 
            description,
            isCompleted: false 
        });
        
        await newTodo.save();
        res.status(201).json(newTodo);

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

app.get('/todos', async (req, res) => {
    try {
        const items = await Todo.find(); 
        res.json(items);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

app.put('/todos/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const { title, description, isCompleted } = req.body;
        
        const updatedTodo = await Todo.findByIdAndUpdate(
            id,
            { title, description, isCompleted }, 
            { new: true } 
        )

        if (!updatedTodo) {
            return res.status(404).json({ message: 'Todo not found' });
        }
        res.json(updatedTodo);
        
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
})     

app.delete('/todos/:id', async (req, res) => {
    try {
        const id = req.params.id;

        await Todo.findByIdAndDelete(id);

        res.status(204).end();

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server Error" });
    }
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});