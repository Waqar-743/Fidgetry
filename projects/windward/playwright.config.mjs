export default {
  testDir: 'tests',
  use: { baseURL: 'http://127.0.0.1:4312/' },
  webServer: {
    command: 'npx vite preview --host 127.0.0.1 --port 4312 --strictPort',
    port: 4312,
  },
}
