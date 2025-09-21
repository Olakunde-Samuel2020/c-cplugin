const dobView = document.getElementById('dob-view');
const dobRange = document.getElementsByClassName('dob-range')[0];
const heightView = document.getElementById('H-view');
const heightRange = document.getElementsByClassName('H-range')[0];
const weightView = document.getElementById('W-view');
const weightRange = document.getElementsByClassName('W-range')[0];
const bfRange = document.getElementsByClassName('bf-range')[0];
const twRange = document.getElementsByClassName('tw-range')[0];
const bfValue = document.getElementById('bf-value');
const twValue = document.getElementById('tw-value');
const toggle = document.getElementsByClassName('toggle');
const toggleM = document.getElementsByClassName('toggle-m')[0];
const toggleTW = document.getElementsByClassName('toggle-tw')[0];
const bodyFatIcons = document.querySelectorAll('.body-fat-icon');
const activitySelect = document.getElementById('activity-select');

// Synchronize and update on input
[dobRange, dobView, heightRange, heightView, weightRange, weightView, bfRange, bfValue, twRange, twValue, activitySelect].forEach(input => {
    input.addEventListener('input', updateAll);
});

function updateInputSync() {
    dobView.value = dobRange.value;
    heightView.value = heightRange.value;
    weightView.value = weightRange.value;
    bfValue.value = Math.round(bfRange.value);
    twValue.value = Math.round(twRange.value);
    updateBodyFatIcons();
}

function updateBodyFatIcons(clickedGender) {
    const bfValueNum = parseFloat(bfRange.value);
    const minValue = parseFloat(bfRange.min);
    const maxValue = parseFloat(bfRange.max);

    // Select only the icons for the active gender
    const activeIcons = document.querySelectorAll(`.${clickedGender}-body .body-fat`);
    const iconCount = activeIcons.length;

    if (iconCount === 0) return;

    // Map slider value (min → max) to icon index (0 → iconCount-1)
    const ratio = (bfValueNum - minValue) / (maxValue - minValue);
    const activeIndex = Math.round(ratio * (iconCount - 1));

    // Update opacity: only one fully visible
    activeIcons.forEach((icon, index) => {
        icon.style.opacity = index === activeIndex ? '1' : '0.3';
    });
}





// Master auto-update function
function updateAll() {
    updateInputSync();
    calculateBMR();
    calculateBMI();
    calculateWHR();
    updateMacros();
}

// Calculate Basal Metabolism with BF adjustment
function calculateBMR() {
  const weight = parseFloat(weightView.value) || 0;
  const height = parseFloat(heightView.value) || 0;
  const dobYear = parseInt(dobView.value) || 0;
  const age = dobYear ? new Date().getFullYear() - dobYear : 0;
  const genderButtons = document.querySelectorAll('.gender-buttons a');
  const selectedGender = Array.from(genderButtons).find(btn => btn.classList.contains('active'))?.dataset.gender || 'female';
  const genderConstant = selectedGender === 'male' ? 5 : -161;
  const bfPct = parseFloat(bfValue.value) || 0;
  const bmrValueElement = document.querySelector('.bm-value p');
  const bmrConversionElement = document.querySelector('.bm-convertion p');

  if (weight > 0 && height > 0 && age > 0 && bmrValueElement && bmrConversionElement) {
    let bmr = 10 * weight + 6.25 * height - 5 * age + genderConstant;
    if (bfPct > 25) bmr *= 0.95; // Adjust for high BF
    bmrValueElement.textContent = bmr.toFixed(0);
    bmrConversionElement.textContent = (bmr * 4.184).toFixed(0);
  } else {
    bmrValueElement.textContent = 'N/A';
    bmrConversionElement.textContent = 'N/A';
  }
}

// Calculate BMI
function calculateBMI() {
    const weight = parseFloat(weightView.value) || 0;
    const height = parseFloat(heightView.value) || 0;
    const bmiValueElement = document.querySelector('.BMI-value');
    const resultWordElement = document.querySelector('.result-word');
    const indicators = document.querySelectorAll('.indicator');

    if (height > 0 && bmiValueElement && resultWordElement && indicators.length >= 6) {
        const bmi = weight / ((height / 100) ** 2);
        bmiValueElement.textContent = bmi.toFixed(2);

        const categories = [
            { range: [0, 18.5], color: 'red', label: 'Underweight' },
            { range: [18.5, 25], color: '#689f38', label: 'Normal weight' },
            { range: [25, 30], color: '#ffeb3b', label: 'Overweight' },
            { range: [30, 35], color: '#ffca28', label: '1st degree obesity' },
            { range: [35, 40], color: 'red', label: '2nd degree obesity' },
            { range: [40, Infinity], color: 'red', label: '3rd degree obesity' }
        ];

        let matchedCategory = categories[0];
        indicators.forEach((indicator, index) => {
            const category = categories[index];
            indicator.style.backgroundColor = (bmi >= category.range[0] && bmi < category.range[1]) ? category.color : '#ccc';
            if (bmi >= category.range[0] && bmi < category.range[1]) {
                matchedCategory = category;
            }
        });

        resultWordElement.textContent = matchedCategory.label;
    } else {
        bmiValueElement.textContent = 'N/A';
        resultWordElement.textContent = 'N/A';
        indicators.forEach(indicator => indicator.style.backgroundColor = '#ccc');
    }
}

// Calculate WHR
function calculateWHR() {
    const neckCirc = parseFloat(document.getElementById('NC-number')?.value) || 0;
    const waistCirc = parseFloat(document.getElementById('WC-number')?.value) || 0;
    const hipCirc = parseFloat(document.getElementById('HipC-number')?.value) || 0;
    const whrValueElement = document.querySelector('.whr-result .value');
    const whrDescriptionElement = document.querySelector('.whr-result p');
    const activeWhrImg = document.querySelector('.whr-figure .active .whr-img');

    if (waistCirc > 0 && hipCirc > 0 && whrValueElement && whrDescriptionElement) {
        const whr = waistCirc / hipCirc;
        whrValueElement.textContent = whr.toFixed(2);

        let bodyType = '';
        if (whr < 0.80) bodyType = 'Pear-shaped (lower body fat)';
        else if (whr >= 0.80 && whr < 0.85) bodyType = 'Hourglass (balanced)';
        else if (whr >= 0.85 && whr < 0.90) bodyType = 'Rectangle (average)';
        else bodyType = 'Apple-shaped (upper body fat)';

        whrDescriptionElement.textContent = bodyType;
    } else {
        whrValueElement.textContent = '?';
        whrDescriptionElement.textContent = 'First, fill in the circumference of the neck, waist and hips.';
    }
}

// Update macros, pie chart, and target description
let pieChart;
function updateMacros() {
    const bmr = parseFloat(document.querySelector('.bm-value p')?.textContent) || 1542;
    const activity = parseFloat(activitySelect.value) || 1.2;
    const bfPct = parseFloat(bfValue.value) || 0;
    const currentWeight = parseFloat(weightView.value) || 0;
    const targetWeight = parseFloat(twValue.value) || currentWeight;
    const weightDiff = targetWeight - currentWeight;

    // Determine goal based on target weight difference
    let goal = 'Stay fit';
    if (weightDiff < -5) goal = 'Lose weight'; // Significant loss
    else if (weightDiff > 5) goal = 'Gain muscles'; // Significant gain

    // Update button appearance
    const goalButtons = document.querySelectorAll('.goal-buttons a');
    goalButtons.forEach(btn => btn.classList.remove('active'));
    const activeBtn = Array.from(goalButtons).find(btn => btn.textContent === goal);
    if (activeBtn) activeBtn.classList.add('active');

    // Calculate total calories with BF and activity adjustment
    const totalCalories = (bmr * activity) * (1 - (bfPct / 100 * 0.1)); // BF adjustment
    const kjValue = (totalCalories * 4.184).toFixed(0);

    document.getElementById('kcal-value').textContent = totalCalories.toFixed(0);
    document.getElementById('kj-value').textContent = kjValue;

    // Macro ratios based on auto-detected goal
    const ratios = {
        'Lose weight': { proteins: 28, carbs: 43, fats: 29, fiber: 7 },
        'Gain muscles': { proteins: 25, carbs: 49, fats: 26, fiber: 7 },
        'Stay fit': { proteins: 25, carbs: 47, fats: 28, fiber: 7 }
    }[goal];

    // Calculate grams (adjusting for total 100% including fiber)
    const totalRatio = 100; // Total percentage
    const proteinG = ((totalCalories * ratios.proteins / totalRatio) / 4).toFixed(0); // 4 kcal/g
    const carbsG = ((totalCalories * ratios.carbs / totalRatio) / 4).toFixed(0); // 4 kcal/g
    const fatsG = ((totalCalories * ratios.fats / totalRatio) / 9).toFixed(0); // 9 kcal/g
    const fiberG = ((totalCalories * ratios.fiber / totalRatio) / 2).toFixed(0); // 2 kcal/g (approx)

    document.getElementById('proteins-g').textContent = `${proteinG} g`;
    document.getElementById('proteins-pct').textContent = `${ratios.proteins}%`;
    document.getElementById('carbs-g').textContent = `${carbsG} g`;
    document.getElementById('carbs-pct').textContent = `${ratios.carbs}%`;
    document.getElementById('fats-g').textContent = `${fatsG} g`;
    document.getElementById('fats-pct').textContent = `${ratios.fats}%`;
    document.getElementById('fiber-g').textContent = `${fiberG} g`;
    document.getElementById('fiber-pct').textContent = `${ratios.fiber}%`;

    updatePieChart(totalCalories, ratios);
    updateTargetDescription(goal, weightDiff);
}

// Update pie chart (include fiber as a slice for visual completeness)
function updatePieChart(calories, ratios) {
    const ctx = document.getElementById('pie-chart').getContext('2d');
    const data = [
        { label: 'Proteins', value: ratios.proteins, color: '#f44336' },
        { label: 'Carbohydrate', value: ratios.carbs, color: '#2196f3' },
        { label: 'Fats', value: ratios.fats, color: '#ffeb3b' },
        { label: 'Fiber', value: ratios.fiber, color: '#4caf50' }
    ];

    if (pieChart) pieChart.destroy();

    pieChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            datasets: [{
                data: [ratios.proteins, ratios.carbs, ratios.fats, ratios.fiber],
                backgroundColor: data.map(d => d.color),
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            cutout: '60%',
            plugins: { legend: { display: false } }
        }
    });
}

// Update target weight description
function updateTargetDescription(goal, weightDiff) {
    const descriptionElement = document.querySelector('.recommendation-section div:first-child');
    let description = '';

    if (weightDiff !== 0) {
        if (goal === 'Lose weight') {
            description = weightDiff < 0 ? `Lose ${Math.abs(weightDiff)}kg for a healthier BMI.` : 'Maintain current weight for steady progress.';
        } else if (goal === 'Gain muscles') {
            description = weightDiff > 0 ? `Gain ${weightDiff}kg to build muscle mass.` : 'Increase intake for muscle growth.';
        } else { // Stay fit
            description = Math.abs(weightDiff) < 5 ? 'Ideal target for fitness maintenance.' : `Adjust by ${Math.abs(weightDiff)}kg for balance.`;
        }
    } else {
        description = 'Enter target weight for personalized advice.';
    }

    descriptionElement.textContent = description;
}

// Toggle functions (unchanged)
toggleM.addEventListener('click', () => {
    const measurementsGrid = document.querySelector('.measurements-grid');
    const isActive = toggleM.classList.toggle('active');
    if (measurementsGrid) {
        measurementsGrid.style.display = isActive ? 'flex' : 'none';
    }
    toggleM.style.backgroundColor = isActive ? '#689f38' : '#ccc';
});

toggleTW.addEventListener('click', () => {
    const twCtrl = document.querySelector('.tw-ctrl');
    const twInput = twCtrl.querySelector('input');
    const twRangeInput = twCtrl.nextElementSibling.querySelector('.tw-range');
    const isActive = toggleTW.classList.toggle('active');
    twInput.style.display = isActive ? 'inline-block' : 'none';
    twRangeInput.style.display = isActive ? 'block' : 'none';
    toggleTW.style.backgroundColor = isActive ? '#689f38' : '#ccc';
});
// Initial call
updateAll();
// Standalone print function
function printResults() {
    const bmrKcal = document.querySelector('.bm-value p').textContent;
    const bmrKj = document.querySelector('.bm-convertion p').textContent;
    const bmiValue = document.querySelector('.BMI-value').textContent;
    const bmiCategory = document.querySelector('.result-word').textContent;
    const whrValue = document.querySelector('.whr-result .value').textContent;
    const whrType = document.querySelector('.whr-result p').textContent;
    const goal = document.querySelector('.goal-buttons .active')?.textContent || 'N/A';
    const kcal = document.getElementById('kcal-value').textContent;
    const kj = document.getElementById('kj-value').textContent;
    const proteinsG = document.getElementById('proteins-g').textContent;
    const proteinsPct = document.getElementById('proteins-pct').textContent;
    const carbsG = document.getElementById('carbs-g').textContent;
    const carbsPct = document.getElementById('carbs-pct').textContent;
    const fatsG = document.getElementById('fats-g').textContent;
    const fatsPct = document.getElementById('fats-pct').textContent;
    const fiberG = document.getElementById('fiber-g').textContent;
    const fiberPct = document.getElementById('fiber-pct').textContent;
    document.getElementById('print-bmr-kcal').textContent = bmrKcal;
    document.getElementById('print-bmr-kj').textContent = bmrKj;
    document.getElementById('print-bmi').textContent = bmiValue;
    document.getElementById('print-bmi-category').textContent = bmiCategory;
    document.getElementById('print-whr').textContent = whrValue;
    document.getElementById('print-whr-type').textContent = whrType;
    document.getElementById('print-goal').textContent = goal;
    document.getElementById('print-kcal').textContent = kcal;
    document.getElementById('print-kj').textContent = kj;
    document.getElementById('print-proteins').textContent = `${proteinsG} (${proteinsPct})`;
    document.getElementById('print-carbs').textContent = `${carbsG} (${carbsPct})`;
    document.getElementById('print-fats').textContent = `${fatsG} (${fatsPct})`;
    document.getElementById('print-fiber').textContent = `${fiberG} (${fiberPct})`;
    window.print();
}
printResults(); // Call the function (for testing; remove or tie to button in production)

// Tie print function to print-result click
document.getElementById('print-result').addEventListener('click', (e) => {
    e.preventDefault();
    printResults();
});

let genderButtons, femaleBody, maleBody, whrFemale, whrMale, bfValueInput;
// Handle gender switching and update UI/calculations
function genderShift(event) {
  if (event) event.preventDefault();

  const clickedBtn = event ? event.target.closest('.gender-buttons a') : null;
  const clickedGender = clickedBtn?.dataset?.gender || 'female';

  // 1) One active button at a time
  genderButtons.forEach(button => {
    button.classList.toggle('active', button.dataset.gender === clickedGender);
  });

  // 2) Show/hide using .active class
  femaleBody.classList.toggle('active', clickedGender === 'female');
  maleBody.classList.toggle('active', clickedGender === 'male');
  document.querySelector('.female-figure').style.display = clickedGender === 'female' ? 'block' : 'none';
  document.querySelector('.male-figure').style.display   = clickedGender === 'male'   ? 'block' : 'none';

  // 3) Adjust BF slider range (keep current value)
  if (bfRange) {
    bfRange.value = 25; // reset on switch
    updateBodyFatIcons(clickedGender); // ensure opacity refreshes
}

bfRange.addEventListener('input', () => {
    const activeGender = document.querySelector('.gender-buttons a.active').dataset.gender;
    updateBodyFatIcons(activeGender);
});


  // 4) Recalculate everything
  if (typeof updateAll === 'function') updateAll();
}


document.addEventListener('DOMContentLoaded', () => {
    genderButtons = document.querySelectorAll('.gender-buttons a');
    femaleBody = document.querySelector('.female-body');
    maleBody = document.querySelector('.male-body');
    whrFemale = document.querySelector('.female-figure .whr-img');
    whrMale = document.querySelector('.male-figure .whr-img');

    console.log('Initializing gender buttons:', genderButtons);

    genderButtons.forEach(button => {
        const gender = button.textContent.trim().toLowerCase();
        if (!button.dataset.gender) {
            button.dataset.gender = gender;
        }
        button.classList.remove('active');
        button.addEventListener('click', genderShift);
    });

    // ✅ Default female
    genderShift(null);

    // ✅ First calculation
    updateAll();
    if (toggleM) toggleM.classList.add('active');
  if (toggleTW) toggleTW.classList.add('active');

  const measurementsGrid = document.querySelector('.measurements-grid');
  if (measurementsGrid) measurementsGrid.style.display = 'flex';

  const twCtrl = document.querySelector('.tw-ctrl');
  const twInput = twCtrl?.querySelector('input');
  const twRangeInput = twCtrl?.nextElementSibling.querySelector('.tw-range');
  if (twInput) twInput.style.display = 'inline-block';
  if (twRangeInput) twRangeInput.style.display = 'block';

  // WHR inputs
const neckInput = document.getElementById('NC-number');
const waistInput = document.getElementById('WC-number');
const hipInput = document.getElementById('HipC-number');

// Function to calculate WHR only if all three values are present
function tryCalculateWHR() {
  const neck = parseFloat(neckInput?.value);
  const waist = parseFloat(waistInput?.value);
  const hip = parseFloat(hipInput?.value);

  if (!isNaN(neck) && !isNaN(waist) && !isNaN(hip) && neck > 0 && waist > 0 && hip > 0) {
    calculateWHR(); // your existing function
  }
}

// Add listeners
[neckInput, waistInput, hipInput].forEach(input => {
  input?.addEventListener('input', tryCalculateWHR);
});

    printResults(); // (optional — better tie to button instead of auto)
});
