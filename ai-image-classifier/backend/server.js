const path = require('path');
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const tf = require('@tensorflow/tfjs-node');
const mobilenet = require('@tensorflow-models/mobilenet');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let model;

async function loadModel() {
    model = await mobilenet.load({ version: 2, alpha: 1.0 });
    console.log('MobileNet model loaded');
}

async function classifyImage(buffer) {
    const imageTensor = tf.node.decodeImage(buffer, 3)
        .resizeBilinear([224, 224])
        .expandDims(0)
        .toFloat()
        .div(tf.scalar(255));

    const predictions = await model.classify(imageTensor);
    imageTensor.dispose();
    return predictions;
}

app.post('/api/predict', upload.single('image'), async(req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Image file is required.' });
        }

        if (!model) {
            return res.status(503).json({ error: 'Model is still loading. Try again in a moment.' });
        }

        const predictions = await classifyImage(req.file.buffer);
        const top = predictions.map((prediction) => ({
            className: prediction.className,
            probability: Number(prediction.probability.toFixed(4))
        }));

        return res.json({ predictions: top });
    } catch (error) {
        console.error('Prediction error:', error.message || error);
        return res.status(500).json({ error: 'Failed to classify image. Please try a different photo.' });
    }
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

loadModel().catch((error) => {
    console.error('Model loading failed:', error);
    process.exit(1);
});

app.listen(PORT, () => {
    console.log(`AI classifier backend running on http://localhost:${PORT}`);
});