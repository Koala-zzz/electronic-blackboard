// 获取Canvas元素和上下文
const canvas = document.getElementById('blackboard');
const ctx = canvas.getContext('2d');

// 设置Canvas尺寸
function resizeCanvas() {
    const container = document.querySelector('.blackboard-container');
    const maxWidth = container.clientWidth - 60;
    const maxHeight = window.innerHeight - 300;
    
    canvas.width = Math.min(maxWidth, 1200);
    canvas.height = Math.min(maxHeight, 700);
    
    // 初始化黑板背景
    drawBlackboardBackground();
}

// 绘制黑板背景
function drawBlackboardBackground() {
    ctx.fillStyle = '#2d5016';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 添加纹理效果
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    for (let i = 0; i < data.length; i += 4) {
        // 添加轻微的随机噪声
        const noise = Math.random() * 10 - 5;
        data[i] = Math.max(0, Math.min(255, data[i] + noise));     // R
        data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise)); // G
        data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise)); // B
    }
    
    ctx.putImageData(imageData, 0, 0);
}

// 初始化
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// 绘图状态
let isDrawing = false;
let currentTool = 'pen';
let currentColor = '#ffffff';
let brushSize = 5;
let lastX = 0;
let lastY = 0;

// 工具按钮
const penBtn = document.getElementById('penBtn');
const eraserBtn = document.getElementById('eraserBtn');
const colorPicker = document.getElementById('colorPicker');
const brushSizeSlider = document.getElementById('brushSize');
const brushSizeValue = document.getElementById('brushSizeValue');
const clearBtn = document.getElementById('clearBtn');
const exportBtn = document.getElementById('exportBtn');
const colorPresets = document.querySelectorAll('.color-preset');

// 工具切换
penBtn.addEventListener('click', () => {
    currentTool = 'pen';
    penBtn.classList.add('active');
    eraserBtn.classList.remove('active');
    canvas.style.cursor = 'crosshair';
});

eraserBtn.addEventListener('click', () => {
    currentTool = 'eraser';
    eraserBtn.classList.add('active');
    penBtn.classList.remove('active');
    canvas.style.cursor = 'grab';
});

// 颜色选择
colorPicker.addEventListener('input', (e) => {
    currentColor = e.target.value;
});

colorPresets.forEach(preset => {
    preset.addEventListener('click', () => {
        currentColor = preset.dataset.color;
        colorPicker.value = currentColor;
    });
});

// 画笔大小
brushSizeSlider.addEventListener('input', (e) => {
    brushSize = parseInt(e.target.value);
    brushSizeValue.textContent = brushSize;
});

// 清空画布
clearBtn.addEventListener('click', () => {
    if (confirm('确定要清空黑板吗？')) {
        drawBlackboardBackground();
    }
});

// 导出图片
exportBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = `黑板画作_${new Date().getTime()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
});

// 获取鼠标/触摸位置
function getEventPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    if (e.touches) {
        return {
            x: (e.touches[0].clientX - rect.left) * scaleX,
            y: (e.touches[0].clientY - rect.top) * scaleY
        };
    }
    
    return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
    };
}

// 绘制函数
function draw(x, y) {
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    if (currentTool === 'pen') {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = currentColor;
    } else if (currentTool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
    }
    
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);
    ctx.stroke();
    
    lastX = x;
    lastY = y;
}

// 鼠标事件
canvas.addEventListener('mousedown', (e) => {
    isDrawing = true;
    const pos = getEventPos(e);
    lastX = pos.x;
    lastY = pos.y;
});

canvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;
    
    const pos = getEventPos(e);
    draw(pos.x, pos.y);
});

canvas.addEventListener('mouseup', () => {
    isDrawing = false;
});

canvas.addEventListener('mouseout', () => {
    isDrawing = false;
});

// 触摸事件（移动设备支持）
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    isDrawing = true;
    const pos = getEventPos(e);
    lastX = pos.x;
    lastY = pos.y;
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (!isDrawing) return;
    
    const pos = getEventPos(e);
    draw(pos.x, pos.y);
});

canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    isDrawing = false;
});

canvas.addEventListener('touchcancel', (e) => {
    e.preventDefault();
    isDrawing = false;
});

// 防止右键菜单
canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});
