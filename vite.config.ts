import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' + HashRouter => chạy đúng ở bất kỳ tên repo nào trên GitHub Pages
export default defineConfig({ plugins: [react()], base: './' });
