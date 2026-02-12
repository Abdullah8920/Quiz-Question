// DOM Elements
const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");
const startButton = document.getElementById("start-btn");
const questionText = document.getElementById("question-text");
const answersContainer = document.getElementById("answers-container");
const currentQuestionSpan = document.getElementById("current-question");
const totalQuestionsSpan = document.getElementById("total-questions");
const scoreSpan = document.getElementById("score");
const finalScoreSpan = document.getElementById("final-score");
const maxScoreSpan = document.getElementById("max-score");
const resultMessage = document.getElementById("result-message");
const restartButton = document.getElementById("restart-btn");
const progressBar = document.getElementById("progress");

// const quizQuestions = [
// {
//     question: "What is the capital of France?",
//         answers: [
//             { text: "London", correct: false },
//             { text: "Berlin", correct: false },
//             { text: "Paris", correct: true },
//             { text: "Madrid", correct: false },
//         ],
//     },
// {
//     question: "Which planet is known as the Red Planet?",
//         answers: [
//             { text: "Venus", correct: false },
//             { text: "Mars", correct: true },
//             { text: "Jupiter", correct: false },
//             { text: "Saturn", correct: false },
//         ],
//     },
// {
//     question: "What is the largest ocean on Earth?",
//         answers: [
//             { text: "Atlantic Ocean", correct: false },
//             { text: "Indian Ocean", correct: false },
//             { text: "Arctic Ocean", correct: false },
//             { text: "Pacific Ocean", correct: true },
//         ],
//     },
// {
//     question: "Which of these is NOT a programming language?",
//         answers: [
//             { text: "Java", correct: false },
//             { text: "Python", correct: false },
//             { text: "Banana", correct: true },
//             { text: "JavaScript", correct: false },
//         ],
//     },
// {
//     question: "What is the chemical symbol for gold?",
//         answers: [
//             { text: "Go", correct: false },
//             { text: "Gd", correct: false },
//             { text: "Au", correct: true },
//             { text: "Ag", correct: false },
//         ],
//     },
// ];


let quizQuestion = []
let currentQuestionIndex = 0;
let score = 0;
let answerDisabled = false

// totalQuestionsSpan.textContent = quizQuestions.length
// maxScoreSpan.textContent = quizQuestions.length

let API_URL = "https://opentdb.com/api.php?amount=5&category=18&type=multiple"

function decodeHTML(html) {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value
}

// Async function use karenga taka api ko load hona ma time laga or cracsh na ho

async function fetchQuestions() {
    startButton.textContent = "Loading...";
    startButton.disabled = true;

    try {
        const response = await fetch(API_URL);
        const data = await response.json();

        // API ke data ko aapke purane format mein convert karna
        quizQuestions = data.results.map((loadedQuestion) => {
            const formattedQuestion = {
                question: decodeHTML(loadedQuestion.question),
                answers: []
            };

            // Incorrect answers ko format karein
            const answers = [...loadedQuestion.incorrect_answers];

            // Correct answer ko random position par add karein
            const correctIndex = Math.floor(Math.random() * 4);
            answers.splice(correctIndex, 0, loadedQuestion.correct_answer);

            formattedQuestion.answers = answers.map((answer) => {
                return {
                    text: decodeHTML(answer),
                    correct: answer === loadedQuestion.correct_answer
                };
            });

            return formattedQuestion;
        });

        // Ab quiz start karein
        startGameLogic();

    } catch (error) {
        console.error("Failed to fetch questions", error);
        alert("Internet issue ya API down hai. Page refresh karein.");
        startButton.textContent = "Start Quiz";
        startButton.disabled = false;
    }
}
startButton.addEventListener("click", startQuiz);

function startQuiz() {
    fetchQuestions();
}

function startGameLogic() {
    startButton.textContent = "Start Quiz"; 
    startButton.disabled = false;

    currentQuestionIndex = 0;
    score = 0;
    scoreSpan.textContent = score;

    totalQuestionsSpan.textContent = quizQuestion.length;
    maxScoreSpan.textContent = quizQuestion.length;

    startScreen.classList.remove("active");
    quizScreen.classList.add("active");

    showQuestion();
}


// console.log("quiz Started")

// function startQuiz() {
//     currentQuestionIndex = 0;
//     score = 0;
//     scoreSpan.textContent = score;

//     startScreen.classList.remove("active");
//     quizScreen.classList.add("active");

//     showQuestion();
// }

function showQuestion() {
    answerDisabled = false;

    const currentquestion = quizQuestions[currentQuestionIndex];
    currentQuestionSpan.textContent = currentQuestionIndex + 1;

    const progressPercent = (currentQuestionIndex / quizQuestions.length) * 100;
    progressBar.style.width = progressPercent + "%";

    questionText.textContent = currentquestion.question;
    answersContainer.innerHTML = "";

    currentquestion.answers.forEach((answer) => {
        const button = document.createElement("button");
        button.textContent = answer.text;
        button.classList.add("answer-btn");

        button.dataset.correct = answer.correct;
        button.addEventListener("click", selectAnswer);
        answersContainer.appendChild(button);
    });
};

function selectAnswer(event) {

    if (answerDisabled) return;

    answerDisabled = true;

    const selectedbutton = event.target
    const isCorrect = selectedbutton.dataset.correct === "true";

    Array.from(answersContainer.children).forEach((button) => {
        if (button.dataset.correct === "true") {
            button.classList.add("correct");
        } else if (button === selectedbutton) {
            button.classList.add("incorrect")
        }
    });

    if (isCorrect) {
        score++;
        scoreSpan.textContent = score;
    }

    setTimeout(() => {
        currentQuestionIndex++;

        if (currentQuestionIndex < quizQuestions.length) {
            showQuestion()
        } else {
            showResult()
        }

    }, 1000)
}

function showResult() {
    quizScreen.classList.remove("active")
    resultScreen.classList.add("active");

    finalScoreSpan.textContent = score;

    const percentage = (score / quizQuestions.length) * 100;

    if (percentage === 100) {
        resultMessage.textContent = "Perfect You Are Acha Bacha "
    } else if (percentage >= 80) {
        resultMessage.textContent = "Perfect You Are Thora Acha Bacha "
    } else if (percentage >= 60) {
        resultMessage.textContent = "Beta Thori si or Mehnat kar leta"
    } else if (percentage >= 40) {
        resultMessage.textContent = "Padh la beta Zindagi ma kuch karna ha ka Nhi"
    } else {
        resultMessage.textContent = "Chal bhai tu nikal yahan sa"

    }
};

restartButton.addEventListener("click", restartQuiz)
function restartQuiz() {
    resultScreen.classList.remove("active")
    startQuiz();
}








// // startButton
// // let next = startButton;
// // next.addEventListener("click", () => {
// //     startScreen.ClassList.remove("active")
// //     // quizScreen.ClassList.add("active")
// //     // console.log("chal chal cahl>>>>>>>>>>.", agachal)
// // })


//  API checking
// const search = document.createElement('button');

// search.textContent = "Search"
// document.body.appendChild(search)

// search.addEventListener('click', () => {
//     // console.log(">>>>>>>>>", search)


//     fetch('https://the-trivia-api.com/v2/questions')
//         .then(res => {
//             console.log(res)
//         })
// })