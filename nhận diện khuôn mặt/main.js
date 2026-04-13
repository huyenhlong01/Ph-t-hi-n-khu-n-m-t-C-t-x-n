const video = document.getElementById('video');
const faceCropCanvas = document.getElementById('face-crop-canvas');
const videoContainer = document.getElementById('video-container');

// 1. Hàm tải Model AI (Sử dụng try-catch để bắt lỗi nếu mất mạng)
async function loadModels() {
    // Sử dụng link chính thức ổn định
    const MODEL_URL = 'https://justadudewhohacks.github.io/face-api.js/models';
    
    console.log("Đang tải models...");
    try {
        // Tải model nhận diện khuôn mặt (loại nhanh TinyFace)
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
        console.log("Model đã tải thành công!");
        startVideo();
    } catch (error) {
        console.error("Lỗi không tải được Model: ", error);
        alert("Không thể tải Model AI. Hãy kiểm tra kết nối internet hoặc link MODEL_URL.");
    }
}

// 2. Hàm mở Camera
function startVideo() {
    navigator.mediaDevices.getUserMedia({ video: {} })
        .then(stream => {
            video.srcObject = stream;
        })
        .catch(err => {
            console.error("Lỗi truy cập Camera: ", err);
            alert("Trình duyệt bị chặn camera rồi bạn ơi!");
        });
}

// 3. Xử lý khi video bắt đầu chạy
video.addEventListener('play', () => {
    // Tạo một canvas overlay để vẽ khung xanh đè lên video
    const canvas = faceapi.createCanvasFromMedia(video);
    videoContainer.append(canvas);
    
    const displaySize = { width: video.width, height: video.height };
    faceapi.matchDimensions(canvas, displaySize);

    // Chạy vòng lặp nhận diện mỗi 100ms
    setInterval(async () => {
        // Nhận diện mặt
        const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions());
        
        // Điều chỉnh tọa độ nhận diện khớp với kích thước hiển thị của video
        const resizedDetections = faceapi.resizeResults(detections, displaySize);

        // Xóa khung vẽ cũ để vẽ khung mới không bị đè lên nhau
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Vẽ khung nhận diện màu xanh (Bounding Box)
        faceapi.draw.drawDetections(canvas, resizedDetections);

        // Nếu phát hiện ít nhất 1 khuôn mặt, thực hiện cắt mặt đầu tiên
        if (resizedDetections.length > 0) {
            const box = resizedDetections[0].box;
            drawCroppedFace(box);
        }
    }, 100);
});

// 4. Hàm cắt ảnh khuôn mặt sang canvas bên phải
function drawCroppedFace(box) {
    const ctx = faceCropCanvas.getContext('2d');
    
    // Đặt kích thước cố định cho ô chứa ảnh cắt
    const cropSize = 250;
    faceCropCanvas.width = cropSize;
    faceCropCanvas.height = cropSize;

    // Tiến hành cắt ảnh từ thẻ <video> dán vào <canvas>
    // Tham số: (nguồn, x_cắt, y_cắt, rộng_cắt, cao_cắt, x_đích, y_đích, rộng_đích, cao_đích)
    ctx.drawImage(
        video, 
        box.x, box.y, box.width, box.height, 
        0, 0, cropSize, cropSize
    );
}

// Gọi hàm bắt đầu
loadModels();