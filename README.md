# Diabetes Prediction Web Application

## 1. Project Overview

The Diabetes Prediction Web Application is a machine learning-powered web application that estimates the likelihood of a patient being classified as diabetic based on selected health and lifestyle information.

The application uses a Logistic Regression model trained on a dataset containing 500 patient records.

It provides an interactive interface where users can enter patient information and receive a model prediction.

**Important:** This application is developed for educational and demonstration purposes only. It is not a clinically validated diagnostic tool and must not be used to make medical decisions.

## 2. Technologies Used

- **Python** – Machine learning and backend development.
- **Flask** – Backend API.
- **Scikit-learn** – Machine learning model and preprocessing.
- **Pandas** – Data handling.
- **Joblib** – Saving and loading the trained model.
- **HTML** – Web page structure.
- **CSS** – Styling and responsive design.
- **JavaScript** – Frontend interactions and API communication.

## 3. Machine Learning Model

The application uses a Logistic Regression classification model.

### Input Features

The model uses ten input features:

**Numerical features**
- Age
- BMI
- Fasting Glucose
- HbA1c
- Systolic Blood Pressure
- Diastolic Blood Pressure

**Categorical features**
- Sex
- Physical Activity
- Family History
- Smoking Status

The machine learning pipeline includes data preprocessing, numerical scaling, categorical encoding and classification.

## 4. Application Features

- Interactive patient information form.
- Health measurements using sliders.
- Machine learning-based predictions.
- Estimated probability for both prediction classes.
- Patient information summary.
- Responsive interface for desktop and mobile devices.
- Reset functionality.
- Backend input validation and error handling.

## 5. Project Structure

```text
diabetes-prediction-app/
│
├── backend/
│   ├── app.py
│   ├── diabetes_model.joblib
│   └── requirements.txt
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
└── README.md
```

## 6. Installation and Setup

### Requirements

- Python 3.9 or later.
- pip package manager.
- A modern web browser.

### Step 1: Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### Step 2: Navigate to the backend folder

```bash
cd diabetes-prediction-app/backend
```

### Step 3: Install dependencies

```bash
pip install -r requirements.txt
```

### Step 4: Start the Flask server

```bash
python app.py
```

The backend API runs locally at:

`http://127.0.0.1:5000`

### Step 5: Open the frontend

Open `frontend/index.html` in your browser, or use the VS Code Live Server extension.

Keep the Flask server running while using the application.

## 7. API Endpoint

**Endpoint:** `/predict`

**Method:** POST

The endpoint accepts patient information in JSON format and returns the model prediction and estimated probability.

## 8. Limitations

- The model was trained on a relatively small dataset of 500 records.
- Its performance has not been independently validated on a large external dataset.
- Model probabilities are not clinically validated risk estimates.
- Predictions should not replace professional medical assessment.

## 9. Future Improvements

- Evaluate the model using larger and more representative datasets.
- Perform external validation.
- Improve model performance and calibration.
- Add secure user authentication where appropriate.
- Deploy the application to a production hosting platform.

## 10. Author

**Humu-Salmah Alhassan**

GitHub: https://github.com/humusalmahalhassan

Developed as a machine learning and web application project.