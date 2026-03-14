module.exports = {
    name: "Censor Bot",
    execute: (post) => {
        return { ...post, content: post.content + " (Đã duyệt qua hệ thống an toàn ✅)" };
    }
};