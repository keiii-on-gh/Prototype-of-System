import React, { useState, useEffect } from 'react';
import { Login, Register } from './components/Auth';
import { StudentDashboard } from './components/StudentDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { User, UserRole, Agency, AssessmentStatus, DeploymentStatus, Course } from './types';

// Mock Initial Data
const MOCK_AGENCIES: Agency[] = [
    { id: 'a1', name: 'Antique Electric Cooperative (ANTECO)', address: 'San Jose, Antique', requiredSkills: ['Networking', 'Problem Solving'], slotsAvailable: 5, slotsTotal: 5 },
    { id: 'a2', name: 'Provincial Government Office', address: 'San Jose, Antique', requiredSkills: ['Microsoft Office', 'Communication'], slotsAvailable: 10, slotsTotal: 10 },
    { id: 'a3', name: 'Department of Education - Antique', address: 'San Jose, Antique', requiredSkills: ['Microsoft Office', 'Database'], slotsAvailable: 8, slotsTotal: 8 },
    { id: 'a4', name: 'Binirayan Solutions', address: 'Sibalom, Antique', requiredSkills: ['Programming', 'Web Development'], slotsAvailable: 2, slotsTotal: 2 },
];

const MOCK_USERS: User[] = [
    { 
        id: 's1', name: 'Maria Santos', email: 'maria@ua.edu.ph', role: UserRole.STUDENT, 
        course: Course.BSCS, yearLevel: '4th Year', assessmentStatus: AssessmentStatus.COMPLETED, 
        deploymentStatus: DeploymentStatus.PENDING,
        assessmentResult: { score: 12, total: 15, dateTaken: '2023-10-01', categoryScores: {'Networking': 4, 'Microsoft Office': 5, 'Communication': 3}, feedback: 'Good' } 
    },
    { 
        id: 's2', name: 'Jose Reyes', email: 'jose@ua.edu.ph', role: UserRole.STUDENT, 
        course: Course.BSIT, yearLevel: '4th Year', assessmentStatus: AssessmentStatus.PENDING, 
        deploymentStatus: DeploymentStatus.PENDING 
    }
];

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  
  // Global State for demo purposes (would be DB in real app)
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [agencies, setAgencies] = useState<Agency[]>(MOCK_AGENCIES);

  const handleLogin = (user: User) => {
    // In a real app, we would fetch the full user profile here
    // For this demo, if it's a student, find them in mock data or add them
    if (user.role === UserRole.STUDENT) {
        const existing = users.find(u => u.email === user.email);
        setCurrentUser(existing || user);
    } else {
        setCurrentUser(user); // Admin
    }
  };

  const handleRegister = (user: User) => {
    setUsers([...users, user]);
    setCurrentUser(user);
  };

  const handleUpdateUser = (userId: string, data: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, ...data } : u));
    
    // If updating current user
    if (currentUser && currentUser.id === userId) {
        setCurrentUser(prev => prev ? { ...prev, ...data } : null);
    }
  };

  // Render logic based on state
  if (!currentUser) {
    if (authMode === 'login') {
      return <Login onLogin={handleLogin} onRegister={handleRegister} onSwitchMode={() => setAuthMode('register')} />;
    } else {
      return <Register onRegister={handleRegister} onLogin={handleLogin} onSwitchMode={() => setAuthMode('login')} />;
    }
  }

  if (currentUser.role === UserRole.ADMIN) {
    return (
      <AdminDashboard 
        users={users} 
        agencies={agencies}
        onUpdateUser={handleUpdateUser}
        onLogout={() => setCurrentUser(null)} 
      />
    );
  }

  return (
    <StudentDashboard 
      user={currentUser} 
      onUpdateUser={(data) => handleUpdateUser(currentUser.id, data)}
      onLogout={() => setCurrentUser(null)}
      agencies={agencies}
    />
  );
};

export default App;
