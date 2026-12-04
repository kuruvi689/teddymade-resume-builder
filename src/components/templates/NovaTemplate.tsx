import React from 'react';
import { ResumeData } from '../../types';

interface TemplateProps {
  data: ResumeData;
  onItemClick?: (item: { title: string; subtitle?: string; content: string; type: 'project' | 'certification' | 'experience' | 'education' | 'custom'; link?: string }) => void;
}

const TimelineDot: React.FC = () => (
  <div className="absolute -left-[25px] top-1 w-2.5 h-2.5 rounded-full bg-[#e11d48] ring-4 ring-[#fff1f2]" />
);

export const NovaTemplate: React.FC<TemplateProps> = ({ data, onItemClick }) => {
  return (
    <div className="bg-white text-[#1f2937] font-sans p-12 min-h-[1123px] w-full max-w-[794px] mx-auto shadow-lg" id="resume-preview">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-[26pt] font-bold text-[#111827] tracking-tight leading-none mb-1">
          {data.name || 'Your Name'}
        </h1>
        <p className="text-[11pt] text-[#e11d48] font-semibold mb-3">{data.title || 'Professional Title'}</p>
        <div className="text-[9pt] text-[#6b7280] flex gap-x-4 gap-y-1 flex-wrap">
          <span>{data.phone}</span>
          {data.email && <span>{data.email}</span>}
          {data.address && <span>{data.address}</span>}
          {data.linkedin && <span>{data.linkedin}</span>}
          {data.github && <span>{data.github}</span>}
        </div>
      </div>

      {/* Summary */}
      {data.about && (
        <section className="mb-9">
          <h2 className="text-[10pt] font-bold uppercase tracking-widest text-[#e11d48] mb-2">Profile</h2>
          <p className="text-[10pt] leading-relaxed text-[#374151]">{data.about}</p>
        </section>
      )}

      {(data.sectionOrder || ['education', 'experience', 'projects', 'certifications', 'awards']).map(section => {
        switch (section) {
          case 'education':
            return data.education && data.education.length > 0 && (
              <section key="education" className="mb-9">
                <h2 className="text-[10pt] font-bold uppercase tracking-widest text-[#e11d48] mb-4">Education</h2>
                <div className="pl-6 border-l-2 border-[#fecdd3] space-y-5">
                  {data.education.map((edu, idx) => (
                    <div
                      key={idx}
                      className={`relative ${onItemClick ? 'cursor-pointer hover:bg-[#fff1f2] transition-colors p-1.5 -m-1.5 rounded' : ''}`}
                      onClick={() => onItemClick?.({ title: edu.degree, subtitle: edu.institution, content: edu.grade, type: 'education' })}
                    >
                      <TimelineDot />
                      <div className="flex justify-between items-baseline">
                        <span className="font-bold text-[10pt] text-[#111827]">{edu.degree}</span>
                        <span className="text-[9pt] text-[#9ca3af] font-medium">{edu.year}</span>
                      </div>
                      <p className="text-[10pt] text-[#4b5563]">{edu.institution} {edu.grade && `· ${edu.grade}`}</p>
                    </div>
                  ))}
                </div>
              </section>
            );
          case 'experience':
            return data.experience && data.experience.length > 0 && (
              <section key="experience" className="mb-9">
                <h2 className="text-[10pt] font-bold uppercase tracking-widest text-[#e11d48] mb-4">Experience</h2>
                <div className="pl-6 border-l-2 border-[#fecdd3] space-y-6">
                  {data.experience.map((exp, idx) => (
                    <div
                      key={idx}
                      className={`relative ${onItemClick ? 'cursor-pointer hover:bg-[#fff1f2] transition-colors p-1.5 -m-1.5 rounded' : ''}`}
                      onClick={() => onItemClick?.({ title: exp.title, subtitle: exp.company, content: exp.bullets, type: 'experience' })}
                    >
                      <TimelineDot />
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="font-bold text-[10pt] text-[#111827]">{exp.title} <span className="font-normal text-[#e11d48]">· {exp.company}</span></span>
                        <span className="text-[9pt] text-[#9ca3af] font-medium shrink-0 ml-2">{exp.duration}</span>
                      </div>
                      <ul className="list-disc list-inside text-[10pt] text-[#374151] space-y-1">
                        {exp.bullets.split('\n').filter(b => b.trim()).map((bullet, bIdx) => (
                          <li key={bIdx} className="pl-1">{bullet.replace(/^•\s*/, '')}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            );
          case 'projects':
            return data.projects && data.projects.length > 0 && (
              <section key="projects" className="mb-9">
                <h2 className="text-[10pt] font-bold uppercase tracking-widest text-[#e11d48] mb-4">Projects</h2>
                <div className="pl-6 border-l-2 border-[#fecdd3] space-y-4">
                  {data.projects.map((proj, idx) => (
                    <div
                      key={idx}
                      className={`relative ${onItemClick ? 'cursor-pointer hover:bg-[#fff1f2] transition-colors p-1.5 -m-1.5 rounded' : ''}`}
                      onClick={() => onItemClick?.({ title: proj.name, subtitle: proj.tech, content: proj.description, type: 'project' })}
                    >
                      <TimelineDot />
                      <p className="text-[10pt] text-[#111827]"><span className="font-bold">{proj.name}</span> <span className="text-[#e11d48]">· {proj.tech}</span></p>
                      <p className="text-[10pt] text-[#374151]">{proj.description}</p>
                    </div>
                  ))}
                </div>
              </section>
            );
          case 'certifications':
            return data.certifications && data.certifications.length > 0 && (
              <section key="certifications" className="mb-9">
                <h2 className="text-[10pt] font-bold uppercase tracking-widest text-[#e11d48] mb-4">Certifications</h2>
                <div className="pl-6 border-l-2 border-[#fecdd3] space-y-3">
                  {data.certifications.map((cert, idx) => (
                    <div
                      key={idx}
                      className={`relative ${onItemClick ? 'cursor-pointer hover:bg-[#fff1f2] transition-colors p-1.5 -m-1.5 rounded' : ''}`}
                      onClick={() => onItemClick?.({ title: cert.name, subtitle: cert.issuer, content: cert.description, type: 'certification' })}
                    >
                      <TimelineDot />
                      <p className="font-bold text-[10pt] text-[#111827]">{cert.name}</p>
                      <p className="text-[10pt] text-[#374151]">{cert.issuer} · {cert.description}</p>
                    </div>
                  ))}
                </div>
              </section>
            );
          case 'awards':
            return data.awards && data.awards.length > 0 && (
              <section key="awards" className="mb-9">
                <h2 className="text-[10pt] font-bold uppercase tracking-widest text-[#e11d48] mb-4">Awards</h2>
                <div className="pl-6 border-l-2 border-[#fecdd3] space-y-3">
                  {data.awards.map((award, idx) => (
                    <div key={idx} className="relative">
                      <TimelineDot />
                      <div className="flex justify-between items-baseline">
                        <span className="font-bold text-[10pt] text-[#111827]">{award.name}</span>
                        <span className="text-[9pt] text-[#9ca3af]">{award.date}</span>
                      </div>
                      <p className="text-[10pt] text-[#374151]">{award.organization}</p>
                    </div>
                  ))}
                </div>
              </section>
            );
          default:
            return null;
        }
      })}

      {/* Custom Sections */}
      {data.customSections && data.customSections.length > 0 && data.customSections.map((section, idx) => (
        <section key={idx} className="mb-9">
          <h2 className="text-[10pt] font-bold uppercase tracking-widest text-[#e11d48] mb-3">{section.title}</h2>
          <div
            className={`${onItemClick ? 'cursor-pointer hover:bg-[#fff1f2] transition-colors p-1.5 -m-1.5 rounded' : ''}`}
            onClick={() => onItemClick?.({ title: section.title, content: section.content, type: 'custom' })}
          >
            <ul className="list-disc list-inside text-[10pt] text-[#374151] space-y-1">
              {section.content.split('\n').filter(b => b.trim()).map((bullet, bIdx) => (
                <li key={bIdx} className="pl-1">{bullet.replace(/^•\s*/, '')}</li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      {/* Skills */}
      <section className="mb-9">
        <h2 className="text-[10pt] font-bold uppercase tracking-widest text-[#e11d48] mb-3">Skills &amp; Languages</h2>
        <div className="text-[10pt] space-y-1.5 text-[#374151]">
          {data.technical_skills && <p><span className="font-bold text-[#111827]">Technical:</span> {data.technical_skills}</p>}
          {data.soft_skills && <p><span className="font-bold text-[#111827]">Professional:</span> {data.soft_skills}</p>}
          {data.languages && <p><span className="font-bold text-[#111827]">Languages:</span> {data.languages}</p>}
        </div>
      </section>

      {/* Activities */}
      {data.activities && (
        <section className="mb-9">
          <h2 className="text-[10pt] font-bold uppercase tracking-widest text-[#e11d48] mb-3">Activities</h2>
          <ul className="list-disc list-inside text-[10pt] text-[#374151] space-y-1">
            {data.activities.split('\n').filter(a => a.trim()).map((activity, idx) => (
              <li key={idx} className="pl-1">{activity.replace(/^•\s*/, '')}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Declaration */}
      {data.declaration && (
        <section className="mt-10 pt-6 border-t border-[#e5e7eb]">
          <h2 className="text-[10pt] font-bold uppercase tracking-widest text-[#e11d48] mb-2">Declaration</h2>
          <p className="text-[10pt] text-[#374151] italic leading-relaxed">{data.declaration}</p>
          <div className="mt-8 flex justify-between items-end">
            <div className="text-[9pt] text-[#6b7280]">
              <p>Date: ________________</p>
              <p>Place: ________________</p>
            </div>
            <div className="text-center">
              <div className="w-40 border-b border-[#e11d48] mb-1"></div>
              <p className="text-[10pt] font-bold text-[#111827]">({data.name})</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
