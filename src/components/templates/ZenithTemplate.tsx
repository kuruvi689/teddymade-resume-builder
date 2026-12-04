import React from 'react';
import { ResumeData } from '../../types';

interface TemplateProps {
  data: ResumeData;
  onItemClick?: (item: { title: string; subtitle?: string; content: string; type: 'project' | 'certification' | 'experience' | 'education' | 'custom'; link?: string }) => void;
}

export const ZenithTemplate: React.FC<TemplateProps> = ({ data, onItemClick }) => {
  const mainOrder = (data.sectionOrder || ['experience', 'education', 'projects', 'certifications', 'awards']).filter(s => s !== 'education');

  return (
    <div className="bg-white text-[#1f2937] font-sans min-h-[1123px] w-full max-w-[794px] mx-auto shadow-lg overflow-hidden" id="resume-preview">
      {/* Bold Masthead Header */}
      <div className="p-10 pb-8 border-b-4 border-[#059669]">
        <h1 className="text-[30pt] font-black text-[#111827] tracking-tight leading-[0.95] mb-2">
          {data.name || 'Your Name'}
        </h1>
        <p className="text-[12pt] text-[#059669] font-bold uppercase tracking-widest mb-3">
          {data.title || 'Professional Title'}
        </p>
        <div className="text-[9pt] text-[#6b7280] flex gap-4 flex-wrap font-medium">
          <span>{data.phone}</span>
          {data.email && <span>{data.email}</span>}
          {data.address && <span>{data.address}</span>}
          {data.linkedin && <span>{data.linkedin}</span>}
          {data.github && <span>{data.github}</span>}
        </div>
      </div>

      <div className="flex">
        {/* Main Column */}
        <div className="w-[68%] p-10 pt-8 space-y-8">
          {data.about && (
            <section>
              <h2 className="text-[#059669] text-[10pt] font-bold uppercase tracking-widest mb-2">Profile</h2>
              <p className="text-[10pt] leading-relaxed text-[#374151]">{data.about}</p>
            </section>
          )}

          {mainOrder.map(section => {
            switch (section) {
              case 'experience':
                return data.experience && data.experience.length > 0 && (
                  <section key="experience">
                    <h2 className="text-[#059669] text-[10pt] font-bold uppercase tracking-widest mb-3">Experience</h2>
                    <div className="space-y-5">
                      {data.experience.map((exp, idx) => (
                        <div
                          key={idx}
                          className={`${onItemClick ? 'cursor-pointer hover:bg-[#ecfdf5] transition-colors p-2 -m-2 rounded-lg' : ''}`}
                          onClick={() => onItemClick?.({ title: exp.title, subtitle: exp.company, content: exp.bullets, type: 'experience' })}
                        >
                          <div className="flex justify-between items-baseline mb-1">
                            <span className="font-bold text-[10pt] text-[#111827]">{exp.title}</span>
                            <span className="text-[9pt] text-[#9ca3af] font-medium">{exp.duration}</span>
                          </div>
                          <p className="text-[#059669] text-[9.5pt] font-bold mb-1.5">{exp.company}</p>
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
                  <section key="projects">
                    <h2 className="text-[#059669] text-[10pt] font-bold uppercase tracking-widest mb-3">Projects</h2>
                    <div className="space-y-3">
                      {data.projects.map((proj, idx) => (
                        <div
                          key={idx}
                          className={`${onItemClick ? 'cursor-pointer hover:bg-[#ecfdf5] transition-colors p-2 -m-2 rounded-lg' : ''}`}
                          onClick={() => onItemClick?.({ title: proj.name, subtitle: proj.tech, content: proj.description, type: 'project' })}
                        >
                          <p className="text-[10pt] text-[#111827]"><span className="font-bold">{proj.name}</span> <span className="text-[#059669] font-medium">· {proj.tech}</span></p>
                          <p className="text-[10pt] text-[#374151]">{proj.description}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              case 'certifications':
                return data.certifications && data.certifications.length > 0 && (
                  <section key="certifications">
                    <h2 className="text-[#059669] text-[10pt] font-bold uppercase tracking-widest mb-3">Certifications</h2>
                    <div className="space-y-2.5">
                      {data.certifications.map((cert, idx) => (
                        <div
                          key={idx}
                          className={`${onItemClick ? 'cursor-pointer hover:bg-[#ecfdf5] transition-colors p-2 -m-2 rounded-lg' : ''}`}
                          onClick={() => onItemClick?.({ title: cert.name, subtitle: cert.issuer, content: cert.description, type: 'certification' })}
                        >
                          <p className="font-bold text-[10pt] text-[#111827]">{cert.name}</p>
                          <p className="text-[10pt] text-[#374151]">{cert.issuer} · {cert.description}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              case 'awards':
                return data.awards && data.awards.length > 0 && (
                  <section key="awards">
                    <h2 className="text-[#059669] text-[10pt] font-bold uppercase tracking-widest mb-3">Awards</h2>
                    <div className="space-y-2.5">
                      {data.awards.map((award, idx) => (
                        <div key={idx}>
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

          {data.customSections && data.customSections.length > 0 && data.customSections.map((section, idx) => (
            <section key={idx}>
              <h2 className="text-[#059669] text-[10pt] font-bold uppercase tracking-widest mb-2">{section.title}</h2>
              <div
                className={`${onItemClick ? 'cursor-pointer hover:bg-[#ecfdf5] transition-colors p-2 -m-2 rounded-lg' : ''}`}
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

          {data.declaration && (
            <section className="pt-4 border-t border-[#e5e7eb]">
              <h2 className="text-[#059669] text-[10pt] font-bold uppercase tracking-widest mb-2">Declaration</h2>
              <p className="text-[10pt] text-[#374151] italic leading-relaxed">{data.declaration}</p>
              <div className="mt-8 flex justify-between items-end">
                <div className="text-[9pt] text-[#6b7280]">
                  <p>Date: ________________</p>
                  <p>Place: ________________</p>
                </div>
                <div className="text-center">
                  <div className="w-36 border-b border-[#059669] mb-1"></div>
                  <p className="text-[10pt] font-bold text-[#111827]">({data.name})</p>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Right Rail */}
        <aside className="w-[32%] bg-[#f0fdf4] p-8 pt-8 border-l border-[#d1fae5] space-y-7">
          {data.education && data.education.length > 0 && (
            <section>
              <h2 className="text-[#059669] text-[9.5pt] font-bold uppercase tracking-widest border-b border-[#a7f3d0] pb-1 mb-3">Education</h2>
              <div className="space-y-3">
                {data.education.map((edu, idx) => (
                  <div
                    key={idx}
                    className={`${onItemClick ? 'cursor-pointer hover:bg-[#dcfce7] transition-colors p-1.5 -m-1.5 rounded' : ''}`}
                    onClick={() => onItemClick?.({ title: edu.degree, subtitle: edu.institution, content: edu.grade, type: 'education' })}
                  >
                    <p className="font-bold text-[9.5pt] text-[#111827] leading-tight">{edu.degree}</p>
                    <p className="text-[9pt] text-[#065f46]">{edu.institution}</p>
                    <p className="text-[8.5pt] text-[#6b7280]">{edu.year} {edu.grade && `· ${edu.grade}`}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="text-[#059669] text-[9.5pt] font-bold uppercase tracking-widest border-b border-[#a7f3d0] pb-1 mb-3">Skills</h2>
            <div className="space-y-3">
              {data.technical_skills && (
                <div>
                  <p className="text-[8.5pt] font-bold text-[#065f46] uppercase tracking-wide mb-1.5">Technical</p>
                  <div className="flex flex-wrap gap-1.5">
                    {data.technical_skills.split(',').filter(s => s.trim()).map((s, i) => (
                      <span key={i} className="px-2 py-0.5 bg-white border border-[#a7f3d0] text-[#065f46] rounded text-[8.5pt] font-medium">{s.trim()}</span>
                    ))}
                  </div>
                </div>
              )}
              {data.soft_skills && (
                <div>
                  <p className="text-[8.5pt] font-bold text-[#065f46] uppercase tracking-wide mb-1.5">Professional</p>
                  <div className="flex flex-wrap gap-1.5">
                    {data.soft_skills.split(',').filter(s => s.trim()).map((s, i) => (
                      <span key={i} className="px-2 py-0.5 bg-white border border-[#a7f3d0] text-[#065f46] rounded text-[8.5pt] font-medium">{s.trim()}</span>
                    ))}
                  </div>
                </div>
              )}
              {data.languages && (
                <div>
                  <p className="text-[8.5pt] font-bold text-[#065f46] uppercase tracking-wide mb-1">Languages</p>
                  <p className="text-[9pt] text-[#374151]">{data.languages}</p>
                </div>
              )}
            </div>
          </section>

          {data.activities && (
            <section>
              <h2 className="text-[#059669] text-[9.5pt] font-bold uppercase tracking-widest border-b border-[#a7f3d0] pb-1 mb-3">Activities</h2>
              <ul className="list-disc list-inside text-[9pt] text-[#374151] space-y-1.5">
                {data.activities.split('\n').filter(a => a.trim()).map((activity, idx) => (
                  <li key={idx} className="pl-1">{activity.replace(/^•\s*/, '')}</li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
};
