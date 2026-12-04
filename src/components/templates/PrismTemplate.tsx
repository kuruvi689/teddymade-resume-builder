import React from 'react';
import { ResumeData } from '../../types';

interface TemplateProps {
  data: ResumeData;
  onItemClick?: (item: { title: string; subtitle?: string; content: string; type: 'project' | 'certification' | 'experience' | 'education' | 'custom'; link?: string }) => void;
}

export const PrismTemplate: React.FC<TemplateProps> = ({ data, onItemClick }) => {
  return (
    <div className="bg-white text-[#1f2937] font-sans min-h-[1123px] w-full max-w-[794px] mx-auto shadow-lg overflow-hidden flex" id="resume-preview">
      {/* Left Sidebar (28%) */}
      <aside className="w-[28%] bg-gradient-to-b from-[#0d7377] to-[#0a4d52] text-white p-8">
        <div className="mb-10">
          <h1 className="text-[16pt] font-bold uppercase tracking-widest leading-tight mb-2">{data.name || 'Your Name'}</h1>
          <p className="text-[10pt] opacity-90 font-medium">{data.title || 'Professional Title'}</p>
        </div>

        <section className="mb-8">
          <h2 className="text-[10pt] font-bold uppercase border-b border-white/30 mb-4 pb-1">Contact</h2>
          <div className="text-[9pt] space-y-3 opacity-90">
            <p>{data.phone}</p>
            <p className="break-all">{data.email}</p>
            <p>{data.address}</p>
            <p className="break-all">{data.linkedin}</p>
            <p className="break-all">{data.github}</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-[10pt] font-bold uppercase border-b border-white/30 mb-4 pb-1">Technical Skills</h2>
          <ul className="list-disc list-inside text-[9pt] space-y-2 opacity-90">
            {data.technical_skills?.split(',').map((s, i) => <li key={i}>{s.trim()}</li>)}
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-[10pt] font-bold uppercase border-b border-white/30 mb-4 pb-1">Soft Skills</h2>
          <ul className="list-disc list-inside text-[9pt] space-y-2 opacity-90">
            {data.soft_skills?.split(',').map((s, i) => <li key={i}>{s.trim()}</li>)}
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-[10pt] font-bold uppercase border-b border-white/30 mb-4 pb-1">Languages</h2>
          <ul className="list-disc list-inside text-[9pt] space-y-2 opacity-90">
            {data.languages?.split(',').map((s, i) => <li key={i}>{s.trim()}</li>)}
          </ul>
        </section>
      </aside>

      {/* Right Main Content (72%) */}
      <main className="w-[72%] p-10 bg-white">
        {data.about && (
          <section className="mb-8">
            <h2 className="text-[#0d7377] text-[12pt] font-bold uppercase border-b-2 border-[#0d7377] mb-3 pb-1 tracking-widest">About Me</h2>
            <p className="text-[10pt] leading-relaxed text-[#374151]">{data.about}</p>
          </section>
        )}

        {(data.sectionOrder || ['education', 'experience', 'projects', 'certifications', 'awards']).map(section => {
          switch (section) {
            case 'education':
              return data.education && data.education.length > 0 && (
                <section key="education" className="mb-8">
                  <h2 className="text-[#0d7377] text-[12pt] font-bold uppercase border-b-2 border-[#0d7377] mb-3 pb-1 tracking-widest">Education</h2>
                  {data.education.map((edu, idx) => (
                    <div 
                      key={idx} 
                      className={`mb-4 ${onItemClick ? 'cursor-pointer hover:bg-gray-50 transition-colors p-2 -m-2 rounded-lg' : ''}`}
                      onClick={() => onItemClick?.({
                        title: edu.degree,
                        subtitle: edu.institution,
                        content: edu.grade,
                        type: 'education'
                      })}
                    >
                      <p className="font-bold text-[10pt] text-[#111827]">{edu.degree}</p>
                      <p className="text-[10pt] text-[#374151]">{edu.institution}</p>
                      <p className="text-[9pt] text-[#6b7280] font-medium">{edu.year} | {edu.grade}</p>
                    </div>
                  ))}
                </section>
              );
            case 'experience':
              return data.experience && data.experience.length > 0 && (
                <section key="experience" className="mb-8">
                  <h2 className="text-[#0d7377] text-[12pt] font-bold uppercase border-b-2 border-[#0d7377] mb-3 pb-1 tracking-widest">Internship / Experience</h2>
                  {data.experience.map((exp, idx) => (
                    <div 
                      key={idx} 
                      className={`mb-6 ${onItemClick ? 'cursor-pointer hover:bg-gray-50 transition-colors p-2 -m-2 rounded-lg' : ''}`}
                      onClick={() => onItemClick?.({
                        title: exp.title,
                        subtitle: exp.company,
                        content: exp.bullets,
                        type: 'experience'
                      })}
                    >
                      <p className="font-bold text-[10pt] text-[#111827]">{exp.title}</p>
                      <p className="text-[#0d7377] text-[10pt] font-bold mb-2">{exp.company} · {exp.duration}</p>
                      <ul className="list-disc list-inside text-[10pt] text-[#374151] space-y-1.5">
                        {exp.bullets.split('\n').filter(b => b.trim()).map((bullet, bIdx) => (
                          <li key={bIdx} className="pl-1">{bullet.replace(/^•\s*/, '')}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </section>
              );
            case 'projects':
              return data.projects && data.projects.length > 0 && (
                <section key="projects" className="mb-8">
                  <h2 className="text-[#0d7377] text-[12pt] font-bold uppercase border-b-2 border-[#0d7377] mb-3 pb-1 tracking-widest">Projects</h2>
                  {data.projects.map((proj, idx) => (
                    <div 
                      key={idx} 
                      className={`mb-4 ${onItemClick ? 'cursor-pointer hover:bg-gray-50 transition-colors p-2 -m-2 rounded-lg' : ''}`}
                      onClick={() => onItemClick?.({
                        title: proj.name,
                        subtitle: proj.tech,
                        content: proj.description,
                        type: 'project'
                      })}
                    >
                      <p className="font-bold text-[10pt] text-[#111827]">{proj.name} · <span className="text-[#0d7377]">{proj.tech}</span></p>
                      <p className="text-[10pt] text-[#374151] mt-1">{proj.description}</p>
                    </div>
                  ))}
                </section>
              );
            case 'certifications':
              return data.certifications && data.certifications.length > 0 && (
                <section key="certifications" className="mb-8">
                  <h2 className="text-[#0d7377] text-[12pt] font-bold uppercase border-b-2 border-[#0d7377] mb-3 pb-1 tracking-widest">Certifications</h2>
                  {data.certifications.map((cert, idx) => (
                    <div 
                      key={idx} 
                      className={`mb-3 ${onItemClick ? 'cursor-pointer hover:bg-gray-50 transition-colors p-2 -m-2 rounded-lg' : ''}`}
                      onClick={() => onItemClick?.({
                        title: cert.name,
                        subtitle: cert.issuer,
                        content: cert.description,
                        type: 'certification'
                      })}
                    >
                      <p className="font-bold text-[10pt] text-[#111827]">{cert.name}</p>
                      <p className="text-[10pt] text-[#374151]"><span className="text-[#0d7377] font-medium">{cert.issuer}</span> · {cert.description}</p>
                    </div>
                  ))}
                </section>
              );
            case 'awards':
              return data.awards && data.awards.length > 0 && (
                <section key="awards" className="mb-8">
                  <h2 className="text-[#0d7377] text-[12pt] font-bold uppercase border-b-2 border-[#0d7377] mb-3 pb-1 tracking-widest">Awards</h2>
                  {data.awards.map((award, idx) => (
                    <div key={idx} className="mb-3">
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="font-bold text-[10pt] text-[#111827]">{award.name}</span>
                        <span className="text-[9pt] text-[#6b7280] font-medium">{award.date}</span>
                      </div>
                      <p className="text-[10pt] text-[#374151]"><span className="text-[#0d7377] font-medium">{award.organization}</span></p>
                    </div>
                  ))}
                </section>
              );
            default:
              return null;
          }
        })}

        {/* Custom Sections */}
        {data.customSections && data.customSections.length > 0 && data.customSections.map((section, idx) => (
          <section key={idx} className="mb-8">
            <h2 className="text-[#0d7377] text-[12pt] font-bold uppercase border-b-2 border-[#0d7377] mb-3 pb-1 tracking-widest">{section.title}</h2>
            <div 
              className={`${onItemClick ? 'cursor-pointer hover:bg-gray-50 transition-colors p-2 -m-2 rounded-lg' : ''}`}
              onClick={() => onItemClick?.({
                title: section.title,
                content: section.content,
                type: 'custom'
              })}
            >
              <ul className="list-disc list-inside text-[10pt] text-[#374151] space-y-1.5">
                {section.content.split('\n').filter(b => b.trim()).map((bullet, bIdx) => (
                  <li key={bIdx} className="pl-1">{bullet.replace(/^•\s*/, '')}</li>
                ))}
              </ul>
            </div>
          </section>
        ))}

        {data.activities && (
          <section className="mb-8">
            <h2 className="text-[#0d7377] text-[12pt] font-bold uppercase border-b-2 border-[#0d7377] mb-3 pb-1 tracking-widest">Activities</h2>
            <ul className="list-disc list-inside text-[10pt] text-[#374151] space-y-1.5">
              {data.activities.split('\n').filter(a => a.trim()).map((activity, idx) => (
                <li key={idx} className="pl-1">{activity.replace(/^•\s*/, '')}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Declaration */}
        {data.declaration && (
          <section className="mt-12 pt-6 border-t border-[#e5e7eb]">
            <h2 className="text-[#0d7377] text-[12pt] font-bold uppercase border-b-2 border-[#0d7377] mb-3 pb-1 tracking-widest">Declaration</h2>
            <p className="text-[10pt] text-[#374151] italic leading-relaxed">
              {data.declaration}
            </p>
            <div className="mt-10 flex justify-between items-end">
              <div className="text-[9pt] text-[#6b7280]">
                <p>Date: ________________</p>
                <p>Place: ________________</p>
              </div>
              <div className="text-center">
                <div className="w-40 border-b border-[#0d7377] mb-1"></div>
                <p className="text-[10pt] font-bold text-[#111827]">{data.name}</p>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
