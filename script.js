let currentFilename = "";
let chart = null;

function uploadImage() {
    const file = document.getElementById("imageInput").files[0];
    if (!file) {
        alert("Please select an image");
        return;
    }

    document.getElementById("loader").classList.remove("hidden");
    document.getElementById("loadingText").classList.remove("hidden");

    const formData = new FormData();
    formData.append("image", file);

    document.getElementById("preview").src = URL.createObjectURL(file);

    fetch("https://age-gender-backend-bp7m.onrender.com/predict", {
        method: "POST",
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById("loader").classList.add("hidden");
        document.getElementById("loadingText").classList.add("hidden");

        currentFilename = data.filename;
        document.getElementById("predGender").innerText = data.predicted_gender;
        document.getElementById("predAge").innerText = data.predicted_age;
        document.getElementById("ageResult").innerText = "";

        loadAccuracy();
    })
    .catch(() => {
        document.getElementById("loader").classList.add("hidden");
        document.getElementById("loadingText").classList.add("hidden");
        alert("Prediction failed");
    });
}


function submitActual() {
    const actualAge = parseInt(document.getElementById("actualAge").value);
    const actualGender = document.getElementById("actualGender").value;
    const predictedAge = parseInt(document.getElementById("predAge").innerText);

    if (!actualAge || !actualGender || !currentFilename) {
        alert("Please complete all fields");
        return;
    }

    const diff = Math.abs(predictedAge - actualAge);
    const resultText = document.getElementById("ageResult");

    if (diff <= 5) {
        resultText.innerText = "✅ Predicted age is CORRECT (within ±5 years)";
        resultText.style.color = "green";
    } else {
        resultText.innerText = "❌ Predicted age is INCORRECT (outside ±5 years)";
        resultText.style.color = "red";
    }

    fetch("https://age-gender-backend-bp7m.onrender.com/update_actual", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            filename: currentFilename,
            actual_age: actualAge,
            actual_gender: actualGender
        })
    })
    .then(res => res.json())
    .then(() => loadAccuracy());
}

function loadAccuracy() {
    fetch("https://age-gender-backend-bp7m.onrender.com/accuracy_data")
    .then(res => res.json())
    .then(data => {
        document.getElementById("totalSamples").innerText = data.total_samples;
        document.getElementById("genderAcc").innerText = data.gender_accuracy;
        document.getElementById("ageAcc").innerText = data.age_accuracy;
        drawChart(data.gender_accuracy, data.age_accuracy);
    });
}

function drawChart(genderAcc, ageAcc) {
    const ctx = document.getElementById("accuracyChart");

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: ["Accuracy"],
            datasets: [
                {
                    label: "Gender Accuracy",
                    data: [genderAcc],
                    backgroundColor: "#667eea"
                },
                {
                    label: "Age Accuracy (±5 years)",
                    data: [ageAcc],
                    backgroundColor: "#48bb78"
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: true
                }
            },
            scales: {
                y: {
                    min: 0,
                    max: 1,
                    title: {
                        display: true,
                        text: "Accuracy"
                    }
                }
            }
        }
    });
}

