import React, { useState } from 'react';
import { User, Agency, DeploymentStatus, AssessmentStatus } from '../types';
import { Button, Card, Modal, Input } from './UI';
import { recommendAgency } from '../services/geminiService';
import { 
  LayoutDashboard, Users, Building2, ClipboardCheck, 
  BarChart3, Settings, Search, CheckCircle, XCircle 
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface AdminDashboardProps {
  users: User[];
  agencies: Agency[];
  onUpdateUser: (userId: string, data: Partial<User>) => void;
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ users, agencies, onUpdateUser, onLogout }) => {
  const [activeView, setActiveView] = useState<'overview' | 'students' | 'deployment'>('overview');
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);
  const [isMatching, setIsMatching] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Derived Stats
  const totalStudents = users.filter(u => u.role === 'STUDENT').length;
  const deployedStudents = users.filter(u => u.deploymentStatus === DeploymentStatus.MATCHED).length;
  const pendingAssessment = users.filter(u => u.assessmentStatus === AssessmentStatus.PENDING).length;

  const chartData = [
    { name: 'Deployed', value: deployedStudents },
    { name: 'Pending Assessment', value: pendingAssessment },
    { name: 'Completed Assessment', value: totalStudents - deployedStudents - pendingAssessment },
  ];

  const handleAutoMatch = async (student: User) => {
    setIsMatching(true);
    const recommendation = await recommendAgency(student, agencies);
    
    // Simulate delay for effect
    setTimeout(() => {
        onUpdateUser(student.id, {
            assignedAgencyId: recommendation.agencyId,
            deploymentStatus: DeploymentStatus.MATCHED
        });
        setIsMatching(false);
        setSelectedStudent(null);
    }, 1500);
  };

  const filteredStudents = users.filter(u => 
    u.role === 'STUDENT' && 
    (u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.course?.includes(searchTerm))
  );

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 hidden md:flex flex-col h-screen fixed">
        <div className="p-6 border-b border-slate-800">
             <h2 className="font-bold text-xl text-white">CCIS Admin</h2>
             <p className="text-xs text-slate-500 mt-1">Evaluator Console</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
             {[
               { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
               { id: 'students', icon: Users, label: 'Manage Users' },
               { id: 'deployment', icon: Building2, label: 'Deployment' },
               { id: 'logs', icon: ClipboardCheck, label: 'Logs' }, // Placeholder
             ].map((item) => (
               <button
                 key={item.id}
                 onClick={() => setActiveView(item.id as any)}
                 className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeView === item.id ? 'bg-blue-600 text-white' : 'hover:bg-slate-800'}`}
               >
                 <item.icon size={18} /> {item.label}
               </button>
             ))}
        </nav>
        <div className="p-4 border-t border-slate-800">
           <Button variant="danger" className="w-full text-xs" onClick={onLogout}>Sign Out</Button>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 md:ml-64 p-8 overflow-y-auto">
        {activeView === 'overview' && (
           <div className="space-y-6">
               <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
               
               {/* Stats Cards */}
               <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                   <Card className="p-6 border-l-4 border-blue-500">
                       <p className="text-sm text-slate-500">Total Students</p>
                       <p className="text-3xl font-bold text-slate-900">{totalStudents}</p>
                   </Card>
                   <Card className="p-6 border-l-4 border-green-500">
                       <p className="text-sm text-slate-500">Deployed</p>
                       <p className="text-3xl font-bold text-slate-900">{deployedStudents}</p>
                   </Card>
                   <Card className="p-6 border-l-4 border-yellow-500">
                       <p className="text-sm text-slate-500">Pending Assessment</p>
                       <p className="text-3xl font-bold text-slate-900">{pendingAssessment}</p>
                   </Card>
                   <Card className="p-6 border-l-4 border-purple-500">
                       <p className="text-sm text-slate-500">Agencies Active</p>
                       <p className="text-3xl font-bold text-slate-900">{agencies.length}</p>
                   </Card>
               </div>

               {/* Chart */}
               <Card className="p-6 h-96">
                   <h3 className="text-lg font-semibold mb-4">Deployment Status</h3>
                   <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={chartData}>
                           <CartesianGrid strokeDasharray="3 3" />
                           <XAxis dataKey="name" />
                           <YAxis />
                           <Tooltip />
                           <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                       </BarChart>
                   </ResponsiveContainer>
               </Card>
           </div>
        )}

        {activeView === 'students' && (
            <div className="space-y-6">
                 <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-slate-900">Manage Students</h1>
                    <div className="w-64">
                        <Input placeholder="Search students..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                    </div>
                 </div>

                 <Card className="overflow-hidden">
                     <table className="w-full text-sm text-left">
                         <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                             <tr>
                                 <th className="px-6 py-4">Name</th>
                                 <th className="px-6 py-4">Course</th>
                                 <th className="px-6 py-4">Assessment</th>
                                 <th className="px-6 py-4">Deployment</th>
                                 <th className="px-6 py-4 text-right">Actions</th>
                             </tr>
                         </thead>
                         <tbody className="divide-y divide-slate-100">
                             {filteredStudents.map(student => (
                                 <tr key={student.id} className="hover:bg-slate-50">
                                     <td className="px-6 py-4 font-medium text-slate-900">{student.name}</td>
                                     <td className="px-6 py-4">{student.course} - {student.yearLevel}</td>
                                     <td className="px-6 py-4">
                                         <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                             student.assessmentStatus === AssessmentStatus.COMPLETED ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                         }`}>
                                             {student.assessmentStatus}
                                         </span>
                                     </td>
                                     <td className="px-6 py-4">
                                         <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                             student.deploymentStatus === DeploymentStatus.MATCHED ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-800'
                                         }`}>
                                             {student.deploymentStatus}
                                         </span>
                                     </td>
                                     <td className="px-6 py-4 text-right">
                                         <Button variant="secondary" className="px-3 py-1 text-xs" onClick={() => setSelectedStudent(student)}>
                                             View
                                         </Button>
                                     </td>
                                 </tr>
                             ))}
                         </tbody>
                     </table>
                 </Card>
            </div>
        )}

        {/* Deployment Manager (Subset of students who are ready) */}
        {activeView === 'deployment' && (
             <div className="space-y-6">
                <h1 className="text-2xl font-bold text-slate-900">Deployment Manager</h1>
                <p className="text-slate-500">Students who passed assessment and are ready for deployment.</p>

                <div className="grid grid-cols-1 gap-4">
                    {filteredStudents.filter(u => u.assessmentStatus === AssessmentStatus.COMPLETED && u.deploymentStatus === DeploymentStatus.PENDING).map(student => (
                        <Card key={student.id} className="p-6 flex items-center justify-between">
                             <div>
                                 <h3 className="font-bold text-lg">{student.name}</h3>
                                 <p className="text-sm text-slate-500">{student.course} • Assessment Score: {student.assessmentResult?.score}</p>
                                 <div className="mt-2 flex gap-2">
                                     {Object.entries(student.assessmentResult?.categoryScores || {}).map(([cat, val]) => (
                                         <span key={cat} className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-600">{cat}: {val}</span>
                                     ))}
                                 </div>
                             </div>
                             <div className="flex gap-2">
                                 <Button 
                                    onClick={() => handleAutoMatch(student)} 
                                    disabled={isMatching}
                                    icon={Building2}
                                 >
                                     {isMatching ? 'AI Matching...' : 'Auto-Assign Agency'}
                                 </Button>
                             </div>
                        </Card>
                    ))}
                    {filteredStudents.filter(u => u.assessmentStatus === AssessmentStatus.COMPLETED && u.deploymentStatus === DeploymentStatus.PENDING).length === 0 && (
                        <div className="text-center py-10 text-slate-500">No students pending deployment.</div>
                    )}
                </div>
             </div>
        )}
      </main>

      {/* Student Details Modal */}
      <Modal 
        isOpen={!!selectedStudent} 
        onClose={() => setSelectedStudent(null)} 
        title="Student Details"
      >
          {selectedStudent && (
              <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                          <label className="block text-slate-500">Full Name</label>
                          <p className="font-medium">{selectedStudent.name}</p>
                      </div>
                      <div>
                          <label className="block text-slate-500">Course</label>
                          <p className="font-medium">{selectedStudent.course} {selectedStudent.yearLevel}</p>
                      </div>
                      <div>
                          <label className="block text-slate-500">Email</label>
                          <p className="font-medium">{selectedStudent.email}</p>
                      </div>
                       <div>
                          <label className="block text-slate-500">Resume</label>
                          <p className="font-medium text-blue-600 underline cursor-pointer">View Resume</p>
                      </div>
                  </div>
                  
                  <hr className="border-slate-100" />
                  
                  <div className="bg-slate-50 p-4 rounded-lg">
                      <h4 className="font-semibold mb-2">Assessment Results</h4>
                      {selectedStudent.assessmentResult ? (
                          <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                  <span>Total Score:</span>
                                  <span className="font-bold">{selectedStudent.assessmentResult.score} / {selectedStudent.assessmentResult.total}</span>
                              </div>
                              <div className="space-y-1 mt-2">
                                  {Object.entries(selectedStudent.assessmentResult.categoryScores).map(([k,v]) => (
                                      <div key={k} className="flex justify-between text-slate-600">
                                          <span>{k}</span>
                                          <span>{v}</span>
                                      </div>
                                  ))}
                              </div>
                          </div>
                      ) : (
                          <p className="text-sm text-slate-500">Not taken yet.</p>
                      )}
                  </div>

                  {selectedStudent.assignedAgencyId && (
                       <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                           <h4 className="font-semibold text-green-900 mb-1">Deployment</h4>
                           <p className="text-sm text-green-800">Assigned to: {agencies.find(a => a.id === selectedStudent.assignedAgencyId)?.name}</p>
                       </div>
                  )}

                  <div className="flex justify-end gap-2 mt-6">
                      <Button variant="secondary" onClick={() => setSelectedStudent(null)}>Close</Button>
                  </div>
              </div>
          )}
      </Modal>
    </div>
  );
};
