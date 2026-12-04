import mammoth from 'mammoth';
import { parseResumeWithAI } from './aiService';
import { ResumeData } from '../types';

export const extractTextFromDocx = async (file: File): Promise<string> => {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
};

export const importResumeFromDocx = async (file: File): Promise<ResumeData> => {
  const rawText = await extractTextFromDocx(file);
  if (!rawText || rawText.trim().length < 50) {
    throw new Error("The document seems to be empty or too short for analysis.");
  }
  return await parseResumeWithAI(rawText);
};
