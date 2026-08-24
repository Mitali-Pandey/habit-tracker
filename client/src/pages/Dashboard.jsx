import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

function Dashboard() {
  const [habits, setHabits] = useState([]);
  const [newHabitName, setNewHabitName] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // fetch habits when the page first loads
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
      fetchHabits(); // refresh the list after adding
    } catch (err) {
      setError(err.response?.data?.error || 'Could not add habit');
    }
  }

  async function handleCheckIn(habitId) {
    try {
      await API.post(`/habits/${habitId}/checkin`, {});
      fetchHabits(); // refresh to show updated streak
    } catch (err) {
      setError(err.response?.data?.error || 'Check-in failed');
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
            <div key={habit.id} className="bg-white p-4 rounded-xl shadow-sm flex justify-between items-center">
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
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;