const imageInput = document.getElementById('image-input');
const predictButton = document.getElementById('predict-button');
const previewImage = document.getElementById('preview-image');
const previewPanel = document.getElementById('preview-panel');
const resultList = document.getElementById('result-list');
const statusMessage = document.getElementById('status-message');

let uploadedFile = null;

function setStatus(text, isError = false) {
    statusMessage.textContent = text;
    statusMessage.style.color = isError ? '#ff6b6b' : 'var(--muted)';
}

function updatePreview(file) {
    const reader = new FileReader();
    reader.onload = () => {
        previewImage.src = reader.result;
        previewImage.classList.remove('hidden');
        previewPanel.querySelector('.preview-empty').classList.add('hidden');
        previewImage.alt = file.name;
    };
    reader.readAsDataURL(file);
}

function clearPreview() {
    previewImage.src = '';
    previewImage.classList.add('hidden');
    previewPanel.querySelector('.preview-empty').classList.remove('hidden');
}

function renderPredictions(predictions) {
    resultList.innerHTML = predictions.map((item) => `
    <div class="prediction-item">
      <div>
        <strong>${item.className}</strong>
        <div class="prediction-confidence">Confidence: ${(item.probability * 100).toFixed(1)}%</div>
      </div>
      <span>${(item.probability * 100).toFixed(0)}%</span>
    </div>
  `).join('');
}

function renderLoading() {
    resultList.innerHTML = `
    <div class="loader">
      <span class="loader-dot"></span>
      <span class="loader-dot"></span>
      <span class="loader-dot"></span>
      Predicting object...
    </div>
  `;
}

function renderError(message) {
    resultList.innerHTML = `<div class="prediction-item" style="color:#ff6b6b;">${message}</div>`;
}

imageInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    resultList.innerHTML = '';

    if (!file) {
        uploadedFile = null;
        predictButton.disabled = true;
        clearPreview();
        setStatus('No image selected yet.');
        return;
    }

    if (!file.type.startsWith('image/')) {
        setStatus('Please upload a valid image file.', true);
        uploadedFile = null;
        predictButton.disabled = true;
        clearPreview();
        return;
    }

    uploadedFile = file;
    predictButton.disabled = false;
    setStatus('Ready to classify.');
    updatePreview(file);
});

predictButton.addEventListener('click', async() => {
    if (!uploadedFile) {
        setStatus('Please upload an image before classifying.', true);
        return;
    }

    setStatus('Running prediction...');
    renderLoading();
    predictButton.disabled = true;

    const formData = new FormData();
    formData.append('image', uploadedFile);

    try {
        const response = await fetch('/api/predict', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || 'Prediction failed.');
        }

        if (!data.predictions || !Array.isArray(data.predictions) || !data.predictions.length) {
            throw new Error('No predictions were returned.');
        }

        renderPredictions(data.predictions);
        setStatus('Prediction complete.');
    } catch (error) {
        console.error('Prediction error:', error);
        renderError(error.message || 'Unable to classify the image.');
        setStatus('Could not complete prediction.', true);
    } finally {
        predictButton.disabled = false;
    }
});