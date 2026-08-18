import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // REPLACE 'QRwithSocialLinks' with your exact GitHub repo name if it's different
  base: '/QRwithSocialLinks/', 
})