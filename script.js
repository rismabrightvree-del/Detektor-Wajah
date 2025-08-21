const inputGambar = document.getElementById('input-gambar');
const gambarPreview = document.getElementById('gambar-preview');
const canvasOverlay = document.getElementById('canvas-overlay');
const status = document.getElementById('status');
const ctx = canvasOverlay.getContext('2d');

async function jalankan() {
    status.innerText = 'Memuat model AI...';
    // --- PERBAIKAN DI SINI ---
    // Menambahkan parameter maxFaces untuk menaikkan batas deteksi
    const model = await blazeface.load({ maxFaces: 10 }); // Menaikkan batas deteksi menjadi 10 wajah
    status.innerText = 'Model siap. Silakan unggah gambar.';

    inputGambar.addEventListener('change', async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            gambarPreview.src = e.target.result;
            gambarPreview.classList.remove('hidden');
            gambarPreview.onload = async () => {
                status.innerText = 'Mendeteksi wajah...';
                const predictions = await model.estimateFaces(gambarPreview, false);
                
                // Menurunkan ambang batas kepercayaan agar tidak terlalu ketat
                const confidenceThreshold = 0.75; // Hanya tampilkan wajah dengan keyakinan > 75%
                const highConfidencePredictions = predictions.filter(prediction => prediction.probability[0] > confidenceThreshold);

                gambarWajah(highConfidencePredictions);
                status.innerText = `Terdeteksi ${highConfidencePredictions.length} wajah.`;
            };
        };
        reader.readAsDataURL(file);
    });
}

function gambarWajah(predictions) {
    canvasOverlay.width = gambarPreview.clientWidth;
    canvasOverlay.height = gambarPreview.clientHeight;
    ctx.clearRect(0, 0, canvasOverlay.width, canvasOverlay.height);

    predictions.forEach(prediction => {
        const start = prediction.topLeft;
        const end = prediction.bottomRight;
        const size = [end[0] - start[0], end[1] - start[1]];

        ctx.strokeStyle = '#32EEDB';
        ctx.lineWidth = 3;
        ctx.strokeRect(start[0], start[1], size[0], size[1]);
    });
}

jalankan();
