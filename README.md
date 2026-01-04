# 🥭 Mango Yield Estimation, Ripeness & Health Assessment

This project is an **end-to-end deep learning system** for automated mango analysis using images. It estimates **mango yield**, classifies **ripeness**, and assesses **fruit health** through a **web-based interface**.

The system integrates **computer vision models** with a **Flask backend** and a **React frontend**, allowing users to upload images and receive predictions seamlessly.

---

## 🎯 Features
- 🌳 Mango detection and yield estimation  
- 🍊 Ripeness classification  
- 🩺 Health assessment  
- 🌐 Interactive React-based web interface  
- ⚡ Flask-powered backend API  

---

## 🧠 Tech Stack
- **Frontend:** React.js  
- **Backend:** Flask (Python)  
- **Deep Learning Models:** Faster R-CNN, YOLOv8, Swin Transformer, ConvNeXt  
- **Version Control:** Git + Git LFS  

---

## 📦 Important Note

This repository contains **large trained model weights**, which are managed using **Git LFS**.

⚠️ **Git LFS must be installed before cloning**, otherwise model files will not download correctly.

---

## 🛠️ Step-by-Step Setup (After Cloning)

### 1️⃣ Install Git LFS (One-Time Setup)

If Git LFS is not installed:

**Windows**
- Download and install: https://git-lfs.github.com/

Verify installation:
```bash
git lfs version
```

Initialize Git LFS:
```bash
git lfs install
```

---

### 2️⃣ Clone the Repository

```bash
git clone <repository-url>
cd <repository-folder>
```

Model weights will be downloaded automatically via Git LFS.

---

## 🔧 Backend Setup (Python)

### 📍 Prerequisites
- **Python 3.10 or 3.11** (recommended)
- `pip`

---

### 3️⃣ Create and Activate Virtual Environment

From the **project root**:

```bash
python -m venv mango
```

Activate the environment:

**Windows**
```bash
mango\Scripts\activate
```

**Linux / macOS**
```bash
source mango/bin/activate
```

Verify Python version:
```bash
python --version
```

---

### 4️⃣ Install Backend Dependencies

```bash
cd backend
pip install -r requirements.txt
```

---

### 5️⃣ Run the Backend Server

```bash
python app.py
```

✅ Backend runs at:
```
http://localhost:5000
```

Keep this terminal running.

---

## 🎨 Frontend Setup (React)

Open a **new terminal** while backend is running.

---

### 6️⃣ Install Frontend Dependencies

```bash
cd frontend
npm install
```

---

### 7️⃣ Start the Frontend

```bash
npm start
```

✅ Frontend runs at:
```
http://localhost:3000
```

---

## 🚀 Running the Project

1. Backend running on **port 5000**  
2. Frontend running on **port 3000**  
3. Open browser → `http://localhost:3000`  
4. Upload mango images  
5. View yield, ripeness, and health predictions  

---

## ❗ Common Issues & Fixes

### 🔹 Model files not found
Run:
```bash
git lfs pull
```

---

### 🔹 Python dependency issues
- Ensure Python version is **3.10 or 3.11**
- Ensure virtual environment is activated

---

### 🔹 Frontend not connecting to backend
Confirm backend URL in frontend code is:
```js
http://localhost:5000
```

---

## 🤝 Contributing

1. Fork the repository  
2. Create a new branch  
   ```bash
   git checkout -b feature/my-feature
   ```
3. Commit changes  
   ```bash
   git commit -m "Add my feature"
   ```
4. Push branch  
   ```bash
   git push origin feature/my-feature
   ```
5. Open a Pull Request  

---

## 📜 License

This project is licensed under the **MIT License**.  
See the `LICENSE` file for details.

---

## 💬 Support

If you face any issues or have questions, feel free to open an issue in the repository.

---

### 😊 Happy coding!
