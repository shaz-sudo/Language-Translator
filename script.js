
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");

const sourceLanguage = document.getElementById("sourceLanguage");
const targetLanguage = document.getElementById("targetLanguage");

const translateButton = document.getElementById("translateButton");

// Translate button
translateButton.addEventListener("click", async function () {

    const text = inputText.value.trim();

    if (text === "") {
        alert("Please enter some text!");
        return;
    }

    if (sourceLanguage.value === targetLanguage.value) {
        alert("Please select two different languages!");
        return;
    }

    outputText.value = "Translating...";

    try {
        const url = "https://api.mymemory.translated.net/get?q="
            + encodeURIComponent(text)
            + "&langpair="
            + sourceLanguage.value
            + "|"
            + targetLanguage.value;
document.getElementById("loadingMessage").textContent = "Translating... Please wait";
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok || data.responseStatus !== 200) {
            throw new Error("Translation failed");
        }

        outputText.value = data.responseData.translatedText;
        document.getElementById("loadingMessage").textContent = "";
        document.getElementById("outputCharCount").textContent = outputText.value.length + " characters";
       // Save translation to history
let history = JSON.parse(localStorage.getItem("translationHistory")) || [];

history.unshift({
    original: inputText.value,
    translated: outputText.value,
    source: sourceLanguage.value,
    target: targetLanguage.value
});

localStorage.setItem("translationHistory", JSON.stringify(history));

displayHistory();

    } catch (error) {
        document.getElementById("loadingMessage").textContent = "";
        outputText.value = "";
        alert("Translation failed. Please try again.");
        console.log(error);
    }
});

// Swap languages
document.getElementById("swapButton").addEventListener("click", function () {

    const temp = sourceLanguage.value;

    sourceLanguage.value = targetLanguage.value;
    targetLanguage.value = temp;

});

// Copy translation
document.getElementById("copyButton").addEventListener("click", function () {

    navigator.clipboard.writeText(outputText.value)
        .then(() => alert("Translation copied!"))
        .catch(() => alert("Unable to copy text."));

});


// Text-to-Speech
document.getElementById("speakButton").addEventListener("click", function () {

    const text = outputText.value.trim();

    if (text === "" || text === "Translating...") {
        alert("Please translate some text first!");
        return;
    }

    const language = targetLanguage.value;
    const speech = new SpeechSynthesisUtterance(text);

    speech.lang = language;

    const voices = window.speechSynthesis.getVoices();

    // Find an exact matching voice
    const selectedVoice = voices.find(function(voice) {
        return voice.lang.toLowerCase() === language.toLowerCase();
    }) || voices.find(function(voice) {
        return voice.lang.toLowerCase().startsWith(language.toLowerCase() + "-");
    });

    // Use matching voice if available.
    // Otherwise, let the device use its default voice.
    if (selectedVoice) {
        speech.voice = selectedVoice;
    }

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);

    speech.onerror = function() {
        alert("Speech is not available for this language on your device.");
    };

});

// Clear Button
document.getElementById("clearButton").addEventListener("click", function () {

    inputText.value = "";
    outputText.value = "";

    document.getElementById("charCount").textContent = "0 / 5000 characters";
    document.getElementById("outputCharCount").textContent = "0 characters";

    window.speechSynthesis.cancel();

});
// Character Counter
inputText.setAttribute("maxlength", "5000");

inputText.addEventListener("input", function () {

    document.getElementById("charCount").textContent =
        inputText.value.length + " / 5000 characters";

});

// Display saved history
function displayHistory() {
    let history = JSON.parse(localStorage.getItem("translationHistory")) || [];
    let historyList = document.getElementById("historyList");

    historyList.innerHTML = "";

    if (history.length === 0) {
        historyList.innerHTML = "<p>No translation history yet.</p>";
        return;
    }

    history.forEach(function(item) {
        let p = document.createElement("p");
        p.textContent = item.source + " → " + item.target +
    " | " + item.original + " → " + item.translated;
        historyList.appendChild(p);
    });
}

// Load history when page opens
displayHistory();
// Clear History Button
document.getElementById("clearHistoryButton").addEventListener("click", function() {
    localStorage.removeItem("translationHistory");
    displayHistory();
});
// Download Translation
document.getElementById("downloadButton").addEventListener("click", function() {

    let text = outputText.value;

    if (text.trim() === "") {
        alert("Please translate some text first!");
        return;
    }

    let file = new Blob([text], { type: "text/plain" });

    let link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "translated-text.txt";

    link.click();

    URL.revokeObjectURL(link.href);
});

// Dark Mode
document.getElementById("darkModeButton").addEventListener("click", function() {
    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
        this.textContent = "☀️ Light Mode";
    } else {
        this.textContent = "🌙 Dark Mode";
    }
});