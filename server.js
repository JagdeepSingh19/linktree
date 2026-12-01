// Local development server. On Vercel, api/index.js is used directly.
import 'dotenv/config';
import app from './api/index.js';

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Linktree API running on http://localhost:${PORT}`));
