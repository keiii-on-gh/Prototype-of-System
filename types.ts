export enum UserRole {
  ADMIN = 'ADMIN',
  STUDENT = 'STUDENT'
}

export enum Course {
  BSCS = 'BSCS',
  BSIS = 'BSIS',
  BSIT = 'BSIT'
}

export enum AssessmentStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED'
}

export enum DeploymentStatus {
  PENDING = 'PENDING',
  MATCHED = 'MATCHED',
  DEPLOYED = 'DEPLOYED'
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswerIndex: number; // 0-3
  category: string;
}

export interface AssessmentResult {
  score: number;
  total: number;
  categoryScores: Record<string, number>; // e.g., "Networking": 80
  feedback: string;
  dateTaken: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  // Student specific
  studentId?: string;
  course?: Course;
  yearLevel?: string;
  section?: string;
  resumeFileName?: string;
  pledgeSigned?: boolean;
  agreementSigned?: boolean;
  assessmentStatus?: AssessmentStatus;
  deploymentStatus?: DeploymentStatus;
  assignedAgencyId?: string;
  assessmentResult?: AssessmentResult;
}

export interface Agency {
  id: string;
  name: string;
  address: string;
  requiredSkills: string[];
  slotsAvailable: number;
  slotsTotal: number;
}
