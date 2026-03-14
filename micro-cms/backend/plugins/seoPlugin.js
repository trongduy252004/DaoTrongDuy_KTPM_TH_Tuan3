module.exports = {
    name: "SEO Optimizer",
    execute: (post) => {
        return { ...post, title: `[SEO Ready] ${post.title}` };
    }
};