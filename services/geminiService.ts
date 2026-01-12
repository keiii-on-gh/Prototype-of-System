import { GoogleGenAI, Type } from "@google/genai";
import { Question, Agency, User } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const MODEL_NAME = 'gemini-3-flash-preview';

export const generateAssessmentQuestions = async (category: string, count: number = 5): Promise<Question[]> => {
  if (!process.env.API_KEY) {
    console.warn("No API Key provided, returning mock questions.");
    return getMockQuestions(category);
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Generate ${count} multiple-choice questions for a Computer Science/IT student skill assessment.
      Focus specifically on the category: "${category}".
      The difficulty should be BASIC/FUNDAMENTAL, suitable for checking core competency, not advanced or complex topics.
      Provide 4 options per question.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              text: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctAnswerIndex: { type: Type.INTEGER, description: "Index of the correct answer (0-3)" },
              category: { type: Type.STRING }
            },
            required: ["id", "text", "options", "correctAnswerIndex", "category"]
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) return getMockQuestions(category);
    
    return JSON.parse(jsonText) as Question[];
  } catch (error) {
    console.error("Gemini API Error:", error);
    return getMockQuestions(category);
  }
};

export const recommendAgency = async (student: User, agencies: Agency[]): Promise<{ agencyId: string; reason: string }> => {
    if (!process.env.API_KEY) {
        return { agencyId: agencies[0]?.id || '', reason: "Mock recommendation (API Key missing)." };
    }

    try {
        const agencyData = agencies.map(a => ({ id: a.id, name: a.name, skills: a.requiredSkills, slots: a.slotsAvailable }));
        const studentData = {
            name: student.name,
            course: student.course,
            skills: student.assessmentResult?.categoryScores || {},
            feedback: student.assessmentResult?.feedback || ''
        };

        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: `Act as an OJT Deployment Coordinator. Recommend the best agency for this student based on their assessment scores and the agency requirements.
            
            Student Profile: ${JSON.stringify(studentData)}
            
            Available Agencies: ${JSON.stringify(agencyData)}
            
            Return the ID of the best matching agency and a short reason why. Ensure the agency has slots > 0 if possible (but prioritize skill match).`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        agencyId: { type: Type.STRING },
                        reason: { type: Type.STRING }
                    },
                    required: ["agencyId", "reason"]
                }
            }
        });

        const text = response.text;
        if(!text) throw new Error("No response from AI");
        return JSON.parse(text);

    } catch (error) {
        console.error("Matching error", error);
        return { agencyId: agencies[0]?.id || '', reason: "Fallback recommendation due to error." };
    }
}


// Fallback Mock Data
const getMockQuestions = (category: string): Question[] => {
  return [
    {
      id: "m1",
      text: `[Mock ${category}] Which of the following is a basic concept of this skill?`,
      options: ["Practice", "Theory", "Hardware", "Luck"],
      correctAnswerIndex: 0,
      category
    },
    {
      id: "m2",
      text: `[Mock ${category}] What is the primary tool used in this domain?`,
      options: ["Hammer", "Computer", "Wrench", "Pencil"],
      correctAnswerIndex: 1,
      category
    },
    {
        id: "m3",
        text: `[Mock ${category}] Identify the correct fundamental protocol.`,
        options: ["HTTP", "FTP", "SMTP", "All of the above"],
        correctAnswerIndex: 3,
        category
    }
  ];
}
