
from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import joblib
import os
import math

# ==========================================
# 1. CREATE FLASK APPLICATION
# ==========================================

app = Flask(__name__)
CORS(app)

# ==========================================
# 2. LOAD TRAINED MACHINE LEARNING MODEL
# ==========================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_PATH = os.path.join(
    BASE_DIR,
    "diabetes_model.joblib"
)

try:
    model = joblib.load(MODEL_PATH)
    print("Diabetes prediction model loaded successfully!")

except Exception as error:
    raise RuntimeError(
        f"Could not load the trained model: {error}"
    )


# ==========================================
# 3. DEFINE REQUIRED FEATURES
# ==========================================

FEATURES = [
    "Age",
    "Sex",
    "BMI",
    "Fasting_Glucose_mg_dL",
    "HbA1c_Percent",
    "Systolic_BP_mmHg",
    "Diastolic_BP_mmHg",
    "Physical_Activity",
    "Family_History",
    "Smoking_Status"
]


# ==========================================
# 4. DEFINE VALIDATION RULES
# ==========================================

NUMERIC_RANGES = {
    "Age": (1, 100),
    "BMI": (10, 60),
    "Fasting_Glucose_mg_dL": (50, 300),
    "HbA1c_Percent": (3, 15),
    "Systolic_BP_mmHg": (70, 220),
    "Diastolic_BP_mmHg": (40, 140)
}

ALLOWED_VALUES = {
    "Sex": ["Female", "Male"],
    "Physical_Activity": ["Low", "Moderate", "High"],
    "Family_History": ["Yes", "No"],
    "Smoking_Status": ["Never", "Former", "Current"]
}


# ==========================================
# 5. TEST BACKEND CONNECTION
# ==========================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "status": "success",
        "message": "Diabetes Prediction API is running!"
    }), 200


# ==========================================
# 6. VALIDATE PATIENT INFORMATION
# ==========================================

def validate_input(data):

    # Check for missing information
    missing_fields = [
        feature for feature in FEATURES
        if feature not in data
    ]

    if missing_fields:
        return None, {
            "error": "Some required information is missing.",
            "missing_fields": missing_fields
        }

    cleaned_data = {}

    # Validate numerical measurements
    for feature, limits in NUMERIC_RANGES.items():

        try:
            value = float(data[feature])

        except (ValueError, TypeError):
            return None, {
                "error": f"{feature} must be a valid number."
            }

        minimum, maximum = limits

        if not math.isfinite(value):
            return None, {
                "error": f"{feature} must be a finite number."
            }

        if not minimum <= value <= maximum:
            return None, {
                "error": (
                    f"{feature} must be between "
                    f"{minimum} and {maximum}."
                )
            }

        cleaned_data[feature] = value

    # Validate categorical measurements
    for feature, allowed_options in ALLOWED_VALUES.items():

        value = data[feature]

        if not isinstance(value, str) or value not in allowed_options:
            return None, {
                "error": f"Invalid selection for {feature}.",
                "allowed_values": allowed_options
            }

        cleaned_data[feature] = value

    return cleaned_data, None


# ==========================================
# 7. MAKE DIABETES PREDICTION
# ==========================================

@app.route("/predict", methods=["POST"])
def predict():

    try:

        # Check that the request contains valid JSON
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({
                "error": "Request body must contain valid JSON."
            }), 400

        # Validate patient information
        cleaned_data, validation_error = validate_input(data)

        if validation_error:
            return jsonify(validation_error), 400

        # Prepare information for the trained model
        input_data = pd.DataFrame(
            [cleaned_data],
            columns=FEATURES
        )

        # Generate prediction
        prediction = model.predict(input_data)[0]

        # Calculate model-estimated probability for Yes
        diabetes_probability = None

        if hasattr(model, "predict_proba"):

            probabilities = model.predict_proba(input_data)[0]
            classes = list(model.classes_)

            positive_index = next(
                (
                    index for index, label in enumerate(classes)
                    if str(label).strip().lower() in ("yes", "1", "true")
                ),
                None
            )

            if positive_index is not None:
                diabetes_probability = round(
                    float(probabilities[positive_index]) * 100,
                    1
                )

        # Return prediction to JavaScript
        return jsonify({
            "status": "success",
            "prediction": str(prediction),
            "probability": diabetes_probability,
            "message": "Prediction completed successfully."
        }), 200

    except Exception:
        app.logger.exception("Prediction processing failed.")

        return jsonify({
            "status": "error",
            "error": "An unexpected server error occurred."
        }), 500


# ==========================================
# 8. START FLASK SERVER
# ==========================================

if __name__ == "__main__":

    print("Starting Diabetes Prediction API...")

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
