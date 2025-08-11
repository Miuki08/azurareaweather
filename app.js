const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(express.static('public'));
app.set('view engine', 'ejs');

const OPENWEATHER_API_KEY = process.env.API_KEY;

app.get('/', (req, res) => {
  res.render('index', { weather: null, error: null });
});

app.get('/weather', async (req, res) => {
  const city = req.query.city;
  if (!city) {
    return res.render('index', { weather: null, error: 'Silakan masukkan nama kota' });
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${OPENWEATHER_API_KEY}`;

  try {
    const response = await axios.get(url);
    
    // Validasi response
    if (response.data.cod !== 200) {
      throw new Error(response.data.message || 'Kota tidak ditemukan');
    }
    
    const weather = response.data;
    res.render('index', { weather, error: null });
  } catch (error) {
    let errorMessage = 'Terjadi kesalahan';
    
    if (error.response) {
      // Error dari API
      errorMessage = error.response.data.message || 'Kota tidak ditemukan';
    } else if (error.request) {
      // Tidak dapat terhubung ke API
      errorMessage = 'Tidak dapat terhubung ke server cuaca';
    }
    
    res.render('index', { weather: null, error: errorMessage });
  }
});

// Endpoint untuk geolocation
app.get('/weather/geo', async (req, res) => {
  const { lat, lon } = req.query;
  const url = `http://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${city}&aqi=no`;

  try {
    const response = await axios.get(url);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Gagal mendapatkan data cuaca' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});