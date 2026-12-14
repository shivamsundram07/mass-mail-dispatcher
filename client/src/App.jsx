import React from 'react';
import { useState } from 'react';
import axios from 'axios';

function App() {
  const [file, setFile] = useState(null);
  const [validEmails, setValidEmails] = useState([]);
  const [invalidEmails, setInvalidEmails] = useState([]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');

  const handleFileChange = (e) => setFile(e.target.files[0]);

  const uploadCSV = async () => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await axios.post('http://localhost:5000/upload', formData);
    setValidEmails(res.data.validEmails);
    setInvalidEmails(res.data.invalidEmails);
  };

  const sendEmails = async () => {
    const res = await axios.post('http://localhost:5000/send', {
      validEmails,
      subject,
      message,
    });
    setStatus(res.data.status);
  };

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">Mass Mail Dispatcher</h1>
      <input type="file" accept=".csv" onChange={handleFileChange} className="mb-2" />
      <button onClick={uploadCSV} className="bg-blue-500 text-white px-3 py-1 rounded">Upload CSV</button>

      <h2 className="mt-4 font-semibold">Valid Emails</h2>
      <ul>{validEmails.map((email, i) => <li key={i}>{email}</li>)}</ul>

      <h2 className="mt-4 font-semibold">Invalid Emails</h2>
      <ul>{invalidEmails.map((email, i) => <li key={i}>{email}</li>)}</ul>

      {validEmails.length > 0 && (
        <div className="mt-6">
          <input placeholder="Subject" className="block border px-2 py-1 mb-2" value={subject} onChange={e => setSubject(e.target.value)} />
          <textarea placeholder="Message" className="block border px-2 py-1 mb-2 w-full h-24" value={message} onChange={e => setMessage(e.target.value)} />
          <button onClick={sendEmails} className="bg-green-600 text-white px-3 py-1 rounded">Send Emails</button>
          {status && <p className="mt-2">{status}</p>}
        </div>
      )}
    </div>
  );
}

export default App;