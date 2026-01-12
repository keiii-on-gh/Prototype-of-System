import React, { useState, useEffect } from 'react';
import { User, AssessmentStatus, Question, AssessmentResult, DeploymentStatus, Agency } from '../types';
import { Button, Card } from './UI';
import { generateAssessmentQuestions } from '../services/geminiService';
import { CheckCircle, Clock, AlertCircle, Building, BookOpen, User as UserIcon } from 'lucide-react';

interface StudentDashboardProps {
  user: User;
  onUpdateUser: (updatedUser: Partial<User>) => void;
  onLogout: () => void;
  agencies: Agency[]; // Passed to show details if matched
}

const CATEGORIES = ["Networking", "Microsoft Office", "Communication", "Problem Solving"];

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ user, onUpdateUser, onLogout, agencies }) => {
  const [activeTab, setActiveTab] = useState<'status' | 'assessment' | 'results'>('status');
  const [currentQuestions, setCurrentQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isAssessmentLoading, setIsAssessmentLoading] = useState(false);

  const startAssessment = async () => {
    setIsAssessmentLoading(true);
    let allQuestions: Question[] = [];
    
    // In a real app, we might fetch 5 questions for each category.
    // For demo, we just fetch a mix or just the first category to save API calls/time.
    try {
        const networkingQs = await generateAssessmentQuestions("Computer Networking", 3);
        const officeQs = await generateAssessmentQuestions("Microsoft Office Proficiency", 3);
        const commsQs = await generateAssessmentQuestions("Workplace Communication", 3);
        
        allQuestions = [...networkingQs, ...officeQs, ...commsQs];
        setCurrentQuestions(allQuestions);
        setActiveTab('assessment');
        onUpdateUser({ assessmentStatus: AssessmentStatus.IN_PROGRESS });
    } catch(e) {
        console.error(e);
    } finally {
        setIsAssessmentLoading(false);
    }
  };

  const submitAssessment = () => {
    // Calculate Score
    let score = 0;
    const catScores: Record<string, number> = {};
    
    currentQuestions.forEach(q => {
        if (answers[q.id] === q.correctAnswerIndex) {
            score++;
            catScores[q.category] = (catScores[q.category] || 0) + 1;
        }
    });

    const result: AssessmentResult = {
        score,
        total: currentQuestions.length,
        categoryScores: catScores,
        dateTaken: new Date().toISOString(),
        feedback: score > (currentQuestions.length / 2) ? "Good conceptual understanding." : "Needs improvement in technical areas."
    };

    onUpdateUser({ 
        assessmentStatus: AssessmentStatus.COMPLETED,
        assessmentResult: result
    });
    setActiveTab('results');
  };

  const matchedAgency = agencies.find(a => a.id === user.assignedAgencyId);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:block fixed h-full">
        <div className="p-6 border-b border-slate-100">
            <h2 className="font-bold text-xl text-blue-600">CCIS OJT</h2>
            <p className="text-xs text-slate-500 mt-1">Student Portal</p>
        </div>
        <nav className="p-4 space-y-2">
            <button 
                onClick={() => setActiveTab('status')}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === 'status' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
                <UserIcon size={18} /> My Status
            </button>
            <button 
                onClick={() => setActiveTab('assessment')} // Only if allowed
                disabled={user.assessmentStatus === AssessmentStatus.COMPLETED}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === 'assessment' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50 disabled:opacity-50'}`}
            >
                <BookOpen size={18} /> Assessment
            </button>
            {user.assessmentStatus === AssessmentStatus.COMPLETED && (
                 <button 
                 onClick={() => setActiveTab('results')}
                 className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === 'results' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
             >
                 <CheckCircle size={18} /> Results
             </button>
            )}
        </nav>
        <div className="absolute bottom-0 w-full p-4 border-t border-slate-100">
             <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">
                    {user.name.charAt(0)}
                </div>
                <div className="text-sm">
                    <p className="font-medium text-slate-900">{user.name}</p>
                    <p className="text-slate-500 text-xs">{user.course}</p>
                </div>
             </div>
             <Button variant="secondary" className="w-full text-xs" onClick={onLogout}>Sign Out</Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-8">
         <header className="mb-8 flex justify-between items-center md:hidden">
            <h1 className="text-xl font-bold">CCIS OJT</h1>
            <Button variant="ghost" onClick={onLogout}>Sign Out</Button>
         </header>

         {activeTab === 'status' && (
             <div className="max-w-4xl mx-auto space-y-6">
                 <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
                 
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     <Card className="p-6">
                         <div className="flex items-center gap-4 mb-2">
                             <div className={`p-2 rounded-lg ${user.assessmentStatus === AssessmentStatus.COMPLETED ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                                 <BookOpen size={24} />
                             </div>
                             <div>
                                 <p className="text-sm text-slate-500">Assessment</p>
                                 <p className="font-semibold">{user.assessmentStatus}</p>
                             </div>
                         </div>
                     </Card>
                     <Card className="p-6">
                         <div className="flex items-center gap-4 mb-2">
                             <div className={`p-2 rounded-lg ${user.deploymentStatus === DeploymentStatus.MATCHED ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
                                 <Building size={24} />
                             </div>
                             <div>
                                 <p className="text-sm text-slate-500">Deployment</p>
                                 <p className="font-semibold">{user.deploymentStatus}</p>
                             </div>
                         </div>
                     </Card>
                 </div>

                 {user.deploymentStatus === DeploymentStatus.MATCHED && matchedAgency && (
                     <Card className="p-6 border-blue-200 bg-blue-50">
                         <h3 className="text-lg font-semibold text-blue-900 mb-2">🎉 You have been matched!</h3>
                         <p className="text-blue-800 mb-4">You have been deployed to the following agency based on your skills and preferences.</p>
                         <div className="bg-white p-4 rounded-lg shadow-sm">
                             <h4 className="font-bold text-lg">{matchedAgency.name}</h4>
                             <p className="text-slate-600 text-sm mb-2">{matchedAgency.address}</p>
                             <div className="flex flex-wrap gap-2 mt-2">
                                 {matchedAgency.requiredSkills.map(skill => (
                                     <span key={skill} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-full">{skill}</span>
                                 ))}
                             </div>
                         </div>
                     </Card>
                 )}

                 {user.assessmentStatus === AssessmentStatus.PENDING && (
                     <div className="bg-white p-8 rounded-xl border border-slate-200 text-center shadow-sm">
                         <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                             <Clock size={32} />
                         </div>
                         <h3 className="text-lg font-semibold text-slate-900 mb-2">Assessment Required</h3>
                         <p className="text-slate-500 mb-6 max-w-md mx-auto">
                             You need to complete the skill assessment before you can be deployed. 
                             This will test your networking, office, and communication skills.
                         </p>
                         <Button onClick={startAssessment} isLoading={isAssessmentLoading}>Start Assessment Now</Button>
                     </div>
                 )}
             </div>
         )}

         {activeTab === 'assessment' && (
             <div className="max-w-3xl mx-auto">
                 {currentQuestions.length > 0 ? (
                     <Card className="p-8">
                         <div className="flex justify-between items-center mb-6">
                             <span className="text-sm font-medium text-slate-500">Question {currentQuestionIndex + 1} of {currentQuestions.length}</span>
                             <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">{currentQuestions[currentQuestionIndex].category}</span>
                         </div>
                         
                         <h3 className="text-xl font-medium text-slate-900 mb-6">
                             {currentQuestions[currentQuestionIndex].text}
                         </h3>

                         <div className="space-y-3 mb-8">
                             {currentQuestions[currentQuestionIndex].options.map((opt, idx) => (
                                 <button
                                     key={idx}
                                     onClick={() => setAnswers(prev => ({...prev, [currentQuestions[currentQuestionIndex].id]: idx}))}
                                     className={`w-full text-left p-4 rounded-lg border transition-all ${
                                         answers[currentQuestions[currentQuestionIndex].id] === idx 
                                         ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' 
                                         : 'border-slate-200 hover:bg-slate-50'
                                     }`}
                                 >
                                     <span className="inline-block w-6 font-medium text-slate-400">{String.fromCharCode(65 + idx)}.</span>
                                     {opt}
                                 </button>
                             ))}
                         </div>

                         <div className="flex justify-between">
                             <Button 
                                 variant="secondary" 
                                 disabled={currentQuestionIndex === 0}
                                 onClick={() => setCurrentQuestionIndex(p => p - 1)}
                             >
                                 Previous
                             </Button>
                             
                             {currentQuestionIndex < currentQuestions.length - 1 ? (
                                 <Button 
                                     onClick={() => setCurrentQuestionIndex(p => p + 1)}
                                     disabled={answers[currentQuestions[currentQuestionIndex].id] === undefined}
                                 >
                                     Next
                                 </Button>
                             ) : (
                                 <Button onClick={submitAssessment} variant="primary">Submit Assessment</Button>
                             )}
                         </div>
                     </Card>
                 ) : (
                     <div className="text-center py-20">Loading assessment...</div>
                 )}
             </div>
         )}

         {activeTab === 'results' && user.assessmentResult && (
             <div className="max-w-3xl mx-auto">
                 <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold">Assessment Results</h1>
                    <Button variant="secondary" onClick={() => setActiveTab('status')}>Back to Dashboard</Button>
                 </div>
                 
                 <Card className="p-8 mb-6">
                     <div className="text-center mb-8">
                         <p className="text-sm text-slate-500 mb-1">Total Score</p>
                         <div className="text-4xl font-bold text-blue-600 mb-2">
                             {user.assessmentResult.score} <span className="text-xl text-slate-400">/ {user.assessmentResult.total}</span>
                         </div>
                         <div className="inline-block px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                             Passed
                         </div>
                     </div>

                     <div className="space-y-4">
                         {Object.entries(user.assessmentResult.categoryScores).map(([cat, score]) => (
                             <div key={cat}>
                                 <div className="flex justify-between text-sm mb-1">
                                     <span className="font-medium text-slate-700">{cat}</span>
                                     {/* Mocking max per category for display */}
                                     <span className="text-slate-500">{score} points</span>
                                 </div>
                                 <div className="w-full bg-slate-100 rounded-full h-2">
                                     <div 
                                         className="bg-blue-600 h-2 rounded-full" 
                                         style={{ width: `${(Number(score)/3)*100}%` }} // Mock calculation
                                     ></div>
                                 </div>
                             </div>
                         ))}
                     </div>
                 </Card>

                 <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                     <h4 className="font-semibold text-blue-900 mb-2">Next Steps</h4>
                     <p className="text-sm text-blue-800">
                         Great job! Your results have been recorded. The OJT Coordinator will now review your profile and match you with a suitable Host Training Establishment (HTE). Check your dashboard status regularly for updates.
                     </p>
                 </div>
             </div>
         )}
      </main>
    </div>
  );
};