require('dotenv').config();
const express = require('express');
const { sequelize, Track } = require('./database/setup');

const app = express();
app.use(express.json());

// GET all tracks
app.get('/api/tracks', async (req, res) => {
  try {
    const tracks = await Track.findAll();
    res.json(tracks);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET track by id
app.get('/api/tracks/:id', async (req, res) => {
  try {
    const track = await Track.findByPk(req.params.id);
    if (!track) return res.status(404).json({ error: 'Track not found' });
    res.json(track);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST create track
app.post('/api/tracks', async (req, res) => {
  try {
    const { songTitle, artistName, albumName, genre, duration, releaseYear } = req.body;
    if (!songTitle || !artistName || !albumName || !genre) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const newTrack = await Track.create({
      songTitle,
      artistName,
      albumName,
      genre,
      duration,
      releaseYear,
    });
    res.status(201).json(newTrack);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT update track
app.put('/api/tracks/:id', async (req, res) => {
  try {
    const [rowsUpdated] = await Track.update(req.body, {
      where: { trackId: req.params.id },
    });
    if (rowsUpdated === 0) {
      return res.status(404).json({ error: 'Track not found' });
    }
    const updatedTrack = await Track.findByPk(req.params.id);
    res.json(updatedTrack);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE track
app.delete('/api/tracks/:id', async (req, res) => {
  try {
    const rowsDeleted = await Track.destroy({
      where: { trackId: req.params.id },
    });
    if (rowsDeleted === 0) {
      return res.status(404).json({ error: 'Track not found' });
    }
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

const PORT = process.env.PORT || 3000;

sequelize.authenticate().then(() => {
  app.listen(PORT, () => console.log(`Server on ${PORT}`));
});
