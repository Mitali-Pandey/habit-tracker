import { useState } from 'react'; // hook to track values that change (like form inputs)
import { useNavigate } from 'react-router-dom'; // lets us redirect to another page after signup
import API from '../api'; // our configured axios instance, points to backend

function Signup() {
  // track what the user types in each field
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // auto-detect user's timezone from their browser, no manual input needed
  const [timezone, setTimezone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone);
  // holds error message to show on screen
  const [error, setError] = useState('');

  const navigate = useNavigate(); // function we call to change page

  // runs when the form is submitted
  async function handleSubmit(e) {
    e.preventDefault(); // stop the browser's default full-page reload on form submit
    setError(''); // clear any old error before trying again

    try {
      const res = await API.post('/auth/signup', { email, password, timezone }); // call our backend signup endpoint with the form data

      localStorage.setItem('token', res.data.token);       // save the token so future requests are authenticated  
      navigate('/dashboard'); // signup worked, go to dashboard
    } catch (err) {
     
      setError(err.response?.data?.error || 'Something went wrong');  // backend's error message
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-sm w-full max-w-sm space-y-4">
        <h1 className="text-xl font-semibold text-slate-800">Create account</h1>

        {/* only show this paragraph if error is not an empty string */}
        {error && <p className="text-sm text-red-600">{error}</p>}

        <input
          type="email"
          placeholder="Email"
          value={email} // input always shows current state value
          onChange={(e) => setEmail(e.target.value)} // update state every keystroke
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

        {/* just displaying the auto-detected timezone, not an editable field */}
        <p className="text-xs text-slate-500">Timezone: {timezone}</p>

        <button type="submit" className="w-full bg-slate-800 text-white rounded-lg py-2 text-sm font-medium">
          Sign up
        </button>

        <p className="text-xs text-center text-slate-500">
          Already have an account? <a href="/login" className="underline">Log in</a>
        </p>
      </form>
    </div>
  );
}

export default Signup;