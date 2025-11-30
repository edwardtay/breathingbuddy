const express = require('express');
const path = require('path');
const cors = require('cors');
const compression = require('compression');

const app = express();
const PORT = 3000;

// Enable CORS
app.use(cors());

// Enable gzip compression for faster loading
app.use(compression());

// Parse JSON bodies
app.use(express.json());

// Serve static files with caching headers for better performance
app.use(express.static(path.join(__dirname, '../frontend'), {
    maxAge: '1d',
    etag: true,
    lastModified: true,
    setHeaders: (res, filePath) => {
        // Cache CSS and JS files aggressively
        if (filePath.endsWith('.css') || filePath.endsWith('.js')) {
            res.setHeader('Cache-Control', 'public, max-age=86400');
        }
        // Cache fonts
        if (filePath.match(/\.(woff|woff2|ttf|eot)$/)) {
            res.setHeader('Cache-Control', 'public, max-age=604800');
        }
    }
}));

// API endpoint for breathing sessions (future expansion)
app.get('/api/techniques', (req, res) => {
    res.json({
        techniques: [
            { id: 'calm', name: '4-7-8 Calm', purpose: 'Reduce anxiety & sleep better' },
            { id: 'box', name: 'Box Breathing', purpose: 'Focus & mental clarity' },
            { id: 'energize', name: 'Energize', purpose: 'Boost energy & alertness' },
            { id: 'coherence', name: 'Heart Coherence', purpose: 'Balance & emotional stability' },
            { id: 'wim', name: 'Wim Hof', purpose: 'Strengthen immune system' },
            { id: 'triangle', name: 'Triangle', purpose: 'Quick stress relief' }
        ]
    });
});

// API endpoint to save session data
app.post('/api/sessions', (req, res) => {
    const { technique, duration, timestamp } = req.body;
    // In production, save to database
    res.json({ success: true, message: 'Session saved' });
});

// Catch-all route to serve index.html for SPA
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
    console.log(`🌬️  BreathProtocol running at http://localhost:${PORT}`);
    console.log(`✨  Optimized for smooth animations and performance`);
});
