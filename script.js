const STORAGE_KEY = "student-result-calculator-state";

const formElements = {
  studentName: document.getElementById("studentName"),
  studentRoll: document.getElementById("studentRoll"),
  studentClass: document.getElementById("studentClass"),
  studentSection: document.getElementById("studentSection"),
};

const subjectRowsContainer = document.getElementById("subjectRows");
const addSubjectBtn = document.getElementById("addSubjectBtn");
const themeToggle = document.getElementById("themeToggle");
const resetBtn = document.getElementById("resetBtn");
const printBtn = document.getElementById("printBtn");
const pdfBtn = document.getElementById("pdfBtn");

const summaryName = document.getElementById("summaryName");
const summaryMeta = document.getElementById("summaryMeta");
const displayPercentage = document.getElementById("displayPercentage");
const totalObtained = document.getElementById("totalObtained");
const totalMarks = document.getElementById("totalMarks");
const averageScore = document.getElementById("averageScore");
const gradeValue = document.getElementById("gradeValue");
const statusValue = document.getElementById("statusValue");
const resultBadge = document.getElementById("resultBadge");
const validationMessage = document.getElementById("validationMessage");
const resultDetails = document.getElementById("resultDetails");

let currentTheme = localStorage.getItem("student-result-theme") || "light";

function createSubjectRow(subject = {}) {
  const row = document.createElement("tr");
  row.className = "subject-row";
  row.innerHTML = `
    <td><input type="text" class="subject-name" placeholder="Subject name" value="${subject.name || ""}" /></td>
    <td><input type="number" class="subject-obtained" min="0" step="0.01" placeholder="0" value="${subject.obtained || ""}" /></td>
    <td><input type="number" class="subject-total" min="0" step="0.01" placeholder="100" value="${subject.total || ""}" /></td>
    <td><button class="icon-btn" type="button" aria-label="Remove subject">✕</button></td>
  `;

  row.querySelector(".icon-btn").addEventListener("click", () => {
    row.remove();
    calculateAndRender();
  });

  row.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", calculateAndRender);
  });

  return row;
}

function getSubjectData() {
  return Array.from(subjectRowsContainer.querySelectorAll(".subject-row")).map((row) => ({
    name: row.querySelector(".subject-name").value.trim(),
    obtained: row.querySelector(".subject-obtained").value.trim(),
    total: row.querySelector(".subject-total").value.trim(),
  }));
}

function getStudentData() {
  return {
    name: formElements.studentName.value.trim(),
    roll: formElements.studentRoll.value.trim(),
    studentClass: formElements.studentClass.value.trim(),
    section: formElements.studentSection.value.trim(),
  };
}

function saveState() {
  const state = {
    theme: currentTheme,
    student: getStudentData(),
    subjects: getSubjectData(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadState() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    seedSubjects();
    return;
  }

  try {
    const state = JSON.parse(stored);
    applyTheme(state.theme || "light");
    formElements.studentName.value = state.student?.name || "";
    formElements.studentRoll.value = state.student?.roll || "";
    formElements.studentClass.value = state.student?.studentClass || "";
    formElements.studentSection.value = state.student?.section || "";

    subjectRowsContainer.innerHTML = "";
    const subjects = state.subjects && state.subjects.length ? state.subjects : getDefaultSubjects();
    subjects.forEach((subject) => subjectRowsContainer.appendChild(createSubjectRow(subject)));
  } catch (error) {
    console.warn("Unable to load saved data", error);
    seedSubjects();
  }
}

function getDefaultSubjects() {
  return [
    { name: "Mathematics", obtained: "", total: "100" },
    { name: "Science", obtained: "", total: "100" },
    { name: "English", obtained: "", total: "100" },
    { name: "History", obtained: "", total: "100" },
    { name: "Computer", obtained: "", total: "100" },
  ];
}

function seedSubjects() {
  subjectRowsContainer.innerHTML = "";
  getDefaultSubjects().forEach((subject) => subjectRowsContainer.appendChild(createSubjectRow(subject)));
}

function validateMarks(subjects) {
  const messages = [];
  let hasData = false;

  subjects.forEach((subject, index) => {
    const name = subject.name || `Subject ${index + 1}`;
    const obtained = subject.obtained === "" ? null : Number(subject.obtained);
    const total = subject.total === "" ? null : Number(subject.total);

    if (subject.obtained === "" || subject.total === "") {
      return;
    }

    hasData = true;

    if (obtained < 0 || total < 0) {
      messages.push(`${name}: values cannot be negative.`);
      return;
    }

    if (obtained > total) {
      messages.push(`${name}: obtained marks cannot exceed total marks.`);
    }
  });

  return { messages, hasData };
}

function calculateAndRender() {
  const student = getStudentData();
  const subjects = getSubjectData();
  const { messages, hasData } = validateMarks(subjects);

  summaryName.textContent = student.name || "Student Name";
  summaryMeta.textContent = `${student.roll || "Roll No."} • ${student.studentClass || "Class"} • ${student.section || "Section"}`;

  if (!hasData) {
    displayPercentage.textContent = "0%";
    totalObtained.textContent = "0";
    totalMarks.textContent = "0";
    averageScore.textContent = "0%";
    gradeValue.textContent = "—";
    statusValue.textContent = "Pending";
    resultBadge.textContent = "Pending";
    resultBadge.className = "badge pending";
    validationMessage.textContent = "Enter subject marks to calculate the result.";
    resultDetails.textContent = "Add subjects and fill in obtained and total marks to see the summary.";
    saveState();
    return;
  }

  let totalObtainedMarks = 0;
  let totalPossibleMarks = 0;
  let validSubjectCount = 0;

  subjects.forEach((subject) => {
    const obtained = Number(subject.obtained);
    const total = Number(subject.total);

    if (!subject.name || subject.obtained === "" || subject.total === "") {
      return;
    }

    totalObtainedMarks += obtained;
    totalPossibleMarks += total;
    validSubjectCount += 1;
  });

  const percentage = totalPossibleMarks > 0 ? (totalObtainedMarks / totalPossibleMarks) * 100 : 0;
  const average = validSubjectCount > 0 ? percentage : 0;

  let grade = "F";
  if (percentage >= 90) grade = "A+";
  else if (percentage >= 80) grade = "A";
  else if (percentage >= 70) grade = "B+";
  else if (percentage >= 60) grade = "B";
  else if (percentage >= 50) grade = "C";
  else if (percentage >= 40) grade = "D";

  const status = percentage >= 40 ? "PASS" : "FAIL";

  displayPercentage.textContent = `${percentage.toFixed(2)}%`;
  totalObtained.textContent = totalObtainedMarks.toFixed(2);
  totalMarks.textContent = totalPossibleMarks.toFixed(2);
  averageScore.textContent = `${average.toFixed(2)}%`;
  gradeValue.textContent = grade;
  statusValue.textContent = status;
  resultBadge.textContent = status;
  resultBadge.className = `badge ${status === "PASS" ? "pass" : "fail"}`;

  if (messages.length) {
    validationMessage.textContent = messages.join(" ");
    resultDetails.textContent = "The calculation is shown, but some rows need correction.";
  } else {
    validationMessage.textContent = "";
    resultDetails.textContent = `${student.name || "Student"} scored ${percentage.toFixed(2)}% across ${validSubjectCount} subject(s).`;
  }

  saveState();
}

function applyTheme(theme) {
  currentTheme = theme;
  document.body.classList.toggle("dark", theme === "dark");
  themeToggle.textContent = theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
  localStorage.setItem("student-result-theme", theme);
}

function resetForm() {
  formElements.studentName.value = "";
  formElements.studentRoll.value = "";
  formElements.studentClass.value = "";
  formElements.studentSection.value = "";
  subjectRowsContainer.innerHTML = "";
  getDefaultSubjects().forEach((subject) => subjectRowsContainer.appendChild(createSubjectRow(subject)));
  calculateAndRender();
}

function downloadPDF() {
  const { jsPDF } = window.jspdf;
  if (!jsPDF || !window.html2canvas) {
    window.print();
    return;
  }

  const card = document.getElementById("resultCard");
  html2canvas(card, { scale: 2 }).then((canvas) => {
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pageWidth - 20;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 10, 10, imgWidth, imgHeight);
    pdf.save("student-result.pdf");
  });
}

addSubjectBtn.addEventListener("click", () => {
  subjectRowsContainer.appendChild(createSubjectRow({ name: "", obtained: "", total: "" }));
  calculateAndRender();
});

themeToggle.addEventListener("click", () => {
  applyTheme(currentTheme === "dark" ? "light" : "dark");
  saveState();
});

resetBtn.addEventListener("click", resetForm);
printBtn.addEventListener("click", () => window.print());
pdfBtn.addEventListener("click", downloadPDF);

Object.values(formElements).forEach((input) => {
  input.addEventListener("input", calculateAndRender);
});

window.addEventListener("DOMContentLoaded", () => {
  loadState();
  applyTheme(currentTheme);
  calculateAndRender();
});

window.addEventListener("beforeunload", saveState);
