import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

function Dashboard() {
  const [habits, setHabits] = useState([]);
  const [newHabitName, setNewHabitName] = useState('');
  const [error, setError] = useState('');
  const [backfillDates, setBackfillDates] = useState({}); // holds date input value per habit
  const [historyOpen, setHistoryOpen] = useState({}); // tracks which habit's history is shown
  const [historyData, setHistoryData] = useState({}); // holds fetched history per habit
  const navigate = useNavigate();

  useEffect(() => {
    fetchHabits();
  }, []);

  async function fetchHabits() {
    try {
      const res = await API.get('/habits');
      setHabits(res.data);
    } catch (err) {
      setError('Could not load habits');
    }
  }

  async function handleAddHabit(e) {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    try {
      await API.post('/habits', { name: newHabitName });
      setNewHabitName('');
      fetchHabits();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not add habit');
    }
  }

  async function handleCheckIn(habitId) {
    try {
      await API.post(`/habits/${habitId}/checkin`, {});
      fetchHabits();
    } catch (err) {
      setError(err.response?.data?.error || 'Check-in failed');
    }
  }

  // check in for a PAST date, using the date picked for this specific habit
  async function handleBackfill(habitId) {
    const date = backfillDates[habitId];
    if (!date) return;
    try {
      await API.post(`/habits/${habitId}/checkin`, { date });
      fetchHabits();
    } catch (err) {
      setError(err.response?.data?.error || 'Backfill failed');
    }
  }

  // toggle showing history for a habit, fetching it the first time
  async function toggleHistory(habitId) {
    const isOpen = historyOpen[habitId];
    setHistoryOpen({ ...historyOpen, [habitId]: !isOpen });

    if (!isOpen && !historyData[habitId]) {
      try {
        const res = await API.get(`/habits/${habitId}/history`);
        setHistoryData({ ...historyData, [habitId]: res.data });
      } catch (err) {
        setError('Could not load history');
      }
    }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold text-slate-800">Your Habits</h1>
          <button onClick={handleLogout} className="text-sm text-slate-500 underline">
            Log out
          </button>
        </div>

        {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

        <form onSubmit={handleAddHabit} className="flex gap-2 mb-6">
          <input
            type="text"
            placeholder="New habit name"
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
            className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <button type="submit" className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm">
            Add
          </button>
        </form>

        <div className="space-y-3">
          {habits.map((habit) => (
            <div key={habit.id} className="bg-white p-4 rounded-xl shadow-sm space-y-3">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium text-slate-800">{habit.name}</p>
                  <p className="text-xs text-slate-500">
                    Current: {habit.currentStreak} 🔥 &nbsp; Longest: {habit.longestStreak}
                  </p>
                </div>
                <button
                  onClick={() => handleCheckIn(habit.id)}
                  className="bg-emerald-600 text-white text-sm px-3 py-1.5 rounded-lg"
                >
                  Check in
                </button>
              </div>

              {/* backfill row */}
              <div className="flex gap-2 items-center">
                <input
                  type="date"
                  value={backfillDates[habit.id] || ''}
                  onChange={(e) =>
                    setBackfillDates({ ...backfillDates, [habit.id]: e.target.value })
                  }
                  className="border border-slate-300 rounded-lg px-2 py-1 text-xs"
                />
                <button
                  onClick={() => handleBackfill(habit.id)}
                  className="text-xs bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg"
                >
                  Backfill
                </button>

                <button
                  onClick={() => toggleHistory(habit.id)}
                  className="text-xs underline text-slate-500 ml-auto"
                >
                  {historyOpen[habit.id] ? 'Hide history' : 'View history'}
                </button>
              </div>

              {/* history list */}
              {historyOpen[habit.id] && (
                <div className="text-xs text-slate-600 border-t pt-2 space-y-1">
                  {historyData[habit.id]?.length > 0 ? (
                    historyData[habit.id].map((c) => (
                      <p key={c.id}>
                        {new Date(c.localDate).toISOString().split('T')[0]}
                      </p>
                    ))
                  ) : (
                    <p>No check-ins yet</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;