import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [
        laravel({
            // এখানে App.jsx সেট করা আছে
            input: ['resources/css/app.css', 'resources/js/App.jsx'], 
            refresh: true,
        }),
        react(),
    ],
    server: {
        // IPv6 সমস্যার জন্য এটি যোগ করা যেতে পারে
        host: '127.0.0.1', 
        port: 5173,
    },
});
