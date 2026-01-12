import React, { useState } from 'react';
import { User, UserRole, Course, AssessmentStatus, DeploymentStatus } from '../types';
import { Button, Input, Select, Card } from './UI';
import { CheckCircle, BookOpen, GraduationCap, FileText, Lock } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
  onRegister: (user: User) => void;
  onSwitchMode: () => void;
}

export const Login: React.FC<AuthProps> = ({ onLogin, onSwitchMode }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); // Just for show in UI

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate Login - In real app, verify credentials
    if (email.includes('admin')) {
      onLogin({ id: 'admin-1', name: 'CCIS Admin', email, role: UserRole.ADMIN });
    } else {
      // Mock student login - normally would fetch from DB
      onLogin({ 
        id: 'student-1', 
        name: 'Juan Dela Cruz', 
        email, 
        role: UserRole.STUDENT,
        course: Course.BSCS,
        yearLevel: '3rd Year',
        section: 'A',
        pledgeSigned: true,
        agreementSigned: true,
        assessmentStatus: AssessmentStatus.PENDING,
        deploymentStatus: DeploymentStatus.PENDING
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
           <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 text-blue-600 mb-4">
              <GraduationCap size={32} />
           </div>
           <h1 className="text-2xl font-bold text-slate-900">CCIS OJT System</h1>
           <p className="text-slate-500">University of Antique - TLMC</p>
        </div>
        
        <Card className="p-8">
          <h2 className="text-xl font-semibold mb-6">Sign In</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <Input 
              label="Email Address" 
              type="email" 
              placeholder="Enter your email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input 
              label="Password" 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button type="submit" className="w-full">Login</Button>
          </form>
          <div className="mt-4 text-center text-sm text-slate-600">
            Don't have an account? <button onClick={onSwitchMode} className="text-blue-600 hover:underline">Register Student</button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export const Register: React.FC<AuthProps> = ({ onRegister, onSwitchMode }) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [formData, setFormData] = useState<Partial<User>>({
    name: '',
    email: '',
    course: Course.BSCS,
    yearLevel: '3rd Year',
    section: '',
    role: UserRole.STUDENT,
  });

  const handleNext = () => setStep(prev => (prev < 3 ? prev + 1 : prev) as 1|2|3);
  
  const handleRegister = () => {
    onRegister({
        ...formData,
        id: `student-${Date.now()}`,
        pledgeSigned: true,
        agreementSigned: true,
        assessmentStatus: AssessmentStatus.PENDING,
        deploymentStatus: DeploymentStatus.PENDING
    } as User);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-2xl">
         <div className="text-center mb-8">
           <h1 className="text-2xl font-bold text-slate-900">Student Registration</h1>
           <div className="flex items-center justify-center gap-2 mt-4">
              {[1, 2, 3].map(i => (
                  <div key={i} className={`flex items-center ${i < 3 ? 'after:content-[""] after:w-8 after:h-[2px] after:mx-2 after:bg-slate-300' : ''}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step >= i ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                          {i}
                      </div>
                  </div>
              ))}
           </div>
           <p className="mt-2 text-sm text-slate-500">
               {step === 1 ? "Personal Information" : step === 2 ? "Pledge of Conduct" : "OJT Agreement"}
           </p>
        </div>

        <Card className="p-8">
          {step === 1 && (
            <div className="space-y-4">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Full Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                    <Input label="Email" type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                    <Select 
                        label="Course" 
                        options={[{label: 'BSCS', value: Course.BSCS}, {label: 'BSIS', value: Course.BSIS}, {label: 'BSIT', value: Course.BSIT}]}
                        value={formData.course}
                        onChange={e => setFormData({...formData, course: e.target.value as Course})}
                    />
                    <Select 
                        label="Year Level"
                        options={[{label: '3rd Year', value: '3rd Year'}, {label: '4th Year', value: '4th Year'}]}
                        value={formData.yearLevel}
                        onChange={e => setFormData({...formData, yearLevel: e.target.value})}
                    />
                    <Input label="Section" value={formData.section} onChange={e => setFormData({...formData, section: e.target.value})} />
               </div>
               <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Resume (PDF/DOCX)</label>
                   <input type="file" className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
               </div>
               <div className="flex justify-end pt-4">
                   <Button onClick={handleNext}>Next: Pledge</Button>
               </div>
               <div className="mt-4 text-center text-sm">
                    Already registered? <button onClick={onSwitchMode} className="text-blue-600 hover:underline">Login here</button>
               </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
                <div className="prose prose-sm prose-slate max-w-none bg-slate-50 p-4 rounded-lg border border-slate-200 h-64 overflow-y-auto">
                    <h3 className="text-center font-bold">STUDENT TRAINEE'S PLEDGE OF GOOD CONDUCT</h3>
                    <p>I, <strong>{formData.name || "[Student Name]"}</strong>, a student of the College of Computing and Information Science...</p>
                    <ul className="list-disc pl-5">
                        <li>I will abide by the rules and regulations of the Host Training Establishment (HTE).</li>
                        <li>I will maintain professional conduct at all times.</li>
                        <li>I will protect the confidentiality of the HTE's data.</li>
                        <li>I will report to my supervisor on time.</li>
                    </ul>
                    <p>By proceeding, I hereby pledge to uphold these standards.</p>
                </div>
                <div className="flex items-center gap-2">
                    <input type="checkbox" id="pledge" className="w-4 h-4 text-blue-600 rounded" />
                    <label htmlFor="pledge" className="text-sm font-medium text-slate-700">I accept and sign this pledge</label>
                </div>
                <div className="flex justify-between pt-4">
                    <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>
                    <Button onClick={handleNext}>Next: Agreement</Button>
                </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
                 <div className="prose prose-sm prose-slate max-w-none bg-slate-50 p-4 rounded-lg border border-slate-200 h-64 overflow-y-auto">
                    <h3 className="text-center font-bold">OJT AGREEMENT</h3>
                    <p>This Memorandum of Agreement is made and entered into by and between the University of Antique and the Student...</p>
                    <p>The student agrees to complete the required number of hours...</p>
                </div>
                <div className="flex items-center gap-2">
                    <input type="checkbox" id="agreement" className="w-4 h-4 text-blue-600 rounded" />
                    <label htmlFor="agreement" className="text-sm font-medium text-slate-700">I agree to the terms and conditions</label>
                </div>
                 <div className="flex justify-between pt-4">
                    <Button variant="secondary" onClick={() => setStep(2)}>Back</Button>
                    <Button onClick={handleRegister}>Complete Registration</Button>
                </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
