import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Fix for __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const COMMENTS_FILE = path.join(__dirname, 'comments.json');

app.use(cors());
app.use(express.json());

// Helper to read comments
function readComments() {
    if (!fs.existsSync(COMMENTS_FILE)) {
        fs.writeFileSync(COMMENTS_FILE, '{}', 'utf8');
        return {};
    }
    const data = fs.readFileSync(COMMENTS_FILE, 'utf8');
    try {
        return JSON.parse(data);
    } catch (e) {
        return {};
    }
}

// Helper to write comments
function writeComments(data) {
    fs.writeFileSync(COMMENTS_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// GET comments for a pond
app.get('/api/comments/:pondId', (req, res) => {
    const { pondId } = req.params;
    const allComments = readComments();
    res.json(allComments[pondId] || []);
});

// POST a new comment
app.post('/api/comments/:pondId', (req, res) => {
    const { pondId } = req.params;
    const { name, text } = req.body;

    if (!name || !text) {
        return res.status(400).json({ error: 'Name and text required' });
    }

    const allComments = readComments();
    if (!allComments[pondId]) {
        allComments[pondId] = [];
    }

    const newComment = {
        id: Date.now().toString(),
        name,
        text,
        timestamp: new Date().toISOString()
    };

    allComments[pondId].push(newComment);
    writeComments(allComments);

    res.json(newComment);
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
