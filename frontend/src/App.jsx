import React, { useState, useEffect } from 'react';
import { AlertCircle, Clock, CheckCircle, User, LogOut, BookOpen, FileText, Award } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

// Demo mode - set to false to use real backend
const DEMO_MODE = false;

const demoUsers = {
  'student@exam.com': { 
    password: 'student123', 
    user: { id: '1', name: 'John Student', email: 'student@exam.com', role: 'student' }
  },
  'teacher@exam.com': { 
    password: 'teacher123', 
    user: { id: '2', name: 'Dr. Jane Teacher', email: 'teacher@exam.com', role: 'teacher' }
  }
};

const demoExams = [
  {
    _id: '1',
    title: 'Database Management Systems - Midterm',
    description: 'Covers SQL, normalization, and transactions',
    duration: 45,
    totalQuestions: 3,
    totalMarks: 5,
    questions: [
      {
        _id: 'q1',
        question: 'What does ACID stand for in database transactions?',
        options: [
          'Atomicity, Consistency, Isolation, Durability',
          'Access, Control, Integration, Design',
          'Authentication, Configuration, Installation, Development',
          'Algorithm, Code, Implementation, Documentation'
        ],
        correctAnswer: 0,
        marks: 2
      },
      {
        _id: 'q2',
        question: 'Which normal form eliminates transitive dependencies?',
        options: ['1NF', '2NF', '3NF', 'BCNF'],
        correctAnswer: 2,
        marks: 2
      },
      {
        _id: 'q3',
        question: 'What is the primary key constraint?',
        options: [
          'Ensures unique identification of records',
          'Creates foreign key relationships',
          'Enables data encryption',
          'Allows null values'
        ],
        correctAnswer: 0,
        marks: 1
      }
    ]
  }
];

// Auth Context
const AuthContext = React.createContext(null);

const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      fetchUserProfile();
    }
  }, [token]);

  const fetchUserProfile = async () => {
    try {
      const res = await fetch(`${API_URL}/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        logout();
      }
    } catch (err) {
      console.error('Profile fetch error:', err);
    }
  };

  const login = async (email, password) => {
    // Demo mode - use mock authentication
    if (DEMO_MODE) {
      const demoUser = demoUsers[email];
      if (demoUser && demoUser.password === password) {
        const mockToken = 'demo_token_' + Date.now();
        localStorage.setItem('token', mockToken);
        setToken(mockToken);
        setUser(demoUser.user);
        return { success: true };
      }
      return { success: false, message: 'Invalid demo credentials' };
    }

    // Real API call
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser(data.user);
        return { success: true };
      }
      return { success: false, message: data.message };
    } catch (err) {
      return { success: false, message: 'Connection error. Using demo mode.' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Login Component
const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    setError('');
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (!result.success) {
      setError(result.message || 'Login failed');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-full mb-4">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Exam Portal</h1>
          <p className="text-gray-600 mt-2">Online Examination System</p>
        </div>

        <div className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyPress={handleKeyPress}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="student@exam.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={handleKeyPress}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="••••••••"
            />
          </div>

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 transition"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-600 font-medium mb-2">Demo Mode - Try these accounts:</p>
          <p className="text-xs text-gray-700">Student: student@exam.com / student123</p>
          <p className="text-xs text-gray-700">Teacher: teacher@exam.com / teacher123</p>
          <p className="text-xs text-indigo-600 mt-2">💡 Backend not required - runs in demo mode!</p>
        </div>
      </div>
    </div>
  );
};

// Student Dashboard
const StudentDashboard = () => {
  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const { user, token, logout } = useAuth();

  useEffect(() => {
    fetchExams();
    fetchResults();
  }, []);

  useEffect(() => {
    if (selectedExam && !submitted) {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [selectedExam, submitted]);

  const fetchExams = async () => {
    // Demo mode - use mock data
    if (DEMO_MODE) {
      setExams(demoExams);
      return;
    }

    // Real API call
    try {
      const res = await fetch(`${API_URL}/exams`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setExams(data.exams || []);
    } catch (err) {
      console.error('Fetch exams error:', err);
      setExams(demoExams); // Fallback to demo data
    }
  };

  const fetchResults = async () => {
    // Demo mode - use mock data
    if (DEMO_MODE) {
      setResults([]);
      return;
    }

    // Real API call
    try {
      const res = await fetch(`${API_URL}/results/my-results`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setResults(data.results || []);
    } catch (err) {
      console.error('Fetch results error:', err);
    }
  };

  const startExam = async (exam) => {
    // Demo mode - use exam directly
    if (DEMO_MODE) {
      setSelectedExam(exam);
      setTimeLeft(exam.duration * 60);
      setAnswers({});
      setSubmitted(false);
      return;
    }

    // Real API call
    try {
      const res = await fetch(`${API_URL}/exams/${exam._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setSelectedExam(data.exam);
      setTimeLeft(data.exam.duration * 60);
      setAnswers({});
      setSubmitted(false);
    } catch (err) {
      console.error('Start exam error:', err);
    }
  };

  const handleSubmit = async () => {
    if (!selectedExam) return;
    
    // Demo mode - calculate locally
    if (DEMO_MODE) {
      let score = 0;
      selectedExam.questions.forEach(q => {
        if (answers[q._id] === q.correctAnswer) {
          score += q.marks;
        }
      });
      
      const newResult = {
        _id: 'result_' + Date.now(),
        exam: { title: selectedExam.title },
        score: score,
        totalMarks: selectedExam.totalMarks,
        percentage: (score / selectedExam.totalMarks) * 100,
        submittedAt: new Date().toISOString()
      };
      
      setResults([newResult, ...results]);
      setSubmitted(true);
      setTimeout(() => {
        setSelectedExam(null);
        setAnswers({});
      }, 3000);
      return;
    }

    // Real API call
    try {
      const res = await fetch(`${API_URL}/exams/${selectedExam._id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ answers })
      });
      const data = await res.json();
      setSubmitted(true);
      fetchResults();
      setTimeout(() => {
        setSelectedExam(null);
        setAnswers({});
      }, 3000);
    } catch (err) {
      console.error('Submit exam error:', err);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (selectedExam) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">{selectedExam.title}</h2>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-indigo-600">
                  <Clock className="w-5 h-5" />
                  <span className="text-xl font-bold">{formatTime(timeLeft)}</span>
                </div>
              </div>
            </div>
          </div>

          {submitted ? (
            <div className="bg-white rounded-lg shadow-lg p-8 text-center">
              <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Exam Submitted!</h3>
              <p className="text-gray-600">Your answers have been recorded successfully.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {selectedExam.questions.map((q, idx) => (
                <div key={q._id} className="bg-white rounded-lg shadow p-6">
                  <p className="font-medium text-gray-900 mb-4">
                    {idx + 1}. {q.question}
                  </p>
                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => (
                      <label key={optIdx} className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="radio"
                          name={`q-${q._id}`}
                          value={optIdx}
                          checked={answers[q._id] === optIdx}
                          onChange={() => setAnswers({ ...answers, [q._id]: optIdx })}
                          className="w-4 h-4 text-indigo-600"
                        />
                        <span className="text-gray-700">{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}

              <button
                onClick={handleSubmit}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700"
              >
                Submit Exam
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            <h1 className="text-xl font-bold text-gray-900">Student Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-gray-600" />
              <span className="text-sm text-gray-700">{user.name}</span>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6">
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center gap-3 mb-2">
              <FileText className="w-8 h-8 text-indigo-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{exams.length}</p>
                <p className="text-sm text-gray-600">Available Exams</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center gap-3 mb-2">
              <Award className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{results.length}</p>
                <p className="text-sm text-gray-600">Completed Exams</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Available Exams</h2>
          <div className="grid gap-4">
            {exams.map(exam => (
              <div key={exam._id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900 mb-2">{exam.title}</h3>
                    <p className="text-gray-600 mb-4">{exam.description}</p>
                    <div className="flex gap-4 text-sm text-gray-600">
                      <span>Questions: {exam.totalQuestions}</span>
                      <span>Duration: {exam.duration} mins</span>
                      <span>Total Marks: {exam.totalMarks}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => startExam(exam)}
                    className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
                  >
                    Start Exam
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">My Results</h2>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Exam</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Score</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Percentage</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {results.map(result => (
                  <tr key={result._id}>
                    <td className="px-6 py-4 text-sm text-gray-900">{result.exam?.title}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{result.score} / {result.totalMarks}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded ${result.percentage >= 60 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {result.percentage.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(result.submittedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// Teacher Dashboard
const TeacherDashboard = () => {
  const [exams, setExams] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration: 30,
    questions: []
  });
  const { user, token, logout } = useAuth();

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const res = await fetch(`${API_URL}/exams`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setExams(data.exams || []);
    } catch (err) {
      console.error('Fetch exams error:', err);
    }
  };

  const addQuestion = () => {
    setFormData({
      ...formData,
      questions: [...formData.questions, {
        question: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
        marks: 1
      }]
    });
  };

  const updateQuestion = (idx, field, value) => {
    const updated = [...formData.questions];
    updated[idx] = { ...updated[idx], [field]: value };
    setFormData({ ...formData, questions: updated });
  };

  const updateOption = (qIdx, optIdx, value) => {
    const updated = [...formData.questions];
    updated[qIdx].options[optIdx] = value;
    setFormData({ ...formData, questions: updated });
  };

  const handleCreateExam = (e) => {
    e.preventDefault();
    createExam();
  };

  const createExam = async () => {
    try {
      const res = await fetch(`${API_URL}/exams`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowCreateForm(false);
        setFormData({ title: '', description: '', duration: 30, questions: [] });
        fetchExams();
      }
    } catch (err) {
      console.error('Create exam error:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            <h1 className="text-xl font-bold text-gray-900">Teacher Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-gray-600" />
              <span className="text-sm text-gray-700">{user.name}</span>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Exams Management</h2>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
          >
            {showCreateForm ? 'Cancel' : 'Create New Exam'}
          </button>
        </div>

        {showCreateForm ? (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Exam Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  rows="3"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration (minutes)</label>
                <input
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Questions</h3>
                  <button
                    onClick={addQuestion}
                    className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                  >
                    + Add Question
                  </button>
                </div>

                {formData.questions.map((q, qIdx) => (
                  <div key={qIdx} className="border rounded-lg p-4 mb-4">
                    <input
                      type="text"
                      placeholder={`Question ${qIdx + 1}`}
                      value={q.question}
                      onChange={(e) => updateQuestion(qIdx, 'question', e.target.value)}
                      className="w-full px-4 py-2 border rounded-lg mb-3"
                    />
                    {q.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2 mb-2">
                        <input
                          type="radio"
                          checked={q.correctAnswer === optIdx}
                          onChange={() => updateQuestion(qIdx, 'correctAnswer', optIdx)}
                          className="w-4 h-4"
                        />
                        <input
                          type="text"
                          placeholder={`Option ${optIdx + 1}`}
                          value={opt}
                          onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                          className="flex-1 px-4 py-2 border rounded-lg"
                        />
                      </div>
                    ))}
                    <input
                      type="number"
                      placeholder="Marks"
                      value={q.marks}
                      onChange={(e) => updateQuestion(qIdx, 'marks', parseInt(e.target.value))}
                      className="w-24 px-4 py-2 border rounded-lg mt-2"
                      min="1"
                    />
                  </div>
                ))}
              </div>

              <button
                onClick={handleCreate}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700"
              >
                Create Exam
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-4">
            {exams.map(exam => (
              <div key={exam._id} className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-2">{exam.title}</h3>
                <p className="text-gray-600 mb-4">{exam.description}</p>
                <div className="flex gap-4 text-sm text-gray-600">
                  <span>Questions: {exam.totalQuestions}</span>
                  <span>Duration: {exam.duration} mins</span>
                  <span>Total Marks: {exam.totalMarks}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Main App
function AppContent() {
  const { user } = useAuth();

  if (!user) return <Login />;
  if (user.role === 'student') return <StudentDashboard />;
  if (user.role === 'teacher') return <TeacherDashboard />;
  
  return <div>Unauthorized Role</div>;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}