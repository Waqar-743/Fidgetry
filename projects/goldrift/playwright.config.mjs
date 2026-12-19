export default {
  testDir: 'tests',
  use: { baseURL: 'http://127.0.0.1:4311/' },
  webServer: {
    command: 'npx vite preview --host 127.0.0.1 --port 4311 --strictPort',
    port: 4311,
  },
}
