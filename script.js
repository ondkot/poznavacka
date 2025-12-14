const ROUND_SIZE = 1;
const DATA = [["Sračky",   [["example.jpg", "smajlík obecný"], ["kari.jpg", "kari"]]],
              ["Sračky 2", [["example.jpg", "smajlík obecný"], ["kari.jpg", "kari"]]]];

let thingsList;
let thingsCorrect;
let thingsTotal;
let roundCorrectRatios;
let currentList;
let currentIndex;
let didCheck = false;

function showResults() {
    document.getElementById("test").style.display = "none";
    document.getElementById("results").style.display = "block";
    
    let percentage = calculateAveragePercentage();
    document.getElementById("results_percentage").innerText = Math.round(percentage) + "%";
    document.getElementById("results_percentage").classList.remove("text-success");
    document.getElementById("results_percentage").classList.remove("text-warning");
    document.getElementById("results_percentage").classList.remove("text-danger");
    document.getElementById("results_percentage").classList.add((percentage < 40) ? "text-danger" : ((percentage < 70) ? "text-warning" : "text-success"));
}

function loadTest(index) {
    document.getElementById("test_select").style.display = "none";

    thingsList = DATA[index][1];
    thingsCorrect = new Array(thingsList.length).fill(0);
    thingsTotal = new Array(thingsList.length).fill(0);
    roundCorrectRatios = [];
    startNewRound();
}

function home() {
    document.getElementById("test").style.display = "none";
    document.getElementById("results").style.display = "none";
    document.getElementById("test_select").style.display = "flex";    
}

function generateTestSelect() {
    const TEST_SELECT_TEMPLATE = '<div class="col-sm-4 p-2"><div class="p-3 text-center bg-body-tertiary rounded-3"><h3>{NAME}</h3><div class="row"><div class="col-sm-8"><p class="my-2 text-secondary">{COUNT} položek</p></div><div class="col-sm-2"><button id="button" type="button" class="btn btn-primary" onclick="loadTest({ID});">Procvičovat</button></div></div></div></div>'
    for (let i = 0; i < DATA.length; i++) {
        document.getElementById("test_select").innerHTML += TEST_SELECT_TEMPLATE
                .replace("{NAME}", DATA[i][0]).replace("{COUNT}", DATA[i][1].length).replace("{ID}", i);
    }
}

function calculateLearningValue(index) {
    if (thingsTotal[index] == 0) { return 10; }
    return (1 - (thingsCorrect[index] / thingsTotal[index]) + 1 / thingsTotal[index]);
}

function startNewRound() {
    document.getElementById("test").style.display = "block";
    document.getElementById("results").style.display = "none";

    let newList = [];
    for (let i = 0; i < thingsList.length; i++) { newList.push(i) }
    newList.sort((a, b) => (calculateLearningValue(b) - calculateLearningValue(a)));
    newList = newList.slice(0, ROUND_SIZE);
    currentList = [];
    while (newList.length > 0) {
        let index = Math.floor(Math.random() * newList.length);
        currentList.push(newList[index]);
        newList[index] = newList[newList.length - 1];
        newList.pop();
    }

    currentIndex = -1;
    roundCorrectRatios.push(0)
    updateProgress();
    loadNextImage();
}

function updateProgress() {
    document.getElementById("text_progress").innerText = (currentIndex + 1) + "/" + currentList.length;
}

function logAnswer(correct) {
    let realIndex = currentList[currentIndex];
    thingsTotal[realIndex]++;
    if (correct) {
        thingsCorrect[realIndex]++;
        roundCorrectRatios[roundCorrectRatios.length - 1] += 1 / ROUND_SIZE;
    }
}

function calculateAveragePercentage() {
    let count = Math.min(roundCorrectRatios.length, 5)
    let total = 0;
    for (let i = 0; i < count; i++) {
        total += roundCorrectRatios[roundCorrectRatios.length - (i + 1)];
    }
    return total / count * 100;
}

function loadNextImage() {
    document.getElementById("button").innerText = "Zkontrolovat";

    document.getElementById("input_name").classList.remove("text-success");
    document.getElementById("input_name").classList.remove("text-danger");
    document.getElementById("input_name").classList.add("text-primary");
    document.getElementById("input_name").value = "";

    document.getElementById("input_name_div").classList.remove("col-sm-5");
    document.getElementById("input_name_div").classList.add("col-sm-10");

    document.getElementById("correct_name_div").style.display = "none";

    currentIndex++;
    if (currentIndex == currentList.length) {
        showResults();
    } else {
        document.getElementById("image").src = "assets/" + thingsList[currentList[currentIndex]][0];
    }
}

function checkAnswer() {
    let rightAnswer = thingsList[currentList[currentIndex]][1];
    document.getElementById("button").innerText = "Další";
    document.getElementById("input_name").classList.remove("text-primary");
    let correct = document.getElementById("input_name").value === rightAnswer;
    logAnswer(correct);
    if (correct) {
        document.getElementById("input_name").classList.add("text-success");
    } else {
        document.getElementById("input_name").classList.add("text-danger");

        document.getElementById("input_name_div").classList.remove("col-sm-10");
        document.getElementById("input_name_div").classList.add("col-sm-5");

        document.getElementById("correct_name_div").style.display = "flex";
        document.getElementById("correct_name").value = rightAnswer;
    }
    updateProgress();
}

function buttonClick() {
    if (!didCheck) {
        checkAnswer();
    } else {
        loadNextImage();
    }
    didCheck = !didCheck;
}