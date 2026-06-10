# 🏗️ AI-Based Building Planning and Design System Using Land Image Analysis

## 📖 Overview

AI-Based Building Planning and Design System is an intelligent construction planning platform that leverages Artificial Intelligence (AI), Computer Vision (CV), Deep Learning (DL), and Image Processing techniques to automate the process of land analysis and building design.

The system analyzes uploaded land images to classify soil types, estimate land area, determine construction feasibility, generate floor plans, create 3D building visualizations, provide interior design recommendations, and estimate construction costs. The goal is to reduce manual effort, improve planning accuracy, and provide a complete end-to-end smart construction planning solution.

---

## 🎯 Problem Statement

Traditional building planning relies heavily on manual surveys, expert consultation, soil testing, and multiple disconnected software tools. These methods are time-consuming, expensive, and prone to human error.

This project addresses these challenges by integrating land analysis, building planning, visualization, and cost estimation into a single AI-powered platform.

---

## 🎯 Objectives

### Primary Objective

Develop an AI-powered smart building planning and design system using land image analysis.

### Specific Objectives

* Analyze land images using Computer Vision.
* Automatically classify soil types.
* Estimate land area from uploaded images.
* Generate AI-based floor plans.
* Create interactive 3D building models.
* Provide intelligent interior design recommendations.
* Perform construction cost estimation.
* Improve planning efficiency and decision-making.

---

# 🚀 Key Features

## 🔐 User Authentication

* User Registration
* User Login
* JWT Authentication
* Secure Session Management

## 🌍 Land Image Analysis

* Land Detection
* Environmental Analysis
* Soil Classification
* Area Estimation

## 🌱 Soil Classification

Predicts soil type using image processing techniques.

### Supported Soil Types

* Black Soil
* Red Soil
* Sandy Soil
* Clay Soil

## 📏 Land Area Estimation

Calculates land dimensions using contour detection and image segmentation techniques.

## 🏢 Building Feasibility Analysis

Provides construction recommendations based on:

* Soil Type
* Land Suitability
* Environmental Conditions
* Construction Feasibility

## 🏠 AI Floor Plan Generation

Automatically generates:

* Room Layouts
* Space Optimization Plans
* Customized Building Designs

## 🌐 3D Building Visualization

Interactive building visualization using Three.js.

Features:

* Rotate
* Zoom
* Inspect Structure
* Real-Time Rendering

## 🎨 Interior Design Recommendation

Provides:

* Color Palette Suggestions
* Theme Recommendations
* Interior Styling Ideas
* Furniture Planning Guidance

## 💰 Construction Cost Estimation

Calculates:

* Construction Cost
* Material Cost
* EMI Analysis
* Budget Planning

---

# 🧠 Technologies Used

## Frontend

* React.js
* Vite
* HTML5
* CSS3
* JavaScript

## Backend

* FastAPI
* Python

## Database

* MySQL 8.0

## AI & Computer Vision

* OpenCV
* PyTorch
* NumPy

## Visualization

* Three.js

---

# 🏗️ System Architecture

```text
User
 │
 ▼
React Frontend
 │
 ▼
FastAPI Backend
 │
 ├── Authentication Module
 ├── Land Analysis Module
 ├── Soil Classification Module
 ├── Feasibility Analysis Module
 ├── Floor Plan Generator
 ├── Interior Design Module
 └── Cost Estimation Module
 │
 ▼
MySQL Database
```

---

# 📂 Project Structure

```text
AI-Building-Planner/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── routes/
│   │   └── ai_logic.py
│   ├── models/
│   ├── services/
│   └── utils/
│
├── uploads/
├── datasets/
├── static/
├── requirements.txt
└── README.md
```

---

# ⚙️ Core Algorithms

## 1. Soil Classification Algorithm

### Workflow

1. Read land image
2. Convert image to HSV color space
3. Extract Hue, Saturation, and Value
4. Compute average HSV values
5. Predict soil category

### Output

* Black Soil
* Red Soil
* Sandy Soil
* Clay Soil

---

## 2. Floor Plan Validation Algorithm

### Techniques Used

* Canny Edge Detection
* Hough Line Detection

### Purpose

Validate uploaded floor plan images and identify structural boundaries.

---

## 3. Land Area Estimation Algorithm

### Techniques Used

* Contour Detection
* Morphological Operations
* Image Segmentation

### Purpose

Estimate land dimensions and usable construction space.

---

## 4. Interior Recommendation Algorithm

### Techniques Used

* HSV Color Matching
* Color Similarity Analysis

### Purpose

Recommend suitable interior themes and color palettes.

---

# 🔄 Application Workflow

```text
User Login
      │
      ▼
Upload Land Image
      │
      ▼
Land Analysis
      │
      ▼
Soil Classification
      │
      ▼
Area Estimation
      │
      ▼
Feasibility Analysis
      │
      ▼
Floor Plan Generation
      │
      ▼
3D Building Visualization
      │
      ▼
Interior Design Suggestions
      │
      ▼
Cost Estimation
      │
      ▼
Final Report Generation
```

---

# 💻 Software Requirements

| Component            | Requirement        |
| -------------------- | ------------------ |
| Operating System     | Windows 10 / Linux |
| Programming Language | Python             |
| Frontend             | React.js           |
| Backend              | FastAPI            |
| Database             | MySQL 8.0          |
| AI Framework         | PyTorch            |
| Image Processing     | OpenCV             |
| Visualization        | Three.js           |

---

# 🖥️ Hardware Requirements

| Component | Minimum Requirement |
| --------- | ------------------- |
| Processor | Intel Core i5       |
| RAM       | 8 GB                |
| Storage   | 10 GB Free Space    |
| GPU       | Optional NVIDIA GPU |

---

# 🔧 Installation & Setup

## Clone Repository

```bash
git clone https://github.com/your-username/AI-Building-Planner.git
cd AI-Building-Planner
```

## Backend Setup

```bash
cd backend

python -m venv venv

# Windows
venv\Scripts\activate

# Linux
source venv/bin/activate

pip install -r requirements.txt

uvicorn main:app --reload
```

## Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

---

# 📊 Expected Outcomes

* Automated soil classification
* Accurate land area estimation
* AI-generated floor plans
* Interactive 3D building visualization
* Intelligent interior design suggestions
* Construction cost prediction
* Reduced manual effort
* Faster project planning
* Improved decision-making accuracy

---

# 🔮 Future Enhancements

* AR/VR Building Visualization
* Mobile Application Support
* Advanced Deep Learning Models
* Smart Material Recommendations
* Real-Time Collaboration
* Municipal Approval Integration
* Live Material Price Updates
* Cloud Deployment
* IoT-Based Construction Monitoring

---

# 👨‍💻 Team Members

* Ajai R
* Anand P
* Parasuraman G
* Sivaguru A

Department of Computer Science and Engineering

K.S.K College of Engineering and Technology

Thanjavur, Tamil Nadu, India

---

# 📜 License

This project is developed for academic, educational, and research purposes.

© 2026 AI-Based Building Planning and Design System Team. All Rights Reserved.
