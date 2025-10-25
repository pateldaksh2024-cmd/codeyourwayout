/* script.js
   Single JS file for index, lessons, editor, profile
   Uses localStorage key: "learncode_users" (object)
   Stores current user in "learncode_currentUser"
   Stores per-user progress in users[user].progress -> lessonIndex: { questionIndex, completed: [] }
*/

(() => {
  // ---------- Data: lessons & answers ----------
  const LESSONS = [
    {
      id: 1, title: "Printing",
      description: "Display text using print()",
      questions: [
        { q: "Print 'Hello World'", expected: "Hello World", hint: "Use print('Hello World')" },
        { q: "Print Friday", expected: "Friday", hint: "print('Friday')"  },
        { q: "Print 123", expected: "123", hint: "print(123)" },
        { q: "Print sum of 5 + 7", expected: "12", hint: "print(5 + 7)" },
        { q: "Print 'Python' 3 times (each on new line)", expected: "Python\nPython\nPython", hint: "Use three print() lines or a loop" },
        { q: "Print 'Hi' + 'There' (concatenate)", expected: "HiThere", hint: "print('Hi' + 'There')" },
        { q: "Print 2*3", expected: "6", hint: "print(2 * 3)" },
        { q: "Print 'I am a coder'", expected: "I am a coder", hint: "print('I am a coder')" },
        { q: "Print 10/2", expected: "5.0", hint: "print(10 / 2)" },
        { q: "Print 'Done!'", expected: "Done!", hint: "print('Done!')" }
      ]
    },
    {
      id: 2, title: "Variables",
      description: "Store and use data with variables.",
      questions: [
        { q: "Create a variable called name and print it", expected: "Alice", hint: "name = 'Alice' then print(name)" },
        { q: "Create a variable age = 12 and print it", expected: "12", hint: "age = 12; print(age)" },
        { q: "Store your city and print", expected: "Kampala", hint: "city = 'Kampala'; print(city)" },
        { q: "Store x=5 and y=7, print x+y", expected: "12", hint: "x = 5; y = 7; print(x + y)" },
        { q: "Assign z=10 and print z*2", expected: "20", hint: "z = 10; print(z * 2)" },
        { q: "Store True in variable and print", expected: "True", hint: "a = True; print(a)" },
        { q: "first='Babu', last='Patel', print first+last", expected: "BabuPatel", hint: "print(first + last)" },
        { q: "x=3, print x**2", expected: "9", hint: "print(x**2)" },
        { q: "y=5, print y//2", expected: "2", hint: "print(y // 2)" },
        { q: "Store a float 3.5 and print", expected: "3.5", hint: "x = 3.5; print(x)" }
      ]
    },
    {
      id: 3, title: "Loops",
      description: "Repeat actions using loops.",
      questions: [
        { q: "Print 'Hi' 5 times", expected: "Hi\nHi\nHi\nHi\nHi", hint: "for i in range(5): print('Hi')" },
        { q: "Print numbers 1 to 5", expected: "1\n2\n3\n4\n5", hint: "for i in range(1,6): print(i)" },
        { q: "Print your Alice 3 times", expected: "Alice\nAlice\nAlice", hint: "for i in range(3): print('Alice')" },
        { q: "Print even numbers 2 to 10", expected: "2\n4\n6\n8\n10", hint: "range(2,11,2)" },
        { q: "Use while loop to count 1 to 3", expected: "1\n2\n3", hint: "i=1; while i<=3: print(i); i+=1" },
        { q: "Print 'Loop Done!'", expected: "Loop Done!", hint: "print('Loop Done!')" },
        { q: "Print squares of 1-5", expected: "1\n4\n9\n16\n25", hint: "print(i*i) in loop" },
        { q: "Print 10 stars (*)", expected: "*\n*\n*\n*\n*\n*\n*\n*\n*\n*", hint: "for i in range(10): print('*')" },
        { q: "Print countdown from 5 to 1", expected: "5\n4\n3\n2\n1", hint: "range(5,0,-1)" },
        { q: "Print letters in 'Code' each on own line", expected: "C\no\nd\ne", hint: "for c in 'Code': print(c)" }
      ]
    },
    {
      id: 4, title: "If Statements",
      description: "Decide actions using conditions.",
      questions: [
        { q: "Check if number is positive (x=5)", expected: "Positive", hint: "x = 5; if x > 0: print('Positive')" },
        { q: "Check if number is negative (x=-3)", expected: "Negative", hint: "x = -3; if x < 0: print('Negative')" },
        { q: "Check if age >= 18 (age=20)", expected: "Adult", hint: "age = 20; if age >= 18: print('Adult')" },
        { q: "Check if x equals 10 (x=10)", expected: "Ten", hint: "x = 10; if x == 10: print('Ten')" },
        { q: "Check if name is 'Alice'", expected: "Hi Alice", hint: "name = 'Alice'; if name == 'Alice': print('Hi Alice')" },
        { q: "If number > 100 print 'Big' (num=150)", expected: "Big", hint: "num = 150; if num > 100: print('Big')" },
        { q: "If x < 10 print 'Small' (x=5)", expected: "Small", hint: "x = 5; if x < 10: print('Small')" },
        { q: "Check if temperature > 30 (temp=35)", expected: "Hot", hint: "temp = 35; if temp > 30: print('Hot')" },
        { q: "If score >= 50 print 'Pass' (score=80)", expected: "Pass", hint: "score = 80; if score >= 50: print('Pass')" },
        { q: "If x not equal 5 print 'Not 5' (x=2)", expected: "Not 5", hint: "x = 2; if x != 5: print('Not 5')" }
      ]
    }
  ];

  // ---------- Storage helpers ----------
  const USERS_KEY = "learncode_users"; // object keyed by username
  const CURRENT_KEY = "learncode_currentUser";

  function loadUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || {};
    } catch (e) {
      return {};
    }
  }
  function saveUsers(obj) {
    localStorage.setItem(USERS_KEY, JSON.stringify(obj));
  }

  function currentUser() {
    return localStorage.getItem(CURRENT_KEY) || null;
  }

  // ---------- AUTH (index.html) ----------
  document.addEventListener("DOMContentLoaded", () => {
    // tab switching on index
    const loginTab = document.getElementById("loginTab");
    const signupTab = document.getElementById("signupTab");
    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");

    if (loginTab && signupTab && loginForm && signupForm) {
      loginTab.addEventListener("click", () => {
        loginTab.classList.add("active");
        signupTab.classList.remove("active");
        loginForm.style.display = "flex";
        signupForm.style.display = "none";
      });
      signupTab.addEventListener("click", () => {
        signupTab.classList.add("active");
        loginTab.classList.remove("active");
        signupForm.style.display = "flex";
        loginForm.style.display = "none";
      });

      // Signup handler
      signupForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("signupUser").value.trim();
        const pass = document.getElementById("signupPass").value;
        if (!name || !pass) { alert("Fill both fields"); return; }
        const users = loadUsers();
        if (users[name]) { alert("Username already exists"); return; }
        // create user object
        users[name] = { password: pass, points: 0, badges: [], progress: {} };
        saveUsers(users);
        alert("Signup successful — please log in");
        signupForm.reset();
        loginTab.click();
      });

      // Login handler
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("loginUser").value.trim();
        const pass = document.getElementById("loginPass").value;
        const users = loadUsers();
        if (users[name] && users[name].password === pass) {
          localStorage.setItem(CURRENT_KEY, name);
          window.location.href = "lessons.html";
        } else {
          alert("Invalid username or password");
        }
      });
    }

    // Protect lessons & profile: redirect to login if not logged
    if (window.location.pathname.endsWith("lessons.html") || window.location.pathname.endsWith("profile.html") || window.location.pathname.endsWith("editor.html")) {
      if (!currentUser()) {
        alert("Please login first");
        window.location.href = "index.html";
        return;
      }
    }

    // If on lessons page -> render lesson cards + progress
    if (document.getElementById("lessonGrid")) {
      renderLessonCards();
    }

    // If on editor page -> load question
    if (document.getElementById("questionTitle")) {
      initEditorPage();
    }

    // If on profile page -> show profile
    if (document.getElementById("profileName")) {
      renderProfile();
    }
  });

  // ---------- Lessons rendering ----------
  function renderLessonCards() {
    const grid = document.getElementById("lessonGrid");
    grid.innerHTML = "";
    const users = loadUsers();
    const user = currentUser();
    const udata = users[user] || { progress: {} };

    LESSONS.forEach((lesson, idx) => {
      const card = document.createElement("div");
      card.className = "lesson-card";
      card.onclick = () => startLesson(lesson.id);

      const icon = document.createElement("div");
      icon.className = "lesson-icon";
      icon.textContent = (lesson.id === 1 ? "🖨️" : lesson.id === 2 ? "📦" : lesson.id === 3 ? "🔁" : "⚙️");

      const h3 = document.createElement("h3");
      h3.textContent = `Lesson ${lesson.id}: ${lesson.title}`;

      const p = document.createElement("p");
      p.textContent = lesson.description;

      const progressBar = document.createElement("div");
      progressBar.className = "progress-bar";
      const inner = document.createElement("div");
      inner.id = `progress${lesson.id}`;

      // compute progress percent for this user
      const prog = (udata.progress && udata.progress[lesson.id]) ? udata.progress[lesson.id].completed || [] : [];
      const done = prog.filter(Boolean).length;
      const total = lesson.questions.length;
      const percent = Math.round((done / total) * 100);
      inner.style.width = `${percent}%`;

      progressBar.appendChild(inner);

      // start button
      const btn = document.createElement("button");
      btn.className = "start-btn secondary-btn";
      btn.textContent = "Start ▶";
      btn.onclick = (ev) => { ev.stopPropagation(); startLesson(lesson.id); };

      card.appendChild(icon);
      card.appendChild(h3);
      card.appendChild(p);
      card.appendChild(progressBar);
      card.appendChild(btn);

      grid.appendChild(card);
    });
  }

  // ---------- Start lesson ----------
  function startLesson(lessonId) {
    // store lesson and question index (0-based)
    localStorage.setItem("learncode_lessonId", String(lessonId));
    localStorage.setItem("learncode_questionIndex", "0");
    window.location.href = "editor.html";
  }

  // ---------- Editor page ----------
  function initEditorPage() {
    const lessonId = parseInt(localStorage.getItem("learncode_lessonId") || "1", 10);
    let qIndex = parseInt(localStorage.getItem("learncode_questionIndex") || "0", 10);
    const users = loadUsers();
    const user = currentUser();
    const udata = users[user] || { points: 0, progress: {} };

    const lesson = LESSONS.find(l => l.id === lessonId) || LESSONS[0];
    const totalQ = lesson.questions.length;

    // ensure per-user progress structure
    if (!udata.progress[lessonId]) {
      udata.progress[lessonId] = { questionIndex: 0, completed: Array(totalQ).fill(false) };
    }

    // DOM nodes
    const lessonTitle = document.getElementById("lessonTitle");
    const lessonDesc = document.getElementById("lessonDescription");
    const questionTitle = document.getElementById("questionTitle");
    const codeInput = document.getElementById("codeInput");
    const outputElem = document.getElementById("output");
    const runBtn = document.getElementById("runBtn");
    const hintBtn = document.getElementById("hintBtn");
    const nextBtn = document.getElementById("nextBtn");
    const pointsValue = document.getElementById("pointsValue");
    const progressText = document.getElementById("progressText");

    lessonTitle.textContent = `Lesson ${lesson.id}: ${lesson.title}`;
    lessonDesc.textContent = lesson.description;
    updateQuestion();

    // load user's points
    pointsValue.textContent = (udata.points || 0);

    // run code handler
    runBtn.onclick = () => {
      outputElem.textContent = "";
      const userCode = codeInput.value || "";
      // configure Skulpt
      function builtinRead(x) {
        if (Sk.builtinFiles === undefined || Sk.builtinFiles["files"][x] === undefined)
          throw "File not found: '" + x + "'";
        return Sk.builtinFiles["files"][x];
      }
      Sk.configure({ output: (txt) => { outputElem.textContent += txt; }, read: builtinRead, inputfun: () => { throw "Input not supported"; } });

      // run user's code
      try {
        Sk.misceval.asyncToPromise(() => Sk.importMainWithBody("<stdin>", false, userCode, true))
          .then(() => {
            const rawOut = outputElem.textContent || "";
            const normalized = normalizeOutput(rawOut);
            const expected = normalizeOutput(lesson.questions[qIndex].expected);
            // compare using smart rules
            const ok = compareOutputs(normalized, expected);
            if (ok) {
              outputElem.textContent = "✅ Correct!";
              // mark progress and award points if not already done
              if (!udata.progress[lessonId].completed[qIndex]) {
                udata.progress[lessonId].completed[qIndex] = true;
                udata.points = (udata.points || 0) + 10; // +10 per question
                pointsValue.textContent = udata.points;
                saveUsers({ ...users, [user]: udata });
                // also update badges if lesson complete
                checkLessonCompletionAndBadge(user, lessonId, udata);
              }
              nextBtn.disabled = false;
            } else {
              outputElem.textContent = "❌ Wrong — expected output:\n" + lesson.questions[qIndex].expected;
              nextBtn.disabled = true;
            }
          })
          .catch(err => {
            outputElem.textContent = "❌ Error: " + err.toString();
            nextBtn.disabled = true;
          });
      } catch (err) {
        outputElem.textContent = "❌ Error: " + err.toString();
      }
    };

    hintBtn.onclick = () => {
      outputElem.textContent = "💡 Hint: " + lesson.questions[qIndex].hint;
    };

    nextBtn.onclick = () => {
      // advance question
      qIndex++;
      if (qIndex < totalQ) {
        localStorage.setItem("learncode_questionIndex", String(qIndex));
        updateQuestion();
        outputElem.textContent = "";
        nextBtn.disabled = true;
      } else {
        // lesson finished
        alert("🎉 You finished this lesson! You'll be taken back to Lessons.");
        window.location.href = "lessons.html";
      }
    };

    function updateQuestion() {
      // refresh qIndex from storage (in case changed)
      qIndex = parseInt(localStorage.getItem("learncode_questionIndex") || "0", 10);
      const q = lesson.questions[qIndex];
      questionTitle.textContent = `Question ${qIndex + 1}: ${q.q}`;
      // default starter code (helpful)
      codeInput.value = starterForQuestion(lesson.id, qIndex);
      // disable next until correct
      nextBtn.disabled = true;
      // progress text
      const done = (udata.progress[lessonId].completed.filter(Boolean).length);
      progressText.textContent = `Q ${qIndex + 1} / ${totalQ} — completed ${done}/${totalQ}`;
    }
  }

  // ---------- utilities ----------
  function normalizeOutput(s) {
    if (s === null || s === undefined) return "";
    // remove trailing spaces, unify newlines, trim
    return String(s).replace(/\r/g, "").split("\n").map(r => r.trim()).filter((_,i,arr)=>!(i===arr.length-1 && arr[i]==="")).join("\n").trim();
  }

  function compareOutputs(userOut, expectedOut) {
    if (userOut === expectedOut) return true;
    // numeric tolerant: if both single token numeric, compare numeric equality
    if (!userOut.includes("\n") && !expectedOut.includes("\n")) {
      const a = Number(userOut);
      const b = Number(expectedOut);
      if (!isNaN(a) && !isNaN(b) && Math.abs(a - b) < 1e-9) return true;
    }
    // allow integer/float equivalence like "5" == "5.0"
    if (userOut.replace(/\.0+$/,"") === expectedOut.replace(/\.0+$/,"")) return true;
    return false;
  }

  function starterForQuestion(lessonId, qIndex) {
    // provide gentle starter code for some types
    const lesson = LESSONS.find(l => l.id === lessonId);
    const q = lesson.questions[qIndex].q.toLowerCase();
    if (q.includes("print")) return "# Type your print statements below\n";
    if (q.includes("variable") || q.includes("store")) return "# Define variables then print them\n";
    if (q.includes("for") || q.includes("loop") || q.includes("while")) return "# Use a loop to print the lines\n";
    if (q.includes("if")) return "# Use an if statement\n";
    return "";
  }

  // check lesson completion and award badge
  function checkLessonCompletionAndBadge(user, lessonId, udata) {
    const users = loadUsers();
    const lesson = LESSONS.find(l => l.id === lessonId);
    const total = lesson.questions.length;
    const completed = udata.progress[lessonId].completed.filter(Boolean).length;
    if (completed === total) {
      // award badge if not already
      const badgeName = `${lesson.title} Master`;
      if (!udata.badges.includes(badgeName)) {
        udata.badges.push(badgeName);
        saveUsers({ ...users, [user]: udata });
        alert(`🏅 Badge unlocked: ${badgeName}`);
      }
    }
  }

  // ---------- Profile ----------
  function renderProfile() {
    const user = currentUser();
    const users = loadUsers();
    const udata = users[user] || { points: 0, badges: [], progress: {} };
    document.getElementById("profileName").textContent = `Welcome, ${user}!`;
    document.getElementById("totalPoints").textContent = udata.points || 0;
    const badgesContainer = document.getElementById("badges");
    badgesContainer.innerHTML = "";
    if ((udata.badges || []).length === 0) {
      badgesContainer.textContent = "No badges yet — complete lessons to earn badges!";
    } else {
      udata.badges.forEach(b => {
        const el = document.createElement("div");
        el.className = "badge";
        el.textContent = b;
        badgesContainer.appendChild(el);
      });
    }
  }

  // logout & reset
  window.logout = function() {
    localStorage.removeItem(CURRENT_KEY);
    window.location.href = "index.html";
  };

  window.resetProgress = function() {
    if (!confirm("Reset all your progress?")) return;
    const user = currentUser();
    if (!user) return;
    const users = loadUsers();
    users[user].points = 0;
    users[user].badges = [];
    users[user].progress = {};
    saveUsers(users);
    alert("Progress reset.");
    if (window.location.pathname.endsWith("profile.html")) renderProfile();
    if (window.location.pathname.endsWith("lessons.html")) renderLessonCards();
  };

  // expose startLesson for html onclick
  window.startLesson = startLesson;

  // expose nextQuestion/nextLesson (not needed here because editor handles)
})();
