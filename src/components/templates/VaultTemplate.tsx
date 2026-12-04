import React from 'react';
import { ResumeData } from '../../types';

interface TemplateProps {
  data: ResumeData;
  onItemClick?: (item: { title: string; subtitle?: string; content: string; type: 'project' | 'certification' | 'experience' | 'education' | 'custom'; link?: string }) => void;
}

export const VaultTemplate: React.FC<TemplateProps> = ({ data, onItemClick }) => {
  return (
    <div className="bg-white text-[#1f2937] font-sans min-h-[1123px] w-full max-w-[794px] mx-auto shadow-lg overflow-hidden flex flex-col" id="resume-preview">
      {/* Navy Header */}
      <div className="bg-[#0a2463] text-white p-10 text-center">
        <h1 className="text-[22pt] font-bold uppercase tracking-widest mb-2">{data.name || 'Your Name'}</h1>
        <p className="text-[11pt] italic text-[#e8edf7] mb-4">{data.title || 'Professional Title'}</p>
        <div className="text-[9pt] flex justify-center gap-4 flex-wrap opacity-90">
          <span>{data.phone}</span>
          {data.email && <span>{data.email}</span>}
          {data.address && <span>{data.address}</span>}
          {data.linkedin && <span>{data.linkedin}</span>}
          {data.github && <span>{data.github}</span>}
        </div>
      </div>

      <div className="flex flex-1">
        {/* Left Sidebar (30%) */}
        <aside className="w-[30%] bg-[#e8edf7] p-8 border-r border-[#d1d9e6]">
          <section className="mb-8">
            <h2 className="text-[#0a2463] text-[10pt] font-bold uppercase border-b border-[#0a2463] mb-4 pb-1">Technical Skills</h2>
            <ul className="list-disc list-inside text-[9pt] space-y-2 text-[#374151]">
              {data.technical_skills?.split(',').map((s, i) => <li key={i}>{s.trim()}</li>)}
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-[#0a2463] text-[10pt] font-bold uppercase border-b border-[#0a2463] mb-4 pb-1">Soft Skills</h2>
            <ul className="list-disc list-inside text-[9pt] space-y-2 text-[#374151]">
              {data.soft_skills?.split(',').map((s, i) => <li key={i}>{s.trim()}</li>)}
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-[#0a2463] text-[10pt] font-bold uppercase border-b border-[#0a2463] mb-4 pb-1">Languages</h2>
            <ul className="list-disc list-inside text-[9pt] space-y-2 text-[#374151]">
              {data.languages?.split(',').map((s, i) => <li key={i}>{s.trim()}</li>)}
            </ul>
          </section>

          {data.activities && (
            <section className="mb-8">
              <h2 className="text-[#0a2463] text-[10pt] font-bold uppercase border-b border-[#0a2463] mb-4 pb-1">Activities</h2>
              <ul className="list-disc list-inside text-[9pt] space-y-2 text-[#374151]">
                {data.activities.split('\n').filter(a => a.trim()).map((a, i) => <li key={i}>{a.replace(/^•\s*/, '')}</li>)}
              </ul>
            </section>
          )}
        </aside>

        {/* Right Main Content (70%) */}
        <main className="w-[70%] p-10 bg-white">
          {data.about && (
            <section className="mb-8">
              <h2 className="text-[#0a2463] text-[12pt] font-bold uppercase border-b-2 border-[#0a2463] mb-3 pb-1">Profile</h2>
              <p className="text-[10pt] leading-relaxed text-[#374151]">{data.about}</p>
            </section>
          )}

          {(data.sectionOrder || ['education', 'experience', 'projects', 'certifications', 'awards']).map(section => {
            switch (section) {
              case 'education':
                return data.education && data.education.length > 0 && (
                  <section key="education" className="mb-8">
                    <h2 className="text-[#0a2463] text-[12pt] font-bold uppercase border-b-2 border-[#0a2463] mb-3 pb-1">Education</h2>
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
                        <p className="text-[9pt] text-[#6b7280] font-medium">{edu.year} · {edu.grade}</p>
                      </div>
                    ))}
                  </section>
                );
              case 'experience':
                return data.experience && data.experience.length > 0 && (
                  <section key="experience" className="mb-8">
                    <h2 className="text-[#0a2463] text-[12pt] font-bold uppercase border-b-2 border-[#0a2463] mb-3 pb-1">Experience</h2>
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
                        <p className="text-[#0a2463] text-[10pt] font-bold mb-2">{exp.company} · {exp.duration}</p>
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
                    <h2 className="text-[#0a2463] text-[12pt] font-bold uppercase border-b-2 border-[#0a2463] mb-3 pb-1">Projects</h2>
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
                        <p className="font-bold text-[10pt] text-[#111827]">{proj.name} · {proj.tech}</p>
                        <p className="text-[10pt] text-[#374151] mt-1">{proj.description}</p>
                      </div>
                    ))}
                  </section>
                );
              case 'certifications':
                return data.certifications && data.certifications.length > 0 && (
                  <section key="certifications" className="mb-8">
                    <h2 className="text-[#0a2463] text-[12pt] font-bold uppercase border-b-2 border-[#0a2463] mb-3 pb-1">Certifications</h2>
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
                        <p className="text-[10pt] text-[#374151]">{cert.issuer} · {cert.description}</p>
                      </div>
                    ))}
                  </section>
                );
              case 'awards':
                return data.awards && data.awards.length > 0 && (
                  <section key="awards" className="mb-8">
                    <h2 className="text-[#0a2463] text-[12pt] font-bold uppercase border-b-2 border-[#0a2463] mb-3 pb-1">Awards</h2>
                    {data.awards.map((award, idx) => (
                      <div key={idx} className="mb-3">
                        <div className="flex justify-between items-baseline mb-1">
                          <span className="font-bold text-[10pt] text-[#111827]">{award.name}</span>
                          <span className="text-[9pt] text-[#6b7280] font-medium">{award.date}</span>
                        </div>
                        <p className="text-[10pt] text-[#374151]">{award.organization}</p>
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
              <h2 className="text-[#0a2463] text-[12pt] font-bold uppercase border-b-2 border-[#0a2463] mb-3 pb-1">{section.title}</h2>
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

          {/* Declaration */}
          {data.declaration && (
            <section className="mt-12 pt-6 border-t border-[#d1d9e6]">
              <h2 className="text-[#0a2463] text-[12pt] font-bold uppercase border-b-2 border-[#0a2463] mb-3 pb-1">Declaration</h2>
              <p className="text-[10pt] text-[#374151] italic leading-relaxed">
                {data.declaration}
              </p>
              <div className="mt-10 flex justify-between items-end">
                <div className="text-[9pt] text-[#6b7280]">
                  <p>Date: ________________</p>
                  <p>Place: ________________</p>
                </div>
                <div className="text-center">
                  <div className="w-40 border-b border-[#0a2463] mb-1"></div>
                  <p className="text-[10pt] font-bold text-[#0a2463] uppercase tracking-tight">{data.name}</p>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};
