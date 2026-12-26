require('dotenv').config();
const app = require('./app');
const store = require('./store');

const PORT = process.env.PORT || 4000;
store.connect()
  .then((backend) => {
    app.listen(PORT, () => console.log(`Carousel API on :${PORT} (store: ${backend})`));
  })
  .catch((err) => { console.error('Failed to connect store', err); process.exit(1); });
