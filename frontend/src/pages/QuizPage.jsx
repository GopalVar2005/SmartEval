import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiFetch } from "../api/api";
import Navbar from "../components/Navbar";
import { toast } from "react-hot-toast";

function QuizPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  // 1. STATES
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const incidentKey = `quiz_${id}_incidents`;
  const storedIncidents = parseInt(localStorage.getItem(incidentKey)) || 0;

  const [incidents, setIncidents] = useState(storedIncidents); // 🚨 Tracks tab switches
  const incidentsRef = useRef(storedIncidents); // 🛡️ Ref to avoid stale closure in event listener
  const hasAutoSubmitted = useRef(false); // Prevents double auto-submit
  const answersRef = useRef({}); // 🛡️ Ref to always have latest answers in stale closures
  const timerRef = useRef(null);

  // 🛡️ ANTI-CHEAT FULLSCREEN GATING
  const [isFullScreen, setIsFullScreen] = useState(false);
  const isQuizActiveRef = useRef(false);

  const leaveTimeKey = `quiz_leave_time_${id}`;

  // 2. FUNCTIONS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handleOptionSelect = (questionId, optionId) => {
    const updated = { ...answers, [questionId]: optionId };
    setAnswers(updated);
    answersRef.current = updated; // Keep ref in sync

    // 🚀 FIRE-AND-FORGET AUTO-SAVE
    apiFetch("/api/student/quizzes/draft", {
      method: "POST",
      body: JSON.stringify({
        quizId: Number(id),
        questionId: questionId,
        selectedOption: String(optionId)
      })
    }).catch(err => console.error("Auto-save failed", err));
  };

  const handleSubmit = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    try {
      // Use answersRef to always get latest answers (avoids stale closure)
      const currentAnswers = answersRef.current;
      const formattedAnswers = Object.entries(currentAnswers)
        .filter(([_, optId]) => optId !== null)
        .map(([qId, optId]) => ({
          questionId: Number(qId),
          selectedOptionId: optId
        }));

      // 🚨 PAYLOAD FIX: Sending cheatCount with final submission (read from ref for latest value)
      const payload = {
        quizId: Number(id),
        answers: formattedAnswers,
        cheatCount: incidentsRef.current
      };

      const score = await apiFetch("/api/student/quizzes/submit", {
        method: "POST",
        body: JSON.stringify(payload)
      });

      // Clear incident history to prevent bleed over
      localStorage.removeItem(incidentKey);
      localStorage.removeItem(violationDeadlineKey);
      localStorage.removeItem(`quiz_${id}_startTime`);

      // Score ab backend se percentage mein aayega
      navigate("/result", { state: { score, quizId: Number(id) } });
    } catch (err) {
      toast.error(err.message || "Error submitting quiz.");
    }
  };

  const handleForceSubmit = () => {
    if (hasAutoSubmitted.current) return;
    hasAutoSubmitted.current = true;
    localStorage.removeItem(leaveTimeKey);
    handleSubmit();
  };



  // 3. EFFECTS
  // Fetch Quiz Data
  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const quizData = await apiFetch(`/api/student/quizzes/${id}`);
        setQuiz(quizData);
        setQuestions(quizData.questions || []);

        if (quizData.duration) {
          const timerKey = `quiz_${id}_startTime`;
          let storedStart = parseInt(localStorage.getItem(timerKey));

          if (!storedStart) {
            storedStart = Date.now();
            localStorage.setItem(timerKey, storedStart.toString());
          }

          const timeLimitMs = quizData.duration * 60 * 1000;
          const elapsedMs = Date.now() - storedStart;
          const remainingSeconds = Math.max(0, Math.ceil((timeLimitMs - elapsedMs) / 1000));

          setTimeLeft(remainingSeconds);
        }

        // 🚨 STRICT REFRESH CHECK
        const leaveTime = localStorage.getItem(leaveTimeKey);
        if (leaveTime) {
          const diff = Date.now() - parseInt(leaveTime);
          if (diff > 10000) {
            hasAutoSubmitted.current = true;
            toast.error("Excessive absence detected. Auto-submitting...");
            handleSubmit();
            // Proceed natively; navigate handles exit routing gracefully
          }
        }

        // 🔄 FETCH EXISTING DRAFTS
        try {
          const drafts = await apiFetch(`/api/student/quizzes/${id}/drafts`);
          if (drafts && Object.keys(drafts).length > 0) {
            const parsedDrafts = {};
            for (const [qId, optStr] of Object.entries(drafts)) {
              if (optStr) parsedDrafts[Number(qId)] = Number(optStr);
            }
            setAnswers(parsedDrafts);
            answersRef.current = parsedDrafts;
            toast.success("Loaded previously saved answers.");
          }
        } catch (draftErr) {
          console.warn("Could not load drafts:", draftErr);
        }

      } catch (err) {
        console.error("Fetch Error:", err);
        toast.error("Could not load quiz.");
      }
    };
    fetchQuiz();
  }, [id]);

  // Timer Logic
  useEffect(() => {
    if (timeLeft === null) return;
    if (timeLeft === 0) {
      toast.error("Time is up! Auto-submitting...");
      handleSubmit();
      return;
    }
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [timeLeft]);

  // 🚨 STRICT ANTI-CHEAT: Absolute Event Time Verification
  useEffect(() => {
    const handleExitEvent = (reason) => {
      // Ignore if exam is already submitted or not actively rendering
      if (hasAutoSubmitted.current || !isQuizActiveRef.current) return;

      // 🔴 1. On ANY violation -> Immediately Record timestamp
      if (!localStorage.getItem(leaveTimeKey)) {
        localStorage.setItem(leaveTimeKey, Date.now().toString());
      }

      // Freeze interaction instantly
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => { });
      }
      setIsFullScreen(false);
      isQuizActiveRef.current = false;
    };

    const monitorExit = (e) => {
      if (hasAutoSubmitted.current || !isQuizActiveRef.current) return;
      // Ignore legitimate return flows natively since UI validates it exclusively
      if (e.type === "visibilitychange" && !document.hidden) return;
      if (e.type === "fullscreenchange" && document.fullscreenElement) return;

      handleExitEvent(e.type);
    };

    document.addEventListener("visibilitychange", monitorExit);
    window.addEventListener("blur", monitorExit);
    document.addEventListener("fullscreenchange", monitorExit);

    return () => {
      // Complete cleanup of event listeners across mounts
      document.removeEventListener("visibilitychange", monitorExit);
      window.removeEventListener("blur", monitorExit);
      document.removeEventListener("fullscreenchange", monitorExit);
    };
  }, []);

  if (!quiz || questions.length === 0) {
    return <div className="p-10 text-center text-xl font-bold animate-pulse">Initializing Secure Assessment Environment...</div>;
  }

  // 🛑 FULLSCREEN / START GATE INTERCEPTOR
  const enterExamMode = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
      isQuizActiveRef.current = true;
      setIsFullScreen(true);
    } catch (err) {
      toast.error("You must allow fullscreen permissions to take this exam.");
    }
  };

  // 🔴 2 & 3. STRICT CHECK ON EVENT RETURN
  const handleReturnAction = async () => {
    try {
      const leaveTime = localStorage.getItem(leaveTimeKey);
      if (leaveTime) {
        const diff = Date.now() - parseInt(leaveTime);

        // 🔴 4. CORE RULE EVALUATION
        if (diff > 10000) {
          hasAutoSubmitted.current = true;
          toast.error("You were absent for more than 10 seconds! Auto-submitting...");
          handleSubmit();
          return;
        } else {
          // Allow resume & increment violation limits
          const newCount = incidentsRef.current + 1;
          incidentsRef.current = newCount;
          setIncidents(newCount);
          localStorage.setItem(incidentKey, newCount.toString());

          if (newCount > 2) {
            hasAutoSubmitted.current = true;
            toast.error(`⛔ MAXIMUM VIOLATIONS REACHED! Quiz is being auto-submitted.`, { duration: 5000, icon: '🚫' });
            handleSubmit();
            return;
          } else {
            toast.error(`⚠️ WARNING ${newCount}/2: Departure recorded!`, { duration: 5000, icon: '⚠️' });
          }
        }
      }

      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
      isQuizActiveRef.current = true;
      setIsFullScreen(true);
      localStorage.removeItem(leaveTimeKey);
    } catch (err) {
      toast.error("You must allow fullscreen permissions to continue!");
    }
  };

  if (!isFullScreen) {
    const isReturning = !!localStorage.getItem(leaveTimeKey);

    return (
      <div className="h-screen flex flex-col items-center justify-center bg-slate-900 px-6">
        <div className="max-w-lg w-full bg-slate-800 p-10 rounded-[3rem] shadow-2xl space-y-6 text-center border border-slate-700">
          <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-2">🛡️</div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            {isReturning ? "Exam Paused" : "Secure Environment"}
          </h1>

          {isReturning ? (
            <p className="text-red-400 font-medium">You have exited the secure environment!</p>
          ) : (
            <p className="text-slate-400 font-medium">To maintain assessment integrity, this quiz requires strict environment locking.</p>
          )}

          <div className="bg-slate-900/50 p-6 rounded-2xl text-left space-y-3">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Anti-Cheat Rules</p>
            <ul className="text-sm text-slate-300 space-y-3">
              <li className="flex gap-3 items-center">
                <div className="w-1.5 h-1.5 bg-red-400 rounded-full"></div> You must remain in Fullscreen mode
              </li>
              <li className="flex gap-3 items-center">
                <div className="w-1.5 h-1.5 bg-red-400 rounded-full"></div> No switching tabs or minimizing
              </li>
              <li className="flex gap-3 items-center">
                <div className="w-1.5 h-1.5 bg-red-400 rounded-full"></div> No interacting with other desktop apps
              </li>
              <li className="flex gap-3 items-center">
                <div className="w-1.5 h-1.5 bg-red-400 rounded-full"></div> Exactly 3 violations will force auto-submit
              </li>
            </ul>
          </div>

          <button
            onClick={isReturning ? handleReturnAction : enterExamMode}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-xl shadow-xl shadow-indigo-600/20 transition-all active:scale-95"
          >
            {isReturning ? "Return to Exam 🚀" : "I Agree, Start Exam 🚀"}
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  const studentName = localStorage.getItem("name") || "Student";
  const studentCollegeId = localStorage.getItem("collegeId") || "SmartEval Platform";
  const studentInitial = studentName.charAt(0).toUpperCase();

  return (
    <div className="h-screen flex flex-col bg-[#f8fafc] overflow-hidden">
      {/* Header: Pro NTA Style */}
      <header className="bg-white border-b shadow-sm p-4 flex justify-between items-center px-10">
        <div className="flex items-center gap-4">
          <div className="bg-indigo-600 text-white px-3 py-1 rounded font-black text-sm tracking-tighter italic">SmartEval</div>
          <div>
            <h1 className="text-lg font-black text-slate-800">{quiz.title}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">In-Progress Assessment</p>
              {incidents > 0 && <span className="bg-red-50 text-red-500 px-2 py-0.5 rounded text-[10px] font-black uppercase">Violations: {incidents}/3</span>}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-10">
          <div className="text-center px-6 border-x">
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Time Remaining</p>
            <p className={`text-2xl font-mono font-black ${timeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-indigo-600'}`}>
              {formatTime(timeLeft)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-bold text-slate-700">{studentName}</p>
              <p className="text-[10px] text-slate-400 font-bold">{studentCollegeId}</p>
            </div>
            <div className="w-10 h-10 bg-indigo-50 rounded-full border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold">{studentInitial}</div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden p-6 gap-6">
        {/* LEFT: Question Canvas */}
        <main className="flex-[3] bg-white rounded-3xl shadow-sm border border-slate-200 overflow-y-auto p-10 relative">
          <div className="flex justify-between items-center mb-10">
            <span className="bg-slate-900 text-white px-4 py-1.5 rounded-xl text-xs font-black tracking-widest">
              QUESTION {currentIndex + 1} OF {questions.length}
            </span>
            <div className="flex gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Secure Link Active</span>
            </div>
          </div>

          <div className="text-2xl text-slate-800 font-bold mb-10 leading-snug">
            {currentQuestion.title}
          </div>

          <div className="grid grid-cols-1 gap-4">
            {currentQuestion.options.map((opt, idx) => (
              <label key={opt.id} className={`flex items-center p-5 border-2 rounded-2xl cursor-pointer transition-all duration-200 ${answers[currentQuestion.id] === opt.id
                ? 'border-indigo-600 bg-indigo-50/50 ring-4 ring-indigo-50'
                : 'border-slate-100 hover:border-indigo-200 hover:bg-slate-50'
                }`}>
                <input
                  type="radio"
                  name="option"
                  className="w-5 h-5 accent-indigo-600"
                  checked={answers[currentQuestion.id] === opt.id}
                  onChange={() => handleOptionSelect(currentQuestion.id, opt.id)}
                />
                <span className="ml-5 text-slate-700 font-bold text-lg">
                  <span className="text-indigo-300 mr-2">{String.fromCharCode(65 + idx)})</span> {opt.optionText}
                </span>
              </label>
            ))}
          </div>
        </main>

        {/* RIGHT: Navigation Palette */}
        <aside className="w-80 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 flex flex-col">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Question Palette</h3>
          <div className="grid grid-cols-4 gap-3 overflow-y-auto pb-4">
            {questions.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm transition-all transform active:scale-90 ${currentIndex === i ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' :
                  answers[questions[i].id] ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-100' : 'bg-slate-100 text-slate-400'
                  }`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <div className="mt-auto pt-6 border-t space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                <span className="text-[10px] font-bold text-slate-500 uppercase">Answered</span>
              </div>
              <span className="text-sm font-black">{Object.keys(answers).length}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-slate-200 rounded-full"></div>
                <span className="text-[10px] font-bold text-slate-500 uppercase">Pending</span>
              </div>
              <span className="text-sm font-black">{questions.length - Object.keys(answers).length}</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Footer: Action Bar */}
      <footer className="bg-white border-t p-6 flex justify-between items-center px-12">
        <div className="flex gap-4">
          <button
            className="bg-slate-100 text-slate-600 px-8 py-3 rounded-2xl text-sm font-bold hover:bg-slate-200 transition active:scale-95"
            onClick={() => {
              const updated = { ...answers, [currentQuestion.id]: null };
              setAnswers(updated);
              answersRef.current = updated;
            }}
          >
            Clear Response
          </button>
          <button
            disabled={currentIndex === questions.length - 1}
            className="bg-slate-900 text-white px-8 py-3 rounded-2xl text-sm font-bold hover:bg-indigo-600 transition disabled:opacity-30 active:scale-95"
            onClick={() => setCurrentIndex(prev => prev + 1)}
          >
            Next Question →
          </button>
        </div>

        <button
          className="bg-indigo-600 text-white px-16 py-4 rounded-2xl shadow-xl shadow-indigo-100 font-black tracking-widest hover:bg-slate-900 transition-all transform hover:-translate-y-1 active:translate-y-0"
          onClick={() => { if (window.confirm("Are you sure you want to final submit?")) handleSubmit(); }}
        >
          FINAL SUBMIT
        </button>
      </footer>
    </div>
  );
}

export default QuizPage;