require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const bodyParser = require('body-parser');

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.urlencoded({ extended: true })); // para receber form data
app.use('/public', express.static(`${process.cwd()}/public`));

// Memória para armazenar URLs (substituir por DB em produção)
let urlDatabase = [];
let idCounter = 1;

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

// 1️⃣ Criar URL curta
app.post('/api/shorturl', (req, res) => {
  const original_url = req.body.url;

  // Validação básica de URL
  if (!/^https?:\/\/.+/i.test(original_url)) {
    return res.json({ error: 'invalid url' });
  }

  // Se já existir, retorna o mesmo short_url
  const existing = urlDatabase.find(item => item.original_url === original_url);
  if (existing) return res.json(existing);

  // Cria novo registro
  const short_url = idCounter++;
  const entry = { original_url, short_url };
  urlDatabase.push(entry);

  res.json(entry);
});

// 2️⃣ Redirecionar baseado no short_url
app.get('/api/shorturl/:short_url', (req, res) => {
  const short_url = parseInt(req.params.short_url);
  const entry = urlDatabase.find(item => item.short_url === short_url);
  if (!entry) return res.json({ error: 'No short URL found for the given input' });

  res.redirect(entry.original_url);
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
