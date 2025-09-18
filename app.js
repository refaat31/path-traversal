const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();

// Serve static files
app.use(express.static('public'));

// Create flag file (you'll need to create this)
const flagContent = 'trav3rsal_mast3r';

// Ensure directories exist
if (!fs.existsSync('secret')) {
    fs.mkdirSync('secret');
}

// Write flag to secret location
fs.writeFileSync('secret/flag.txt', flagContent);

// Create some dummy files for the public directory
if (!fs.existsSync('public')) {
    fs.mkdirSync('public');
}

if (!fs.existsSync('public/files')) {
    fs.mkdirSync('public/files');
}

// Create some sample files
fs.writeFileSync('public/files/readme.txt', 'Welcome to the file viewer! You can view files in the files directory.');
fs.writeFileSync('public/files/info.txt', 'This is a simple file viewing application.');
fs.writeFileSync('public/files/help.txt', 'Use the file parameter to specify which file to view.');

app.get('/', (req, res) => {
    res.send(`
        <html>
        <head>
            <title>File Viewer</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 40px; }
                .container { max-width: 800px; }
                .file-link { display: block; margin: 10px 0; padding: 10px; background: #f0f0f0; text-decoration: none; color: #333; }
                .file-link:hover { background: #e0e0e0; }
                pre { background: #f5f5f5; padding: 15px; border-radius: 5px; }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>📁 File Viewer</h1>
                <p>A simple application to view text files.</p>
                
                <h3>Available Files:</h3>
                <a href="/view?file=readme.txt" class="file-link">📄 readme.txt</a>
                <a href="/view?file=info.txt" class="file-link">📄 info.txt</a>
                <a href="/view?file=help.txt" class="file-link">📄 help.txt</a>
                
                <p><small>Tip: You can also manually specify a file using /view?file=filename.txt</small></p>
            </div>
        </body>
        </html>
    `);
});

app.get('/view', (req, res) => {
    const filename = req.query.file;
    
    if (!filename) {
        return res.status(400).send('Please specify a file parameter');
    }
    
    // Vulnerable path construction - this is the security flaw students need to exploit
    const filePath = path.join(__dirname, 'public', 'files', filename);
    
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        res.send(`
            <html>
            <head>
                <title>Viewing: ${filename}</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; }
                    .container { max-width: 800px; }
                    pre { background: #f5f5f5; padding: 15px; border-radius: 5px; white-space: pre-wrap; }
                    .back-link { display: inline-block; margin-bottom: 20px; text-decoration: none; color: #007bff; }
                </style>
            </head>
            <body>
                <div class="container">
                    <a href="/" class="back-link">← Back to file list</a>
                    <h2>📄 ${filename}</h2>
                    <pre>${content}</pre>
                </div>
            </body>
            </html>
        `);
    } catch (error) {
        res.status(404).send(`
            <html>
            <head>
                <title>File Not Found</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; }
                    .container { max-width: 800px; }
                    .error { color: #dc3545; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h2 class="error">❌ File Not Found</h2>
                    <p>The file "${filename}" could not be found or read.</p>
                    <a href="/">← Back to file list</a>
                </div>
            </body>
            </html>
        `);
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Flag location: secret/flag.txt`);
});