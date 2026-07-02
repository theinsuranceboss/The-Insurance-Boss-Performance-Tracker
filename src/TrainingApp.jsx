import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Documents } from './components/Documents';
import './TrainingApp.css';
import { TRAINING_DATA } from './lib/training-data';

// All 33 Training Modules from the RPOA Success Guide
const trainingModules = TRAINING_DATA;


const initialDocuments = [
  { id: '1jHaDrnycrM7-8xBVOYhRIp6dTgmp7jEE', name: 'RPOA Success Guide', type: 'pdf', department: 'sales', fileName: 'RPOA Success Guide - Onboarding.pdf' },
  { id: '1mtmi7AH_jH6SyUrO4lPMDJpkfnVIJAYs', name: 'Closing_Objections', type: 'pdf', department: 'sales', fileName: 'Closing_Objections.pdf' },
  { id: '1Sw29OSpR3md4hUwjctqfTjL9ycB24KC3', name: 'hooks', type: 'pdf', department: 'sales', fileName: 'hooks.pdf' },
  { id: '1Ej3YBtH-wUkxP6MU1oznRB6YN8K5TmnN', name: 'Intro to Canopy Connect', type: 'mp4', department: 'general', fileName: 'Intro to Canopy Connect 🚀.mp4' },
  { id: '1ifveLqTs2Vvg3Zgo9Z3lm_D7dRjnz3BO', name: 'Intro to HiHello & Hearsay', type: 'mp4', department: 'general', fileName: 'Intro to HiHello & Hearsay.mp4' },
  { id: '1ASJAkNbv30wX9v_PtmQ99fZahvgyRAsf', name: 'Intro to Performology', type: 'mp4', department: 'general', fileName: 'Intro to Performology 📈.mp4' },
  { id: '1tBsB3skRoNOutQVrEJDg5vgDXdZjI7Zw', name: 'Intro to Ricochet Status Guide', type: 'mp4', department: 'sales', fileName: 'Intro to Ricochet Status Guide_ Dispositioning Leads Effectively 📊.mp4' },
  { id: '18MAhUIrjqibFzE9KJtuCshYvKK2HvWOd', name: 'Intro to Ricochet!', type: 'mp4', department: 'general', fileName: 'Intro to Ricochet!.mp4' },
  { id: '1Xb0UzWByRUHW39OmDB6AKsFHGWD_G3Yk', name: 'Onboarding Schedule Draft', type: 'docx', department: 'general', fileName: 'Onboarding Schedule Draft.docx' },
  { id: '1oUU6kOrKOweUxOuv8dps0XN6-Tc3jp_H', name: 'Orientation Presentation DIG', type: 'pptx', department: 'general', fileName: 'Orientation Presentation DIG.pptx' },
];

const onboardingSteps = [
  {
    id: 'day-1',
    title: 'Day 1: Welcome',
    desc: 'Introduction and foundations',
    content: ['Insperity', 'Binding Training – Allstate University- ASC Auto/Home', 'RPOA Training']
  },
  {
    id: 'day-2',
    title: 'Day 2: Sales Training',
    desc: 'Core sales training and objections',
    content: ['Insurance Sales Lab – Objections Review', 'Call Recordings – Auna Library']
  },
  {
    id: 'day-3',
    title: 'Day 3: Misc Internal Training',
    desc: 'Internal tooling and setups',
    content: ['Performology', 'Digital Business Card / Google Reviews', 'Canopy Connect', 'Hearsay', 'Review Lead Sources', 'Ricochet Zoom Training']
  },
  {
    id: 'day-5',
    title: 'Day 5: Agency Manager – Tracy Lilly Flores',
    desc: 'Procedures and final setup',
    content: ['RMP\'s', 'Post Sale Process', 'Documenting Notes in eAgent', 'Weekly Coaching Process', 'Google Drive', 'Ring Central']
  }
];

// Mock Data
const initialAgents = [
  {
    id: 1,
    name: 'Jess',
    username: 'jess',
    password: 'password',
    team: 'sales',
    metrics: { policyReviews: 0, quotedHHs: 0, itemsSold: 0, emailsResolved: 0, callVolume: 0, talkTime: 0, selfGeneratedQuotedHHs: 0, googleReviews: 0 },
    training: {},
    currentPage: '',
    customerEntries: [],
    onboarding: {}
  },
  {
    id: 2,
    name: 'Melissa',
    username: 'melissa',
    password: 'password',
    team: 'service',
    metrics: { policyReviews: 4, quotedHHs: 8, itemsSold: 2, emailsResolved: 15, callVolume: 45, talkTime: 120, selfGeneratedQuotedHHs: 3, googleReviews: 1 },
    training: {},
    currentPage: 'Page 24: Apples to Apples',
    customerEntries: [],
    onboarding: {}
  },
  {
    id: 3,
    name: 'Jayden',
    username: 'jayden',
    password: 'password',
    team: 'sales',
    metrics: { policyReviews: 0, quotedHHs: 0, itemsSold: 0, emailsResolved: 0, callVolume: 0, talkTime: 0, selfGeneratedQuotedHHs: 0, googleReviews: 0 },
    training: {},
    currentPage: '',
    customerEntries: [],
    onboarding: {}
  },
  {
    id: 4,
    name: 'Ashlee',
    username: 'ashlee',
    password: 'password',
    team: 'service',
    metrics: { policyReviews: 0, quotedHHs: 0, itemsSold: 0, emailsResolved: 0, callVolume: 0, talkTime: 0, selfGeneratedQuotedHHs: 0, googleReviews: 0 },
    training: {},
    currentPage: '',
    customerEntries: [],
    onboarding: {}
  },
  {
    id: 5,
    name: 'Auna',
    username: 'auna',
    password: 'password',
    team: 'sales',
    metrics: { policyReviews: 0, quotedHHs: 0, itemsSold: 0, emailsResolved: 0, callVolume: 0, talkTime: 0, selfGeneratedQuotedHHs: 0, googleReviews: 0 },
    training: {},
    currentPage: '',
    customerEntries: [],
    onboarding: {}
  },
  {
    id: 6,
    name: 'Michael Kraj',
    username: 'michaelkraj',
    password: 'password',
    team: 'sales',
    metrics: { policyReviews: 2, quotedHHs: 5, itemsSold: 0, emailsResolved: 8, callVolume: 30, talkTime: 95, selfGeneratedQuotedHHs: 1, googleReviews: 0 },
    training: {},
    currentPage: 'Page 10: Auto Quote Flow',
    customerEntries: [],
    onboarding: {}
  },
  {
    id: 7,
    name: 'Jenn',
    username: 'jenn',
    password: 'password',
    team: 'service',
    metrics: { policyReviews: 0, quotedHHs: 0, itemsSold: 0, emailsResolved: 0, callVolume: 0, talkTime: 0, selfGeneratedQuotedHHs: 0, googleReviews: 0 },
    training: {},
    currentPage: '',
    customerEntries: [],
    onboarding: {}
  }
];

// Initialize training status for all modules
initialAgents.forEach(agent => {
  trainingModules.forEach((mod, index) => {
    if (index < 2) {
      agent.training[mod.id] = 'Completed';
    } else if (index === 2) {
      agent.training[mod.id] = 'In Progress';
    } else {
      agent.training[mod.id] = 'Not Started';
    }
  });
});

export default function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [agents, setAgents] = useState(initialAgents);
  const [documents, setDocuments] = useState(initialDocuments);
  const [successDayConfig, setSuccessDayConfig] = useState({ show: false, agentName: '' });

  const checkSuccessDay = (agent) => {
    return agent.metrics.policyReviews >= 5 || agent.metrics.itemsSold >= 3;
  };

  useEffect(() => {
    if (user?.role === 'agent') {
      const isSuccess = checkSuccessDay(agents.find(a => a.id === user.id));
      if (isSuccess && !successDayConfig.show) {
        setSuccessDayConfig({ show: true, agentName: user.name });
        setTimeout(() => setSuccessDayConfig({ show: false, agentName: '' }), 6000);
      }
    }
  }, [user, agents]);

  const updateAgentTraining = (id, moduleId, status) => {
    setAgents(agents.map(a => {
      if (a.id === id) {
        return { ...a, training: { ...a.training, [moduleId]: status } };
      }
      return a;
    }));
  };

  const updateAgentOnboarding = (id, stepId, completed) => {
    setAgents(agents.map(a => {
      if (a.id === id) {
        return { ...a, onboarding: { ...a.onboarding, [stepId]: completed } };
      }
      return a;
    }));
  };

  const addCustomerEntry = (id, entry) => {
    setAgents(agents.map(a => {
      if (a.id === id) {
        const newMetrics = { ...a.metrics };
        if (a.team === 'sales') {
          if (entry.status === 'quoted') newMetrics.quotedHHs += 1;
          if (entry.status === 'bound') newMetrics.itemsSold += 1;
        } else {
          newMetrics.callVolume += 1;
        }
        return { 
          ...a, 
          metrics: newMetrics,
          customerEntries: [...a.customerEntries, entry] 
        };
      }
      return a;
    }));
  };

  if (!user) {
    return (
      <>
        <div className="particle" style={{ width: '12px', height: '12px', top: '20%', left: '15%' }}></div>
        <div className="particle" style={{ width: '8px', height: '8px', top: '15%', left: '80%', animationDelay: '2s' }}></div>
        <div className="particle" style={{ width: '15px', height: '15px', top: '60%', left: '10%', animationDelay: '1s' }}></div>
        <div className="particle" style={{ width: '10px', height: '10px', top: '70%', left: '85%', animationDelay: '3s' }}></div>
        <LandingPage onLogin={setUser} agents={agents} setAgents={setAgents} />
      </>
    );
  }

  return (
    <div className="training-body app-container">
      <nav className="navbar" style={{ padding: '1rem', background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.02)', border: '1px solid #e2e8f0' }}>
        <div className="navbar-brand">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary-blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
          <span>Dwyer</span> <span style={{ color: 'var(--dark-text)', fontWeight: 600 }}>Insurance Group</span>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Welcome, {user.name || 'Admin'}</span>
          <button className="btn btn-outline" onClick={() => navigate("/")} title="Unified Landing Page">Home</button>
          <button className="btn btn-outline" onClick={() => setUser(null)}>Logout</button>
        </div>
      </nav>

      {user.role === 'admin' ? (
        <AdminDashboard agents={agents} setAgents={setAgents} documents={documents} setDocuments={setDocuments} checkSuccessDay={checkSuccessDay} updateAgentTraining={updateAgentTraining} />
      ) : (
        <AgentDashboard agent={agents.find(a => a.id === user.id)} documents={documents} updateAgentTraining={updateAgentTraining} updateAgentOnboarding={updateAgentOnboarding} addCustomerEntry={addCustomerEntry} />
      )}

      {successDayConfig.show && (
        <>
          <div className="overlay" onClick={() => setSuccessDayConfig({ show: false, agentName: '' })}></div>
          <div className="success-popup" style={{ border: '6px solid var(--accent-green)' }}>
            <div className="confetti" style={{ fontSize: '5rem' }}>🎉🏆🎉</div>
            <h2 style={{ fontSize: '3rem', margin: '0.5rem 0' }}>SUCCESS DAY!</h2>
            <p style={{ fontSize: '1.4rem', color: '#1e293b' }}>Congratulations <strong>{successDayConfig.agentName}</strong>!</p>
            <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>You've hit your daily targets.</p>
            <button className="btn btn-success" style={{ marginTop: '2rem', fontSize: '1.2rem' }} onClick={() => setSuccessDayConfig({ show: false, agentName: '' })}>Keep Going!</button>
          </div>
        </>
      )}
    </div>
  );
}

function LandingPage({ onLogin, agents, setAgents }) {
  const navigate = useNavigate();
  const [showLogin, setShowLogin] = useState(true);
  const [showRegister, setShowRegister] = useState(false);
  const [tab, setTab] = useState('agent');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const [regFirstName, setRegFirstName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const handleRegister = (e) => {
    e.preventDefault();
    const newId = agents.length > 0 ? Math.max(...agents.map(a => a.id)) + 1 : 1;
    const newAgent = {
      id: newId,
      name: `${regFirstName} ${regLastName}`,
      username: regUsername,
      password: regPassword,
      email: regEmail,
      metrics: { policyReviews: 0, quotedHHs: 0, itemsSold: 0, emailsResolved: 0, callVolume: 0, talkTime: 0, selfGeneratedQuotedHHs: 0, googleReviews: 0 },
      training: {}
    };
    // Initialize training properly
    trainingModules.forEach(mod => { newAgent.training[mod.id] = 'Not Started'; });
    setAgents([...agents, newAgent]);
    setShowRegister(false);
    setUsername(regUsername);
    setPassword(regPassword);
    setShowLogin(true);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    if (tab === 'admin') {
      if (password === 'admin') {
        onLogin({ role: 'admin' });
      } else {
        setError('Invalid Admin credentials.');
      }
    } else {
      const agent = agents.find(a => a.username.toLowerCase() === username.toLowerCase() && a.password === password);
      if (agent) {
        onLogin({ role: 'agent', id: agent.id, name: agent.name });
      } else {
        setError('Invalid credentials.');
      }
    }
  };

  return (
    <>
      <div className="training-body app-container">
        <nav className="navbar">
          <div className="navbar-brand">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--primary-blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
            <span>Dwyer</span> <span style={{ color: 'var(--dark-text)' }}>Insurance Group</span>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button className="btn btn-outline" onClick={() => navigate("/")} title="Unified Landing Page">Home</button>
            <button className="btn btn-outline" onClick={() => setShowLogin(true)}>Login</button>
          </div>
        </nav>

        <div className="landing-page">
          <div className="pill-badge">Built for Insurance Sales Teams</div>
          <h1 className="gradient-animated" style={{ color: 'var(--primary-blue)', marginBottom: 0 }}>The Training Command Center</h1>
          <h1 className="gradient-animated" style={{ fontSize: '4.5rem', marginTop: 0 }}>for Insurance Teams</h1>
          <p style={{ fontSize: '1.25rem', maxWidth: '800px' }}>
            Stop guessing. Start winning. Accelerate your career with our exclusive onboarding platform. Master the flow of auto and home quotes, build your personal brand, overcome daily objections, and become a top-producing agent.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem' }}>
            <button className="btn" style={{ fontSize: '1.15rem', padding: '1rem 2rem' }} onClick={() => setShowRegister(true)}>
              Get Access Now
            </button>
          </div>
          
          <div className="landing-cards" style={{ marginTop: '4rem', paddingBottom: '4rem' }}>
            <div className="landing-card">
              <h4>33 Modules</h4>
              <p>Complete Training Library covering Auto, Home, Umbrella and more.</p>
            </div>
            <div className="landing-card">
              <h4>Active Tracking</h4>
              <p>See exactly what you're working on and what's next.</p>
            </div>
            <div className="landing-card">
              <h4>Real-Time</h4>
              <p>Immediate dashboard updates as you progress.</p>
            </div>
            <div className="landing-card">
              <h4>All Roles</h4>
              <p>Designed for Sales, Service, and leadership growth.</p>
            </div>
          </div>
        </div>
      </div>

      {showLogin && (
        <div className="login-modal-overlay" onClick={() => setShowLogin(false)}>
          <div className="login-container" onClick={e => e.stopPropagation()}>
            <h2 style={{ color: 'var(--dark-text)', marginTop: 0, marginBottom: '1.5rem', textAlign: 'center' }}>Sign In</h2>
            <div className="login-tabs">
              <div className={`login-tab ${tab === 'agent' ? 'active' : ''}`} onClick={() => { setTab('agent'); setError(''); }}>Agent</div>
              <div className={`login-tab ${tab === 'admin' ? 'active' : ''}`} onClick={() => { setTab('admin'); setError(''); }}>Admin</div>
            </div>
            <form onSubmit={handleLogin}>
              {tab === 'agent' && (
                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Username</label>
                  <input type="text" required className="input-field" value={username} onChange={e => setUsername(e.target.value)} placeholder="jess" />
                </div>
              )}
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Password</label>
                <input type="password" required className="input-field" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" />
              </div>
              {error && <div style={{ color: 'var(--danger-red)', marginBottom: '1rem', fontStyle: 'italic', fontSize: '0.9rem' }}>{error}</div>}
              <button type="submit" className="btn" style={{ width: '100%', padding: '0.9rem', justifyContent: 'center' }}>Enter Portal</button>
            </form>
          </div>
        </div>
      )}

      {showRegister && (
        <div className="login-modal-overlay" onClick={() => setShowRegister(false)}>
          <div className="login-container" onClick={e => e.stopPropagation()} style={{ maxWidth: '450px' }}>
            <h2 style={{ color: 'var(--dark-text)', marginTop: 0, marginBottom: '0.5rem', textAlign: 'center' }}>Get Access Now</h2>
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>Submit your basic information to get access.</p>
            <form onSubmit={handleRegister}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1, marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600, fontSize: '0.9rem' }}>First Name</label>
                  <input type="text" required className="input-field" style={{ padding: '0.6rem', marginBottom: 0 }} value={regFirstName} onChange={e => setRegFirstName(e.target.value)} />
                </div>
                <div style={{ flex: 1, marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600, fontSize: '0.9rem' }}>Last Name</label>
                  <input type="text" required className="input-field" style={{ padding: '0.6rem', marginBottom: 0 }} value={regLastName} onChange={e => setRegLastName(e.target.value)} />
                </div>
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600, fontSize: '0.9rem' }}>Email</label>
                <input type="email" required className="input-field" style={{ padding: '0.6rem', marginBottom: 0 }} value={regEmail} onChange={e => setRegEmail(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1, marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600, fontSize: '0.9rem' }}>Username</label>
                  <input type="text" required className="input-field" style={{ padding: '0.6rem', marginBottom: 0 }} value={regUsername} onChange={e => setRegUsername(e.target.value)} />
                </div>
                <div style={{ flex: 1, marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600, fontSize: '0.9rem' }}>Password</label>
                  <input type="password" required className="input-field" style={{ padding: '0.6rem', marginBottom: 0 }} value={regPassword} onChange={e => setRegPassword(e.target.value)} />
                </div>
              </div>
              <button type="submit" className="btn" style={{ width: '100%', padding: '0.9rem', justifyContent: 'center' }}>Submit Request</button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}


function AgentDashboard({ agent, documents, updateAgentTraining, updateAgentOnboarding, addCustomerEntry }) {
  const [expandedStep, setExpandedStep] = useState(null);
  const [activeCategory, setActiveCategory] = useState(0);
  const [mainTab, setMainTab] = useState('training');
  const [docDept, setDocDept] = useState('general');
  const [clientName, setClientName] = useState('');
  const [activityStatus, setActivityStatus] = useState('quoted');
  const [interactionType, setInteractionType] = useState('call');

  const categories = [
    { title: 'Core Process', range: '1-6', start: 0, end: 6 },
    { title: 'Objections & Mindset', range: '7-13', start: 6, end: 13 },
    { title: 'Personal Branding & Assets', range: '14-17', start: 13, end: 17 },
    { title: 'Closing & Advanced', range: '18-24', start: 17, end: 24 },
    { title: 'Procedures & Life', range: '25-28', start: 24, end: 28 },
    { title: 'Deep Dives & Habits', range: '29-33', start: 28, end: 33 },
  ];

  const getStatusClass = (status) => {
    if (status === 'Completed') return 'completed';
    if (status === 'In Progress') return 'in-progress';
    return 'not-started';
  };

  const totalModules = trainingModules.length;
  const completedModules = trainingModules.filter(mod => agent.training[mod.id] === 'Completed').length;
  const inProgressModules = trainingModules.filter(mod => agent.training[mod.id] === 'In Progress').length;
  const progressPercent = Math.round((completedModules / totalModules) * 100);

  const obTotalModules = onboardingSteps.length;
  const obCompletedModules = onboardingSteps.filter(step => agent.onboarding[step.id] === 'Completed').length;
  const obInProgressModules = onboardingSteps.filter(step => agent.onboarding[step.id] === 'In Progress').length;
  const obProgressPercent = Math.round((obCompletedModules / obTotalModules) * 100) || 0;

  const getProgressColor = (percent) => {
    const hue = 210 - (percent / 100) * 90;
    return `hsl(${hue}, 80%, 50%)`;
  };

  const currentCategory = categories[activeCategory];
  const activeModules = trainingModules.slice(currentCategory.start, currentCategory.end);

  const handleLogActivity = (e) => {
    e.preventDefault();
    if (!clientName) return;
    const entry = {
      id: Date.now(),
      clientName,
      status: agent.team === 'sales' ? activityStatus : undefined,
      interactionType: agent.team === 'service' ? interactionType : undefined,
      date: new Date().toLocaleDateString()
    };
    addCustomerEntry(agent.id, entry);
    setClientName('');
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <button className={`btn ${mainTab === 'training' ? '' : 'btn-outline'}`} onClick={() => setMainTab('training')}>Training Map</button>
        {agent.team === 'sales' && <button className={`btn ${mainTab === 'onboarding' ? '' : 'btn-outline'}`} onClick={() => setMainTab('onboarding')}>Onboarding</button>}
        <button className={`btn ${mainTab === 'activity' ? '' : 'btn-outline'}`} onClick={() => setMainTab('activity')}>Customer Activity</button>
        <button className={`btn ${mainTab === 'documents' ? '' : 'btn-outline'}`} onClick={() => setMainTab('documents')}>Documents</button>
      </div>

      {mainTab === 'training' && (
        <>
          <div className="overall-progress-card" style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', width: '100%', alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <h2 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 800 }}>Your Training Progress</h2>
                <p style={{ margin: '0.5rem 0 0 0', opacity: 0.9, fontSize: '1.1rem' }}>
                  {completedModules} of {totalModules} Modules Completed • {inProgressModules} In Progress
                </p>
                <div className="progress-container">
                  <div className="progress-bar" style={{ width: `${progressPercent}%`, backgroundColor: getProgressColor(progressPercent), transition: 'all 0.5s ease' }}></div>
                </div>
              </div>
              <div style={{ fontSize: '3rem', fontWeight: 900, marginLeft: '2rem' }}>
                {progressPercent}%
              </div>
            </div>
            {inProgressModules > 0 && (
              <div style={{ marginTop: '1.5rem', width: '100%', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '1rem' }}>
                <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem', opacity: 0.9, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Currently Working On:</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                  {trainingModules.filter(mod => agent.training[mod.id] === 'In Progress').map(mod => (
                    <div key={mod.id} style={{ background: '#f59e0b', color: 'white', padding: '0.4rem 1rem', borderRadius: '999px', fontSize: '0.85rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ fontSize: '1rem' }}>▶</span> {mod.title.replace(/^\d+\.\s*/, '')}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="panel" style={{ paddingBottom: '3rem' }}>
            <h2 style={{ color: 'var(--dark-text)', margin: '0 0 0.5rem 0', fontSize: '1.6rem' }}>RPOA Success Guide - Complete Training Map</h2>
            <div className="category-tabs" style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap', borderBottom: '2px solid var(--border-color)' }}>
              {categories.map((cat, idx) => (
                <button
                  key={idx}
                  className="btn"
                  style={{ borderRadius: '8px 8px 0 0', padding: '0.75rem 1.5rem', borderBottom: activeCategory === idx ? 'none' : '1px solid var(--border-color)', marginBottom: '-2px', background: activeCategory === idx ? 'var(--primary-blue)' : 'var(--bg-blue)', color: activeCategory === idx ? 'white' : 'var(--primary-blue)', fontWeight: activeCategory === idx ? 700 : 500, boxShadow: 'none' }}
                  onClick={() => setActiveCategory(idx)}
                >
                  {cat.title}
                </button>
              ))}
            </div>
            <div className="training-map">
              {activeModules.map((mod) => {
                const index = trainingModules.findIndex(m => m.id === mod.id);
                const status = agent.training[mod.id];
                const statusClass = getStatusClass(status);
                const isExpanded = expandedStep === mod.id;
                return (
                  <div key={mod.id} className={`map-node ${statusClass}`} onClick={() => setExpandedStep(isExpanded ? null : mod.id)}>
                    <div className="map-node-number">{index + 1}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0, color: 'var(--dark-text)', fontSize: '1.15rem' }}>{mod.title}</h3>
                      <span className={`badge badge-${statusClass}`}>{status}</span>
                    </div>
                    <p style={{ margin: '0.5rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{mod.desc}</p>
                    {isExpanded && (
                      <div className="training-content" onClick={e => e.stopPropagation()}>
                        {mod.content.map((item, idx) => (
                          <div key={idx} className="training-item">
                            <h4>{item.title}</h4><p>{item.script}</p>
                          </div>
                        ))}
                        <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', alignItems: 'center', background: 'white', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                          <span style={{ fontWeight: 600, color: 'var(--dark-text)' }}>Mark your status:</span>
                          <select className="input-field" style={{ width: '250px', marginBottom: 0 }} value={status} onChange={(e) => updateAgentTraining(agent.id, mod.id, e.target.value)}>
                            <option value="Not Started">Not Started</option><option value="In Progress">In Progress</option><option value="Completed">Completed</option>
                          </select>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </>
      )}

      {mainTab === 'onboarding' && agent.team === 'sales' && (
        <>
          <div className="overall-progress-card" style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', width: '100%', alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <h2 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 800 }}>Your Onboarding Progress</h2>
                <p style={{ margin: '0.5rem 0 0 0', opacity: 0.9, fontSize: '1.1rem' }}>
                  {obCompletedModules} of {obTotalModules} Days Completed • {obInProgressModules} In Progress
                </p>
                <div className="progress-container">
                  <div className="progress-bar" style={{ width: `${obProgressPercent}%`, backgroundColor: getProgressColor(obProgressPercent), transition: 'all 0.5s ease' }}></div>
                </div>
              </div>
              <div style={{ fontSize: '3rem', fontWeight: 900, marginLeft: '2rem' }}>
                {obProgressPercent}%
              </div>
            </div>
            {obInProgressModules > 0 && (
              <div style={{ marginTop: '1.5rem', width: '100%', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '1rem' }}>
                <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem', opacity: 0.9, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Currently Working On:</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                  {onboardingSteps.filter(step => agent.onboarding[step.id] === 'In Progress').map(step => (
                    <div key={step.id} style={{ background: '#f59e0b', color: 'white', padding: '0.4rem 1rem', borderRadius: '999px', fontSize: '0.85rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ fontSize: '1rem' }}>▶</span> {step.title.split(':')[0]}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        <div className="panel">
          <h2>Sales Team Onboarding Map</h2>
          <p>Follow the step-by-step onboarding process. Let your manager know as you complete each phase.</p>
          <div className="training-map" style={{ marginTop: '2rem' }}>
            {onboardingSteps.map((step, index) => {
              const status = agent.onboarding[step.id] || 'Not Started';
              const statusClass = getStatusClass(status);
              const isExpanded = expandedStep === step.id;
              
              return (
                <div key={step.id} className={`map-node ${statusClass}`} onClick={() => setExpandedStep(isExpanded ? null : step.id)}>
                    <div className="map-node-number">{index + 1}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0, color: 'var(--dark-text)', fontSize: '1.15rem' }}>{step.title}</h3>
                      <span className={`badge badge-${statusClass}`}>{status}</span>
                    </div>
                    <p style={{ margin: '0.5rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{step.desc}</p>
                    {isExpanded && (
                      <div className="training-content" onClick={e => e.stopPropagation()}>
                        <div className="training-item">
                          <h4>Tasks for {step.title.split(':')[0]}</h4>
                          <ul style={{ margin: 0, paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
                             {step.content.map((task, idx) => (
                               <li key={idx} style={{ marginBottom: '0.5rem' }}>{task}</li>
                             ))}
                          </ul>
                        </div>
                        <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', alignItems: 'center', background: 'white', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                          <span style={{ fontWeight: 600, color: 'var(--dark-text)' }}>Mark your status:</span>
                          <select className="input-field" style={{ width: '250px', marginBottom: 0 }} value={status} onChange={(e) => updateAgentOnboarding(agent.id, step.id, e.target.value)}>
                            <option value="Not Started">Not Started</option><option value="In Progress">In Progress</option><option value="Completed">Completed</option>
                          </select>
                        </div>
                      </div>
                    )}
                </div>
              );
            })}
          </div>
        </div>
        </>
      )}

      {mainTab === 'activity' && (
        <div className="panel">
          <h2>Log Daily Activity</h2>
          <form style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', marginBottom: '2rem' }} onSubmit={handleLogActivity}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem' }}>Client Name</label>
              <input required type="text" className="input-field" style={{ marginBottom: 0 }} value={clientName} onChange={e => setClientName(e.target.value)} />
            </div>
            {agent.team === 'sales' ? (
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem' }}>Status</label>
                <select className="input-field" style={{ marginBottom: 0 }} value={activityStatus} onChange={e => setActivityStatus(e.target.value)}>
                  <option value="quoted">Quoted</option>
                  <option value="bound">Bound / Sold</option>
                </select>
              </div>
            ) : (
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem' }}>Interaction Type</label>
                <select className="input-field" style={{ marginBottom: 0 }} value={interactionType} onChange={e => setInteractionType(e.target.value)}>
                  <option value="call">Call</option>
                  <option value="referral">Referral</option>
                </select>
              </div>
            )}
            <button className="btn" type="submit">Submit Entry</button>
          </form>

          <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Your Entries ({agent.customerEntries?.length || 0})</h3>
          {agent.customerEntries?.length === 0 ? <p>No entries yet.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {agent.customerEntries.map(entry => (
                <div key={entry.id} style={{ display: 'flex', padding: '1rem', background: 'white', border: '1px solid var(--border-color)', borderRadius: '8px', justifyContent: 'space-between' }}>
                  <div><strong>{entry.clientName}</strong> <span style={{ color: 'var(--text-secondary)', fontSize: '0.9em', marginLeft: '0.5rem' }}>{entry.date}</span></div>
                  <div><span className="badge" style={{ background: 'var(--bg-blue)', color: 'var(--primary-blue)' }}>{entry.status || entry.interactionType}</span></div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {mainTab === 'documents' && (
        <div className="panel">
          <Documents isAdmin={false} />
        </div>
      )}
    </div>
  );
}

function AdminDashboard({ agents, setAgents, documents, setDocuments, checkSuccessDay, updateAgentTraining }) {
  const [editingAgent, setEditingAgent] = useState(null);
  const [showAddAgent, setShowAddAgent] = useState(false);
  const [mainTab, setMainTab] = useState('agents');
  
  // Registration form
  const [regFirstName, setRegFirstName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regTeam, setRegTeam] = useState('sales');

  // Document upload form
  const [docName, setDocName] = useState('');
  const [docFile, setDocFile] = useState(null);
  const [docDept, setDocDept] = useState('general');

  const handleAddAgent = (e) => {
    e.preventDefault();
    const newId = agents.length > 0 ? Math.max(...agents.map(a => a.id)) + 1 : 1;
    const newAgent = {
      id: newId,
      name: `${regFirstName} ${regLastName}`,
      username: regUsername,
      password: regPassword,
      email: regEmail,
      team: regTeam,
      metrics: { policyReviews: 0, quotedHHs: 0, itemsSold: 0, emailsResolved: 0, callVolume: 0, talkTime: 0, selfGeneratedQuotedHHs: 0, googleReviews: 0 },
      training: {},
      customerEntries: [],
      onboarding: {}
    };
    trainingModules.forEach(mod => { newAgent.training[mod.id] = 'Not Started'; });
    setAgents([...agents, newAgent]);
    setShowAddAgent(false);
    setRegFirstName(''); setRegLastName(''); setRegEmail(''); setRegUsername(''); setRegPassword('');
  };

  const handleUploadDoc = (e) => {
    e.preventDefault();
    if (!docName || !docFile) return;
    const ext = docFile.name.split('.').pop() || 'other';
    const newDoc = {
      id: "doc-" + Date.now(),
      name: docName,
      type: ext,
      department: docDept,
      fileName: docFile.name
    };
    setDocuments([newDoc, ...documents]);
    setDocName(''); setDocFile(null);
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '2px solid var(--border-color)', paddingBottom: '0.5rem', flexWrap: 'wrap' }}>
        <button className={`btn ${mainTab === 'agents' ? '' : 'btn-outline'}`} onClick={() => setMainTab('agents')}>Agent Progress</button>
        <button className={`btn ${mainTab === 'onboarding' ? '' : 'btn-outline'}`} onClick={() => setMainTab('onboarding')}>Onboarding Tracker</button>
        <button className={`btn ${mainTab === 'documents' ? '' : 'btn-outline'}`} onClick={() => setMainTab('documents')}>Training Data</button>
      </div>

      {mainTab === 'onboarding' && (
      <div className="panel">
        <div className="panel-header" style={{ marginBottom: '2rem' }}>Onboarding Tracker (Sales Group)</div>
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Agent</th>
                {onboardingSteps.map(step => <th key={step.id}>{step.title.split(':')[0]}</th>)}
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {agents.filter(a => a.team === 'sales').map(a => {
                const total = onboardingSteps.length;
                const completed = onboardingSteps.filter(s => a.onboarding[s.id] === 'Completed').length;
                return (
                  <tr key={a.id}>
                    <td style={{ fontWeight: 700, color: 'var(--primary-blue)', fontSize: '1.1rem' }}>{a.name}</td>
                    {onboardingSteps.map(step => {
                      const status = a.onboarding[step.id] || 'Not Started';
                      const badgeClass = status === 'Completed' ? 'completed' : (status === 'In Progress' ? 'in-progress' : 'not-started');
                      return (
                        <td key={step.id}>
                          <span className={`badge badge-${badgeClass}`} style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}>{status}</span>
                        </td>
                      );
                    })}
                    <td>
                      <span style={{ fontWeight: 600 }}>{completed} / {total}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {agents.filter(a => a.team === 'sales').length === 0 && <p>No sales agents found.</p>}
        </div>
      </div>
      )}

      {mainTab === 'agents' && (
      <div className="panel" style={{ position: 'relative' }}>
        <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Admin Control Panel</span>
          <button className="btn" onClick={() => setShowAddAgent(!showAddAgent)}>
            {showAddAgent ? 'Cancel' : '+ Add New Agent'}
          </button>
        </div>

        {showAddAgent && (
          <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f8fafc', borderRadius: '12px', border: '1px solid var(--primary-blue)', animation: 'slideIn 0.3s ease-out' }}>
            <h3 style={{ marginTop: 0, color: 'var(--primary-blue)' }}>Add New Agent Profile</h3>
            <form onSubmit={handleAddAgent} style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
              <input type="text" placeholder="First Name" required className="input-field" style={{ flex: 1, minWidth: '150px', marginBottom: 0 }} value={regFirstName} onChange={e => setRegFirstName(e.target.value)} />
              <input type="text" placeholder="Last Name" required className="input-field" style={{ flex: 1, minWidth: '150px', marginBottom: 0 }} value={regLastName} onChange={e => setRegLastName(e.target.value)} />
              <input type="email" placeholder="Email" required className="input-field" style={{ flex: 1, minWidth: '200px', marginBottom: 0 }} value={regEmail} onChange={e => setRegEmail(e.target.value)} />
              <select className="input-field" style={{ flex: 1, minWidth: '120px', marginBottom: 0 }} value={regTeam} onChange={e => setRegTeam(e.target.value)}>
                <option value="sales">Sales</option>
                <option value="service">Service</option>
              </select>
              <input type="text" placeholder="Username" required className="input-field" style={{ flex: 1, minWidth: '120px', marginBottom: 0 }} value={regUsername} onChange={e => setRegUsername(e.target.value)} />
              <input type="password" placeholder="Password" required className="input-field" style={{ flex: 1, minWidth: '120px', marginBottom: 0 }} value={regPassword} onChange={e => setRegPassword(e.target.value)} />
              <button type="submit" className="btn btn-success" style={{ padding: '0.8rem 2rem' }}>Save</button>
            </form>
          </div>
        )}

        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Agent</th>
                <th>Credentials</th>
                <th>Success Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {agents.map(a => {
                const success = checkSuccessDay(a);
                return (
                  <tr key={a.id}>
                    <td style={{ fontWeight: 700, color: 'var(--primary-blue)', fontSize: '1.1rem' }}>{a.name} <span style={{ fontSize: '0.8em', color: 'gray' }}>({a.team || 'sales'})</span></td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      <strong>User:</strong> {a.username} <br /> <strong>Pass:</strong> {a.password}
                    </td>
                    <td>
                      {success ? <span className="badge badge-completed">Yes - Reached</span> : <span className="badge badge-not-started">No</span>}
                    </td>
                    <td>
                      <button className={`btn btn-outline ${editingAgent === a.id ? 'btn-success' : ''}`} style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }} onClick={() => setEditingAgent(editingAgent === a.id ? null : a.id)}>
                        {editingAgent === a.id ? 'Close Panel' : 'Manage Progress'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {editingAgent && (
          <div style={{ marginTop: '2rem', padding: '2rem', background: 'linear-gradient(135deg, var(--primary-blue) 0%, var(--secondary-blue) 100%)', borderRadius: '16px', color: 'white' }}>
            <h3 style={{ color: 'white', marginTop: 0, marginBottom: '1.5rem', fontSize: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: '0.75rem' }}>
              Agent Training Progress: {agents.find(a => a.id === editingAgent).name}
            </h3>
            <p style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', opacity: 0.9, fontWeight: 600 }}>Currently Working On:</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              {trainingModules.filter(mod => agents.find(a => a.id === editingAgent).training[mod.id] === 'In Progress').map(mod => (
                <div key={mod.id} style={{ background: '#f59e0b', color: 'white', padding: '0.4rem 1rem', borderRadius: '999px' }}>
                  ▶ {mod.title.replace(/^\d+\.\s*/, '')}
                </div>
              ))}
            </div>
            {trainingModules.filter(mod => agents.find(a => a.id === editingAgent).training[mod.id] === 'In Progress').length === 0 && <p style={{ fontStyle: 'italic', opacity: 0.8 }}>No active modules.</p>}
          </div>
        )}
      </div>
      )}

      {mainTab === 'documents' && (
      <div className="panel">
        <div className="panel-header" style={{ marginBottom: '2rem' }}>Training Data Center</div>
        
        <div style={{ padding: '1.5rem', background: '#f8fafc', borderRadius: '12px', border: '1px solid var(--border-color)', marginBottom: '2rem' }}>
          <h3 style={{ marginTop: 0, fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--dark-text)' }}>Upload New Document</h3>
          <form style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }} onSubmit={handleUploadDoc}>
            <div style={{ flex: 1, minWidth: '200px' }}><label style={{fontWeight:600, display:'block', marginBottom:'0.5rem'}}>Document Name</label><input required className="input-field" style={{marginBottom:0}} value={docName} onChange={e=>setDocName(e.target.value)} /></div>
            <div style={{ flex: 1, minWidth: '120px' }}><label style={{fontWeight:600, display:'block', marginBottom:'0.5rem'}}>Department</label><select className="input-field" style={{marginBottom:0}} value={docDept} onChange={e=>setDocDept(e.target.value)}><option value="general">General</option><option value="sales">Sales</option><option value="service">Service</option></select></div>
            <div style={{ flex: 1, minWidth: '200px' }}>
              <label style={{fontWeight:600, display:'block', marginBottom:'0.5rem'}}>File</label>
              <label className="input-field" style={{ marginBottom:0, display: 'flex', alignItems: 'center', cursor: 'pointer', padding: '0.4rem', background: '#fff' }}>
                <span style={{ background: '#e2e8f0', padding: '0.3rem 0.6rem', borderRadius: '6px', marginRight: '0.5rem', fontSize: '0.85rem', fontWeight: 600, border: '1px solid #cbd5e1', color: '#334155' }}>Select File</span>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{docFile ? docFile.name : 'No file chosen'}</span>
                <input required type="file" style={{ display: 'none' }} onChange={e=>setDocFile(e.target.files[0])} />
              </label>
            </div>
            <button className="btn" type="submit">Upload</button>
          </form>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {documents.map(doc => (
            <div key={doc.id} style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', border: '1px solid var(--border-color)', borderRadius: '8px', background:'white', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <span className="badge" style={{ verticalAlign: 'middle', marginRight: '0.5rem', background: 'var(--bg-blue)', color: 'var(--primary-blue)' }}>{doc.department.toUpperCase()}</span>
                <strong style={{ verticalAlign: 'middle', fontSize: '1.1rem' }}>{doc.name}</strong>
                <div style={{ marginTop: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{doc.fileName} • {doc.type.toUpperCase()}</div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <button className="btn btn-outline" style={{ padding: '0.4rem 1rem', color: 'red', borderColor: '#fca5a5' }} onClick={() => setDocuments(documents.filter(d => d.id !== doc.id))}>Delete</button>
                <button className="btn btn-outline" style={{ padding: '0.4rem 1rem' }} onClick={() => { if(doc.id.startsWith('doc-')) { alert('Mock file – no Google Drive ID available.'); } else { window.open(`https://drive.google.com/file/d/${doc.id}/preview`, '_blank'); } }}>View</button>
                <button className="btn" style={{ padding: '0.4rem 1rem' }} onClick={() => { if(doc.id.startsWith('doc-')) { alert('Mock file – no Google Drive ID available.'); } else { window.open(`https://drive.google.com/uc?export=download&id=${doc.id}`, '_blank'); } }}>Download</button>
              </div>
            </div>
          ))}
          {documents.length === 0 && <p>No documents uploaded yet.</p>}
        </div>
      </div>
      )}
    </div>
  );
}
