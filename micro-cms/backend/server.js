const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// DB Layer mini (Lưu trong bộ nhớ)
let posts = [{ id: 1, title: "Bài viết mẫu", content: "Nội dung khởi tạo." }];

// --- MICROKERNEL LOGIC ---
let registry = [];

const loadPlugins = () => {
    const pluginPath = path.join(__dirname, 'plugins');
    const files = fs.readdirSync(pluginPath);
    registry = files.map(file => require(path.join(pluginPath, file)));
    console.log(`Đã nạp ${registry.length} plugins.`);
};

loadPlugins();

// API lấy bài viết - Chạy qua các Plugin trước khi gửi đi
app.get('/api/posts', (req, res) => {
    const processedPosts = posts.map(post => {
        let temp = { ...post };
        registry.forEach(plugin => {
            temp = plugin.execute(temp);
        });
        return temp;
    });
    res.json(processedPosts);
});

app.post('/api/posts', (req, res) => {
    const newPost = { id: Date.now(), ...req.body };
    posts.push(newPost);
    res.json(newPost);
});

app.listen(5000, () => console.log('Kernel đang chạy tại port 5000'));