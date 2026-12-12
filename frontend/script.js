
// ========================================
// 1. SLIDER VALUES AND FORMATTING
// ========================================

const sliders = [
    {
        input: "Age",
        output: "age-value",
        format: value => `${value} yrs`
    },
    {
        input: "BMI",
        output: "bmi-value",
        format: value => `${Number(value).toFixed(1)} kg/m²`
    },
    {
        input: "glucose",
        output: "glucose-value",
        format: value => `${value} mg/dL`
    },
    {
        input: "hba1c",
        output: "hba1c-value",
        format: value => `${Number(value).toFixed(1)}%`
    },
    {
        input: "systolic",
        output: "systolic-value",
        format: value => `${value} mmHg`
    },
    {
        input: "diastolic",
        output: "diastolic-value",
        format: value => `${value} mmHg`
    }
];

// Update slider values
sliders.forEach(function(slider) {

    const input = document.getElementById(slider.input);
    const output = document.getElementById(slider.output);

    function updateValue() {
        output.textContent = slider.format(input.value);
    }

    updateValue();

    input.addEventListener("input", updateValue);

});


// ========================================
// 2. SELECT FORM AND RESULT ELEMENTS
// ========================================

const form = document.getElementById("predictionForm");
const predictButton = document.getElementById("predictButton");

const riskValue = document.getElementById("risk-value");
const verdict = document.getElementById("verdict");
const riskMessage = document.getElementById("risk-message");
const errorMessage = document.getElementById("error");

const marker = document.getElementById("marker");

const probabilityChart = document.getElementById("probability-chart");
const yesPercent = document.getElementById("yes-percent");
const noPercent = document.getElementById("no-percent");

const yesBar = document.getElementById("yes-bar");
const noBar = document.getElementById("no-bar");
const patientSummary = document.getElementById("patient-summary");


// ========================================
// 3. SUBMIT PATIENT INFORMATION
// ========================================

form.addEventListener("submit", async function(event) {

    event.preventDefault();
    if (predictButton.disabled) {
    return;
}

    const sex = document.querySelector('input[name="Sex"]:checked');
    const activity = document.querySelector('input[name="Physical_Activity"]:checked');
    const familyHistory = document.querySelector('input[name="Family_History"]:checked');
    const smoking = document.querySelector('input[name="Smoking_Status"]:checked');

    if (!sex || !activity || !familyHistory || !smoking) {
        errorMessage.textContent = "Please complete all personal information fields.";
        errorMessage.hidden = false;
        return;
    }

    // Collect the 10 features
    const data = {
        Age: Number(document.getElementById("Age").value),
        Sex: sex.value,
        BMI: Number(document.getElementById("BMI").value),
        Fasting_Glucose_mg_dL: Number(document.getElementById("glucose").value),
        HbA1c_Percent: Number(document.getElementById("hba1c").value),
        Systolic_BP_mmHg: Number(document.getElementById("systolic").value),
        Diastolic_BP_mmHg: Number(document.getElementById("diastolic").value),
        Physical_Activity: activity.value,
        Family_History: familyHistory.value,
        Smoking_Status: smoking.value
    };

    predictButton.disabled = true;
    predictButton.textContent = "Processing...";

    errorMessage.hidden = true;

    try {

        // Send data to Flask
        const response = await fetch("https://diabetes-prediction-app-o4lh.onrender.com/predict", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Prediction failed.");
        }

        // Get the estimated probability
        const probability = Number(result.probability);

        if (!Number.isFinite(probability) || probability < 0 || probability > 100) {
            throw new Error("The backend returned an invalid probability.");
        }

        const noProbability = 100 - probability;

        // Display prediction
        riskValue.textContent = result.prediction;

        verdict.textContent =
            `Model-estimated probability of Yes: ${probability.toFixed(1)}%`;

        verdict.hidden = false;

        riskMessage.textContent =
            "This is a model estimate for educational purposes, not a medical diagnosis.";
        // Display the submitted patient information
        document.getElementById("summary-age").textContent =
             `${data.Age} yrs`;

        document.getElementById("summary-sex").textContent =
            data.Sex;

        document.getElementById("summary-bmi").textContent =
            `${data.BMI.toFixed(1)} kg/m²`;

        document.getElementById("summary-glucose").textContent =
            `${data.Fasting_Glucose_mg_dL} mg/dL`;

        document.getElementById("summary-hba1c").textContent =
            `${data.HbA1c_Percent.toFixed(1)}%`;

        document.getElementById("summary-systolic").textContent =
            `${data.Systolic_BP_mmHg} mmHg`;

        document.getElementById("summary-diastolic").textContent =
            `${data.Diastolic_BP_mmHg} mmHg`;

        document.getElementById("summary-activity").textContent =
             data.Physical_Activity;

        document.getElementById("summary-family").textContent =
             data.Family_History;

        document.getElementById("summary-smoking").textContent =
             data.Smoking_Status;

        patientSummary.hidden = false;

        // Move the prediction indicator
        marker.style.left = `${probability}%`;

        // Show the probability chart
        probabilityChart.hidden = false;

        yesPercent.textContent = `${probability.toFixed(1)}%`;
        noPercent.textContent = `${noProbability.toFixed(1)}%`;

        yesBar.style.width = `${probability}%`;
        noBar.style.width = `${noProbability}%`;
        } catch (error) {

    console.error("Prediction error:", error);

    if (error instanceof TypeError) {
        errorMessage.textContent =
            "Unable to connect to the prediction server. Please check that Flask is running.";
    } else {
        errorMessage.textContent =
            error.message || "Something went wrong. Please try again.";
    }

    errorMessage.hidden = false;

}

    finally {

        predictButton.disabled = false;
        predictButton.textContent = "Predict";

    }

});
// ========================================
// 4. RESET THE APPLICATION
// ========================================

const resetButton = document.getElementById("resetButton");

resetButton.addEventListener("click", function() {

    // Restore all form fields to their original values
    form.reset();

    // Update the displayed slider values
    sliders.forEach(function(slider) {

        const input = document.getElementById(slider.input);
        const output = document.getElementById(slider.output);

        output.textContent = slider.format(input.value);

    });

    // Clear the previous prediction
    riskValue.textContent = "--";

    verdict.textContent = "";
    verdict.hidden = true;

    riskMessage.textContent =
        "Enter patient information and select Predict.";

    // Clear errors
    errorMessage.textContent = "";
    errorMessage.hidden = true;

    // Reset the prediction indicator
    marker.style.left = "0%";

    // Hide and clear the probability chart
    probabilityChart.hidden = true;

    yesPercent.textContent = "0%";
    noPercent.textContent = "0%";

    yesBar.style.width = "0%";
    noBar.style.width = "0%";

    // Hide the previous patient summary
    patientSummary.hidden = true;

    // Restore the Predict button
    predictButton.disabled = false;
    predictButton.textContent = "Predict";

});
