const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// --- LAYER 4: DATABASE LAYER ---
const db = new sqlite3.Database(':memory:'); // Dùng database tạm thời trong RAM

db.serialize(() => {
    db.run("CREATE TABLE posts (id INTEGER PRIMARY KEY, title TEXT, content TEXT)");
    db.run("INSERT INTO posts (title, content) VALUES ('Chào mừng', 'Đây là bài viết đầu tiên từ Layered CMS')");
});

// --- LAYER 3: PERSISTENCE LAYER (Truy vấn dữ liệu) ---
const getPostsFromDB = (callback) => {
    db.all("SELECT * FROM posts", [], (err, rows) => callback(rows));
};

// --- LAYER 2: BUSINESS LOGIC LAYER (Xử lý nghiệp vụ) ---
app.get('/api/posts', (req, res) => {
    getPostsFromDB((data) => {
        // Có thể thêm logic kiểm tra quyền, định dạng dữ liệu ở đây
        res.json(data);
    });
});
// --- LAYER 2: BUSINESS LOGIC LAYER (Xử lý lưu bài viết) ---
app.post('/api/posts', (req, res) => {
    const { title, content } = req.body;

    // Kiểm tra nghiệp vụ đơn giản
    if (!title || !content) {
        return res.status(400).json({ error: "Tiêu đề và nội dung không được để trống!" });
    }

    // Chuyển xuống Tầng 3 để lưu
    const query = "INSERT INTO posts (title, content) VALUES (?, ?)";
    db.run(query, [title, content], function(err) {
        if (err) return res.status(500).send(err.message);
        res.json({ id: this.lastID, title, content });
    });
});

app.listen(5000, () => console.log('Backend chạy tại http://localhost:5000'));