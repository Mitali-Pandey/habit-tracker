import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

function Login() {
  // track what the user types in each field
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // holds error message to show on screen
  const [error, setError] = useState('');

  const navigate = useNavigate(); // function we call to change page

  // runs when the form is submitted
  async function handleSubmit(e) {
    e.preventDefault(); // stop the browser's default full-page reload on form submit
    setError(''); // clear any old error before trying again

    try {
      const res = await API.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token); // save token for future requests
      navigate('/dashboard'); // login worked, go to dashboard
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-sm w-full max-w-sm space-y-4">
        <h1 className="text-xl font-semibold text-slate-800">Log in</h1>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          required
        />

        <button type="submit" className="w-full bg-slate-800 text-white rounded-lg py-2 text-sm font-medium">
          Log in
        </button>

        <p className="text-xs text-center text-slate-500">
          Need an account? <a href="/signup" className="underline">Sign up</a>
        </p>
      </form>
    </div>
  );
}

export default Login;