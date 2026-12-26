import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        devComponents: resolve(__dirname, 'pages/dev-components.html'),
        login: resolve(__dirname, 'pages/login.html'),
        register: resolve(__dirname, 'pages/register.html'),
        forgotPassword: resolve(__dirname, 'pages/forgot-password.html'),
        resetPassword: resolve(__dirname, 'pages/reset-password.html'),
        dashboard: resolve(__dirname, 'pages/dashboard.html'),
        company: resolve(__dirname, 'pages/company.html'),
        customers: resolve(__dirname, 'pages/customers.html'),
        projects: resolve(__dirname, 'pages/projects.html'),
        quotations: resolve(__dirname, 'pages/quotations.html'),
        invoices: resolve(__dirname, 'pages/invoices.html'),
        expenses: resolve(__dirname, 'pages/expenses.html'),
        payments: resolve(__dirname, 'pages/payments.html'),
        reports: resolve(__dirname, 'pages/reports.html'),
        settings: resolve(__dirname, 'pages/settings.html'),
        teamAccess: resolve(__dirname, 'pages/team-access.html')
      }
    }
  }
});